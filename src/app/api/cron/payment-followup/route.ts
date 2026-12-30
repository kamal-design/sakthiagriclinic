import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type FollowUpStage = "BEFORE_DUE" | "DUE_TODAY" | "OVERDUE_2D" | "OVERDUE_7D";

function getIstHour(): number {
  return Number(
    new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "numeric",
      hour12: false,
    }).format(new Date())
  );
}

function isPoliteIstHour(): boolean {
  const istHour = getIstHour();
  return istHour >= 10 && istHour < 18;
}

async function sendWhatsAppUtilityLink(params: {
  phone: string;
  buyerName: string;
  invoiceNo: string;
  dueRupees: string;
  payUrl: string;
}): Promise<{ status: string; mode: string }> {
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;

  if (!phoneId || !accessToken) {
    return { status: "SENT", mode: "DEV_SIMULATED" };
  }

  const normalizedPhone = params.phone.replace(/^\+/, "");
  const to = normalizedPhone.startsWith("91") ? normalizedPhone : `91${normalizedPhone}`;

  const res = await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to,
      type: "template",
      template: {
        name: "sakthi_payment_due_utility",
        language: { code: "ta" },
        components: [
          {
            type: "body",
            parameters: [
              { type: "text", text: params.buyerName },
              { type: "text", text: params.dueRupees },
              { type: "text", text: params.invoiceNo },
              { type: "text", text: params.payUrl },
            ],
          },
        ],
      },
    }),
  });
  return { status: res.ok ? "SENT" : "FAILED", mode: "META_CLOUD_API" };
}

async function triggerSarvamVoiceCall(params: {
  phone: string;
  buyerName: string;
  invoiceNo: string;
  dueRupees: string;
  locale: string;
}): Promise<{ status: string; mode: string }> {
  const apiKey = process.env.SARVAM_API_KEY;
  const agentId = process.env.SARVAM_AGENT_ID;

  if (!apiKey || !agentId) {
    return { status: "SENT", mode: "DEV_SIMULATED" };
  }

  const toNumber = params.phone.startsWith("+") ? params.phone : `+91${params.phone}`;
  const res = await fetch("https://api.sarvam.ai/v1/voice-agents/calls", {
    method: "POST",
    headers: {
      "api-subscription-key": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      agent_id: agentId,
      to_number: toNumber,
      language_code: params.locale === "en" ? "en-IN" : "ta-IN",
      context: {
        buyer_name: params.buyerName,
        invoice_no: params.invoiceNo,
        amount_due_inr: params.dueRupees,
      },
    }),
  });
  return { status: res.ok ? "SENT" : "FAILED", mode: "SARVAM_VOICE_API" };
}

