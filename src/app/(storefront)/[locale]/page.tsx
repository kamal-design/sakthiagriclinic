"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import {
  Award,
  CalendarCheck,
  FlaskConical,
  PhoneCall,
  ShieldCheck,
  Sprout,
  Stethoscope,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { PRODUCTS } from "@/lib/data";
import { SITE_CONFIG } from "@/lib/config";
import { VoiceSearchBar } from "@/components/navigation/VoiceSearchBar";
import { CropProblemGrid } from "@/components/discovery/CropProblemGrid";
import { ProductCard } from "@/components/commerce/ProductCard";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default function HomePage() {
  const { lang } = useApp();
  const t = useTranslations("hero");
  const router = useRouter();
  const [heroSearch, setHeroSearch] = useState("");

  const featuredProducts = PRODUCTS.filter((p) => p.checkoutMode === "CART").slice(0, 4);

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* Dual-CTA Hero */}
      <section className="rounded-2xl border-2 border-line bg-surface p-5 sm:p-8 shadow-sm">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8 space-y-4">
            <StatusBadge variant="safe" iconType="check" label={t("badge")} />

            <h1 className="text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">
              {t("title")}
            </h1>

            <p className="max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
              {t("subtitle")}
            </p>

            <div className="pt-1">
              <VoiceSearchBar
                value={heroSearch}
                onChange={setHeroSearch}
                showSuggestions
                onSubmit={(q) =>
                  router.push(`/shop?q=${encodeURIComponent(q.trim())}`)
                }
              />
            </div>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row">
              <Link
                href="/shop"
                data-testid="primary-action-btn"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-forest px-6 text-base font-bold text-white hover:bg-forest-hover"
              >
                <Sprout className="h-5 w-5" />
                <span>{t("ctaShop")}</span>
              </Link>
              <Link
                href="/book-farm-visit"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl bg-terracotta px-6 text-base font-bold text-white hover:bg-terracotta-hover"
              >
                <CalendarCheck className="h-5 w-5" />
                <span>{t("ctaVisit")}</span>
              </Link>
              <Link
                href="/crop-doctor"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 border-line-strong bg-surface px-5 text-base font-bold text-ink hover:bg-subtle"
              >
                <Stethoscope className="h-5 w-5 text-forest" />
                <span>{t("ctaDoctor")}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4 rounded-xl border border-line bg-brand-gradient p-5 text-white">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Award className="h-5 w-5 text-turmeric" />
              <span>
                {lang === "en"
                  ? "Why Farmers Trust Sakthi"
                  : "சக்தி அக்ரி கிளினிக் நம்பிக்கை"}
              </span>
            </h2>
            <ul className="mt-4 space-y-3 text-sm font-medium text-white/95">
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-mint-tint" />
                <span>
                  {lang === "en"
                    ? "21+ Years serving Karamadai, Coimbatore & Western Ghats belt"
                    : "காரமடை & கோவை பகுதியில் 21+ ஆண்டுகால கள அனுபவம்"}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-mint-tint" />
                <span>
                  {lang === "en"
                    ? "Recognized heritage including Dr. A.P.J. Abdul Kalam & BBC spotlight mentions"
                    : "டாக்டர் அப்துல் கலாம் மற்றும் சர்வதேச ஊடகங்களில் பாராட்டப்பட்ட பணிகள்"}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <FlaskConical className="mt-0.5 h-5 w-5 shrink-0 text-mint-tint" />
                <span>
                  {lang === "en"
                    ? "Bio-First catalog sorted above harsh chemicals with FCO / Batch proof"
                    : "FCO / பேட்ச் சான்றுடன் கூடிய உயிர்-முதன்மை இடுபொருட்கள்"}
                </span>
              </li>
            </ul>
            <a
              href={`tel:${SITE_CONFIG.missedCallPhone.replace(/\s+/g, "")}`}
              className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-whatsapp px-4 text-sm font-bold text-white hover:bg-whatsapp-hover"
            >
              <PhoneCall className="h-4 w-4" />
              <span>
                {lang === "en"
                  ? `Missed Call to Order: ${SITE_CONFIG.missedCallPhone}`
                  : `மிஸ்டு கால் ஆர்டர்: ${SITE_CONFIG.missedCallPhone}`}
              </span>
            </a>
          </div>
        </div>
      </section>

      <CropProblemGrid navigateOnSelect />

      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-ink">
              {lang === "en"
                ? "Verified Bio-First Inputs & Kits"
                : "சான்றளிக்கப்பட்ட உயிர் இடுபொருட்கள்"}
            </h2>
            <p className="text-sm text-ink-soft">
              {lang === "en"
                ? "Transparent tax-inclusive MRP • Batch & expiry tracked • 2–7 day TN dispatch"
                : "GST உட்பட வெளிப்படையான MRP • பேட்ச் & காலாவதி தேதி உத்தரவாதம்"}
            </p>
          </div>
          <Link
            href="/shop"
            className="inline-flex min-h-11 items-center rounded-lg border-2 border-forest px-4 text-sm font-bold text-forest hover:bg-mint-tint"
          >
            {lang === "en" ? "View All Products →" : "அனைத்து பொருட்களும் →"}
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        <Link
          href="/nursery"
          className="rounded-xl border border-line bg-surface p-5 hover:border-forest hover:shadow-sm"
        >
          <span className="text-3xl" aria-hidden="true">🌱</span>
          <h3 className="mt-2 text-lg font-bold text-ink">
            {lang === "en"
              ? "SAB Nursery & Carbon Calculator"
              : "SAB நாற்றங்கால் & பசுமை கணக்கிடு"}
          </h3>
          <p className="mt-1 text-sm text-ink-soft">
            {lang === "en"
              ? "Calculate exact saplings, planting window & illustrative CO2 impact, then book seasonal slots."
              : "ஏக்கர்/சென்ட் அளவை உள்ளிட்டு கன்றுகளின் எண்ணிக்கை மற்றும் பருவ முன்பதிவை செய்யுங்கள்."}
          </p>
        </Link>

        <Link
          href="/advisory-services"
          className="rounded-xl border border-line bg-surface p-5 hover:border-forest hover:shadow-sm"
        >
          <span className="text-3xl" aria-hidden="true">🧪</span>
          <h3 className="mt-2 text-lg font-bold text-ink">
            {lang === "en"
              ? "Soil & Water Lab Testing"
              : "மண் மற்றும் நீர் ஆய்வகம்"}
          </h3>
          <p className="mt-1 text-sm text-ink-soft">
            {lang === "en"
              ? "Order a prepaid sample kit and stop over-spending on unnecessary chemical fertilizers."
              : "முன்கட்டண மாதிரி கிட் வாங்கி தேவையற்ற உரச் செலவை குறைத்திடுங்கள்."}
          </p>
        </Link>

        <Link
          href="/sustainability/industrial"
          className="rounded-xl border border-line bg-surface p-5 hover:border-forest hover:shadow-sm"
        >
          <span className="text-3xl" aria-hidden="true">🏭</span>
          <h3 className="mt-2 text-lg font-bold text-ink">
            {lang === "en"
              ? "Corporate ESG & Bio-Remediation"
              : "நிறுவன ESG & உயிர் சுத்திகரிப்பு"}
          </h3>
          <p className="mt-1 text-sm text-ink-soft">
            {lang === "en"
              ? "Micro-algae CO2 sequestration, industrial effluent/lake remediation & municipal waste solutions."
              : "தொழிற்சாலை CO2 கட்டுப்பாடு, ஏரி & கழிவுநீர் உயிர் சுத்திகரிப்பு திட்டங்கள்."}
          </p>
        </Link>
      </section>
    </div>
  );
}
