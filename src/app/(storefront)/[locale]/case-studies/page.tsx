"use client";

import React from "react";
import { Globe2 } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { CASE_STUDIES, PRODUCTS } from "@/lib/data";
import { LEGACY_CASE_STUDIES } from "@/../../prisma/seed-data/projects";
import { useApp } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default function CaseStudiesPage() {
  const { lang } = useApp();
  const intlStudies = LEGACY_CASE_STUDIES.filter((c) => c.isInternational);

  return (
    <div className="space-y-8">
      <header className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          {lang === "en"
            ? "Case Studies & Field Results"
            : "கள ஆய்வுகள் & நிரூபிக்கப்பட்ட முடிவுகள்"}
        </h1>
        <p className="mt-2 text-base text-ink-soft">
          {lang === "en"
            ? "HTML-indexed summaries of Sakthi Agri Clinic's 4 documented PDF projects (Sugarcane, Agave Ethanol, Spices Board, Banana) plus 4 international missions."
            : "கரும்பு, அகேவ் எத்தனால், நறுமணப் பயிர்கள் & வாழை கள ஆய்வு முடிவுகள் மற்றும் 4 சர்வதேச திட்டங்கள்."}
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        {CASE_STUDIES.map((cs) => (
          <article
            key={cs.id}
            className="flex flex-col justify-between rounded-xl border border-line bg-surface p-5 shadow-sm"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge variant="safe" iconType="check" label={cs.metricHeadline} />
                <span className="text-xs font-bold text-ink-muted">
                  {cs.location}
                </span>
              </div>
              <Link href={`/case-studies/${cs.slug}`} className="group block mt-3">
                <h2 className="text-xl font-bold text-ink group-hover:text-forest">
                  {lang === "en" ? cs.title.en : cs.title.ta}
                </h2>
              </Link>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {lang === "en" ? cs.summary.en : cs.summary.ta}
              </p>
              <ul className="mt-3 space-y-1.5 text-sm font-medium text-ink">
                {cs.keyResults.map((r, i) => (
                  <li key={i}>• {lang === "en" ? r.en : r.ta}</li>
                ))}
              </ul>
            </div>

            <div className="mt-4 space-y-3 border-t border-line pt-3">
              <Link
                href={`/case-studies/${cs.slug}`}
                className="inline-flex min-h-10 items-center text-sm font-bold text-forest underline"
              >
                {lang === "en"
                  ? "Read Full Problem / Methodology / Result →"
                  : "முழு ஆய்வு விவரம் →"}
              </Link>

              <div className="flex flex-wrap gap-2">
                {cs.relatedProductSlugs.map((slug) => {
                  const p = PRODUCTS.find((item) => item.slug === slug);
                  if (!p) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/shop/${slug}`}
                      className="inline-flex min-h-10 items-center rounded-lg border border-forest bg-mint-tint px-3 text-xs font-bold text-safe hover:bg-forest hover:text-white"
                    >
                      {lang === "en" ? p.name.en : p.name.ta} →
                    </Link>
                  );
                })}
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* 4 International Projects (#international) */}
      <section id="international" className="space-y-4">
        <div className="flex items-center gap-2">
          <Globe2 className="h-6 w-6 text-forest" />
          <h2 className="text-2xl font-bold text-ink">
            {lang === "en"
              ? "International Projects (Myanmar, Nepal, Tanzania, Japan)"
              : "சர்வதேச திட்டங்கள் (மியான்மர், நேபாளம், தான்சானியா, ஜப்பான்)"}
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {intlStudies.map((cs) => (
            <Link
              key={cs.slug}
              href={`/case-studies/${cs.slug}`}
              className="rounded-xl border border-line bg-surface p-5 hover:border-forest space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge variant="info" label={cs.metricHeadline} />
                <StatusBadge
                  variant="warn"
                  label={
                    cs.status === "CLIENT_VERIFICATION_PENDING"
                      ? "Status: Pending Client Sign-Off"
                      : cs.status
                  }
                />
              </div>
              <h3 className="text-lg font-bold text-ink">
                {lang === "en" ? cs.titleEn : cs.titleTa}
              </h3>
              <p className="text-sm text-ink-soft">
                {lang === "en" ? cs.methodologyEn : cs.methodologyTa}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
