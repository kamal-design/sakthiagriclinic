import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildWhatsAppUrl } from "@/lib/config";

const CreateReportSchema = z.object({
  farmerId: z.string().uuid(),
  reportType: z.enum(["SOIL", "WATER"]),
  ph: z.number().min(0).max(14).nullable().optional(),
  ecDsM: z.number().min(0).max(30).nullable().optional(),
  organicCarbonPct: z.number().min(0).max(10).nullable().optional(),
  nitrogenKgHa: z.number().min(0).nullable().optional(),
  phosphorusKgHa: z.number().min(0).nullable().optional(),
  potassiumKgHa: z.number().min(0).nullable().optional(),
  zincPpm: z.number().min(0).nullable().optional(),
  boronPpm: z.number().min(0).nullable().optional(),
  waterTdsPpm: z.number().min(0).nullable().optional(),
  agronomistNotesEn: z.string().optional(),
  agronomistNotesTa: z.string().optional(),
  pdfUrl: z.string().optional(),
  publishNow: z.boolean().default(true),
});

function autoRecommendBioFirstSkus(d: z.infer<typeof CreateReportSchema>): string[] {
  const skus = new Set<string>();
  if (d.organicCarbonPct !== null && d.organicCarbonPct !== undefined && d.organicCarbonPct < 0.6) {
    skus.add("SAC-BIO-004"); // SAB VERMI TREAT
    skus.add("SAC-BIO-003"); // Neem Cake
  }
  if ((d.ph ?? 7) >= 8.2 || (d.ecDsM ?? 1) >= 2.0) {
    skus.add("SAC-MIN-001"); // Marine Gypsum RFQ
  }
  if ((d.boronPpm ?? 1) < 0.5) {
    skus.add("SAC-KIT-010"); // Coconut Vitality Micronutrient Kit
  }
  if (skus.size === 0) {
    skus.add("SAC-BIO-004");
  }
  return Array.from(skus);
}

export async function POST(req: Request) {
  const session = await getServerSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "LAB_TECH" && session.role !== "AGRONOMIST")) {
    return NextResponse.json({ error: "LAB_TECH or SUPER_ADMIN required" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = CreateReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid lab report data" }, { status: 400 });
    }

    const d = parsed.data;
    const sampleCode = `SAC-LAB-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const recommendedSkus = autoRecommendBioFirstSkus(d);

    const report = await prisma.soilWaterReport.create({
      data: {
        sampleCode,
        farmerId: d.farmerId,
        reportType: d.reportType,
        collectedAt: new Date(),
        status: d.publishNow ? "PUBLISHED" : "TESTING",
        ph: d.ph ?? null,
        ecDsM: d.ecDsM ?? null,
        organicCarbonPct: d.organicCarbonPct ?? null,
        nitrogenKgHa: d.nitrogenKgHa ?? null,
        phosphorusKgHa: d.phosphorusKgHa ?? null,
        potassiumKgHa: d.potassiumKgHa ?? null,
        extraMetricsJson: {
          zincPpm: d.zincPpm ?? null,
          boronPpm: d.boronPpm ?? null,
          waterTdsPpm: d.waterTdsPpm ?? null,
        },
        agronomistNotesEn: d.agronomistNotesEn || "Balanced Bio-First correction advised.",
        agronomistNotesTa: d.agronomistNotesTa || "மண் வளத்தை சமநிலைப்படுத்த உயிர் உரங்கள் பரிந்துரைக்கப்படுகின்றன.",
        recommendedSkus,
        pdfUrl: d.pdfUrl || null,
        publishedById: d.publishNow ? session.userId : null,
        publishedAt: d.publishNow ? new Date() : null,
      },
      include: { farmer: true },
    });

    await prisma.adminAuditLog.create({
      data: {
        actorId: session.userId,
        action: d.publishNow ? "REPORT_PUBLISHED" : "REPORT_CREATED",
        entityType: "SoilWaterReport",
        entityId: report.sampleCode,
        diffJson: { recommendedSkus, status: report.status },
      },
    });

    const waAlert = buildWhatsAppUrl(
      `Vanakkam ${report.farmer.fullName}, your Sakthi Agri Clinic ${report.reportType} report (${report.sampleCode}) is ready! View Green/Amber/Red health card & recommended bio-inputs at /my-farm.`
    );

    return NextResponse.json({ report, whatsappUtilityAlertUrl: waAlert });
  } catch {
    return NextResponse.json({ error: "Failed to save lab report" }, { status: 500 });
  }
}
