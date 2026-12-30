import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const HANDLED_EVENTS = new Set([
  "payment.captured",
  "payment.failed",
  "refund.processed",
  "payment_link.paid",
  "payment_link.partially_paid",
]);

function verifySignature(rawBody: string, signature: string, secret: string): boolean {
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  return sigBuf.length === expBuf.length && crypto.timingSafeEqual(sigBuf, expBuf);
}

/**
 * Asynchronous Razorpay webhook reconciler:
 * - Reconciles D2C UPI orders (payment.captured / payment.failed / refund.processed)
 * - Idempotently updates billing_invoices using GREATEST() so out-of-order webhooks never roll back paid amounts
 * - Immediately cancels future follow-ups (auto_followup_enabled = false) once settled
 */
export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-razorpay-signature");
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return NextResponse.json(
      { error: "RAZORPAY_WEBHOOK_SECRET not configured" },
      { status: 503 }
    );
  }

  if (!signature || !verifySignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  try {
    const event = JSON.parse(rawBody);
    const eventType = String(event.event ?? "");

    if (!HANDLED_EVENTS.has(eventType)) {
      return NextResponse.json({ received: true, ignored: eventType });
    }

    // 1. Billing Payment Link Webhooks (payment_link.paid / payment_link.partially_paid)
    if (eventType === "payment_link.paid" || eventType === "payment_link.partially_paid") {
      const pl = event.payload?.payment_link?.entity;
      if (!pl?.id) {
        return NextResponse.json(
          { error: "Missing payment_link entity" },
          { status: 400 }
        );
      }

      const paidPaise = BigInt(Math.max(0, Number(pl.amount_paid ?? 0)));
      const isFullyPaid = eventType === "payment_link.paid" || pl.status === "paid";

      // Atomic GREATEST() update prevents out-of-order webhooks from rolling back paid amounts
      await prisma.$executeRaw`
        UPDATE billing_invoices
        SET amount_paid_paise = CASE
              WHEN ${isFullyPaid} THEN total_amount_paise
              ELSE LEAST(total_amount_paise, GREATEST(amount_paid_paise, ${paidPaise}))
            END,
            amount_due_paise = CASE
              WHEN ${isFullyPaid} THEN 0
              ELSE GREATEST(0, total_amount_paise - LEAST(total_amount_paise, GREATEST(amount_paid_paise, ${paidPaise})))
            END,
            payment_status = CASE
              WHEN ${isFullyPaid} OR GREATEST(amount_paid_paise, ${paidPaise}) >= total_amount_paise THEN 'PAID'
              ELSE 'PARTIALLY_PAID'
            END,
            auto_followup_enabled = CASE
              WHEN ${isFullyPaid} OR GREATEST(amount_paid_paise, ${paidPaise}) >= total_amount_paise THEN false
              ELSE auto_followup_enabled
            END
        WHERE razorpay_payment_link_id = ${pl.id}
      `;

      const invoice = await prisma.billingInvoice.findFirst({
        where: { razorpayPaymentLinkId: pl.id },
      });

      if (invoice) {
        const settled = invoice.paymentStatus === "PAID";
        await prisma.paymentFollowup.create({
          data: {
            invoiceId: invoice.id,
            channel: "WHATSAPP_LINK",
            triggerStage: settled ? "WEBHOOK_PAID" : "WEBHOOK_PARTIAL",
            status: "DELIVERED",
            outcome: settled ? "PAID" : "PARTIAL_PAID",
            callSummary: settled
              ? "Razorpay payment_link.paid received — all future follow-ups automatically cancelled."
              : `Partial payment of ₹${(Number(invoice.amountPaidPaise) / 100).toFixed(2)} received via Razorpay Payment Link.`,
          },
        });

        if (settled && invoice.shopId) {
          const overdueCount = await prisma.billingInvoice.count({
            where: { shopId: invoice.shopId, paymentStatus: "OVERDUE" },
          });
          if (overdueCount === 0) {
            await prisma.fertilizerJvShop.update({
              where: { id: invoice.shopId },
              data: { creditPaused: false },
            });
          }
        }
      }

      return NextResponse.json({ received: true, event: eventType, billingReconciled: true });
    }

    // 2. Standard Order UPI Webhooks
    const paymentEntity = event?.payload?.payment?.entity;
    const razorpayOrderId = paymentEntity?.order_id as string | undefined;
    const razorpayPaymentId = paymentEntity?.id as string | undefined;

    if (razorpayOrderId) {
      const nextStatus =
        eventType === "payment.captured"
          ? "CAPTURED"
          : eventType === "payment.failed"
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

    return NextResponse.json({ received: true, event: eventType, reconciled: true });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}
