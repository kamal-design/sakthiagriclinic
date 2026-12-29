import { NextResponse } from "next/server";
import { EsgProposalSchema } from "@/lib/compliance";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = EsgProposalSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const proposalId = `ESG-${new Date().getFullYear()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    let persisted = false;
    try {
      await prisma.esgProposal.create({
        data: {
          proposalId,
          organizationName: parsed.data.organizationName,
          contactName: parsed.data.contactName,
          whatsappOrPhone: parsed.data.whatsappOrPhone,
          email: parsed.data.email,
          serviceFocus: parsed.data.serviceFocus,
          siteDistrict: parsed.data.siteDistrict,
          estimatedScale: parsed.data.estimatedScale,
        },
      });
      persisted = true;
    } catch {
      persisted = false;
    }

    return NextResponse.json({
      proposalId,
      status: "RECEIVED",
      persisted,
      serviceFocus: parsed.data.serviceFocus,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
