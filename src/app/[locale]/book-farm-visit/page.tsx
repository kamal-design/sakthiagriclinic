"use client";

import React, { useEffect, useState } from "react";
import { MapPin, MessageCircle } from "lucide-react";
import { TN_DISTRICTS } from "@/lib/data";
import { buildWhatsAppUrl } from "@/lib/config";
import { useApp } from "@/components/providers/AppProviders";
import { StepWizardShell } from "@/components/forms/StepWizardShell";

const DRAFT_KEY = "sac_farm_visit_draft_v1";

export default function BookFarmVisitPage() {
  const { lang } = useApp();
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("Coimbatore");
  const [pincode, setPincode] = useState("641104");
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);
  const [crop, setCrop] = useState("Coconut");
  const [acres, setAcres] = useState("2");
  const [issue, setIssue] = useState("Root wilt / Low yield");
  const [preferredDate, setPreferredDate] = useState("");
  const [whatsappOptIn, setWhatsappOptIn] = useState(true);
  const [requestId, setRequestId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const d = JSON.parse(raw);
        if (d.name) setName(d.name);
        if (d.phone) setPhone(d.phone);
        if (d.district) setDistrict(d.district);
        if (d.pincode) setPincode(d.pincode);
        if (d.crop) setCrop(d.crop);
        if (d.acres) setAcres(d.acres);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({ name, phone, district, pincode, crop, acres })
      );
    } catch {
      // ignore
    }
  }, [name, phone, district, pincode, crop, acres]);

  const handleGps = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setGpsStatus("GPS unavailable on this browser.");
      return;
    }
    setGpsStatus("Reading farm location...");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsStatus(
          `Captured: ${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`
        );
      },
      () => {
        setGpsStatus("Permission denied — enter Pincode & District manually.");
      }
    );
  };

  const canProceed = () => {
    if (step === 0) return name.trim().length >= 2 && /^[6-9]\d{9}$/.test(phone);
    if (step === 1) return Boolean(district) && /^\d{6}$/.test(pincode);
    if (step === 2) return Number(acres) > 0 && Boolean(crop);
    if (step === 3) return Boolean(preferredDate);
    return true;
  };

  const steps = [
    { id: "applicant", label: lang === "en" ? "Applicant" : "பெயர்" },
    { id: "location", label: lang === "en" ? "District & GPS" : "இடம்" },
    { id: "land", label: lang === "en" ? "Land & Crop" : "நிலம் & பயிர்" },
    { id: "slot", label: lang === "en" ? "Date Slot" : "தேதி" },
    { id: "confirm", label: lang === "en" ? "Confirm" : "உறுதி" },
  ];

  const handleSubmit = async () => {
    setErrorMsg(null);
    try {
      const res = await fetch("/api/farm-visits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: name,
          whatsappNumber: phone,
          pincode,
          district,
          totalArea: Number(acres),
          areaUnit: "acre",
          cropAllocations: [{ crop, acres: Number(acres) }],
          preferredDate,
          issueSummary: issue,
          whatsappOptIn,
        }),
      });
      const data = await res.json();
      if (res.ok && data.requestId) {
        setRequestId(data.requestId);
      } else {
        setErrorMsg(data.error ?? "Please verify mobile number and pincode.");
      }
    } catch {
      setRequestId(
        `FV-OFFLINE-${Math.floor(1000 + Math.random() * 9000)}`
      );
    }
  };

  const waMessage = `Vanakkam Sakthi Agri Clinic, Farm Visit Request ${requestId}: ${name}, ${phone}, ${district} (${pincode}), ${acres} Acre ${crop}, Issue: ${issue}, Preferred Date: ${preferredDate}`;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          {lang === "en"
            ? "Book an Agronomist Farm Visit"
            : "வேளாண் நிபுணர் கள வருகை முன்பதிவு"}
        </h1>
        <p className="text-sm text-ink-soft sm:text-base">
          {lang === "en"
            ? "Native 5-step intake across all 38 Tamil Nadu districts (migrated from sacagribala.in) with offline draft autosave."
            : "தமிழ்நாட்டின் 38 மாவட்டங்களுக்கும் எளிய 5-படி கள வருகை முன்பதிவு."}
        </p>
      </header>

      {errorMsg && (
        <div className="rounded-lg border border-danger bg-red-tint p-3 text-sm font-bold text-danger">
          {errorMsg}
        </div>
      )}

      <StepWizardShell
        title={lang === "en" ? "Farm Visit Request" : "கள வருகை விண்ணப்பம்"}
        draftKey={DRAFT_KEY}
        steps={steps}
        currentStep={step}
        onStepChange={setStep}
        canProceed={canProceed()}
        onSubmit={handleSubmit}
        completed={Boolean(requestId)}
        confirmationContent={
          <div className="space-y-4">
            <p className="text-lg font-bold text-ink">
              Request ID: <span className="text-forest">{requestId}</span>
            </p>
            <div className="rounded-lg border border-line bg-surface p-4 text-sm text-ink-soft space-y-1">
              <p><strong>Farmer:</strong> {name} ({phone})</p>
              <p><strong>Location:</strong> {district} — {pincode}</p>
              <p><strong>Crop:</strong> {acres} Acre {crop}</p>
              <p><strong>Preferred Date:</strong> {preferredDate}</p>
            </div>
            <a
              href={buildWhatsAppUrl(waMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-whatsapp px-5 font-bold text-white hover:bg-whatsapp-hover"
            >
              <MessageCircle className="h-5 w-5" />
              <span>
                {lang === "en"
                  ? "Send Request ID on WhatsApp"
                  : "வாட்ஸ்அப்பில் முன்பதிவை அனுப்பவும்"}
              </span>
            </a>
          </div>
        }
      >
        {step === 0 && (
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-ink">
                {lang === "en" ? "Full Name *" : "முழு பெயர் *"}
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Muruganandam R."
                className="min-h-12 w-full rounded-lg border-2 border-line-strong px-3 text-base text-ink"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-bold text-ink">
                {lang === "en"
                  ? "10-digit Mobile / WhatsApp Number (starts 6–9) *"
                  : "10 இலக்க மொபைல் எண் *"}
              </label>
              <input
                type="tel"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="9442253021"
                className="min-h-12 w-full rounded-lg border-2 border-line-strong px-3 text-base text-ink"
              />
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-bold text-ink">
                  {lang === "en"
                    ? "Tamil Nadu District (38)"
                    : "மாவட்டம் (38)"}
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="min-h-12 w-full rounded-lg border-2 border-line-strong bg-surface px-3 text-base font-medium text-ink"
                >
                  {TN_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-bold text-ink">
                  {lang === "en" ? "Pincode (6 digits) *" : "அஞ்சல் குறியீடு *"}
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value.replace(/\D/g, ""))}
                  className="min-h-12 w-full rounded-lg border-2 border-line-strong px-3 text-base text-ink"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleGps}
              className="inline-flex min-h-12 items-center gap-2 rounded-lg border-2 border-forest bg-mint-tint px-4 text-sm font-bold text-safe hover:bg-forest hover:text-white"
            >
              <MapPin className="h-5 w-5" />
              <span>
                {lang === "en"
                  ? "Optional: Capture Farm GPS Pin"
                  : "விருப்பம்: நில GPS இருப்பிடத்தை சேர்"}
              </span>
            </button>
            {gpsStatus && (
              <p className="text-sm font-semibold text-ink-soft">{gpsStatus}</p>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-bold text-ink">
                  {lang === "en" ? "Primary Crop" : "முக்கிய பயிர்"}
                </label>
                <select
                  value={crop}
                  onChange={(e) => setCrop(e.target.value)}
                  className="min-h-12 w-full rounded-lg border-2 border-line-strong bg-surface px-3 text-base text-ink"
                >
                  <option value="Coconut">Coconut / தென்னை</option>
                  <option value="Banana">Banana / வாழை</option>
                  <option value="Mango">Mango / மாம்பழம்</option>
                  <option value="Papaya">Papaya / பப்பாளி</option>
                  <option value="Sugarcane">Sugarcane / கரும்பு</option>
                  <option value="Paddy">Paddy / நெல்</option>
                  <option value="Turmeric">Turmeric / மஞ்சள்</option>
                  <option value="Vegetables">Vegetables / காய்கறிகள்</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-bold text-ink">
                  {lang === "en" ? "Total Acres *" : "மொத்த ஏக்கர் *"}
                </label>
                <input
                  type="number"
                  min="0.25"
                  step="0.25"
                  value={acres}
                  onChange={(e) => setAcres(e.target.value)}
                  className="min-h-12 w-full rounded-lg border-2 border-line-strong px-3 text-base text-ink"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-bold text-ink">
                {lang === "en" ? "Main Field Issue" : "முக்கிய பிரச்சினை"}
              </label>
              <input
                type="text"
                value={issue}
                onChange={(e) => setIssue(e.target.value)}
                className="min-h-12 w-full rounded-lg border-2 border-line-strong px-3 text-base text-ink"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <label className="block text-sm font-bold text-ink">
              {lang === "en"
                ? "Choose Preferred Visit Date *"
                : "விரும்பும் வருகை தேதியைத் தேர்ந்தெடுக்கவும் *"}
            </label>
            <input
              type="date"
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="min-h-12 w-full rounded-lg border-2 border-line-strong px-3 text-base font-semibold text-ink"
            />
            <label className="flex items-start gap-2.5 rounded-lg border border-line bg-subtle p-3 text-sm font-medium text-ink">
              <input
                type="checkbox"
                checked={whatsappOptIn}
                onChange={(e) => setWhatsappOptIn(e.target.checked)}
                className="mt-1 h-4 w-4 accent-forest"
              />
              <span>
                {lang === "en"
                  ? "Receive visit slot confirmation & lab alerts via WhatsApp Utility messages."
                  : "வாட்ஸ்அப் மூலம் வருகை உறுதிப்படுத்தல் மற்றும் ஆய்வக தகவல்களைப் பெற ஒப்புக்கொள்கிறேன்."}
              </span>
            </label>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-3 rounded-xl border border-line bg-subtle p-4 text-sm">
            <h3 className="text-base font-bold text-ink">
              {lang === "en" ? "Review Your Visit Request" : "விவரங்களை சரிபார்க்கவும்"}
            </h3>
            <p><strong>Applicant:</strong> {name} • {phone}</p>
            <p><strong>Location:</strong> {district} ({pincode}) {gpsStatus ? `• ${gpsStatus}` : ""}</p>
            <p><strong>Land & Crop:</strong> {acres} Acre {crop}</p>
            <p><strong>Issue:</strong> {issue}</p>
            <p><strong>Preferred Date:</strong> {preferredDate}</p>
          </div>
        )}
      </StepWizardShell>
    </div>
  );
}
