import { prisma } from "@/lib/prisma";
import { BillingClient } from "./BillingClient";

export const dynamic = "force-dynamic";

export default async function AdminBillingPage() {
  const invoices = await prisma.billingInvoice.findMany({
    orderBy: { dueDate: "asc" },
    include: { shop: true, user: true },
  });

  const nowMs = Date.now();
  const rows = invoices.map((inv) => ({
    id: inv.id,
    invoiceNo: inv.invoiceNo,
    buyerType: inv.buyerType,
    buyerName: inv.shop?.shopName || inv.user?.fullName || "Customer",
    buyerPhone: inv.shop?.phoneWhatsapp || inv.user?.phoneWhatsapp || "—",
    totalRupees: Number(inv.totalAmountPaise) / 100,
    paidRupees: Number(inv.amountPaidPaise) / 100,
    dueRupees: Number(inv.amountDuePaise) / 100,
    paymentStatus: inv.paymentStatus,
    dueDate: inv.dueDate.toISOString(),
    daysPastDue: Math.floor((nowMs - inv.dueDate.getTime()) / 86400000),
    razorpayPaymentLinkUrl: inv.razorpayPaymentLinkUrl,
    autoFollowupEnabled: inv.autoFollowupEnabled,
    creditPaused: Boolean(inv.shop?.creditPaused),
  }));

  return <BillingClient initialInvoices={rows} />;
}
