import Link from "next/link";
import { Users } from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminFarmersPage() {
  const farmers = await prisma.user.findMany({
    where: { role: "FARMER" },
    orderBy: { createdAt: "desc" },
    include: {
      soilReports: { select: { id: true, status: true } },
    },
  });

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-2.5">
        <Users className="h-7 w-7 text-forest" />
        <div>
          <h1 className="text-2xl font-bold text-ink">Farmer 360 Directory</h1>
          <p className="text-sm text-ink-soft">
            Unified view of farmer profiles, acreage, crops, orders, farm visits, and Soil & Water Lab history.
          </p>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        {farmers.map((f) => (
          <Link
            key={f.id}
            href={`/admin/farmers/${f.id}`}
            className="rounded-xl border border-line bg-surface p-5 hover:border-forest space-y-2"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">{f.fullName}</h2>
              <span className="rounded bg-mint-tint px-2.5 py-0.5 text-xs font-bold text-safe">
                {f.soilReports.length} Lab Reports
              </span>
            </div>
            <p className="text-sm text-ink-soft">
              WhatsApp: +91 {f.phoneWhatsapp} • {f.district || "Tamil Nadu"} ({f.pincode || "—"})
            </p>
            <p className="text-xs font-semibold text-ink-muted">
              Area: {f.totalAcres ?? "—"} Acres • Crops:{" "}
              {f.cropsList.length > 0 ? f.cropsList.join(", ") : "General"}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
