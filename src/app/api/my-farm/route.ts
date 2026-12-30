import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * Farmer-scoped My Farm endpoint executing inside a PostgreSQL RLS transaction.
 */
export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe(
        `SELECT set_config('app.current_user_id', $1, true), set_config('app.current_user_role', $2, true), set_config('app.current_user_phone', $3, true)`,
        session.userId,
        session.role,
        session.phoneWhatsapp
      );

      const reports = await tx.soilWaterReport.findMany({
        where: { farmerId: session.userId, status: "PUBLISHED" },
        orderBy: { collectedAt: "desc" },
      });

      const orders = await tx.order.findMany({
        where: { buyerWhatsapp: session.phoneWhatsapp },
        orderBy: { createdAt: "desc" },
        include: {
          items: {
            include: {
              product: { select: { sku: true, nameEn: true, nameTa: true, slug: true } },
            },
          },
        },
      });

      const visits = await tx.farmVisit.findMany({
        where: { whatsappNumber: session.phoneWhatsapp },
        orderBy: { createdAt: "desc" },
      });

      return { reports, orders, visits };
    });

    return NextResponse.json({ user: session, ...data });
  } catch {
    return NextResponse.json({ error: "Database lookup failed" }, { status: 500 });
  }
}
