import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PatchBookingSchema = z.object({
  kind: z.enum(["NURSERY", "ESG"]),
  id: z.string().min(1),
  status: z.string().min(2),
  notes: z.string().optional(),
});

export async function PATCH(req: Request) {
  const session = await getServerSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "DISPATCHER")) {
    return NextResponse.json({ error: "SUPER_ADMIN or DISPATCHER required" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = PatchBookingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request" }, { status: 400 });
    }

    if (parsed.data.kind === "NURSERY") {
      const booking = await prisma.nurseryBooking.update({
        where: { id: parsed.data.id },
        data: {
          status: parsed.data.status,
          ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
        },
      });
      await prisma.adminAuditLog.create({
        data: {
          actorId: session.userId,
          action: "NURSERY_BOOKING_UPDATED",
          entityType: "NurseryBooking",
          entityId: booking.bookingRef,
          diffJson: { status: booking.status },
        },
      });
      return NextResponse.json({ booking });
    }

    if (session.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "SUPER_ADMIN required for ESG quotes" }, { status: 403 });
    }

    const esg = await prisma.esgProposal.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status },
    });
    await prisma.adminAuditLog.create({
      data: {
        actorId: session.userId,
        action: "ESG_PROPOSAL_UPDATED",
        entityType: "EsgProposal",
        entityId: esg.proposalId,
        diffJson: { status: esg.status },
      },
    });
    return NextResponse.json({ esg });
  } catch {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}
