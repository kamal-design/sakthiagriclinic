import crypto from "crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const HANDLED_EVENTS = new Set([
  "payment.captured",
  "payment.failed",
  "refund.processed",
  "payment_link.paid",
  "payment_link.partially_paid",
]);

/**
 * Asynchronous Razorpay webhook reconciler:
 * - Reconciles D2C UPI orders (payment.captured / payment.failed / refund.processed)
 * - Auto-updates BillingInvoices & immediately cancels future follow-ups on payment_link.paid / partially_paid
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

    // 1. Handle Billing Payment Link Webhooks (payment_link.paid / partially_paid)
    if (event === "payment_link.paid" || event === "payment_link.partially_paid") {
      const plink = payload?.payload?.payment_link?.entity;
      const plinkId = plink?.id as string | undefined;
      const amountPaidPaise = BigInt(plink?.amount_paid ?? 0);

      if (plinkId) {
        const invoice = await prisma.billingInvoice.findFirst({
          where: { razorpayPaymentLinkId: plinkId },
        });
        if (invoice) {
          const nextPaid =
            event === "payment_link.paid"
              ? invoice.totalAmountPaise
              : amountPaidPaise > invoice.totalAmountPaise
              ? invoice.totalAmountPaise
              : amountPaidPaise;
          const nextDue = invoice.totalAmountPaise - nextPaid;
          const isFullyPaid = nextDue <= BigInt(0);

          await prisma.billingInvoice.update({
            where: { id: invoice.id },
            data: {
              amountPaidPaise: nextPaid,
              amountDuePaise: isFullyPaid ? BigInt(0) : nextDue,
              paymentStatus: isFullyPaid ? "PAID" : "PARTIALLY_PAID",
              // Auto-stop future follow-ups once paid
              autoFollowupEnabled: !isFullyPaid,
            },
          });

          await prisma.paymentFollowup.create({
            data: {
              invoiceId: invoice.id,
              channel: "WHATSAPP_LINK",
              triggerStage: isFullyPaid ? "WEBHOOK_PAID" : "WEBHOOK_PARTIAL",
              status: "DELIVERED",
              outcome: isFullyPaid ? "PAID" : "PARTIAL_PAID",
              callSummary: isFullyPaid
                ? "Razorpay payment_link.paid received — all future follow-ups automatically cancelled."
                : `Partial payment of ₹${(Number(nextPaid) / 100).toFixed(2)} received via Razorpay Payment Link.`,
            },
          });

          // If this JV shop now has zero overdue invoices, unpause credit
          if (isFullyPaid && invoice.shopId) {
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
      }

      return NextResponse.json({ received: true, event, billingReconciled: true });
    }

    // 2. Handle Standard Order UPI Webhooks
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
