import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Meta WhatsApp Cloud API Webhook Verification (GET)
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  const expected = process.env.WHATSAPP_VERIFY_TOKEN || "sakthi_agri_verify";

  if (mode === "subscribe" && token === expected && challenge) {
    return new NextResponse(challenge, { status: 200 });
  }
  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

/**
 * Inbound WhatsApp Farmer Messages & Leaf-Photo Triage Escalations (POST)
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const phone = String(body.phoneWhatsapp || "9842200000")
      .replace(/\D/g, "")
      .slice(-10);
    const farmerName = String(body.farmerName || "WhatsApp Farmer");
    const crop = String(body.crop || "Coconut");
    const symptomText = String(
      body.symptomText ||
        body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]?.text?.body ||
        "Leaf spot / wilt photo submitted via WhatsApp"
    );
    const photoLabel = body.photoLabel ? String(body.photoLabel) : "wa-leaf-upload.jpg";
    const confidencePct = Number(body.confidencePct ?? 42);
    const severity =
      confidencePct < 55 ? "OUTBREAK" : String(body.severity || "HIGH");

    const ticketCode = `AI-ESC-${new Date().getFullYear()}-${Math.floor(
      100 + Math.random() * 900
    )}`;

    const created = await prisma.aiEscalation.create({
      data: {
        ticketCode,
        farmerName,
        phoneWhatsapp: phone,
        crop,
        symptomText,
        photoLabel,
        confidencePct,
        severity,
        status: "OPEN",
        recommendedSkus: ["SAC-BIO-004", "SAC-BIO-003"],
      },
    });

    return NextResponse.json({
      received: true,
      escalated: true,
      ticketCode: created.ticketCode,
    });
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
  }
}
