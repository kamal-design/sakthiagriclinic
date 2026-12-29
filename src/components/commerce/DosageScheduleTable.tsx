"use client";

import React, { useState } from "react";
import { Pause, Volume2 } from "lucide-react";
import { BilingualText, DosageRow } from "@/lib/types";
import { useApp } from "@/components/providers/AppProviders";

interface DosageScheduleTableProps {
  rows: DosageRow[];
  audioGuideSummary?: BilingualText;
}

export function DosageScheduleTable({
  rows,
  audioGuideSummary,
}: DosageScheduleTableProps) {
  const { lang } = useApp();
  const [acres, setAcres] = useState(1);
  const [speaking, setSpeaking] = useState(false);

  const handleListen = () => {
    if (!audioGuideSummary || typeof window === "undefined") return;
    if (!("speechSynthesis" in window)) return;

    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(
      lang === "ta" ? audioGuideSummary.ta : audioGuideSummary.en
    );
    utterance.lang = lang === "ta" ? "ta-IN" : "en-IN";
    utterance.rate = 0.92;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  if (rows.length === 0) return null;

  return (
    <section className="rounded-xl border border-line bg-surface p-4 sm:p-5">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-ink">
            {lang === "en"
              ? "Farmer Dosage Schedule"
              : "பயன்பாட்டு அளவு அட்டவணை"}
          </h2>
          <p className="text-sm text-ink-soft">
            {lang === "en"
              ? "Scale water volume for your field size."
              : "உங்கள் நிலத்தின் பரப்பளவிற்கு ஏற்ப நீரின் அளவை கணக்கிடுங்கள்."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Acreage Multiplier */}
          <div className="flex items-center gap-1 rounded-lg border border-line-strong bg-subtle p-1">
            {[0.5, 1, 2, 5].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setAcres(val)}
                className={`min-h-10 rounded-md px-3 text-sm font-bold transition-colors ${
                  acres === val
                    ? "bg-forest text-white"
                    : "text-ink hover:bg-surface"
                }`}
              >
                {val} {lang === "en" ? "Ac" : "ஏக்"}
              </button>
            ))}
          </div>

          {audioGuideSummary && (
            <button
              type="button"
              onClick={handleListen}
              className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-forest bg-mint-tint px-4 text-sm font-bold text-safe hover:bg-forest hover:text-white transition-colors"
            >
              {speaking ? (
                <Pause className="h-4 w-4 shrink-0" />
              ) : (
                <Volume2 className="h-4 w-4 shrink-0" />
              )}
              <span>
                {speaking
                  ? lang === "en"
                    ? "Stop Audio"
                    : "நிறுத்து"
                  : lang === "en"
                  ? "Listen in Tamil"
                  : "தமிழில் கேளுங்கள்"}
              </span>
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="bg-canopy text-white">
              <th className="p-3 text-sm font-bold">
                {lang === "en" ? "Crop" : "பயிர்"}
              </th>
              <th className="p-3 text-sm font-bold">
                {lang === "en" ? "Issue" : "பிரச்சினை"}
              </th>
              <th className="p-3 text-sm font-bold">
                {lang === "en" ? "Dose / L & Acre" : "அளவு / லிட்டர் & ஏக்கர்"}
              </th>
              <th className="p-3 text-sm font-bold">
                {lang === "en"
                  ? `Water (${acres} Ac)`
                  : `தண்ணீர் (${acres} ஏக்)`}
              </th>
              <th className="p-3 text-sm font-bold">
                {lang === "en" ? "Method & Wait" : "முறை & காத்திருப்பு"}
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr
                key={idx}
                className={idx % 2 === 1 ? "bg-subtle" : "bg-surface"}
              >
                <td className="border-t border-line p-3 text-base font-bold text-ink">
                  {lang === "en" ? row.crop.en : row.crop.ta}
                </td>
                <td className="border-t border-line p-3 text-sm font-medium text-ink-soft">
                  {lang === "en" ? row.issue.en : row.issue.ta}
                </td>
                <td className="border-t border-line p-3">
                  <div className="text-base font-bold text-forest">
                    {row.dosePerLiter}
                  </div>
                  <div className="text-xs font-semibold text-ink-soft">
                    {row.dosePerAcre}
                  </div>
                </td>
                <td className="border-t border-line p-3 text-base font-bold text-ink">
                  {row.waterLitersPerAcre > 0
                    ? `${Math.round(row.waterLitersPerAcre * acres)} L`
                    : "Dry Sample"}
                </td>
                <td className="border-t border-line p-3 text-sm font-medium text-ink">
                  {lang === "en" ? row.methodAndWait.en : row.methodAndWait.ta}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
