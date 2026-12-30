import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildWhatsAppUrl } from "@/lib/config";

const VisitUpdateSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["NEW", "CONFIRMED", "ASSIGNED", "VISITED", "COMPLETED"]),
  assignedCorridor: z.string().optional(),
  assignedAgronomist: z.string().optional(),
  agronomistNotes: z.string().optional(),
  prescriptionSkus: z.array(z.string()).optional(),
});

export async function PATCH(req: Request) {
  const session = await getServerSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "AGRONOMIST")) {
    return NextResponse.json({ error: "AGRONOMIST or SUPER_ADMIN required" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = VisitUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid visit update" }, { status: 400 });
    }

    const d = parsed.data;
    const updated = await prisma.farmVisit.update({
      where: { id: d.id },
      data: {
        status: d.status,
        ...(d.assignedCorridor !== undefined ? { assignedCorridor: d.assignedCorridor } : {}),
        ...(d.assignedAgronomist !== undefined ? { assignedAgronomist: d.assignedAgronomist } : {}),
        ...(d.agronomistNotes !== undefined ? { agronomistNotes: d.agronomistNotes } : {}),
        ...(d.prescriptionSkus !== undefined ? { prescriptionSkus: d.prescriptionSkus } : {}),
      },
    });

    await prisma.adminAuditLog.create({
      data: {
        actorId: session.userId,
        action: "FARM_VISIT_UPDATED",
        entityType: "FarmVisit",
        entityId: updated.requestId,
        diffJson: { status: updated.status, assignedCorridor: updated.assignedCorridor },
      },
    });

    const prescriptionLink = `/shop?q=${encodeURIComponent(updated.prescriptionSkus[0] || "Coconut")}`;
    const customCartWaUrl = buildWhatsAppUrl(
      `Vanakkam ${updated.fullName}, post-visit prescription for ${updated.requestId}: ${updated.agronomistNotes || "Follow Bio-First dosage."} Recommended SKUs: ${updated.prescriptionSkus.join(", ") || "SAC-BIO-004"}. Order directly: https://www.sakthiagriclinic.com${prescriptionLink}`
    );

    return NextResponse.json({ visit: updated, customCartWaUrl });
  } catch {
    return NextResponse.json({ error: "Failed to update farm visit" }, { status: 500 });
  }
}
