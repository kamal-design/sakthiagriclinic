import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ReceiveWholesaleSchema = z.object({
  action: z.literal("RECEIVE_WHOLESALE"),
  productId: z.string().min(1),
  batchNo: z.string().min(2),
  unitType: z.enum(["BAG_50KG", "BAG_25KG", "LITER_CAN"]),
  qty: z.number().int().positive(),
  wholesaleRateRupees: z.number().positive(),
  expiryDate: z.string().optional(),
});

const CreateShopSchema = z.object({
  action: z.literal("CREATE_SHOP"),
  shopCode: z.string().min(3),
  shopName: z.string().min(2),
  ownerName: z.string().min(2),
  phoneWhatsapp: z.string().regex(/^[6-9]\d{9}$/),
  district: z.string().min(2),
  address: z.string().min(4),
  gstin: z.string().optional(),
  fcoLicenseNo: z.string().min(4),
  jvType: z.enum(["JOINT_VENTURE", "FRANCHISE", "WHOLESALE_DEALER"]),
  jvMarginPct: z.number().min(0).max(50),
  creditLimitRupees: z.number().min(0),
});

const TransferStockSchema = z.object({
  action: z.literal("TRANSFER_STOCK"),
  wholesaleStockId: z.string().uuid(),
  shopId: z.string().uuid(),
  qty: z.number().int().positive(),
});

