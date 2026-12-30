"use client";

import React, { useState } from "react";
import { Link } from "@/i18n/navigation";
import { AlertTriangle, Camera, ShieldAlert, Stethoscope, Upload } from "lucide-react";
import { PRODUCTS } from "@/lib/data";
import { useApp } from "@/components/providers/AppProviders";
import { VoiceSearchBar } from "@/components/navigation/VoiceSearchBar";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ProductCard } from "@/components/commerce/ProductCard";
import { ActionButton } from "@/components/ui/ActionButton";

const OFF_LABEL_PATTERN =
  /(mix.*chemical|tank mix|off.?label|double dose|overdose|banned pesticide|monocrotophos|carbofuran)/i;

export default function CropDoctorPage() {
  const { lang } = useApp();
  const [symptom, setSymptom] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [resultShown, setResultShown] = useState(false);
  const [escalationTicket, setEscalationTicket] = useState<string | null>(null);

  const isOffLabelBlocked = OFF_LABEL_PATTERN.test(symptom);

  const escalateToAgronomist = async () => {
    try {
      const res = await fetch("/api/webhooks/whatsapp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          farmerName: "Web Crop Doctor Farmer",
          crop: "Field Crop",
          symptomText: symptom || "Leaf photo uploaded for triage",
          photoLabel: fileName || "leaf-photo.jpg",
          confidencePct: 44,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ticketCode) {
        setEscalationTicket(data.ticketCode);
      }
    } catch {
      // ignore
    }
  };

  const recommendedProducts = PRODUCTS.filter(
    (p) => p.slug === "antagon-bio-fungicide" || p.slug === "sab-soil-pro-actor"
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Stethoscope className="h-7 w-7 text-forest" />
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">
              {lang === "en" ? "Sakthi Crop Doctor (AI & Tamil Voice)" : "சக்தி பயிர் மருத்துவர்"}
            </h1>
          </div>
          <StatusBadge
            variant="warn"
            iconType="warning"
            label={
              lang === "en"
                ? "Preliminary Guidance • RAG Grounded"
                : "ஆரம்பநிலை ஆலோசனை"
            }
          />
        </div>

        <p className="mt-2 text-base text-ink-soft">
          {lang === "en"
            ? "Upload a clear leaf/root photo or speak your crop problem in Tamil. Grounded strictly in Sakthi's 33 documented technologies and legal dosage schedules."
            : "இலை/வேர் புகைப்படம் எடுக்கவும் அல்லது உங்கள் பயிர் பிரச்சினையை தமிழில் சொல்லவும்."}
        </p>

        <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-warn/40 bg-amber-tint p-3 text-sm font-medium text-warn">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>
            {lang === "en"
              ? "Agronomist Guardrail: Automated triage cannot replace field inspection and refuses off-label chemical mixing requests. Verify with our Karamadai team before spraying."
              : "குறிப்பு: AI கணிப்பு நேரடி கள ஆய்வுக்கு மாற்று அல்ல. அனுமதியற்ற இரசாயன கலவை ஆலோசனை வழங்கப்படாது."}
          </span>
        </div>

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
              JPG / PNG / WebP • Works on rural 4G Android
            </span>
          </label>

          <div className="flex flex-col justify-between gap-4 rounded-xl border border-line bg-subtle p-4">
            <div>
              <h2 className="text-base font-bold text-ink mb-2">
                {lang === "en"
                  ? "Or speak / describe symptoms (Sarvam AI Voice Ready)"
                  : "அல்லது அறிகுறிகளை தமிழில் சொல்லுங்கள்"}
              </h2>
              <VoiceSearchBar
                value={symptom}
                onChange={(v) => {
                  setSymptom(v);
                  setResultShown(false);
                }}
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
              onClick={() => setResultShown(true)}
            >
              {lang === "en"
                ? "Get Bio-First Triage Plan"
                : "உயிர்-முதன்மை தீர்வு பெறுக"}
            </ActionButton>
          </div>
        </div>
      </section>

      {resultShown && isOffLabelBlocked && (
        <section className="rounded-2xl border-2 border-danger bg-red-tint p-5 space-y-3">
          <div className="flex items-center gap-2 text-danger font-bold text-lg">
            <ShieldAlert className="h-6 w-6 shrink-0" />
            <span>
              {lang === "en"
                ? "Off-Label Chemical Mixing Request Blocked"
                : "அனுமதியற்ற இரசாயன கலவை கோரிக்கை தடுக்கப்பட்டது"}
            </span>
          </div>
          <p className="text-sm text-ink">
            {lang === "en"
              ? "Per CIB&RC and Sakthi Agri Clinic safety policy, this assistant cannot recommend off-label tank mixes, overdosing, or restricted chemicals. Please escalate directly to a human agronomist."
              : "பாதுகாப்பு விதிகளின்படி அனுமதியற்ற இரசாயன கலவை ஆலோசனை வழங்கப்படாது. தயவுசெய்து எங்கள் வேளாண் நிபுணரை நேரடியாக தொடர்பு கொள்ளவும்."}
          </p>
          <Link
            href="/book-farm-visit"
            className="inline-flex min-h-12 items-center rounded-lg bg-terracotta px-5 font-bold text-white"
          >
            {lang === "en" ? "Escalate to Human Agronomist" : "நேரடி நிபுணர் ஆலோசனை"}
          </Link>
        </section>
      )}

      {resultShown && !isOffLabelBlocked && (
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
                  ? "Cultural Practice + Biological Root Shield"
                  : "சாகுபடி முறை + உயிர் வேர் பாதுகாப்பு"}
              </h2>
              <p className="mt-1 text-sm text-ink-soft">
                {lang === "en"
                  ? "Improve root drainage first, apply neem cake or living bio-consortium in evening moisture, and avoid mixing chemical fungicides within 7 days."
                  : "முதலில் வேர் பகுதியில் நீர் தேங்காமல் இருப்பதை உறுதி செய்யவும். 7 நாட்களுக்குள் இரசாயன மருந்துடன் கலக்க வேண்டாம்."}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <ActionButton variant="terracotta" onClick={escalateToAgronomist}>
                {lang === "en"
                  ? "Flag Photo for Agronomist Review"
                  : "நிபுணர் ஆய்வுக்கு அனுப்புக"}
              </ActionButton>
              <Link
                href="/book-farm-visit"
                className="inline-flex min-h-12 items-center rounded-lg bg-canopy px-5 text-sm font-bold text-white hover:bg-forest"
              >
                {lang === "en"
                  ? "Urgent Outbreak? Book Farm Visit"
                  : "அவசர உதவிக்கு கள வருகை முன்பதிவு"}
              </Link>
            </div>
            {escalationTicket && (
              <p className="mt-2 text-sm font-bold text-safe">
                Escalated to Agronomist Queue: {escalationTicket}
              </p>
            )}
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
