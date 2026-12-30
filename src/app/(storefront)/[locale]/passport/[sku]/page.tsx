import { notFound } from "next/navigation";
import { QrCode, ShieldCheck } from "lucide-react";
import { PRODUCTS } from "@/lib/data";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { DosageScheduleTable } from "@/components/commerce/DosageScheduleTable";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    PRODUCTS.map((p) => ({ locale, sku: p.sku }))
  );
}

export default async function PackPassportPage({
  params,
}: {
  params: Promise<{ locale: string; sku: string }>;
}) {
  const { locale, sku } = await params;
  const product = PRODUCTS.find((p) => p.sku === sku);
  if (!product) {
    notFound();
  }
  const isTa = locale === "ta";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl border-2 border-safe bg-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <QrCode className="h-8 w-8 text-forest" />
            <div>
              <h1 className="text-2xl font-bold text-ink">
                {isTa
                  ? "பாதுகாப்பான அளவு பாஸ்போர்ட்"
                  : "Safe-Dose Pack Passport"}
              </h1>
              <p className="text-xs font-bold text-ink-muted">
                SKU: {product.sku} • Batch: {product.batchNo} • Exp:{" "}
                {product.expiryDate}
              </p>
            </div>
          </div>
          <StatusBadge
            variant={product.badge.variant}
            label={isTa ? product.badge.label.ta : product.badge.label.en}
          />
        </div>

        <h2 className="text-xl font-bold text-ink">
          {isTa ? product.name.ta : product.name.en}
        </h2>

        <div className="rounded-xl border border-line bg-subtle p-4 text-sm space-y-1 text-ink-soft">
          <p className="flex items-center gap-2 font-bold text-ink">
            <ShieldCheck className="h-4 w-4 text-safe" />
            <span>Regulatory & Legal Metrology Record</span>
          </p>
          <p>
            <strong>Reg Type:</strong> {product.regType}{" "}
            {product.regNumber ? `• ${product.regNumber}` : ""}
          </p>
          <p>
            <strong>Manufacturer & Packer:</strong> {product.manufacturerAndPacker}
          </p>
          <p>
            <strong>HSN / GST Slab:</strong> {product.hsnCode} ({product.gstSlab}%)
          </p>
        </div>

        <Link
          href={`/shop/${product.slug}`}
          className="inline-flex min-h-11 items-center rounded-lg bg-forest px-5 text-sm font-bold text-white"
        >
          {isTa ? "பொருள் பக்கத்திற்குச் செல்லவும் →" : "Open Product Page →"}
        </Link>
      </div>

      <DosageScheduleTable
        rows={product.dosageSchedule}
        audioGuideSummary={product.audioGuideSummary}
      />
    </div>
  );
}
