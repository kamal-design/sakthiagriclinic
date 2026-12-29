"use client";

import React from "react";
import Link from "next/link";
import { FlaskConical, ShieldCheck, Trees, Users } from "lucide-react";
import { PRODUCTS } from "@/lib/data";
import { useApp } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ProductCard } from "@/components/commerce/ProductCard";

export default function AdvisoryServicesPage() {
  const { lang } = useApp();
  const labKit = PRODUCTS.find((p) => p.slug === "prepaid-soil-water-analysis-kit");

  const sampleMetrics = [
    { label: "Soil pH", value: "7.8 (Slightly Alkaline)", variant: "warn" as const },
    { label: "Organic Carbon (OC)", value: "0.72% (Healthy)", variant: "safe" as const },
    { label: "Available Boron", value: "0.31 ppm (Deficient)", variant: "danger" as const },
    { label: "Borewell EC", value: "1.1 dS/m (Safe for Drip)", variant: "info" as const },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="h-7 w-7 text-forest" />
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">
              {lang === "en"
                ? "Advisory & Soil/Water Lab Services"
                : "மண்/நீர் ஆய்வகம் & வேளாண் ஆலோசனை"}
            </h1>
          </div>
          <StatusBadge variant="info" iconType="info" label="5-Day Lab Turnaround" />
        </div>
        <p className="mt-2 text-base text-ink-soft">
          {lang === "en"
            ? "Stop guessing fertilizer doses. Test your soil and borewell water at our Karamadai lab and get a color-coded Green / Amber / Red action sheet."
            : "தேவையற்ற உரச் செலவை நிறுத்துங்கள். காரமடை ஆய்வகத்தில் மண்/நீர் பரிசோதனை செய்து எளிய வண்ண அறிக்கை பெறுங்கள்."}
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Visual Green/Amber/Red Report Preview */}
        <div className="lg:col-span-7 rounded-xl border border-line bg-surface p-5 space-y-4">
          <h2 className="text-xl font-bold text-ink">
            {lang === "en"
              ? "Sample Visual Lab Report Dashboard"
              : "மாதிரி ஆய்வக அறிக்கை காட்சி"}
          </h2>
          <p className="text-sm text-ink-soft">
            {lang === "en"
              ? "Farmers never have to read dense lab tables—every metric is paired with an icon and clear action."
              : "கடினமான எண்களை படிக்கத் தேவையில்லை — ஒவ்வொரு சத்தும் தெளிவான வண்ணத்துடன் காட்டப்படும்."}
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            {sampleMetrics.map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-line bg-subtle p-4 space-y-2"
              >
                <div className="text-xs font-bold uppercase text-ink-muted">
                  {m.label}
                </div>
                <StatusBadge variant={m.variant} label={m.value} />
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-line bg-mint-tint p-4 text-sm text-safe font-semibold">
            <ShieldCheck className="mr-1.5 inline h-5 w-5" />
            {lang === "en"
              ? "Typical Outcome: Cuts unnecessary NPK spend by recommending exact organic & micronutrient top-ups."
              : "பயன்: தேவையற்ற NPK உரச் செலவை குறைத்து துல்லியமான நுண்ணூட்ட பரிந்துரை."}
          </div>
        </div>

        {/* Prepaid Sample Kit Checkout */}
        <div className="lg:col-span-5">
          {labKit && <ProductCard product={labKit} />}
        </div>
      </div>

      {/* B2B & Field Advisory Cards */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-line bg-surface p-5 space-y-2">
          <Users className="h-6 w-6 text-forest" />
          <h3 className="text-lg font-bold text-ink">Field Camps & FPO Training</h3>
          <p className="text-sm text-ink-soft">
            On-site soil-health awareness camps for Tamil Nadu FPOs, SHGs, and village panchayats.
          </p>
          <Link href="/contact" className="inline-block pt-1 text-sm font-bold text-forest underline">
            Request Camp →
          </Link>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5 space-y-2">
          <Trees className="h-6 w-6 text-forest" />
          <h3 className="text-lg font-bold text-ink">Turnkey Orchard & Estate Setup</h3>
          <p className="text-sm text-ink-soft">
            End-to-end coconut, mango, and timber estate layout, drip engineering, and seasonal supervision.
          </p>
          <Link href="/book-farm-visit" className="inline-block pt-1 text-sm font-bold text-forest underline">
            Book Feasibility Visit →
          </Link>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5 space-y-2">
          <FlaskConical className="h-6 w-6 text-forest" />
          <h3 className="text-lg font-bold text-ink">Livestock & Fodder Health</h3>
          <p className="text-sm text-ink-soft">
            Integrated dairy/goat fodder grass layouts that pair with farmyard manure recycling.
          </p>
          <Link href="/contact" className="inline-block pt-1 text-sm font-bold text-forest underline">
            Consult Team →
          </Link>
        </div>
      </section>
    </div>
  );
}
