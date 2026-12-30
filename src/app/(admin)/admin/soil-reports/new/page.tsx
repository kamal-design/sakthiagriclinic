import { prisma } from "@/lib/prisma";
import { NewSoilReportClient } from "./NewSoilReportClient";

export const dynamic = "force-dynamic";

export default async function AdminNewSoilReportPage({
  searchParams,
}: {
  searchParams: Promise<{ farmerId?: string }>;
}) {
  const sp = await searchParams;
  const farmers = await prisma.user.findMany({
    where: { role: "FARMER" },
    select: { id: true, fullName: true, phoneWhatsapp: true, district: true },
    orderBy: { fullName: "asc" },
  });

  return <NewSoilReportClient farmers={farmers} defaultFarmerId={sp.farmerId} />;
}
