import { prisma } from "@/lib/prisma";
import { AiEscalationsClient } from "./AiEscalationsClient";

export const dynamic = "force-dynamic";

export default async function AdminAiEscalationsPage() {
  const rows = await prisma.aiEscalation.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <AiEscalationsClient initialRows={rows} />;
}
