"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, MessageCircle } from "lucide-react";

interface FarmerOption {
  id: string;
  fullName: string;
  phoneWhatsapp: string;
  district: string | null;
}

export function NewSoilReportClient({
  farmers,
  defaultFarmerId,
}: {
  farmers: FarmerOption[];
  defaultFarmerId?: string;
}) {
  const [farmerId, setFarmerId] = useState(defaultFarmerId || farmers[0]?.id || "");
  const [reportType, setReportType] = useState<"SOIL" | "WATER">("SOIL");
  const [ph, setPh] = useState("7.8");
  const [ecDsM, setEcDsM] = useState("1.1");
  const [organicCarbonPct, setOrganicCarbonPct] = useState("0.45");
  const [nitrogenKgHa, setNitrogenKgHa] = useState("215");
  const [phosphorusKgHa, setPhosphorusKgHa] = useState("19");
  const [potassiumKgHa, setPotassiumKgHa] = useState("240");
  const [boronPpm, setBoronPpm] = useState("0.35");
  const [waterTdsPpm, setWaterTdsPpm] = useState("720");
  const [notesEn, setNotesEn] = useState("");
  const [notesTa, setNotesTa] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [publishNow, setPublishNow] = useState(true);
  const [result, setResult] = useState<{ sampleCode: string; waUrl: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/soil-reports", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        farmerId,
        reportType,
        ph: ph ? Number(ph) : null,
        ecDsM: ecDsM ? Number(ecDsM) : null,
        organicCarbonPct: organicCarbonPct ? Number(organicCarbonPct) : null,
        nitrogenKgHa: nitrogenKgHa ? Number(nitrogenKgHa) : null,
        phosphorusKgHa: phosphorusKgHa ? Number(phosphorusKgHa) : null,
        potassiumKgHa: potassiumKgHa ? Number(potassiumKgHa) : null,
        boronPpm: boronPpm ? Number(boronPpm) : null,
        waterTdsPpm: waterTdsPpm ? Number(waterTdsPpm) : null,
        agronomistNotesEn: notesEn,
        agronomistNotesTa: notesTa,
        pdfUrl,
        publishNow,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to publish report");
      return;
    }
    setResult({
      sampleCode: data.report.sampleCode,
      waUrl: data.whatsappUtilityAlertUrl,
    });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <Link
        href="/admin/soil-reports"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-forest hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Lab Reports</span>
      </Link>

      <h1 className="text-2xl font-bold text-ink">
        Structured Soil & Water Lab Entry
      </h1>

      {result ? (
        <div className="rounded-xl border-2 border-safe bg-mint-tint p-6 space-y-3">
          <h2 className="text-xl font-bold text-safe">
            Saved & Published: {result.sampleCode}
          </h2>
          <p className="text-sm text-ink-soft">
            Bio-First recommendations have been attached and the farmer&apos;s `/my-farm` dashboard is updated.
          </p>
          <a
            href={result.waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pressable inline-flex min-h-12 items-center gap-2 rounded-lg bg-whatsapp px-5 font-bold text-white"
          >
            <MessageCircle className="h-5 w-5" />
            <span>Send WhatsApp Report-Ready Alert (₹0.115)</span>
          </a>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-line bg-surface p-6 space-y-4"
        >
          {error && (
            <div className="rounded-lg border border-danger bg-red-tint p-3 text-sm font-bold text-danger">
              {error}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold text-ink-muted">Farmer Account</label>
              <select
                value={farmerId}
                onChange={(e) => setFarmerId(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm font-semibold"
              >
                {farmers.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.fullName} ({f.phoneWhatsapp}) — {f.district || "TN"}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-ink-muted">Report Type</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value as "SOIL" | "WATER")}
                className="mt-1 min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm font-semibold"
              >
                <option value="SOIL">SOIL</option>
                <option value="WATER">WATER</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <label className="text-xs font-bold text-ink-muted">pH</label>
              <input value={ph} onChange={(e) => setPh(e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-muted">EC (dS/m)</label>
              <input value={ecDsM} onChange={(e) => setEcDsM(e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-muted">Org. Carbon %</label>
              <input value={organicCarbonPct} onChange={(e) => setOrganicCarbonPct(e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-muted">Boron (ppm)</label>
              <input value={boronPpm} onChange={(e) => setBoronPpm(e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-muted">N (kg/ha)</label>
              <input value={nitrogenKgHa} onChange={(e) => setNitrogenKgHa(e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-muted">P (kg/ha)</label>
              <input value={phosphorusKgHa} onChange={(e) => setPhosphorusKgHa(e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-muted">K (kg/ha)</label>
              <input value={potassiumKgHa} onChange={(e) => setPotassiumKgHa(e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm" />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-muted">Water TDS (ppm)</label>
              <input value={waterTdsPpm} onChange={(e) => setWaterTdsPpm(e.target.value)} className="mt-1 min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm" />
            </div>
          </div>

          <input
            type="text"
            placeholder="Signed PDF URL (optional)"
            value={pdfUrl}
            onChange={(e) => setPdfUrl(e.target.value)}
            className="min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <textarea
              rows={2}
              placeholder="Agronomist Notes (English)"
              value={notesEn}
              onChange={(e) => setNotesEn(e.target.value)}
              className="w-full rounded-lg border border-line-strong p-3 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Agronomist Notes (Tamil / தமிழ்)"
              value={notesTa}
              onChange={(e) => setNotesTa(e.target.value)}
              className="w-full rounded-lg border border-line-strong p-3 text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-sm font-semibold">
            <input
              type="checkbox"
              checked={publishNow}
              onChange={(e) => setPublishNow(e.target.checked)}
              className="h-4 w-4 accent-forest"
            />
            <span>Publish immediately to /my-farm & auto-attach Bio-First inputs</span>
          </label>

          <button
            type="submit"
            className="pressable min-h-12 w-full rounded-lg bg-forest font-bold text-white hover:bg-forest-hover"
          >
            Save Lab Report & Trigger Recommendation
          </button>
        </form>
      )}
    </div>
  );
}
