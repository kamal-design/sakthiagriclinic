"use client";

import React, { useMemo, useState } from "react";
import { Calculator, Sprout, Trees } from "lucide-react";
import { NURSERY_VARIETIES } from "@/lib/data";
import { formatINR, SITE_CONFIG } from "@/lib/config";
import { useApp } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ComplianceGateCTA } from "@/components/commerce/ComplianceGateCTA";
import { StepWizardShell } from "@/components/forms/StepWizardShell";

export default function NurseryPage() {
  const { lang } = useApp();
  const [selectedId, setSelectedId] = useState(NURSERY_VARIETIES[0].id);
  const [areaValue, setAreaValue] = useState("1");
  const [areaUnit, setAreaUnit] = useState<"acre" | "cent" | "hectare">("acre");
  const [bookingStep, setBookingStep] = useState(0);
  const [farmerName, setFarmerName] = useState("");
  const [phone, setPhone] = useState("");
  const [seasonSlot, setSeasonSlot] = useState("May–Jun (Pre-Monsoon)");
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const selectedVariety =
    NURSERY_VARIETIES.find((v) => v.id === selectedId) ?? NURSERY_VARIETIES[0];

  const acresNormalized = useMemo(() => {
    const val = Math.max(0, Number(areaValue) || 0);
    if (areaUnit === "cent") return val / 100;
    if (areaUnit === "hectare") return val * 2.471;
    return val;
  }, [areaValue, areaUnit]);

  const estimatedSaplings = Math.ceil(
    acresNormalized * selectedVariety.plantsPerAcre
  );
  const estimatedCost = selectedVariety.pricePerSapling
    ? estimatedSaplings * selectedVariety.pricePerSapling
    : null;
  const advanceAmount =
    estimatedCost && selectedVariety.advancePct > 0
      ? Math.round((estimatedCost * selectedVariety.advancePct) / 100)
      : null;

  // Illustrative 10-year CO2 sequestration estimate in metric tonnes
  const illustrativeCo2Tonnes10Yr = +(
    (estimatedSaplings * selectedVariety.co2KgPerTreePerYear * 10) /
    1000
  ).toFixed(1);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Sprout className="h-7 w-7 text-forest" />
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">
              {lang === "en"
                ? "SAB Nursery, Spacing & Carbon Calculator"
                : "SAB நாற்றங்கால், இடைவெளி & பசுமை கணக்கிடு"}
            </h1>
          </div>
          <StatusBadge
            variant="info"
            iconType="check"
            label={lang === "en" ? "IFGTB / KFRI / CDB Sourcing" : "சான்றளிக்கப்பட்ட தாய்மரம்"}
          />
        </div>
        <p className="mt-2 text-sm text-ink-soft sm:text-base">
          {lang === "en"
            ? "Calculate exact sapling counts, seasonal slots, and illustrative carbon sequestration. Red Sandalwood & Rosewood are strictly OFFLINE_RESTRICTED under TN Timber Transit Rules."
            : "உங்கள் நில அளவிற்கு ஏற்ப கன்றுகளின் எண்ணிக்கை மற்றும் பசுமை பலன்களை கணக்கிடுங்கள். செம்மரம் & ஈட்டி மரம் நேரடி வன அனுமதி விசாரணைக்கு மட்டுமே."}
        </p>
      </section>

      <section className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-xl border border-line bg-surface p-5 space-y-4">
          <div className="flex items-center gap-2 font-bold text-ink text-lg">
            <Calculator className="h-5 w-5 text-forest" />
            <span>
              {lang === "en"
                ? "Step 1: Select Species & Area"
                : "படி 1: வகை & நில அளவை தேர்ந்தெடுக்கவும்"}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="nursery-crop"
                className="mb-1.5 block text-sm font-bold text-ink"
              >
                {lang === "en" ? "Crop / Timber Variety" : "மர / பயிர் வகை"}
              </label>
              <select
                id="nursery-crop"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="min-h-12 w-full rounded-lg border-2 border-line-strong bg-surface px-3 text-base font-semibold text-ink"
              >
                {NURSERY_VARIETIES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.emoji} {lang === "en" ? v.name.en : v.name.ta}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  htmlFor="nursery-area"
                  className="mb-1.5 block text-sm font-bold text-ink"
                >
                  {lang === "en" ? "Land Area" : "நில அளவு"}
                </label>
                <input
                  id="nursery-area"
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={areaValue}
                  onChange={(e) => setAreaValue(e.target.value)}
                  className="min-h-12 w-full rounded-lg border-2 border-line-strong bg-surface px-3 text-base font-bold text-ink"
                />
              </div>
              <div>
                <label
                  htmlFor="nursery-unit"
                  className="mb-1.5 block text-sm font-bold text-ink"
                >
                  {lang === "en" ? "Unit" : "அலகு"}
                </label>
                <select
                  id="nursery-unit"
                  value={areaUnit}
                  onChange={(e) =>
                    setAreaUnit(e.target.value as "acre" | "cent" | "hectare")
                  }
                  className="min-h-12 w-full rounded-lg border-2 border-line-strong bg-surface px-3 text-base font-semibold text-ink"
                >
                  <option value="acre">Acre</option>
                  <option value="cent">Cent</option>
                  <option value="hectare">Hectare</option>
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-line bg-subtle p-4 sm:grid-cols-4">
            <div>
              <div className="text-xs font-bold uppercase text-ink-muted">
                {lang === "en" ? "Spacing" : "இடைவெளி"}
              </div>
              <div className="mt-1 text-lg font-bold text-ink">
                {selectedVariety.spacingFt}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold uppercase text-ink-muted">
                {lang === "en" ? "Saplings" : "கன்றுகள்"}
              </div>
              <div className="mt-1 text-2xl font-bold text-forest">
                {estimatedSaplings}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold uppercase text-ink-muted">
                {lang === "en" ? "Est. Total" : "மதிப்பீடு"}
              </div>
              <div className="mt-1 text-lg font-bold text-ink">
                {estimatedCost ? formatINR(estimatedCost) : "On Inquiry"}
              </div>
              {advanceAmount && (
                <div className="text-[11px] font-semibold text-ink-soft">
                  {selectedVariety.advancePct}% Adv: {formatINR(advanceAmount)}
                </div>
              )}
            </div>
            <div>
              <div className="text-xs font-bold uppercase text-safe flex items-center gap-1">
                <Trees className="h-3.5 w-3.5" />
                <span>10-Yr CO₂</span>
              </div>
              <div className="mt-1 text-lg font-bold text-safe">
                ~{illustrativeCo2Tonnes10Yr} t
              </div>
              <div className="text-[11px] font-medium text-ink-muted">
                Illustrative
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-sm text-ink-soft">
            <StatusBadge
              variant={selectedVariety.badgeVariant}
              label={
                lang === "en"
                  ? selectedVariety.badgeLabel.en
                  : selectedVariety.badgeLabel.ta
              }
            />
            <span>
              <strong>{lang === "en" ? "Window:" : "பருவம்:"}</strong>{" "}
              {lang === "en"
                ? selectedVariety.plantingWindow.en
                : selectedVariety.plantingWindow.ta}
            </span>
            <span>•</span>
            <span>
              <strong>{lang === "en" ? "Stock:" : "இருப்பு:"}</strong>{" "}
              {selectedVariety.availableQty > 0
                ? `${selectedVariety.availableQty} ready`
                : "Offline permit check"}
            </span>
          </div>

          <ComplianceGateCTA
            sku={selectedVariety.id.toUpperCase()}
            productName={`${selectedVariety.name.en} (${estimatedSaplings} saplings)`}
            checkoutMode={selectedVariety.checkoutMode}
            requiresRegNumber={selectedVariety.checkoutMode === "OFFLINE_RESTRICTED"}
            regNumber={
              selectedVariety.checkoutMode === "OFFLINE_RESTRICTED"
                ? "FOREST-PERMIT-REQUIRED"
                : null
            }
            whatsappPhone={SITE_CONFIG.whatsappPhone}
            onOpenBooking={() => {
              document
                .getElementById("nursery-booking-wizard")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          />
        </div>

        <div id="nursery-booking-wizard" className="lg:col-span-5">
          <StepWizardShell
            title={
              lang === "en"
                ? "Pre-Book Nursery Slot"
                : "நாற்றங்கால் முன்பதிவு"
            }
            draftKey="sac_nursery_draft"
            steps={[
              { id: "slot", label: lang === "en" ? "Slot" : "பருவம்" },
              { id: "contact", label: lang === "en" ? "Details" : "விவரம்" },
            ]}
            currentStep={bookingStep}
            onStepChange={setBookingStep}
            canProceed={
              bookingStep === 0
                ? selectedVariety.checkoutMode === "NURSERY_PREBOOK"
                : Boolean(farmerName.trim() && phone.trim().length >= 10)
            }
            completed={Boolean(submittedRef)}
            onSubmit={() =>
              setSubmittedRef(
                `SAB-${Math.floor(100000 + Math.random() * 900000)}`
              )
            }
            confirmationContent={
              <div className="space-y-3 text-sm text-ink">
                <p className="font-bold">
                  Request ID: <span className="text-forest">{submittedRef}</span>
                </p>
                <p>
                  {selectedVariety.name.en} • {estimatedSaplings} saplings •{" "}
                  {seasonSlot}
                </p>
                <p className="text-ink-soft">
                  Our Karamadai SAB Nursery team will confirm your advance UPI
                  slot and pickup window via WhatsApp Utility alert.
                </p>
              </div>
            }
          >
            {bookingStep === 0 ? (
              <div className="space-y-3">
                <p className="text-sm font-medium text-ink-soft">
                  {selectedVariety.checkoutMode === "OFFLINE_RESTRICTED"
                    ? "Red Sandalwood & Rosewood cannot be pre-booked online. Use the WhatsApp verification button on the left."
                    : `Booking ${estimatedSaplings} saplings of ${selectedVariety.name.en}`}
                </p>
                <label className="block text-sm font-bold text-ink">
                  {lang === "en"
                    ? "Preferred Season Window"
                    : "தேவையான பருவம்"}
                </label>
                <select
                  value={seasonSlot}
                  onChange={(e) => setSeasonSlot(e.target.value)}
                  className="min-h-12 w-full rounded-lg border-2 border-line-strong bg-surface px-3 text-base font-medium text-ink"
                >
                  <option>May–Jun (Pre-Monsoon)</option>
                  <option>Jul–Dec (Monsoon / NE)</option>
                  <option>Jan–Mar (Drip-Ready Plot)</option>
                </select>
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-sm font-bold text-ink">
                    {lang === "en" ? "Farmer Name" : "விவசாயி பெயர்"}
                  </label>
                  <input
                    type="text"
                    value={farmerName}
                    onChange={(e) => setFarmerName(e.target.value)}
                    placeholder="e.g., Senthil Kumar"
                    className="min-h-12 w-full rounded-lg border-2 border-line-strong px-3 text-base text-ink"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-bold text-ink">
                    {lang === "en" ? "WhatsApp / Mobile Number" : "மொபைல் எண்"}
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="94422 XXXXX"
                    className="min-h-12 w-full rounded-lg border-2 border-line-strong px-3 text-base text-ink"
                  />
                </div>
              </div>
            )}
          </StepWizardShell>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-surface p-5">
        <h2 className="mb-3 text-xl font-bold text-ink">
          {lang === "en"
            ? "Verified SAB Nursery Varieties & Carbon Reference"
            : "SAB நாற்றங்கால் வகைகள் & இடைவெளி அட்டவணை"}
        </h2>
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[700px] border-collapse text-left">
            <thead>
              <tr className="bg-canopy text-white text-sm">
                <th className="p-3">Variety</th>
                <th className="p-3">Spacing</th>
                <th className="p-3">Plants / Ha</th>
                <th className="p-3">Planting Window</th>
                <th className="p-3">Source Origin</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {NURSERY_VARIETIES.map((v, idx) => (
                <tr key={v.id} className={idx % 2 === 1 ? "bg-subtle" : "bg-surface"}>
                  <td className="border-t border-line p-3 font-bold text-ink">
                    {v.emoji} {lang === "en" ? v.name.en : v.name.ta}
                  </td>
                  <td className="border-t border-line p-3 font-semibold text-ink-soft">
                    {v.spacingFt}
                  </td>
                  <td className="border-t border-line p-3 font-bold text-forest">
                    {v.plantsPerHa} / ha
                  </td>
                  <td className="border-t border-line p-3 text-sm text-ink-soft">
                    {lang === "en" ? v.plantingWindow.en : v.plantingWindow.ta}
                  </td>
                  <td className="border-t border-line p-3 text-sm text-ink-soft">
                    {v.sourceOrigin}
                  </td>
                  <td className="border-t border-line p-3">
                    <StatusBadge
                      variant={v.badgeVariant}
                      label={lang === "en" ? v.badgeLabel.en : v.badgeLabel.ta}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
