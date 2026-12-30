import { prisma } from "@/lib/prisma";
import { ShopStocksMatrixClient } from "./ShopStocksMatrixClient";

export const dynamic = "force-dynamic";

export default async function AdminFertilizerShopStocksPage() {
  const [wholesale, shops, shopStocks] = await Promise.all([
    prisma.wholesaleFertilizerStock.findMany({
      include: { product: { select: { sku: true, nameEn: true } } },
      orderBy: { product: { sku: "asc" } },
    }),
    prisma.fertilizerJvShop.findMany({
      where: { isActive: true },
      orderBy: { shopCode: "asc" },
    }),
    prisma.shopFertilizerStock.findMany(),
  ]);

  return (
    <ShopStocksMatrixClient
      wholesaleRows={wholesale.map((w) => ({
        id: w.id,
        productId: w.productId,
        sku: w.product.sku,
        nameEn: w.product.nameEn,
        batchNo: w.batchNo,
        availableWholesaleQty: w.availableWholesaleQty,
      }))}
      shops={shops.map((s) => ({
        id: s.id,
        shopCode: s.shopCode,
        shopName: s.shopName,
        creditPaused: s.creditPaused,
      }))}
      shopStocks={shopStocks.map((c) => ({
        id: c.id,
        shopId: c.shopId,
        productId: c.productId,
        batchNo: c.batchNo,
        availableQty: c.availableQty,
        reorderLevel: c.reorderLevel,
      }))}
    />
  );
}
