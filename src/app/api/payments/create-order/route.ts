import { NextResponse } from "next/server";
import { CreateOrderSchema, isProductCartEligible } from "@/lib/compliance";
import { calculateAgriLineTax } from "@/lib/gst";
import { PRODUCTS } from "@/lib/data";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid order request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      items,
      deliveryStateCode,
      paymentMode,
      idempotencyKey,
      whatsappOptIn,
      buyerName,
      buyerWhatsapp,
      buyerGstin,
    } = parsed.data;

    let totalPayableRupees = 0;
    const taxLines = [];

    for (const item of items) {
      const product = PRODUCTS.find((p) => p.sku === item.sku);
      if (!product) {
        return NextResponse.json(
          { error: `Unknown SKU: ${item.sku}` },
          { status: 404 }
        );
      }

      const compliance = isProductCartEligible(product);
      if (!compliance.eligible) {
        return NextResponse.json(
          {
            error: `Compliance blocked for ${product.sku}`,
            reason: compliance.reason,
          },
          { status: 422 }
        );
      }

      const pack = product.packs.find((pk) => pk.id === item.packId);
      if (!pack || pack.price <= 0) {
        return NextResponse.json(
          { error: `Invalid pack ${item.packId} for ${product.sku}` },
          { status: 400 }
        );
      }

      const lineTax = calculateAgriLineTax(
        pack.price,
        item.quantity,
        product.gstSlab,
        deliveryStateCode
      );
      totalPayableRupees += lineTax.lineTotal;
      taxLines.push({
        sku: product.sku,
        hsnCode: product.hsnCode,
        quantity: item.quantity,
        shippingClass: product.shippingClass,
        ...lineTax,
      });
    }

    const razorpayOrderId =
      paymentMode === "UPI" ? `order_sac_${idempotencyKey.slice(0, 12)}` : null;
    const paymentStatus = paymentMode === "COD" ? "COD_PENDING" : "CREATED";

    let orderId = `SAC-${Math.floor(100000 + Math.random() * 900000)}`;
    let persisted = false;

    try {
      const existing = await prisma.order.findUnique({
        where: { idempotencyKey },
      });
      if (existing) {
        orderId = existing.id;
        persisted = true;
      } else {
        const dbProducts = await prisma.product.findMany({
          where: { sku: { in: taxLines.map((l) => l.sku) } },
          select: { id: true, sku: true },
        });
        const skuToDbId = new Map(dbProducts.map((p) => [p.sku, p.id]));

        if (taxLines.every((l) => skuToDbId.has(l.sku))) {
          const created = await prisma.order.create({
            data: {
              id: orderId,
              idempotencyKey,
              razorpayOrderId,
              paymentStatus,
              buyerName,
              buyerWhatsapp,
              buyerGstin: buyerGstin || null,
              deliveryState: deliveryStateCode,
              whatsappOptIn,
              items: {
                create: taxLines.map((l) => ({
                  productId: skuToDbId.get(l.sku)!,
                  quantity: l.quantity,
                  lineHsn: l.hsnCode,
                  lineTaxablePaise: Math.round(l.taxableValue * 100),
                  cgstPaise: Math.round(l.cgst * 100),
                  sgstPaise: Math.round(l.sgst * 100),
                  igstPaise: Math.round(l.igst * 100),
                })),
              },
            },
          });
          orderId = created.id;
          persisted = true;
        }
      }
    } catch {
      persisted = false;
    }

    return NextResponse.json({
      orderId,
      razorpayOrderId,
      idempotencyKey,
      paymentStatus,
      persisted,
      amountPaise: Math.round(totalPayableRupees * 100),
      totalPayableRupees: +totalPayableRupees.toFixed(2),
      whatsappUtilityTemplateEligible: whatsappOptIn,
      taxLines,
    });
  } catch {
    return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });
  }
}
