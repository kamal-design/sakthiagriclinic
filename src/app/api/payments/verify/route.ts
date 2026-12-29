import crypto from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const VerifySchema = z.object({
  razorpay_order_id: z.string().min(4),
  razorpay_payment_id: z.string().min(4),
  razorpay_signature: z.string().min(10),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = VerifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid verification payload" },
        { status: 400 }
      );
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return NextResponse.json(
        {
          verified: false,
          error:
            "RAZORPAY_KEY_SECRET is not configured. Verification must rely on server secret + async webhook.",
        },
        { status: 503 }
      );
    }

    const payload = `${parsed.data.razorpay_order_id}|${parsed.data.razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(payload)
      .digest("hex");

    const verified =
      parsed.data.razorpay_signature.length === expectedSignature.length &&
      crypto.timingSafeEqual(
        Buffer.from(expectedSignature),
        Buffer.from(parsed.data.razorpay_signature)
      );

    if (!verified) {
      return NextResponse.json({ verified: false }, { status: 400 });
    }

    try {
      await prisma.order.updateMany({
        where: { razorpayOrderId: parsed.data.razorpay_order_id },
        data: {
          razorpayPaymentId: parsed.data.razorpay_payment_id,
          paymentStatus: "CAPTURED",
        },
      });
    } catch {
      // ignore if DB unavailable
    }

    return NextResponse.json({
      verified: true,
      paymentStatus: "CAPTURED",
      razorpayOrderId: parsed.data.razorpay_order_id,
      razorpayPaymentId: parsed.data.razorpay_payment_id,
    });
  } catch {
    return NextResponse.json({ error: "Verification error" }, { status: 400 });
  }
}
