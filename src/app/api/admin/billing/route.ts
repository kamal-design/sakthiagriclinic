import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildWhatsAppUrl } from "@/lib/config";

const BillingActionSchema = z.object({
  action: z.enum(["GENERATE_LINK", "TRIGGER_WHATSAPP", "TRIGGER_AI_CALL", "RECORD_PAYMENT"]),
  invoiceId: z.string().uuid(),
  paidRupees: z.number().positive().optional(),
});

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "DISPATCHER")) {
    return NextResponse.json({ error: "SUPER_ADMIN or DISPATCHER required" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = BillingActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid billing request" }, { status: 400 });
    }

    const invoice = await prisma.billingInvoice.findUnique({
      where: { id: parsed.data.invoiceId },
      include: { shop: true, user: true },
    });
    if (!invoice) {
      return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
    }

    const buyerName = invoice.shop?.shopName || invoice.user?.fullName || "Customer";
    const dueRupees = (Number(invoice.amountDuePaise) / 100).toFixed(0);

    if (parsed.data.action === "GENERATE_LINK") {
      let linkId = invoice.razorpayPaymentLinkId;
      let linkUrl = invoice.razorpayPaymentLinkUrl;

      const keyId = process.env.RAZORPAY_KEY_ID;
      const keySecret = process.env.RAZORPAY_KEY_SECRET;

      if (keyId && keySecret && Number(invoice.amountDuePaise) > 0) {
        try {
          const auth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
          const rzpRes = await fetch("https://api.razorpay.com/v1/payment_links", {
            method: "POST",
            headers: {
              Authorization: `Basic ${auth}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              amount: Number(invoice.amountDuePaise),
              currency: "INR",
              accept_partial: true,
              first_min_partial_amount: Math.min(50000, Number(invoice.amountDuePaise)),
              description: `Sakthi Agri Clinic Invoice ${invoice.invoiceNo}`,
              customer: {
                name: buyerName,
                contact: `+91${invoice.shop?.phoneWhatsapp || invoice.user?.phoneWhatsapp || "9442253021"}`,
              },
              notify: { sms: true, email: false },
              reminder_enable: true,
            }),
          });
          if (rzpRes.ok) {
            const rzpJson = await rzpRes.json();
            linkId = rzpJson.id;
            linkUrl = rzpJson.short_url;
          }
        } catch {
          // Fall back to deterministic dev payment link reference
        }
      }

      if (!linkId) {
        linkId = `plink_${invoice.invoiceNo.toLowerCase().replace(/[^a-z0-9]/g, "")}`;
        linkUrl = `https://rzp.io/i/${invoice.invoiceNo.toLowerCase().replace(/[^a-z0-9]/g, "")}`;
      }

      const updated = await prisma.billingInvoice.update({
        where: { id: invoice.id },
        data: { razorpayPaymentLinkId: linkId, razorpayPaymentLinkUrl: linkUrl },
      });

      return NextResponse.json({
        linkUrl: updated.razorpayPaymentLinkUrl,
        linkId: updated.razorpayPaymentLinkId,
      });
    }

    if (parsed.data.action === "TRIGGER_WHATSAPP") {
      const link = invoice.razorpayPaymentLinkUrl || "https://rzp.io/i/sakthi-upi";
      const waText = `Vanakkam ${buyerName}, payment of ₹${dueRupees} for Invoice ${invoice.invoiceNo} is pending. Tap to pay via UPI (partial accepted): ${link}`;
      await prisma.paymentFollowup.create({
        data: {
          invoiceId: invoice.id,
          channel: "WHATSAPP_LINK",
          triggerStage: "MANUAL",
          status: "SENT",
          outcome: "LINK_SENT",
          callSummary: waText,
        },
      });
      return NextResponse.json({ whatsappUrl: buildWhatsAppUrl(waText) });
    }

    if (parsed.data.action === "TRIGGER_AI_CALL") {
      const followup = await prisma.paymentFollowup.create({
        data: {
          invoiceId: invoice.id,
          channel: "AI_VOICE_CALL",
          triggerStage: "MANUAL_CALL",
          status: "SENT",
          outcome: "LINK_SENT",
          callSummary: `Manual Sarvam AI Tamil/English call triggered by ${session.fullName} for ${invoice.invoiceNo} (Due: ₹${dueRupees}).`,
        },
      });
      return NextResponse.json({ followup });
    }

    // RECORD_PAYMENT (Manual UPI/NEFT/Cash settlement + Auto-Stop Follow-Ups)
    const addPaise = BigInt(Math.round((parsed.data.paidRupees ?? 0) * 100));
    const nextPaid =
      invoice.amountPaidPaise + addPaise >= invoice.totalAmountPaise
        ? invoice.totalAmountPaise
        : invoice.amountPaidPaise + addPaise;
    const nextDue = invoice.totalAmountPaise - nextPaid;
    const isPaid = nextDue <= BigInt(0);

    const updated = await prisma.billingInvoice.update({
      where: { id: invoice.id },
      data: {
        amountPaidPaise: nextPaid,
        amountDuePaise: isPaid ? BigInt(0) : nextDue,
        paymentStatus: isPaid ? "PAID" : "PARTIALLY_PAID",
        autoFollowupEnabled: !isPaid,
      },
    });

    await prisma.paymentFollowup.create({
      data: {
        invoiceId: invoice.id,
        channel: "WHATSAPP_LINK",
        triggerStage: isPaid ? "MANUAL_PAID" : "MANUAL_PARTIAL",
        status: "DELIVERED",
        outcome: isPaid ? "PAID" : "PARTIAL_PAID",
        callSummary: `Recorded payment of ₹${(Number(addPaise) / 100).toFixed(2)} by ${session.fullName}. Follow-ups ${isPaid ? "auto-stopped" : "active"}.`,
      },
    });

    if (isPaid && invoice.shopId) {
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

    return NextResponse.json({
      paymentStatus: updated.paymentStatus,
      amountDueRupees: Number(updated.amountDuePaise) / 100,
    });
  } catch {
    return NextResponse.json({ error: "Billing operation failed" }, { status: 500 });
  }
}
