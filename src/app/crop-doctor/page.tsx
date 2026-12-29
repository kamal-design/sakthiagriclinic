"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertTriangle, Camera, Stethoscope, Upload } from "lucide-react";
import { PRODUCTS } from "@/lib/data";
import { useApp } from "@/components/providers/AppProviders";
import { VoiceSearchBar } from "@/components/navigation/VoiceSearchBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ProductCard } from "@/components/commerce/ProductCard";
import { ActionButton } from "@/components/ui/ActionButton";

export default function CropDoctorPage() {
  const { lang } = useApp();
  const [symptom, setSymptom] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [resultShown, setResultShown] = useState(false);

  const recommendedProducts = PRODUCTS.filter(
    (p) => p.slug === "antagon-bio-fungicide" || p.slug === "sab-soil-pro-actor"
  );

  const handleAnalyze = () => {
    setResultShown(true);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Stethoscope className="h-7 w-7 text-forest" />
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">
              {lang === "en" ? "AI Crop Doctor" : "AI பயிர் மருத்துவர்"}
            </h1>
          </div>
          <StatusBadge
            variant="warn"
            iconType="warning"
            label={
              lang === "en"
                ? "Preliminary Triage Only"
                : "ஆரம்பநிலை ஆலோசனை மட்டும்"
            }
          />
        </div>

        <p className="mt-2 text-base text-ink-soft">
          {lang === "en"
            ? "Upload a clear leaf/root photo or speak your crop problem in Tamil. We suggest safe Bio-First steps before chemical sprays."
            : "இலை/வேர் புகைப்படம் எடுக்கவும் அல்லது உங்கள் பயிர் பிரச்சினையை தமிழில் சொல்லவும்."}
        </p>

        {/* Disclaimer Banner */}
        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-warn/40 bg-amber-tint p-3 text-sm font-medium text-warn">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>
            {lang === "en"
              ? "Human Agronomist Disclaimer: Automated triage cannot replace field inspection. For severe outbreaks, book a Karamadai agronomist farm visit immediately."
              : "குறிப்பு: AI கணிப்பு நேரடி கள ஆய்வுக்கு மாற்று அல்ல. கடுமையான நோய் பாதிப்புக்கு உடனே கள வருகையை முன்பதிவு செய்யுங்கள்."}
          </span>
        </div>

        {/* Upload + Voice Input */}
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-forest bg-mint-tint/50 p-5 text-center hover:bg-mint-tint">
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setFileName(f.name);
              }}
            />
            <Camera className="h-9 w-9 text-forest" />
            <span className="mt-2 text-base font-bold text-ink">
              {fileName
                ? fileName
                : lang === "en"
                ? "Tap to Take Leaf / Root Photo"
                : "இலை / வேர் புகைப்படம் எடுக்கவும்"}
            </span>
            <span className="mt-1 text-xs font-semibold text-ink-soft">
              <Upload className="mr-1 inline h-3.5 w-3.5" />
              JPG / PNG / WebP • Works on entry-level Android
            </span>
          </label>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-line bg-subtle p-4">
            <div>
              <h2 className="text-base font-bold text-ink mb-2">
                {lang === "en"
                  ? "Or speak / describe symptoms"
                  : "அல்லது அறிகுறிகளை சொல்லுங்கள்"}
              </h2>
              <VoiceSearchBar
                value={symptom}
                onChange={setSymptom}
                showSuggestions
                placeholder={
                  lang === "en"
                    ? "e.g., yellow leaves on banana, button shedding..."
                    : "எ.கா. வாழை இலை மஞ்சள் நிறம், குரும்பை உதிர்தல்..."
                }
              />
            </div>

            <ActionButton
              variant="forest"
              fullWidth
              disabled={!symptom.trim() && !fileName}
              onClick={handleAnalyze}
            >
              {lang === "en"
                ? "Get Bio-First Triage Plan"
                : "உயிர்-முதன்மை தீர்வு பெறுக"}
            </ActionButton>
          </div>
        </div>
      </section>

      {resultShown && (
        <section className="space-y-4 rounded-2xl border-2 border-safe bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <StatusBadge
                variant="safe"
                iconType="check"
                label={
                  lang === "en"
                    ? "Preliminary Bio-First Suggestion"
                    : "ஆரம்பநிலை உயிர்-முதன்மை பரிந்துரை"
                }
              />
              <h2 className="mt-2 text-xl font-bold text-ink">
                {lang === "en"
                  ? "Suspected Root Moisture / Fungal Wilt Stress"
                  : "வேர் ஈரப்பதம் / பூஞ்சை வாடல் அழுத்தம்"}
              </h2>
              <p className="mt-1 text-sm text-ink-soft">
                {lang === "en"
                  ? "Check drainage near the root zone first. Avoid mixing chemical fungicides with living bio-consortia within 7 days."
                  : "முதலில் வேர் பகுதியில் நீர் தேங்காமல் இருப்பதை உறுதி செய்யவும். 7 நாட்களுக்குள் இரசாயன மருந்துடன் கலக்க வேண்டாம்."}
              </p>
            </div>

            <Link
              href="/book-farm-visit"
              className="inline-flex min-h-12 items-center rounded-lg bg-terracotta px-5 text-sm font-bold text-white hover:bg-terracotta-hover"
            >
              {lang === "en"
                ? "Urgent Outbreak? Book Farm Visit"
                : "அவசர உதவிக்கு கள வருகை முன்பதிவு"}
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {recommendedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
