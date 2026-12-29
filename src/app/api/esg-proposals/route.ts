import { NextResponse } from "next/server";
import { EsgProposalSchema } from "@/lib/compliance";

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

    return NextResponse.json({
      proposalId,
      status: "RECEIVED",
      serviceFocus: parsed.data.serviceFocus,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
