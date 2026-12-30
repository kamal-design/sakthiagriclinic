import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const ProductPatchSchema = z.object({
  id: z.string().min(1),
  checkoutMode: z.enum(["CART", "NURSERY_PREBOOK", "RFQ_ONLY", "OFFLINE_RESTRICTED"]),
  mrpPaise: z.number().int().min(0),
  sellingPricePaise: z.number().int().min(0),
  hsnCode: z.string().min(4),
  gstRate: z.union([z.literal(0), z.literal(5), z.literal(18)]),
  batchNo: z.string().min(1),
  expiryDate: z.string().min(1),
  regType: z.enum(["FCO_SCH_VI", "FCO_BIOFERT", "CIBRC", "SEEDS_ACT", "NONE"]),
  regNumber: z.string().nullable().optional(),
  stockQty: z.number().int().min(0).optional(),
});

export async function PATCH(req: Request) {
  const session = await getServerSession();
  if (!session || session.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "SUPER_ADMIN required" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = ProductPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid product fields" }, { status: 400 });
    }

    const d = parsed.data;
    const requiresReg = d.regType === "CIBRC" || d.regType === "FCO_SCH_VI" || d.regType === "SEEDS_ACT";

    // Hard server-side lock matching UI rule: cannot switch to CART without HSN, GST slab & required regNumber
    if (d.checkoutMode === "CART") {
      if (!d.hsnCode.trim() || ![0, 5, 18].includes(d.gstRate)) {
        return NextResponse.json(
          { error: "Compliance Lock: Valid HSN code and GST slab (0%, 5%, 18%) are required for CART." },
          { status: 422 }
        );
      }
      if (requiresReg && !d.regNumber?.trim()) {
        return NextResponse.json(
          { error: `Compliance Lock: ${d.regType} registration number is required before enabling CART checkout.` },
          { status: 422 }
        );
      }
    }

    const existing = await prisma.product.findUnique({ where: { id: d.id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const updated = await prisma.product.update({
      where: { id: d.id },
      data: {
        checkoutMode: d.checkoutMode,
        mrpPaise: d.mrpPaise,
        sellingPricePaise: d.sellingPricePaise,
        hsnCode: d.hsnCode.trim(),
        gstRate: d.gstRate,
        batchNo: d.batchNo.trim(),
        expiryDate: d.expiryDate.trim(),
        regType: d.regType,
        regNumber: d.regNumber?.trim() || null,
        ...(d.stockQty !== undefined ? { stockQty: d.stockQty } : {}),
      },
    });

    await prisma.adminAuditLog.create({
      data: {
        actorId: session.userId,
        action:
          existing.checkoutMode !== updated.checkoutMode
            ? "PRODUCT_COMPLIANCE_UNLOCK"
            : "PRODUCT_UPDATED",
        entityType: "Product",
        entityId: updated.sku,
        diffJson: {
          before: { checkoutMode: existing.checkoutMode, regNumber: existing.regNumber },
          after: { checkoutMode: updated.checkoutMode, regNumber: updated.regNumber },
        },
      },
    });

    return NextResponse.json({ product: updated });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
