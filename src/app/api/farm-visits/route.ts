import { NextResponse } from "next/server";
import { FarmVisitSchema } from "@/lib/compliance";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = FarmVisitSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const requestId = `FV-${new Date().getFullYear()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    return NextResponse.json({
      requestId,
      status: "REQUESTED",
      whatsappUtilityAlertQueued: parsed.data.whatsappOptIn,
      district: parsed.data.district,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
