import { prisma } from "@/lib/prisma";
import { ShopsClient } from "./ShopsClient";

export const dynamic = "force-dynamic";

export default async function AdminFertilizerShopsPage() {
  const shops = await prisma.fertilizerJvShop.findMany({
    orderBy: { shopCode: "asc" },
    include: {
      invoices: {
        where: { paymentStatus: { not: "PAID" } },
        select: { amountDuePaise: true },
      },
    },
  });

  return (
    <ShopsClient
      initialShops={shops.map((s) => ({
        id: s.id,
        shopCode: s.shopCode,
        shopName: s.shopName,
        ownerName: s.ownerName,
        phoneWhatsapp: s.phoneWhatsapp,
        district: s.district,
        address: s.address,
        gstin: s.gstin,
        fcoLicenseNo: s.fcoLicenseNo,
        jvType: s.jvType,
        jvMarginPct: s.jvMarginPct,
        creditLimitRupees: Number(s.creditLimitPaise) / 100,
        pendingBalanceRupees:
          s.invoices.reduce((sum, i) => sum + Number(i.amountDuePaise), 0) / 100,
        creditPaused: s.creditPaused,
      }))}
    />
  );
}
