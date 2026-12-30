import Link from "next/link";
import { AlertTriangle, CalendarCheck, FlaskConical, IndianRupee, Sprout } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatINR } from "@/lib/config";

export const dynamic = "force-dynamic";

export default async function AdminExecutiveOverview({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string }>;
}) {
  const sp = await searchParams;

  const [
    orders,
    pendingVisitsCount,
    openEscalationsCount,
    pendingLabCount,
    nurseryRows,
    recentLogs,
    products,
    pendingInvoices,
    lowShopStocks,
  ] = await Promise.all([
    prisma.order.findMany({ include: { items: true } }),
    prisma.farmVisit.count({ where: { status: { in: ["NEW", "CONFIRMED", "ASSIGNED"] } } }),
    prisma.aiEscalation.count({ where: { status: "OPEN" } }),
    prisma.soilWaterReport.count({ where: { status: { in: ["RECEIVED", "TESTING"] } } }),
    prisma.nurseryInventory.findMany(),
    prisma.adminAuditLog.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { actor: { select: { fullName: true, role: true } } },
    }),
    prisma.product.findMany(),
    prisma.billingInvoice.findMany({
      where: { paymentStatus: { not: "PAID" } },
      select: { amountDuePaise: true, paymentStatus: true },
    }),
    prisma.shopFertilizerStock.findMany({
      where: { availableQty: { lt: 20 } },
      include: { shop: { select: { shopCode: true } }, product: { select: { sku: true } } },
    }),
  ]);

  const receivablesRupees =
    pendingInvoices.reduce((s, i) => s + Number(i.amountDuePaise), 0) / 100;
  const overdueInvoicesCount = pendingInvoices.filter(
    (i) => i.paymentStatus === "OVERDUE"
  ).length;

  const totalRevenuePaise = orders.reduce(
    (sum, o) =>
      sum +
      o.items.reduce(
        (s, i) => s + i.lineTaxablePaise + i.cgstPaise + i.sgstPaise + i.igstPaise,
        0
      ),
    0
  );
  const awaitingDispatch = orders.filter((o) => o.dispatchStatus === "AWAITING_DISPATCH").length;
  const failedUpi = orders.filter((o) => o.paymentStatus === "FAILED").length;
  const totalSaplingsReady = nurseryRows.reduce((s, n) => s + n.availableQty, 0);
  const complianceLockedCount = products.filter((p) => p.checkoutMode === "OFFLINE_RESTRICTED").length;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">
            Karamadai Executive Overview
          </h1>
          <p className="text-sm text-ink-soft">
            Single-app operational command center across sales, soil lab, farm visits, nursery, and AI escalations.
          </p>
        </div>
        <a
          href="/api/admin/export-gstr1"
          className="pressable inline-flex min-h-11 items-center rounded-lg bg-canopy px-4 text-sm font-bold text-white hover:bg-forest"
        >
          Export Monthly GSTR-1 CSV
        </a>
      </header>

      {sp.denied === "1" && (
        <div className="rounded-xl border border-danger bg-red-tint p-4 text-sm font-bold text-danger">
          Access restricted: your current staff role does not have permission for that section.
        </div>
      )}

      {/* 4 Morning Action Counters */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Link href="/admin/sales" className="rounded-xl border border-line bg-surface p-5 hover:border-forest">
          <div className="flex items-center justify-between text-ink-muted text-xs font-bold uppercase">
            <span>Sales & Dispatch</span>
            <IndianRupee className="h-4 w-4 text-forest" />
          </div>
          <div className="mt-2 text-2xl font-bold text-ink">
            {formatINR(Math.round(totalRevenuePaise / 100))}
          </div>
          <p className="mt-1 text-xs font-semibold text-ink-soft">
            {awaitingDispatch} awaiting dispatch • {failedUpi} failed UPI
          </p>
        </Link>

        <Link href="/admin/farm-visits" className="rounded-xl border border-line bg-surface p-5 hover:border-forest">
          <div className="flex items-center justify-between text-ink-muted text-xs font-bold uppercase">
            <span>Urgent Farm & AI Queue</span>
            <CalendarCheck className="h-4 w-4 text-terracotta" />
          </div>
          <div className="mt-2 text-2xl font-bold text-terracotta">
            {pendingVisitsCount + openEscalationsCount}
          </div>
          <p className="mt-1 text-xs font-semibold text-ink-soft">
            {pendingVisitsCount} active farm visits • {openEscalationsCount} AI photo escalations
          </p>
        </Link>

        <Link href="/admin/soil-reports" className="rounded-xl border border-line bg-surface p-5 hover:border-forest">
          <div className="flex items-center justify-between text-ink-muted text-xs font-bold uppercase">
            <span>Lab & Compliance Alerts</span>
            <FlaskConical className="h-4 w-4 text-info" />
          </div>
          <div className="mt-2 text-2xl font-bold text-info">
            {pendingLabCount} Lab • {complianceLockedCount} Locked
          </div>
          <p className="mt-1 text-xs font-semibold text-ink-soft">
            {pendingLabCount} samples awaiting entry • {complianceLockedCount} SKUs gated
          </p>
        </Link>

        <Link href="/admin/nursery-rfqs" className="rounded-xl border border-line bg-surface p-5 hover:border-forest">
          <div className="flex items-center justify-between text-ink-muted text-xs font-bold uppercase">
            <span>Nursery Capacity</span>
            <Sprout className="h-4 w-4 text-safe" />
          </div>
          <div className="mt-2 text-2xl font-bold text-safe">
            {totalSaplingsReady.toLocaleString("en-IN")}
          </div>
          <p className="mt-1 text-xs font-semibold text-ink-soft">
            Saplings ready across May–Jun & Jul–Dec slots
          </p>
        </Link>
      </section>

      {/* Billing Receivables & JV Shop Stock Strip */}
      <section className="grid gap-4 md:grid-cols-2">
        <Link href="/admin/billing" className="rounded-xl border border-line bg-surface p-5 hover:border-forest">
          <div className="text-xs font-bold uppercase text-ink-muted">
            Billing Receivables & Credit Follow-Ups
          </div>
          <div className="mt-1 text-2xl font-bold text-terracotta">
            {formatINR(Math.round(receivablesRupees))}
          </div>
          <p className="mt-1 text-xs font-semibold text-ink-soft">
            {overdueInvoicesCount} overdue invoice(s) • Automated WhatsApp + Sarvam AI schedule active
          </p>
        </Link>

        <Link href="/admin/fertilizer-jv/stocks" className="rounded-xl border border-line bg-surface p-5 hover:border-forest">
          <div className="text-xs font-bold uppercase text-ink-muted">
            JV Shop Low-Stock Reorder Alerts
          </div>
          <div className="mt-1 text-2xl font-bold text-warn">
            {lowShopStocks.length} Shop SKU(s) Below Threshold
          </div>
          <p className="mt-1 text-xs font-semibold text-ink-soft">
            {lowShopStocks.map((l) => `${l.shop.shopCode}:${l.product.sku}`).join(", ") || "All JV shops stocked"}
          </p>
        </Link>
      </section>

      {/* Audit Log Snapshot */}
      <section className="rounded-xl border border-line bg-surface p-5 space-y-3">
        <div className="flex items-center gap-2 font-bold text-ink">
          <AlertTriangle className="h-5 w-5 text-forest" />
          <span>Recent Admin Audit Trail</span>
        </div>
        {recentLogs.length === 0 ? (
          <p className="text-sm text-ink-soft">
            No admin mutations logged yet. Changes to compliance gates, dispatches, and published lab reports appear here.
          </p>
        ) : (
          <div className="divide-y divide-line text-sm">
            {recentLogs.map((log) => (
              <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div>
                  <span className="font-bold text-forest">{log.action}</span> on{" "}
                  <span className="font-semibold text-ink">{log.entityType} ({log.entityId})</span>
                </div>
                <div className="text-xs text-ink-muted">
                  {log.actor.fullName} ({log.actor.role}) • {log.createdAt.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
