import { prisma } from "@/lib/prisma";
import { FarmVisitsClient } from "./FarmVisitsClient";

export const dynamic = "force-dynamic";

export default async function AdminFarmVisitsPage() {
  const visits = await prisma.farmVisit.findMany({
    orderBy: { createdAt: "desc" },
  });

  return <FarmVisitsClient initialVisits={visits} />;
}