const ShopSaleSchema = z.object({
  action: z.literal("LOG_SHOP_SALE"),
  shopStockId: z.string().uuid(),
  soldOrDamagedQty: z.number().int().positive(),
  reason: z.enum(["SOLD", "DAMAGED"]).default("SOLD"),
});

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    if (body.action === "RECEIVE_WHOLESALE") {
      if (session.role !== "SUPER_ADMIN" && session.role !== "DISPATCHER") {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const parsed = ReceiveWholesaleSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid wholesale stock fields" }, { status: 400 });
      }
      const d = parsed.data;
      const stock = await prisma.wholesaleFertilizerStock.upsert({
        where: { productId_batchNo: { productId: d.productId, batchNo: d.batchNo } },
        update: {
          totalReceivedQty: { increment: d.qty },
          availableWholesaleQty: { increment: d.qty },
          wholesaleRatePaise: BigInt(Math.round(d.wholesaleRateRupees * 100)),
        },
        create: {
          productId: d.productId,
          batchNo: d.batchNo,
          unitType: d.unitType,
          totalReceivedQty: d.qty,
          availableWholesaleQty: d.qty,
          wholesaleRatePaise: BigInt(Math.round(d.wholesaleRateRupees * 100)),
          expiryDate: d.expiryDate ? new Date(d.expiryDate) : null,
        },
      });
      return NextResponse.json({ id: stock.id, availableWholesaleQty: stock.availableWholesaleQty });
    }

    if (body.action === "CREATE_SHOP") {
      if (session.role !== "SUPER_ADMIN") {
        return NextResponse.json({ error: "SUPER_ADMIN required" }, { status: 403 });
      }
      const parsed = CreateShopSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid shop fields" }, { status: 400 });
      }
      const d = parsed.data;
      const shop = await prisma.fertilizerJvShop.create({
        data: {
          shopCode: d.shopCode.toUpperCase(),
          shopName: d.shopName,
          ownerName: d.ownerName,
          phoneWhatsapp: d.phoneWhatsapp,
          district: d.district,
          address: d.address,
          gstin: d.gstin || null,
          fcoLicenseNo: d.fcoLicenseNo,
          jvType: d.jvType,
          jvMarginPct: d.jvMarginPct,
          creditLimitPaise: BigInt(Math.round(d.creditLimitRupees * 100)),
        },
      });
      return NextResponse.json({ shopCode: shop.shopCode, id: shop.id });
    }

    if (body.action === "TRANSFER_STOCK") {
      if (session.role !== "SUPER_ADMIN" && session.role !== "DISPATCHER") {
        return NextResponse.json({ error: "SUPER_ADMIN or DISPATCHER required" }, { status: 403 });
      }
      const parsed = TransferStockSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid transfer request" }, { status: 400 });
      }
      const d = parsed.data;

      const result = await prisma.$transaction(async (tx) => {
        const wholesale = await tx.wholesaleFertilizerStock.findUnique({
          where: { id: d.wholesaleStockId },
          include: { product: true },
        });
        const shop = await tx.fertilizerJvShop.findUnique({
          where: { id: d.shopId },
        });

        if (!wholesale || !shop) {
          throw new Error("NOT_FOUND");
        }
        if (shop.creditPaused) {
          throw new Error("CREDIT_PAUSED");
        }
        if (wholesale.availableWholesaleQty < d.qty) {
          throw new Error("INSUFFICIENT_WHOLESALE_STOCK");
        }

        // 1. Deduct from Central Wholesale Stock
        await tx.wholesaleFertilizerStock.update({
          where: { id: wholesale.id },
          data: { availableWholesaleQty: { decrement: d.qty } },
        });

        // 2. Add to Target Shop Stock
        await tx.shopFertilizerStock.upsert({
          where: {
            shopId_productId_batchNo: {
              shopId: shop.id,
              productId: wholesale.productId,
              batchNo: wholesale.batchNo,
            },
          },
          update: {
            availableQty: { increment: d.qty },
            lastRestockedAt: new Date(),
          },
          create: {
            shopId: shop.id,
            productId: wholesale.productId,
            batchNo: wholesale.batchNo,
            availableQty: d.qty,
            reorderLevel: 20,
            lastRestockedAt: new Date(),
          },
        });

        // 3. Auto-create pending B2B GST Invoice (15-day credit window)
        const basePaise = wholesale.wholesaleRatePaise * BigInt(d.qty);
        const gstPaise =
          (basePaise * BigInt(wholesale.product.gstRate)) / BigInt(100);
        const totalPaise = basePaise + gstPaise;
        const invoiceNo = `SAC-${new Date().getFullYear()}-${Math.floor(
          10000 + Math.random() * 89999
        )}`;
        const dueDate = new Date(Date.now() + 15 * 86400000);

        const invoice = await tx.billingInvoice.create({
          data: {
            invoiceNo,
            buyerType: "JV_SHOP",
            shopId: shop.id,
            totalAmountPaise: totalPaise,
            amountPaidPaise: BigInt(0),
            amountDuePaise: totalPaise,
            paymentStatus: "PENDING",
            dueDate,
            razorpayPaymentLinkId: `plink_${invoiceNo.toLowerCase().replace(/[^a-z0-9]/g, "")}`,
            razorpayPaymentLinkUrl: `https://rzp.io/i/${invoiceNo.toLowerCase().replace(/[^a-z0-9]/g, "")}`,
            autoFollowupEnabled: true,
          },
        });

        await tx.adminAuditLog.create({
          data: {
            actorId: session.userId,
            action: "JV_STOCK_TRANSFERRED",
            entityType: "BillingInvoice",
            entityId: invoice.invoiceNo,
            diffJson: {
              shopCode: shop.shopCode,
              sku: wholesale.product.sku,
              qty: d.qty,
            },
          },
        });

        return { invoiceNo: invoice.invoiceNo, totalRupees: Number(totalPaise) / 100 };
      });

      return NextResponse.json(result);
    }

    if (body.action === "LOG_SHOP_SALE") {
      if (
        session.role !== "SUPER_ADMIN" &&
        session.role !== "DISPATCHER" &&
        session.role !== "SHOP_MANAGER"
      ) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      const parsed = ShopSaleSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Invalid stock sale update" }, { status: 400 });
      }
      const d = parsed.data;
      const current = await prisma.shopFertilizerStock.findUnique({
        where: { id: d.shopStockId },
      });
      if (!current || current.availableQty < d.soldOrDamagedQty) {
        return NextResponse.json(
          { error: "Insufficient shop stock for deduction" },
          { status: 422 }
        );
      }

      const updated = await prisma.shopFertilizerStock.update({
        where: { id: d.shopStockId },
        data: { availableQty: { decrement: d.soldOrDamagedQty } },
      });
      return NextResponse.json({ availableQty: updated.availableQty });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg === "CREDIT_PAUSED") {
      return NextResponse.json(
        { error: "Credit paused for this JV shop due to 7+ days overdue invoice." },
        { status: 422 }
      );
    }
    if (msg === "INSUFFICIENT_WHOLESALE_STOCK") {
      return NextResponse.json(
        { error: "Insufficient stock in Sakthi Central Wholesale godown." },
        { status: 422 }
      );
    }
    return NextResponse.json({ error: "JV stock operation failed" }, { status: 500 });
  }
}
