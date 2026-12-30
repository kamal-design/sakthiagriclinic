"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Filter, X } from "lucide-react";
import { PRODUCTS } from "@/lib/data";
import { useApp } from "@/components/providers/AppProviders";
import { VoiceSearchBar } from "@/components/navigation/VoiceSearchBar";
import { CropProblemGrid } from "@/components/discovery/CropProblemGrid";
import { ProductCard } from "@/components/commerce/ProductCard";
import { StatusBadge } from "@/components/ui/StatusBadge";

function ShopContent() {
  const { lang } = useApp();
  const params = useSearchParams();
  const initialQuery = params.get("q") ?? "";
  const initialCrop = params.get("crop") ?? "";
  const initialProblem = params.get("problem") ?? "";

  const [query, setQuery] = useState(initialQuery);
  const [activeCrop, setActiveCrop] = useState(initialCrop);
  const [activeProblem, setActiveProblem] = useState(initialProblem);
  const [bioOnly, setBioOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (bioOnly && !p.bioFirst) return false;
      if (activeCrop && !p.crops.includes(activeCrop)) return false;
      if (activeProblem && !p.problems.includes(activeProblem)) return false;
      if (!q) return true;
      return (
        p.name.en.toLowerCase().includes(q) ||
        p.name.ta.toLowerCase().includes(q) ||
        p.shortDesc.en.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.crops.some((c) => c.toLowerCase().includes(q)) ||
        p.problems.some((pr) => pr.toLowerCase().includes(q))
      );
    }).sort((a, b) => Number(b.bioFirst) - Number(a.bioFirst));
  }, [query, activeCrop, activeProblem, bioOnly]);

  const hasFilters = Boolean(query || activeCrop || activeProblem || bioOnly);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-line bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">
              {lang === "en"
                ? "Bio-First Input Store"
                : "உயிர்-முதன்மை இடுபொருள் கடை"}
            </h1>
            <p className="mt-1 text-sm text-ink-soft">
              {lang === "en"
                ? "Problem-first sorting puts safe Bio-First inputs above chemicals. Every card enforces regulatory compliance."
                : "பாதுகாப்பான உயிர் இடுபொருட்கள் முதலில் காட்டப்படும். அனைத்திலும் சான்று விவரம் உள்ளது."}
            </p>
          </div>
          <StatusBadge
            variant="safe"
            iconType="check"
            label={
              lang === "en"
                ? "Bio-First Priority Sorted"
                : "உயிர்-முதன்மை வரிசை"
            }
          />
        </div>

        <div className="mt-4">
          <VoiceSearchBar value={query} onChange={setQuery} showSuggestions />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setBioOnly((v) => !v)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-4 text-sm font-bold ${
              bioOnly
                ? "border-safe bg-mint-tint text-safe"
                : "border-line bg-subtle text-ink"
            }`}
          >
            <Filter className="h-4 w-4" />
            <span>
              {lang === "en" ? "Bio-First Only" : "உயிர் உரங்கள் மட்டும்"}
            </span>
          </button>

          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveCrop("");
                setActiveProblem("");
                setBioOnly(false);
              }}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-danger/40 bg-red-tint px-3 text-sm font-bold text-danger"
            >
              <X className="h-4 w-4" />
              <span>{lang === "en" ? "Clear Filters" : "வடிகட்டியை நீக்கு"}</span>
            </button>
          )}
        </div>
      </div>

      <CropProblemGrid
        activeFilter={activeCrop || activeProblem}
        onSelect={(mode, key) => {
          if (mode === "crop") {
            setActiveCrop(key === activeCrop ? "" : key);
            setActiveProblem("");
          } else {
            setActiveProblem(key === activeProblem ? "" : key);
            setActiveCrop("");
          }
        }}
      />

      <div>
        <div className="mb-3 text-sm font-bold text-ink-soft">
          {lang === "en"
            ? `Showing ${filtered.length} product(s)`
            : `${filtered.length} பொருட்கள் காட்டப்படுகின்றன`}
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface p-8 text-center">
            <p className="text-lg font-bold text-ink">
              {lang === "en"
                ? "No matching inputs found"
                : "பொருந்தும் பொருட்கள் கிடைக்கவில்லை"}
            </p>
            <p className="mt-1 text-sm text-ink-soft">
              {lang === "en"
                ? "Try clearing your filters or ask our AI Crop Doctor."
                : "வடிகட்டியை நீக்கவும் அல்லது AI பயிர் மருத்துவரிடம் கேளுங்கள்."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-line bg-surface p-6 text-ink-soft">
          Loading store...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