async function runPaymentFollowupCron(req: NextRequest, allowStaffSession: boolean) {
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  const session = allowStaffSession ? await getServerSession() : null;

  const isCronAuth = Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);
  const isStaffAuth = Boolean(
    session && (session.role === "SUPER_ADMIN" || session.role === "DISPATCHER")
  );

  if (!isCronAuth && !isStaffAuth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const force = req.nextUrl.searchParams.get("force") === "true";
  if (!force && !isPoliteIstHour()) {
    return NextResponse.json({
      skipped: "Outside 10 AM – 6 PM IST window",
      istHour: getIstHour(),
    });
  }

  // 1. Mark newly overdue invoices based on Asia/Kolkata date
  await prisma.$executeRaw`
    UPDATE billing_invoices
    SET payment_status = 'OVERDUE'
    WHERE payment_status IN ('PENDING', 'PARTIALLY_PAID')
      AND due_date::date < (NOW() AT TIME ZONE 'Asia/Kolkata')::date
  `;

  // 2. Fetch candidate invoices matching -3d, 0d, +2d..+6d, or +7d+ stages
  const invoices = await prisma.billingInvoice.findMany({
    where: {
      autoFollowupEnabled: true,
      paymentStatus: { in: ["PENDING", "PARTIALLY_PAID", "OVERDUE"] },
      amountDuePaise: { gt: BigInt(0) },
      razorpayPaymentLinkUrl: { not: null },
    },
    include: {
      shop: true,
      user: true,
    },
  });

  const nowIstDateMs = new Date(
    new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
  ).getTime();

  const processed: { invoiceNo: string; stage: FollowUpStage; channel: string; status: string }[] = [];

  for (const inv of invoices) {
    if (inv.promisedPayDate && inv.promisedPayDate.getTime() > nowIstDateMs) {
      continue;
    }

    const dueDateStr = inv.dueDate.toISOString().slice(0, 10);
    const dueMs = new Date(dueDateStr).getTime();
    const daysOverdue = Math.round((nowIstDateMs - dueMs) / 86400000);

    let stage: FollowUpStage | null = null;
    if (daysOverdue === -3) stage = "BEFORE_DUE";
    else if (daysOverdue === 0) stage = "DUE_TODAY";
    else if (daysOverdue >= 2 && daysOverdue < 7) stage = "OVERDUE_2D";
    else if (daysOverdue >= 7) stage = "OVERDUE_7D";

    if (!stage) continue;

    // Skip if this stage was already executed for this invoice
    const existing = await prisma.paymentFollowup.findFirst({
      where: { invoiceId: inv.id, triggerStage: stage },
      select: { id: true },
    });
    if (existing) continue;

    const buyerName = inv.shop?.ownerName || inv.user?.fullName || "Customer";
    const buyerPhone = inv.shop?.phoneWhatsapp || inv.user?.phoneWhatsapp || "9442253021";
    const locale = inv.user?.preferredLocale || "ta";
    const dueRupees = (Number(inv.amountDuePaise) / 100).toFixed(2);

    if (stage === "BEFORE_DUE" || stage === "DUE_TODAY") {
      const res = await sendWhatsAppUtilityLink({
        phone: buyerPhone,
        buyerName,
        invoiceNo: inv.invoiceNo,
        dueRupees,
        payUrl: inv.razorpayPaymentLinkUrl!,
      });
      await prisma.paymentFollowup.create({
        data: {
          invoiceId: inv.id,
          channel: "WHATSAPP_LINK",
          triggerStage: stage,
          status: res.status,
          outcome: "LINK_SENT",
          callSummary: `WhatsApp Utility reminder (${res.mode}) for ₹${dueRupees} (${inv.invoiceNo}).`,
        },
      });
      processed.push({ invoiceNo: inv.invoiceNo, stage, channel: "WHATSAPP_LINK", status: res.status });
    } else if (stage === "OVERDUE_2D") {
      const res = await triggerSarvamVoiceCall({
        phone: buyerPhone,
        buyerName,
        invoiceNo: inv.invoiceNo,
        dueRupees,
        locale,
      });
      await prisma.paymentFollowup.create({
        data: {
          invoiceId: inv.id,
          channel: "AI_VOICE_CALL",
          triggerStage: stage,
          status: res.status,
          outcome: "LINK_SENT",
          callSummary: `Sarvam AI ${locale === "en" ? "English" : "Tamil"} voice call (${res.mode}) for overdue ₹${dueRupees} (${inv.invoiceNo}).`,
        },
      });
      processed.push({ invoiceNo: inv.invoiceNo, stage, channel: "AI_VOICE_CALL", status: res.status });
    } else if (stage === "OVERDUE_7D") {
      await prisma.paymentFollowup.create({
        data: {
          invoiceId: inv.id,
          channel: "WHATSAPP_LINK",
          triggerStage: "OVERDUE_7D",
          status: "SENT",
          outcome: "REQUESTED_HUMAN",
          callSummary: `7+ days overdue (₹${dueRupees}). Shop credit paused & escalated to human manager callback.`,
        },
      });
      if (inv.shopId) {
        await prisma.fertilizerJvShop.update({
          where: { id: inv.shopId },
          data: { creditPaused: true },
        });
      }
      processed.push({ invoiceNo: inv.invoiceNo, stage: "OVERDUE_7D", channel: "WHATSAPP_LINK", status: "SENT" });
    }
  }

  return NextResponse.json({
    ok: true,
    istHour: getIstHour(),
    processedCount: processed.length,
    processed,
  });
}

// Vercel Cron invokes GET with Authorization: Bearer $CRON_SECRET
export async function GET(req: NextRequest) {
  return runPaymentFollowupCron(req, false);
}

// Admin Dashboard manual trigger invokes POST with staff session
export async function POST(req: NextRequest) {
  return runPaymentFollowupCron(req, true);
}
