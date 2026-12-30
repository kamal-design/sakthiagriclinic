"use client";

import React, { useMemo, useState } from "react";
import { Camera, Sprout } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { PRODUCTS } from "@/lib/data";
import { useApp } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface GalleryCluster {
  id: string;
  crop: string;
  titleEn: string;
  titleTa: string;
  location: string;
  photoCount: number;
  emoji: string;
  tint: string;
  summaryEn: string;
  summaryTa: string;
  productSlugs: string[];
}

const GALLERY_CLUSTERS: GalleryCluster[] = [
  {
    id: "gal-sugarcane",
    crop: "Sugarcane",
    titleEn: "Subsurface Drip Sugarcane Plots (140 MT/ha)",
    titleTa: "சொட்டுநீர் கரும்பு வயல்கள் (140 MT/ஹெக்டேர்)",
    location: "Karamadai & Sakthi Sugars Belt",
    photoCount: 84,
    emoji: "🎋",
    tint: "bg-mint-tint",
    summaryEn: "Field documentation of vigorous tillering, root mass density, and cane girth under bio-fertigation.",
    summaryTa: "சொட்டுநீர் உயிர் உரப்பாசனத்தில் வளர்ந்த கரும்பு தூர்க்கட்டு மற்றும் வேர் வளர்ச்சி படங்கள்.",
    productSlugs: ["sab-vermi-treat", "bio-potash-soluble-form"],
  },
  {
    id: "gal-coconut",
    crop: "Coconut",
    titleEn: "Coconut Nut Setting & Button-Shedding Recovery",
    titleTa: "தென்னை குரும்பை உதிர்தல் மீட்பு தோப்புகள்",
    location: "Pollachi – Karamadai – Annur",
    photoCount: 92,
    emoji: "🥥",
    tint: "bg-amber-tint",
    summaryEn: "Before/after palm basin vermi-composting, neem cake shielding, and micronutrient recovery.",
    summaryTa: "மண்புழு உரம், வேப்பம் புண்ணாக்கு மற்றும் தென்னை டானிக் பயன்பாட்டிற்குப் பிறகான தோப்புகள்.",
    productSlugs: ["coconut-vitality-care-kit", "organic-neem-cake-nitrogen-shield"],
  },
  {
    id: "gal-banana",
    crop: "Banana",
    titleEn: "Banana Bunch Weight & Wilt Prevention Plots",
    titleTa: "வாழை தார் எடை & வாடல் தடுப்பு தோட்டங்கள்",
    location: "Mettupalayam – Theni",
    photoCount: 68,
    emoji: "🍌",
    tint: "bg-amber-tint",
    summaryEn: "Clean feeder roots and uniform hand count in red soil plots treated with Bio Potash & Neem Cake.",
    summaryTa: "பயோ பொட்டாஷ் மற்றும் வேப்பம் புண்ணாக்கு பயன்படுத்தப்பட்ட செம்மண் வாழைத் தோட்டங்கள்.",
    productSlugs: ["bio-potash-soluble-form", "organic-neem-cake-nitrogen-shield"],
  },
  {
    id: "gal-turmeric",
    crop: "Turmeric",
    titleEn: "Turmeric Rhizome Rot Control & Soil Lab Camps",
    titleTa: "மஞ்சள் கிழங்கு அழுகல் கட்டுப்பாடு & மண் முகாம்கள்",
    location: "Erode – Annur – Western Ghats",
    photoCount: 56,
    emoji: "🟡",
    tint: "bg-subtle",
    summaryEn: "Zero-residue turmeric beds validated with Karamadai Soil & Water Lab reports.",
    summaryTa: "காரமடை மண் ஆய்வக அறிக்கையுடன் இரசாயன எச்சமில்லாத மஞ்சள் வயல்கள்.",
    productSlugs: ["prepaid-soil-water-analysis-kit", "sab-vermi-treat"],
  },
  {
    id: "gal-nursery",
    crop: "Timber",
    titleEn: "SAB Nursery Hardening & Wasteland Agroforestry",
    titleTa: "SAB நாற்றங்கால் & தரிசு நில மரப்பயிர் வளர்ப்பு",
    location: "Karamadai Nursery & Dryland Belts",
    photoCount: 52,
    emoji: "🌳",
    tint: "bg-mint-tint",
    summaryEn: "IFGTB/KFRI-sourced Melia dubia, Teak, Casuarina, and dryland Agave green-cover blocks.",
    summaryTa: "மலைவேம்பு, தேக்கு, சவுக்கு மற்றும் அகேவ் தரிசு நிலப் பசுமைத் தோட்டங்கள்.",
    productSlugs: ["marine-gypsum-calcite-minerals"],
  },
];

