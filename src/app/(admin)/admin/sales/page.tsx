import { prisma } from "@/lib/prisma";
import { SalesClient } from "./SalesClient";

export const dynamic = "force-dynamic";

export default async function AdminSalesPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });

  const rows = orders.map((o) => ({
    id: o.id,
    paymentStatus: o.paymentStatus,
    dispatchStatus: o.dispatchStatus,
    shippingClass: o.shippingClass,
    carrierName: o.carrierName,
    trackingNumber: o.trackingNumber,
    buyerName: o.buyerName,
    buyerWhatsapp: o.buyerWhatsapp,
    buyerGstin: o.buyerGstin,
    deliveryState: o.deliveryState,
    createdAt: o.createdAt.toISOString(),
    totalRupees:
      o.items.reduce(
        (s, i) => s + i.lineTaxablePaise + i.cgstPaise + i.sgstPaise + i.igstPaise,
        0
      ) / 100,
  }));

  return <SalesClient initialOrders={rows} />;
}
