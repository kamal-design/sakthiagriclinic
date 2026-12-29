import { NextResponse } from "next/server";
import { CreateOrderSchema, isProductCartEligible } from "@/lib/compliance";
import { calculateAgriLineTax } from "@/lib/gst";
import { PRODUCTS } from "@/lib/data";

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

    const { items, deliveryStateCode, paymentMode, idempotencyKey, whatsappOptIn } =
      parsed.data;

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
        shippingClass: product.shippingClass,
        ...lineTax,
      });
    }

    const orderId = `SAC-${Math.floor(100000 + Math.random() * 900000)}`;
    const razorpayOrderId =
      paymentMode === "UPI" ? `order_sac_${idempotencyKey.slice(0, 12)}` : null;

    return NextResponse.json({
      orderId,
      razorpayOrderId,
      idempotencyKey,
      paymentStatus: paymentMode === "COD" ? "COD_PENDING" : "CREATED",
      amountPaise: Math.round(totalPayableRupees * 100),
      totalPayableRupees: +totalPayableRupees.toFixed(2),
      whatsappUtilityTemplateEligible: whatsappOptIn,
      taxLines,
    });
  } catch {
    return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });
  }
}
