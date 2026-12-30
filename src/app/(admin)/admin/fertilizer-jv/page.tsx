import { prisma } from "@/lib/prisma";
import { WholesaleClient } from "./WholesaleClient";

export const dynamic = "force-dynamic";

export default async function AdminFertilizerJvPage() {
  const [stocks, products] = await Promise.all([
    prisma.wholesaleFertilizerStock.findMany({
      include: { product: { select: { sku: true, nameEn: true } } },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.product.findMany({
      select: { id: true, sku: true, nameEn: true },
      orderBy: { sku: "asc" },
    }),
  ]);

  return (
    <WholesaleClient
      initialStocks={stocks.map((s) => ({
        id: s.id,
        productId: s.productId,
        sku: s.product.sku,
        nameEn: s.product.nameEn,
        batchNo: s.batchNo,
        unitType: s.unitType,
        totalReceivedQty: s.totalReceivedQty,
        availableWholesaleQty: s.availableWholesaleQty,
        wholesaleRateRupees: Number(s.wholesaleRatePaise) / 100,
        expiryDate: s.expiryDate ? s.expiryDate.toISOString() : null,
      }))}
      products={products}
    />
  );
}
