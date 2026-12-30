import Link from "next/link";
import { FlaskConical, Plus } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminSoilReportsPage() {
  const reports = await prisma.soilWaterReport.findMany({
    orderBy: { createdAt: "desc" },
    include: { farmer: { select: { fullName: true, phoneWhatsapp: true, district: true } } },
  });

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <FlaskConical className="h-7 w-7 text-forest" />
          <div>
            <h1 className="text-2xl font-bold text-ink">Soil & Water Lab Reports</h1>
            <p className="text-sm text-ink-soft">
              Structured numeric lab readings + signed PDF + auto-recommended Bio-First inputs & WhatsApp delivery.
            </p>
          </div>
        </div>
        <Link
          href="/admin/soil-reports/new"
          className="pressable inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-forest px-4 text-sm font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>New Lab Entry</span>
        </Link>
      </header>

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[740px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-canopy text-white">
              <th className="p-3">Sample Code</th>
              <th className="p-3">Farmer</th>
              <th className="p-3">Type</th>
              <th className="p-3">pH / EC / OC%</th>
              <th className="p-3">Recommended SKUs</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r, i) => (
              <tr key={r.id} className={i % 2 === 1 ? "bg-subtle" : "bg-surface"}>
                <td className="border-t border-line p-3 font-bold text-forest">{r.sampleCode}</td>
                <td className="border-t border-line p-3">
                  <div className="font-semibold">{r.farmer.fullName}</div>
                  <div className="text-xs text-ink-muted">{r.farmer.phoneWhatsapp} • {r.farmer.district}</div>
                </td>
                <td className="border-t border-line p-3 font-bold">{r.reportType}</td>
                <td className="border-t border-line p-3 text-xs">
                  pH {r.ph ?? "—"} • EC {r.ecDsM ?? "—"} • OC {r.organicCarbonPct ?? "—"}%
                </td>
                <td className="border-t border-line p-3 text-xs font-semibold">
                  {r.recommendedSkus.join(", ") || "—"}
                </td>
                <td className="border-t border-line p-3">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-bold ${
                      r.status === "PUBLISHED"
                        ? "bg-mint-tint text-safe"
                        : "bg-amber-tint text-warn"
                    }`}
                  >
                    {r.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
