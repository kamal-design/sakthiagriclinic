"use client";

import React, { useState } from "react";
import { ReceiptText } from "lucide-react";
import { CartItem } from "@/lib/types";
import { formatINRPrecise } from "@/lib/config";
import { calculateAgriLineTax } from "@/lib/gst";
import { useApp } from "@/components/providers/AppProviders";

interface MrpGstSummaryProps {
  items: CartItem[];
  state?: "TN" | "OTHER";
  onStateChange?: (state: "TN" | "OTHER") => void;
  gstin?: string;
  onGstinChange?: (gstin: string) => void;
  showGstinInput?: boolean;
}

export function MrpGstSummary({
  items,
  state = "TN",
  onStateChange,
  gstin: controlledGstin,
  onGstinChange,
  showGstinInput = true,
}: MrpGstSummaryProps) {
  const { lang } = useApp();
  const [localGstin, setLocalGstin] = useState("");
  const [localState, setLocalState] = useState<"TN" | "OTHER">(state);

  const activeState = onStateChange ? state : localState;
  const setActiveState = (s: "TN" | "OTHER") => {
    setLocalState(s);
    onStateChange?.(s);
  };

  const activeGstin = controlledGstin !== undefined ? controlledGstin : localGstin;
  const setActiveGstin = (val: string) => {
    const clean = val.toUpperCase();
    setLocalGstin(clean);
    onGstinChange?.(clean);
  };

  let totalInclusive = 0;
  let totalTaxable = 0;
  let totalCgst = 0;
  let totalSgst = 0;
  let totalIgst = 0;

  const slabTotals: Record<number, { taxable: number; gst: number }> = {
    0: { taxable: 0, gst: 0 },
    5: { taxable: 0, gst: 0 },
    18: { taxable: 0, gst: 0 },
  };

  items.forEach((item) => {
    const lineTax = calculateAgriLineTax(
      item.pack.price,
      item.quantity,
      item.product.gstSlab,
      activeState === "TN" ? "TN" : "KA"
    );
    totalInclusive += lineTax.lineTotal;
    totalTaxable += lineTax.taxableValue;
    totalCgst += lineTax.cgst;
    totalSgst += lineTax.sgst;
    totalIgst += lineTax.igst;

    const lineGst = lineTax.cgst + lineTax.sgst + lineTax.igst;
    slabTotals[item.product.gstSlab].taxable += lineTax.taxableValue;
    slabTotals[item.product.gstSlab].gst += lineGst;
  });

  return (
    <div className="rounded-xl border border-line bg-surface p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2 border-b border-line pb-3">
        <ReceiptText className="h-5 w-5 text-forest" aria-hidden="true" />
        <h3 className="text-lg font-bold text-ink">
          {lang === "en"
            ? "MRP-Inclusive GST 2.0 Breakdown"
            : "GST 2.0 வரி விவரம் (MRP-உட்பட)"}
        </h3>
      </div>

      {/* State Switch */}
      <div className="mb-4 flex gap-2">
        <button
          type="button"
          onClick={() => setActiveState("TN")}
          className={`min-h-11 flex-1 rounded-lg border px-3 text-sm font-bold ${
            activeState === "TN"
              ? "border-forest bg-mint-tint text-forest"
              : "border-line bg-subtle text-ink-soft"
          }`}
        >
          Tamil Nadu (CGST + SGST)
        </button>
        <button
          type="button"
          onClick={() => setActiveState("OTHER")}
          className={`min-h-11 flex-1 rounded-lg border px-3 text-sm font-bold ${
            activeState === "OTHER"
              ? "border-forest bg-mint-tint text-forest"
              : "border-line bg-subtle text-ink-soft"
          }`}
        >
          Other State (IGST)
        </button>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex justify-between text-ink-soft">
          <span>{lang === "en" ? "Taxable Value" : "வரிக்குரிய தொகை"}</span>
          <span className="font-semibold text-ink">
            {formatINRPrecise(totalTaxable)}
          </span>
        </div>

        {activeState === "TN" ? (
          <>
            <div className="flex justify-between text-ink-soft">
              <span>CGST (Half of 0% / 5% / 18%)</span>
              <span className="font-semibold text-ink">
                {formatINRPrecise(totalCgst)}
              </span>
            </div>
            <div className="flex justify-between text-ink-soft">
              <span>SGST (Half of 0% / 5% / 18%)</span>
              <span className="font-semibold text-ink">
                {formatINRPrecise(totalSgst)}
              </span>
            </div>
          </>
        ) : (
          <div className="flex justify-between text-ink-soft">
            <span>IGST (0% / 5% / 18% backed out)</span>
            <span className="font-semibold text-ink">
              {formatINRPrecise(totalIgst)}
            </span>
          </div>
        )}

        <div className="border-t border-line pt-2 text-xs text-ink-muted">
          {([0, 5, 18] as const).map((slab) =>
            slabTotals[slab].taxable > 0 ? (
              <div key={slab} className="flex justify-between py-0.5">
                <span>GST {slab}% Slab Base</span>
                <span>
                  {formatINRPrecise(slabTotals[slab].taxable)} (Tax{" "}
                  {formatINRPrecise(slabTotals[slab].gst)})
                </span>
              </div>
            ) : null
          )}
        </div>

        <div className="flex items-baseline justify-between border-t-2 border-ink pt-3">
          <span className="text-base font-bold text-ink">
            {lang === "en"
              ? "Total Payable (Incl. GST)"
              : "செலுத்த வேண்டிய மொத்தம்"}
          </span>
          <span className="text-2xl font-bold text-forest">
            {formatINRPrecise(totalInclusive)}
          </span>
        </div>
      </div>

      {showGstinInput && (
        <div className="mt-4 border-t border-line pt-3">
          <label
            htmlFor="b2b-gstin"
            className="mb-1.5 block text-sm font-bold text-ink"
          >
            {lang === "en"
              ? "Optional B2B / Estate GSTIN (for tax invoice)"
              : "B2B / எஸ்டேட் GSTIN எண் (விருப்பம்)"}
          </label>
          <input
            id="b2b-gstin"
            type="text"
            value={activeGstin}
            onChange={(e) => setActiveGstin(e.target.value)}
            placeholder="33ABCDE1234F1Z5"
            maxLength={15}
            className="min-h-12 w-full rounded-lg border border-line-strong bg-surface px-3 text-base font-medium uppercase text-ink placeholder:text-ink-muted"
          />
        </div>
      )}
    </div>
  );
}
