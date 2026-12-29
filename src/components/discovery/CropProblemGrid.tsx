"use client";

import React, { useState } from "react";
import { useRouter } from "@/i18n/navigation";
import { CROP_TILES, PROBLEM_TILES } from "@/lib/data";
import { useApp } from "@/components/providers/AppProviders";

interface CropProblemGridProps {
  onSelect?: (mode: "crop" | "problem", filterKey: string) => void;
  navigateOnSelect?: boolean;
  activeFilter?: string;
}

export function CropProblemGrid({
  onSelect,
  navigateOnSelect = false,
  activeFilter,
}: CropProblemGridProps) {
  const { lang } = useApp();
  const router = useRouter();
  const [tab, setTab] = useState<"crop" | "problem">("crop");

  const tiles = tab === "crop" ? CROP_TILES : PROBLEM_TILES;

  const handleTileClick = (filterKey: string) => {
    onSelect?.(tab, filterKey);
    if (navigateOnSelect) {
      const param = tab === "crop" ? "crop" : "problem";
      router.push(`/shop?${param}=${encodeURIComponent(filterKey)}`);
    }
  };

  return (
    <section className="w-full">
      {/* High-contrast Mode Toggle */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-bold text-ink sm:text-2xl">
          {lang === "en"
            ? "Find Solutions Fast"
            : "தீர்வுகளை விரைவாகக் கண்டறியுங்கள்"}
        </h2>
        <div
          role="tablist"
          aria-label="Browse by crop or problem"
          className="inline-flex rounded-xl border border-line-strong bg-subtle p-1"
        >
          <button
            role="tab"
            aria-selected={tab === "crop"}
            data-testid="crop-tab-btn"
            type="button"
            onClick={() => setTab("crop")}
            className={`pressable min-h-11 rounded-lg px-4 text-sm font-bold ${
              tab === "crop"
                ? "bg-canopy text-white"
                : "text-ink hover:bg-surface"
            }`}
          >
            {lang === "en" ? "By Crop" : "பயிர் வாரியாக"}
          </button>
          <button
            role="tab"
            aria-selected={tab === "problem"}
            data-testid="problem-tab-btn"
            type="button"
            onClick={() => setTab("problem")}
            className={`pressable min-h-11 rounded-lg px-4 text-sm font-bold ${
              tab === "problem"
                ? "bg-canopy text-white"
                : "text-ink hover:bg-surface"
            }`}
          >
            {lang === "en" ? "By Problem" : "பிரச்சினை வாரியாக"}
          </button>
        </div>
      </div>

      {/* Explicit Grid (No swipe-dot carousels) */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {tiles.map((tile) => {
          const isSelected = activeFilter === tile.filterKey;
          return (
            <button
              key={tile.id}
              type="button"
              onClick={() => handleTileClick(tile.filterKey)}
              className={`hover-lift-child pressable flex min-h-32 flex-col items-center justify-center rounded-xl border-2 p-3 text-center ${
                isSelected
                  ? "border-forest bg-mint-tint shadow-sm"
                  : "border-line bg-surface hover:border-forest hover:bg-mint-tint/50"
              }`}
            >
              <span
                className={`hover-target mb-2 flex h-12 w-12 items-center justify-center rounded-full border border-line text-2xl ${tile.tint}`}
                aria-hidden="true"
              >
                {tile.emoji}
              </span>
              <span className="text-base font-bold leading-tight text-ink">
                {lang === "en" ? tile.name.en : tile.name.ta}
              </span>
              <span className="mt-1 text-xs font-medium text-ink-soft">
                {lang === "en" ? tile.subtitle.en : tile.subtitle.ta}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
