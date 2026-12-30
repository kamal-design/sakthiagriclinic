"use client";

import React, { useState } from "react";
import { CalendarCheck, MapPin, MessageCircle } from "lucide-react";

interface VisitRow {
  id: string;
  requestId: string;
  fullName: string;
  whatsappNumber: string;
  district: string;
  pincode: string;
  totalArea: number;
  areaUnit: string;
  preferredDate: string;
  status: string;
  assignedCorridor: string | null;
  assignedAgronomist: string | null;
  agronomistNotes: string | null;
  prescriptionSkus: string[];
}

const CORRIDORS = [
  "Coimbatore–Karamadai–Mettupalayam",
  "Coimbatore–Pollachi–Udumalpet",
  "Erode–Salem NH544",
  "Thanjavur–Trichy Delta",
  "Madurai–Theni–Dindigul",
];

export function FarmVisitsClient({ initialVisits }: { initialVisits: VisitRow[] }) {
  const [visits, setVisits] = useState(initialVisits);
  const [selected, setSelected] = useState<VisitRow | null>(null);
  const [customCartWaUrl, setCustomCartWaUrl] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const res = await fetch("/api/admin/farm-visits", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: selected.id,
        status: selected.status,
        assignedCorridor: selected.assignedCorridor ?? undefined,
        assignedAgronomist: selected.assignedAgronomist ?? undefined,
        agronomistNotes: selected.agronomistNotes ?? undefined,
        prescriptionSkus: selected.prescriptionSkus,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setVisits((prev) =>
        prev.map((v) => (v.id === selected.id ? { ...v, ...data.visit } : v))
      );
      setCustomCartWaUrl(data.customCartWaUrl);
      setSelected(null);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-2.5">
        <CalendarCheck className="h-7 w-7 text-forest" />
        <div>
          <h1 className="text-2xl font-bold text-ink">
            Farm Visit Command Center (38 TN Districts)
          </h1>
          <p className="text-sm text-ink-soft">
            Cluster pending visits by Tamil Nadu highway corridors and send 1-click post-visit prescription links via WhatsApp.
          </p>
        </div>
      </header>

      {customCartWaUrl && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-safe bg-mint-tint p-4 text-sm font-bold text-safe">
          <span>Visit updated & post-visit prescription generated!</span>
          <a
            href={customCartWaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-whatsapp px-4 text-xs font-bold text-white"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Send 1-Click Prescription Cart on WhatsApp</span>
          </a>
        </div>
      )}

      {selected && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border-2 border-forest bg-surface p-5 space-y-4"
        >
          <h2 className="font-bold text-ink">
            Manage Visit {selected.requestId} — {selected.fullName} ({selected.district})
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={selected.status}
              onChange={(e) => setSelected({ ...selected, status: e.target.value })}
              className="min-h-11 rounded-lg border border-line-strong px-3 text-sm font-bold"
            >
              {["NEW", "CONFIRMED", "ASSIGNED", "VISITED", "COMPLETED"].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              value={selected.assignedCorridor ?? CORRIDORS[0]}
              onChange={(e) => setSelected({ ...selected, assignedCorridor: e.target.value })}
              className="min-h-11 rounded-lg border border-line-strong px-3 text-sm font-semibold"
            >
              {CORRIDORS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Assigned Agronomist"
              value={selected.assignedAgronomist ?? ""}
              onChange={(e) => setSelected({ ...selected, assignedAgronomist: e.target.value })}
              className="min-h-11 rounded-lg border border-line-strong px-3 text-sm"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Field Prescription & Dosage Notes"
            value={selected.agronomistNotes ?? ""}
            onChange={(e) => setSelected({ ...selected, agronomistNotes: e.target.value })}
            className="w-full rounded-lg border border-line-strong p-3 text-sm"
          />
          <input
            type="text"
            placeholder="Recommended SKUs (comma-separated, e.g., SAC-BIO-004,SAC-BIO-003)"
            value={selected.prescriptionSkus.join(",")}
            onChange={(e) =>
              setSelected({
                ...selected,
                prescriptionSkus: e.target.value.split(",").map((s) => s.trim()).filter(Boolean),
              })
            }
            className="min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm"
          />
          <div className="flex gap-2">
            <button type="submit" className="pressable min-h-11 rounded-lg bg-forest px-5 text-sm font-bold text-white">
              Save & Build WhatsApp Prescription
            </button>
            <button type="button" onClick={() => setSelected(null)} className="min-h-11 rounded-lg border border-line px-4 text-sm font-bold">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {visits.map((v) => (
          <div key={v.id} className="rounded-xl border border-line bg-surface p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-forest">{v.requestId}</span>
              <span className="rounded bg-mint-tint px-2.5 py-0.5 text-xs font-bold text-safe">
                {v.status}
              </span>
            </div>
            <div className="text-lg font-bold text-ink">{v.fullName}</div>
            <p className="text-sm text-ink-soft">
              {v.district} ({v.pincode}) • {v.totalArea} {v.areaUnit} • Date: {v.preferredDate}
            </p>
            <p className="text-xs font-semibold text-info flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              <span>Corridor: {v.assignedCorridor || "Unassigned"}</span>
            </p>
            <button
              type="button"
              onClick={() => setSelected(v)}
              className="pressable mt-2 min-h-10 rounded-lg border border-forest bg-mint-tint px-3 text-xs font-bold text-safe"
            >
              Route & Prescribe
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
