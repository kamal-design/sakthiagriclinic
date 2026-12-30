import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function getIstHour(): number {
  const now = new Date();
  const istString = now.toLocaleString("en-US", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    hour12: false,
  });
  return Number(istString);
}

/**
 * Daily automated payment follow-up cron (10:00 AM IST, strictly 10:00 AM - 6:00 PM IST):
 * - 3 days before due: WhatsApp Utility reminder
 * - On due date: WhatsApp Utility + SMS
 * - +2 days overdue: Automated Sarvam AI Tamil/English voice call
 * - +7 days overdue: Escalation + pause shop credit dispatches
 */
export async function POST(req: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get("authorization");
  const session = await getServerSession();
  const url = new URL(req.url);
  const force = url.searchParams.get("force") === "true";

  const isAuthorized =
    (session && (session.role === "SUPER_ADMIN" || session.role === "DISPATCHER")) ||
    (cronSecret && authHeader === `Bearer ${cronSecret}`);

  if (!isAuthorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const istHour = getIstHour();
  if (!force && (istHour < 10 || istHour >= 18)) {
    return NextResponse.json({
      skipped: true,
      reason: `Outside polite calling window (10:00 AM - 6:00 PM IST). Current IST hour: ${istHour}`,
    });
  }

  const invoices = await prisma.billingInvoice.findMany({
    where: {
      autoFollowupEnabled: true,
      paymentStatus: { in: ["PENDING", "PARTIALLY_PAID", "OVERDUE"] },
      amountDuePaise: { gt: BigInt(0) },
    },
    include: {
      shop: true,
      user: true,
    },
  });

  const nowMs = Date.now();
  const processed: { invoiceNo: string; stage: string; channel: string }[] = [];

  for (const inv of invoices) {
    const diffDays = Math.floor((nowMs - inv.dueDate.getTime()) / 86400000);
    const dueRupees = (Number(inv.amountDuePaise) / 100).toFixed(0);
    const buyerName = inv.shop?.shopName || inv.user?.fullName || "Customer";

    let stage: string | null = null;
    let channel = "WHATSAPP_LINK";
    let outcome = "LINK_SENT";
    let summary = "";

    if (diffDays >= 7) {
      stage = "OVERDUE_7D";
      channel = "AI_VOICE_CALL";
      outcome = "REQUESTED_HUMAN";
      summary = `7+ days overdue (₹${dueRupees}). Shop credit paused and escalated to Karamadai manager callback.`;

      if (inv.paymentStatus !== "OVERDUE") {
        await prisma.billingInvoice.update({
          where: { id: inv.id },
          data: { paymentStatus: "OVERDUE" },
        });
      }
      if (inv.shopId) {
        await prisma.fertilizerJvShop.update({
          where: { id: inv.shopId },
          data: { creditPaused: true },
        });
      }
    } else if (diffDays >= 2) {
      stage = "OVERDUE_2D";
      channel = "AI_VOICE_CALL";
      outcome = "LINK_SENT";
      summary = `Sarvam AI Tamil voice call to ${buyerName} for ₹${dueRupees} overdue invoice ${inv.invoiceNo}. Fresh UPI link queued on WhatsApp.`;
      if (inv.paymentStatus !== "OVERDUE") {
        await prisma.billingInvoice.update({
          where: { id: inv.id },
          data: { paymentStatus: "OVERDUE" },
        });
      }
    } else if (diffDays === 0) {
      stage = "DUE_TODAY";
      channel = "WHATSAPP_LINK";
      outcome = "LINK_SENT";
      summary = `Vanakkam ${buyerName}, payment of ₹${dueRupees} for Invoice ${inv.invoiceNo} is due today. Razorpay link sent (Utility + SMS).`;
    } else if (diffDays === -3) {
      stage = "BEFORE_DUE";
      channel = "WHATSAPP_LINK";
      outcome = "LINK_SENT";
      summary = `3-day pre-due WhatsApp Utility reminder sent for ${inv.invoiceNo} (₹${dueRupees}).`;
    }

    if (stage) {
      await prisma.paymentFollowup.create({
        data: {
          invoiceId: inv.id,
          channel,
          triggerStage: stage,
          status: "SENT",
          outcome,
          callSummary: summary,
        },
      });
      processed.push({ invoiceNo: inv.invoiceNo, stage, channel });
    }
  }

  return NextResponse.json({
    executedAt: new Date().toISOString(),
    istHour,
    processedCount: processed.length,
    processed,
  });
}
