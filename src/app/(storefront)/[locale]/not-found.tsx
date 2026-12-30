import { Link } from "@/i18n/navigation";

export default function LocaleNotFound() {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-line bg-surface p-8 text-center space-y-4">
      <h1 className="text-2xl font-bold text-ink">Page Not Found</h1>
      <p className="text-sm text-ink-soft">
        The product, crop guide, or case study you requested may have moved. Explore our Bio-First Input Store or SAB Nursery below.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href="/shop"
          className="pressable inline-flex min-h-12 items-center rounded-lg bg-forest px-5 font-bold text-white"
        >
          Open Input Store
        </Link>
        <Link
          href="/"
          className="pressable inline-flex min-h-12 items-center rounded-lg border-2 border-line-strong px-5 font-bold text-ink"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}
