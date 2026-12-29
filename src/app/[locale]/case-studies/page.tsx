"use client";

import React from "react";
import { Link } from "@/i18n/navigation";
import { CASE_STUDIES, PRODUCTS } from "@/lib/data";
import { useApp } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default function CaseStudiesPage() {
  const { lang } = useApp();

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          {lang === "en"
            ? "Case Studies & Field Results"
            : "கள ஆய்வுகள் & நிரூபிக்கப்பட்ட முடிவுகள்"}
        </h1>
        <p className="mt-2 text-base text-ink-soft">
          {lang === "en"
            ? "HTML-indexed summaries of Sakthi Agri Clinic field trials (Sugarcane, Agave Ethanol, Spices Board, Banana) linked directly to inputs used."
            : "கரும்பு, அகேவ், நறுமணப் பயிர்கள் & வாழை கள ஆய்வு முடிவுகள் — பயன்படுத்தப்பட்ட இடுபொருட்களுடன்."}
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
              <h2 className="mt-3 text-xl font-bold text-ink">
                {lang === "en" ? cs.title.en : cs.title.ta}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                {lang === "en" ? cs.summary.en : cs.summary.ta}
              </p>
              <ul className="mt-3 space-y-1.5 text-sm font-medium text-ink">
                {cs.keyResults.map((r, i) => (
                  <li key={i}>• {lang === "en" ? r.en : r.ta}</li>
                ))}
              </ul>
            </div>

            <div className="mt-4 border-t border-line pt-3">
              <div className="mb-2 text-xs font-bold uppercase text-ink-muted">
                {lang === "en"
                  ? "Shop Inputs Used Here"
                  : "இங்கு பயன்படுத்தப்பட்ட பொருட்கள்"}
              </div>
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
    </div>
  );
}
