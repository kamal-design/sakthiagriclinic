import { NextResponse } from "next/server";
import { FarmVisitSchema } from "@/lib/compliance";
import { prisma } from "@/lib/prisma";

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

    let persisted = false;
    try {
      await prisma.farmVisit.create({
        data: {
          requestId,
          fullName: parsed.data.fullName,
          whatsappNumber: parsed.data.whatsappNumber,
          email: parsed.data.email || null,
          pincode: parsed.data.pincode,
          district: parsed.data.district,
          gpsLat: parsed.data.gpsLat ?? null,
          gpsLng: parsed.data.gpsLng ?? null,
          totalArea: parsed.data.totalArea,
          areaUnit: parsed.data.areaUnit,
          cropAllocationsJson: parsed.data.cropAllocations,
          preferredDate: parsed.data.preferredDate,
          whatsappOptIn: parsed.data.whatsappOptIn,
        },
      });
      persisted = true;
    } catch {
      // Resilient fallback when DB is unreachable during offline/static preview
      persisted = false;
    }

    return NextResponse.json({
      requestId,
      status: "REQUESTED",
      persisted,
      whatsappUtilityAlertQueued: parsed.data.whatsappOptIn,
      district: parsed.data.district,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