export default function FieldResultsPage() {
  const { lang } = useApp();
  const [selectedCrop, setSelectedCrop] = useState("All");

  const cropTabs = ["All", "Sugarcane", "Coconut", "Banana", "Turmeric", "Timber"];
  const visibleClusters = useMemo(
    () =>
      selectedCrop === "All"
        ? GALLERY_CLUSTERS
        : GALLERY_CLUSTERS.filter((g) => g.crop === selectedCrop),
    [selectedCrop]
  );

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-line bg-surface p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Camera className="h-7 w-7 text-forest" />
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">
              {lang === "en"
                ? "Field Results & Photo Clusters (352 Captures)"
                : "கள முடிவுகள் & புகைப்பட தொகுப்பு"}
            </h1>
          </div>
          <StatusBadge variant="safe" iconType="check" label="Verified Karamadai Belt" />
        </div>
        <p className="text-sm sm:text-base text-ink-soft">
          {lang === "en"
            ? "Every crop cluster from our legacy gallery links directly to the Bio-First inputs and case studies used in the field."
            : "ஒவ்வொரு பயிர் களப் படத் தொகுப்பும் அங்கு பயன்படுத்தப்பட்ட உயிர் இடுபொருட்களுடன் நேரடியாக இணைக்கப்பட்டுள்ளது."}
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          {cropTabs.map((crop) => (
            <button
              key={crop}
              type="button"
              onClick={() => setSelectedCrop(crop)}
              className={`pressable min-h-11 rounded-lg border px-4 text-sm font-bold ${
                selectedCrop === crop
                  ? "border-canopy bg-canopy text-white"
                  : "border-line bg-subtle text-ink"
              }`}
            >
              {crop}
            </button>
          ))}
        </div>
      </header>

      <div className="grid gap-5 md:grid-cols-2">
        {visibleClusters.map((cluster) => (
          <article
            key={cluster.id}
            className="hover-lift-child flex flex-col justify-between rounded-xl border border-line bg-surface p-5 shadow-sm"
          >
            <div>
              <div
                className={`mb-4 flex h-36 items-center justify-between rounded-xl border border-line px-6 ${cluster.tint}`}
              >
                <span className="hover-target text-6xl" aria-hidden="true">
                  {cluster.emoji}
                </span>
                <div className="text-right">
                  <div className="text-2xl font-bold text-ink">
                    {cluster.photoCount}
                  </div>
                  <div className="text-xs font-bold uppercase text-ink-muted">
                    Field Photos
                  </div>
                </div>
              </div>

              <div className="text-xs font-bold uppercase text-forest">
                {cluster.location}
              </div>
              <h2 className="mt-1 text-xl font-bold text-ink">
                {lang === "en" ? cluster.titleEn : cluster.titleTa}
              </h2>
              <p className="mt-2 text-sm text-ink-soft">
                {lang === "en" ? cluster.summaryEn : cluster.summaryTa}
              </p>
            </div>

            <div className="mt-4 border-t border-line pt-3">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase text-ink-muted">
                <Sprout className="h-3.5 w-3.5 text-forest" />
                <span>
                  {lang === "en"
                    ? "Shop Inputs Used Here"
                    : "இங்கு பயன்படுத்தப்பட்ட பொருட்கள்"}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {cluster.productSlugs.map((slug) => {
                  const p = PRODUCTS.find((item) => item.slug === slug);
                  if (!p) return null;
                  return (
                    <Link
                      key={slug}
                      href={`/shop/${slug}`}
                      className="pressable inline-flex min-h-10 items-center rounded-lg border border-forest bg-mint-tint px-3 text-xs font-bold text-safe hover:bg-forest hover:text-white"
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

      <div className="rounded-xl border border-line bg-subtle p-4 text-center">
        <Link
          href="/case-studies"
          className="inline-flex min-h-11 items-center font-bold text-forest underline"
        >
          {lang === "en"
            ? "View Full Technical Case Studies & PDFs →"
            : "முழு கள ஆய்வுகள் & PDF-களை காண்க →"}
        </Link>
      </div>
    </div>
  );
}
