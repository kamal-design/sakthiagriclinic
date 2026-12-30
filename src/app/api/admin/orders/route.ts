import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildWhatsAppUrl } from "@/lib/config";

const DispatchSchema = z.object({
  orderId: z.string().min(2),
  dispatchStatus: z.enum(["AWAITING_DISPATCH", "PACKED", "DISPATCHED", "DELIVERED"]),
  carrierName: z.string().min(2).max(120).optional(),
  trackingNumber: z.string().min(2).max(120).optional(),
});

export async function PATCH(req: Request) {
  const session = await getServerSession();
  if (!session || (session.role !== "SUPER_ADMIN" && session.role !== "DISPATCHER")) {
    return NextResponse.json({ error: "SUPER_ADMIN or DISPATCHER required" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const parsed = DispatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid dispatch fields" }, { status: 400 });
    }

    const d = parsed.data;
    const updated = await prisma.order.update({
      where: { id: d.orderId },
      data: {
        dispatchStatus: d.dispatchStatus,
        ...(d.carrierName ? { carrierName: d.carrierName } : {}),
        ...(d.trackingNumber ? { trackingNumber: d.trackingNumber } : {}),
        ...(d.dispatchStatus === "DISPATCHED" ? { dispatchedAt: new Date() } : {}),
      },
    });

    await prisma.adminAuditLog.create({
      data: {
        actorId: session.userId,
        action: "ORDER_DISPATCHED",
        entityType: "Order",
        entityId: updated.id,
        diffJson: {
          dispatchStatus: updated.dispatchStatus,
          carrierName: updated.carrierName,
          trackingNumber: updated.trackingNumber,
        },
      },
    });

    const utilityAlertText = `Vanakkam ${updated.buyerName}, your Sakthi Agri Clinic order ${updated.id} is ${updated.dispatchStatus} via ${updated.carrierName || updated.shippingClass}. Tracking: ${updated.trackingNumber || "Karamadai Counter"}.`;

    return NextResponse.json({
      order: updated,
      whatsappUtilityAlertUrl: buildWhatsAppUrl(utilityAlertText),
    });
  } catch {
    return NextResponse.json({ error: "Dispatch update failed" }, { status: 500 });
  }
}
