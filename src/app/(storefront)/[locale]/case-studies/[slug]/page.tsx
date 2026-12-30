import { notFound } from "next/navigation";
import { ArrowLeft, FileText } from "lucide-react";
import { LEGACY_CASE_STUDIES } from "@/../../prisma/seed-data/projects";
import { routing } from "@/i18n/routing";
import { Link } from "@/i18n/navigation";
import { StatusBadge } from "@/components/ui/StatusBadge";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    LEGACY_CASE_STUDIES.map((cs) => ({ locale, slug: cs.slug }))
  );
}

export default async function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const study = LEGACY_CASE_STUDIES.find((c) => c.slug === slug);
  if (!study) {
    notFound();
  }
  const isTa = locale === "ta";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/case-studies"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-forest hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{isTa ? "கள ஆய்வுகளுக்கு திரும்புக" : "Back to Case Studies"}</span>
      </Link>

      <article className="rounded-2xl border border-line bg-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge variant="safe" iconType="check" label={study.metricHeadline} />
          <StatusBadge
            variant={study.status === "COMPLETED" ? "info" : "warn"}
            label={
              study.status === "COMPLETED"
                ? "Completed Field Study"
                : "Status Verification Pending"
            }
          />
        </div>

        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          {isTa ? study.titleTa : study.titleEn}
        </h1>
        <p className="text-sm font-semibold text-ink-muted">{study.cropOrRegion}</p>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-line bg-red-tint p-4">
            <h2 className="text-sm font-bold uppercase text-danger">
              {isTa ? "பிரச்சினை" : "Problem"}
            </h2>
            <p className="mt-2 text-sm text-ink">
              {isTa ? study.problemTa : study.problemEn}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-subtle p-4">
            <h2 className="text-sm font-bold uppercase text-ink">
              {isTa ? "செய்முறை" : "Methodology"}
            </h2>
            <p className="mt-2 text-sm text-ink">
              {isTa ? study.methodologyTa : study.methodologyEn}
            </p>
          </div>
          <div className="rounded-xl border border-line bg-mint-tint p-4">
            <h2 className="text-sm font-bold uppercase text-safe">
              {isTa ? "முடிவு" : "Yield Result"}
            </h2>
            <p className="mt-2 text-sm text-ink">
              {isTa ? study.resultTa : study.resultEn}
            </p>
          </div>
        </div>

        {study.pdfUrl && (
          <div className="pt-2">
            <a
              href={study.pdfUrl}
              className="inline-flex min-h-12 items-center gap-2 rounded-lg border-2 border-forest bg-surface px-5 text-sm font-bold text-forest hover:bg-mint-tint"
            >
              <FileText className="h-4 w-4" />
              <span>
                {isTa
                  ? "முழு தொழில்நுட்ப PDF பதிவிறக்கவும்"
                  : "Download Full Technical PDF"}
              </span>
            </a>
          </div>
        )}
      </article>
    </div>
  );
}
