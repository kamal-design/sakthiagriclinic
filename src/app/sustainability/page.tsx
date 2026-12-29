"use client";

import React, { useState } from "react";
import { Building2, Droplets, Leaf } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { buildWhatsAppUrl } from "@/lib/config";

export default function SustainabilityPage() {
  const { lang } = useApp();
  const [tab, setTab] = useState<"farmers" | "industry">("farmers");
  const [dripAcres, setDripAcres] = useState(2);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">
            {lang === "en"
              ? "Sustainability, Drip Water & ESG"
              : "சொட்டுநீர் சேமிப்பு & பசுமை திட்டங்கள்"}
          </h1>
          <StatusBadge variant="info" iconType="info" label="Climate-Resilient Agri" />
        </div>

        <div className="mt-4 inline-flex rounded-xl border border-line-strong bg-subtle p-1">
          <button
            type="button"
            onClick={() => setTab("farmers")}
            className={`min-h-12 rounded-lg px-5 text-sm font-bold ${
              tab === "farmers" ? "bg-canopy text-white" : "text-ink"
            }`}
          >
            <Droplets className="mr-1.5 inline h-4 w-4" />
            {lang === "en" ? "For Farmers" : "விவசாயிகளுக்கு"}
          </button>
          <button
            type="button"
            onClick={() => setTab("industry")}
            className={`min-h-12 rounded-lg px-5 text-sm font-bold ${
              tab === "industry" ? "bg-canopy text-white" : "text-ink"
            }`}
          >
            <Building2 className="mr-1.5 inline h-4 w-4" />
            {lang === "en" ? "For Industry / CSR" : "நிறுவனங்கள் / CSR"}
          </button>
        </div>
      </section>

      {tab === "farmers" ? (
        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-line bg-surface p-5 space-y-4">
            <h2 className="text-xl font-bold text-ink">
              {lang === "en"
                ? "Drip Water Saving Planner"
                : "சொட்டுநீர் சேமிப்பு கணக்கீடு"}
            </h2>
            <div>
              <label className="mb-1 block text-sm font-bold text-ink">
                Farm Size (Acres): <span className="text-forest">{dripAcres} Ac</span>
              </label>
              <input
                type="range"
                min={0.5}
                max={20}
                step={0.5}
                value={dripAcres}
                onChange={(e) => setDripAcres(Number(e.target.value))}
                className="w-full accent-forest"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-mint-tint p-4">
              <div>
                <div className="text-xs font-bold uppercase text-safe">
                  Est. Water Saved / Yr
                </div>
                <div className="mt-1 text-2xl font-bold text-safe">
                  {(dripAcres * 18.5).toFixed(1)} Lakh L
                </div>
              </div>
              <div>
                <div className="text-xs font-bold uppercase text-ink-soft">
                  Sugarcane Benchmark
                </div>
                <div className="mt-1 text-xl font-bold text-ink">140 MT/ha</div>
              </div>
            </div>

            <a
              href={buildWhatsAppUrl(
                `Vanakkam, I want a drip water-saving plan for ${dripAcres} acres.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-whatsapp px-4 font-bold text-white hover:bg-whatsapp-hover"
            >
              Get Drip Layout on WhatsApp
            </a>
          </div>

          <div className="rounded-xl border border-line bg-surface p-5 space-y-3">
            <Leaf className="h-7 w-7 text-forest" />
            <h2 className="text-xl font-bold text-ink">
              Wasteland Agroforestry & Income
            </h2>
            <p className="text-sm text-ink-soft leading-relaxed">
              Convert dry, rocky acreage into drought-tolerant timber & biomass buffers (Melia dubia, Casuarina, Agave) that retain monsoon rainwater and build long-term family asset value.
            </p>
            <StatusBadge variant="safe" label="TN Govt Drip Subsidy Info Available" />
          </div>
        </section>
      ) : (
        <section className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Industrial Sewage & Lake Bio-Remediation",
              desc: "Microbial consortium deployment for textile/food-belt effluent stabilization and lake restoration projects.",
            },
            {
              title: "Micro-Algae CO2 Sequestration",
              desc: "Pilot feasibility proposals for thermal plants and high-emission industrial estates seeking measurable carbon capture.",
            },
            {
              title: "CSR Watershed & Greenbelt",
              desc: "End-to-end planting, drip survival tracking, and farmer livelihood reporting across Western Ghats foothills.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex flex-col justify-between rounded-xl border border-line bg-surface p-5"
            >
              <div>
                <StatusBadge variant="info" label="B2B / CSR Proposal" />
                <h2 className="mt-3 text-lg font-bold text-ink">{item.title}</h2>
                <p className="mt-2 text-sm text-ink-soft">{item.desc}</p>
              </div>
              <a
                href={buildWhatsAppUrl(
                  `Vanakkam Sakthi Agri Clinic, corporate ESG enquiry regarding: ${item.title}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-12 items-center justify-center rounded-lg bg-canopy px-4 text-sm font-bold text-white hover:bg-forest"
              >
                Request CSR Proposal
              </a>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
