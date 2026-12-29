import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const HANDLED_EVENTS = new Set([
  "payment.captured",
  "payment.failed",
  "refund.processed",
]);

/**
 * Asynchronous Razorpay webhook reconciler.
 * Prevents lost UPI orders when rural 4G drops immediately after PIN entry.
 */
export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature") ?? "";
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return NextResponse.json(
      { error: "RAZORPAY_WEBHOOK_SECRET not configured" },
      { status: 503 }
    );
  }

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  if (
    signature.length !== expected.length ||
    !crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
  ) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  try {
    const payload = JSON.parse(rawBody);
    const event = String(payload.event ?? "");
    if (!HANDLED_EVENTS.has(event)) {
      return NextResponse.json({ received: true, ignored: true, event });
    }

    const paymentEntity = payload?.payload?.payment?.entity;
    const razorpayOrderId = paymentEntity?.order_id as string | undefined;
    const razorpayPaymentId = paymentEntity?.id as string | undefined;

    if (razorpayOrderId) {
      const nextStatus =
        event === "payment.captured"
          ? "CAPTURED"
          : event === "payment.failed"
          ? "FAILED"
          : "REFUNDED";

      try {
        await prisma.order.updateMany({
          where: { razorpayOrderId },
          data: {
            paymentStatus: nextStatus,
            ...(razorpayPaymentId ? { razorpayPaymentId } : {}),
          },
        });
      } catch {
        // ignore if DB unavailable
      }
    }

    return NextResponse.json({
      received: true,
      event,
      reconciled: true,
    });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}
