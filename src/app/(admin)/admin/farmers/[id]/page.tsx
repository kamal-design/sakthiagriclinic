import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminFarmer360Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const farmer = await prisma.user.findUnique({
    where: { id },
    include: {
      soilReports: { orderBy: { collectedAt: "desc" } },
    },
  });

  if (!farmer) notFound();

  const [orders, visits] = await Promise.all([
    prisma.order.findMany({
      where: { buyerWhatsapp: farmer.phoneWhatsapp },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    }),
    prisma.farmVisit.findMany({
      where: { whatsappNumber: farmer.phoneWhatsapp },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <Link
        href="/admin/farmers"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-forest hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Farmer Directory</span>
      </Link>

      <header className="rounded-xl border border-line bg-surface p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-bold text-ink">{farmer.fullName}</h1>
          <Link
            href={`/admin/soil-reports/new?farmerId=${farmer.id}`}
            className="pressable inline-flex min-h-10 items-center rounded-lg bg-forest px-4 text-xs font-bold text-white"
          >
            + Add Soil/Water Report
          </Link>
        </div>
        <p className="text-sm text-ink-soft">
          WhatsApp: +91 {farmer.phoneWhatsapp} • {farmer.district} ({farmer.pincode}) •{" "}
          {farmer.totalAcres ?? "—"} Acres • Crops: {farmer.cropsList.join(", ") || "—"}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-line bg-surface p-4 space-y-3">
          <h2 className="font-bold text-ink">Soil & Water Reports ({farmer.soilReports.length})</h2>
          {farmer.soilReports.map((r) => (
            <div key={r.id} className="rounded-lg bg-subtle p-3 text-xs space-y-1">
              <div className="font-bold text-forest">{r.sampleCode} ({r.reportType})</div>
              <div>Status: {r.status} • pH: {r.ph ?? "—"} • OC: {r.organicCarbonPct ?? "—"}%</div>
            </div>
          ))}
        </section>

        <section className="rounded-xl border border-line bg-surface p-4 space-y-3">
          <h2 className="font-bold text-ink">Orders ({orders.length})</h2>
          {orders.map((o) => (
            <div key={o.id} className="rounded-lg bg-subtle p-3 text-xs space-y-1">
              <div className="font-bold">{o.id}</div>
              <div>{o.paymentStatus} • {o.dispatchStatus}</div>
            </div>
          ))}
        </section>

        <section className="rounded-xl border border-line bg-surface p-4 space-y-3">
          <h2 className="font-bold text-ink">Farm Visits ({visits.length})</h2>
          {visits.map((v) => (
            <div key={v.requestId} className="rounded-lg bg-subtle p-3 text-xs space-y-1">
              <div className="font-bold">{v.requestId}</div>
              <div>{v.status} • {v.preferredDate}</div>
              {v.assignedCorridor && <div>Corridor: {v.assignedCorridor}</div>}
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
