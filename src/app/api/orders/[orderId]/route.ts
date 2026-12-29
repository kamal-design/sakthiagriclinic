import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: Request,
  context: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await context.params;
  const cleanId = orderId.trim().toUpperCase();

  try {
    if (cleanId.startsWith("FV-")) {
      const visit = await prisma.farmVisit.findUnique({
        where: { requestId: cleanId },
        select: {
          requestId: true,
          district: true,
          preferredDate: true,
          status: true,
          createdAt: true,
        },
      });
      if (!visit) {
        return NextResponse.json({ found: false }, { status: 404 });
      }
      return NextResponse.json({ found: true, kind: "FARM_VISIT", record: visit });
    }

    if (cleanId.startsWith("ESG-")) {
      const esg = await prisma.esgProposal.findUnique({
        where: { proposalId: cleanId },
        select: {
          proposalId: true,
          organizationName: true,
          serviceFocus: true,
          siteDistrict: true,
          status: true,
          createdAt: true,
        },
      });
      if (!esg) {
        return NextResponse.json({ found: false }, { status: 404 });
      }
      return NextResponse.json({ found: true, kind: "ESG_PROPOSAL", record: esg });
    }

    const order = await prisma.order.findUnique({
      where: { id: cleanId },
      select: {
        id: true,
        paymentStatus: true,
        deliveryState: true,
        createdAt: true,
        items: {
          select: {
            quantity: true,
            lineHsn: true,
            lineTaxablePaise: true,
            cgstPaise: true,
            sgstPaise: true,
            igstPaise: true,
          },
        },
      },
    });
    if (!order) {
      return NextResponse.json({ found: false }, { status: 404 });
    }
    return NextResponse.json({ found: true, kind: "ORDER", record: order });
  } catch {
    return NextResponse.json(
      { found: false, error: "Lookup unavailable" },
      { status: 503 }
    );
  }
}
