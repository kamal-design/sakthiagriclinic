import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildWhatsAppUrl } from "@/lib/config";

const EscalationPatchSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["OPEN", "REVIEWED", "WHATSAPP_REPLIED"]),
  agronomistReply: z.string().min(4),
  recommendedSkus: z.array(z.string()).default([]),
});

export async function PATCH(req: Request) {
  const session = await getServerSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "AGRONOMIST")) {
    return NextResponse.json({ error: "AGRONOMIST or SUPER_ADMIN required" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = EscalationPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid escalation update" }, { status: 400 });
    }

    const updated = await prisma.aiEscalation.update({
      where: { id: parsed.data.id },
      data: {
        status: parsed.data.status,
        agronomistReply: parsed.data.agronomistReply,
        recommendedSkus: parsed.data.recommendedSkus,
      },
    });

    await prisma.adminAuditLog.create({
      data: {
        actorId: session.userId,
        action: "AI_ESCALATION_REPLIED",
        entityType: "AiEscalation",
        entityId: updated.ticketCode,
        diffJson: { status: updated.status },
      },
    });

    return NextResponse.json({
      escalation: updated,
      whatsappReplyUrl: buildWhatsAppUrl(
        `Vanakkam ${updated.farmerName} (${updated.ticketCode}), Agronomist reply for ${updated.crop}: ${updated.agronomistReply}`
      ),
    });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
