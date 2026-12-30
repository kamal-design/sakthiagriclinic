"use client";

import React, { useState } from "react";
import { ArrowLeft, Truck } from "lucide-react";
import { Link, useRouter } from "@/i18n/navigation";
import { Product } from "@/lib/types";
import { formatINR, SITE_CONFIG } from "@/lib/config";
import { isProductCartEligible } from "@/lib/compliance";
import { useApp } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ComplianceGateCTA } from "@/components/commerce/ComplianceGateCTA";
import { DosageScheduleTable } from "@/components/commerce/DosageScheduleTable";
import { MrpGstSummary } from "@/components/commerce/MrpGstSummary";
import { SafeDosePassportCard } from "@/components/commerce/SafeDosePassportCard";

export function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { lang, addToCart } = useApp();
  const [packIdx, setPackIdx] = useState(0);
  const activePack = product.packs[packIdx] ?? product.packs[0];
  const compliance = isProductCartEligible(product);

  return (
    <div className="space-y-6">
      <Link
        href="/shop"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-forest hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>
          {lang === "en" ? "Back to Input Store" : "கடைக்கு திரும்புக"}
        </span>
      </Link>

      <section className="grid gap-6 rounded-2xl border border-line bg-surface p-5 sm:p-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4">
          <div
            className={`flex h-64 sm:h-80 w-full flex-col items-center justify-center rounded-xl border border-line ${product.imageTint}`}
          >
            <span className="text-8xl" role="img" aria-label={product.name.en}>
              {product.emojiIcon}
            </span>
            <span className="mt-4 rounded-md border border-line bg-surface px-3 py-1 text-xs font-bold text-ink-muted">
              SKU: {product.sku} • HSN: {product.hsnCode}
            </span>
          </div>

          <SafeDosePassportCard product={product} />
        </div>

        <div className="lg:col-span-7 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <StatusBadge
              variant={product.badge.variant}
              label={lang === "en" ? product.badge.label.en : product.badge.label.ta}
            />

            <h1 className="text-2xl font-bold text-ink sm:text-3xl">
              {lang === "en" ? product.name.en : product.name.ta}
            </h1>
            <p className="text-base font-medium text-ink-soft">
              {lang === "en" ? product.name.ta : product.name.en}
            </p>

            <p className="text-base leading-relaxed text-ink">
              {lang === "en" ? product.shortDesc.en : product.shortDesc.ta}
            </p>

            {product.ecoTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {product.ecoTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md bg-mint-tint px-2.5 py-1 text-xs font-bold text-safe"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="pt-2">
              <div className="mb-2 text-sm font-bold text-ink">
                {lang === "en" ? "Select Pack Size:" : "அளவை தேர்ந்தெடுக்கவும்:"}
              </div>
              <div className="flex flex-wrap gap-2">
                {product.packs.map((pack, idx) => (
                  <button
                    key={pack.id}
                    type="button"
                    onClick={() => setPackIdx(idx)}
                    className={`min-h-12 rounded-lg border-2 px-4 text-sm font-bold ${
                      idx === packIdx
                        ? "border-forest bg-mint-tint text-forest"
                        : "border-line bg-surface text-ink hover:border-line-strong"
                    }`}
                  >
                    {pack.label}
                    {pack.price > 0 ? ` — ${formatINR(pack.price)}` : ""}
                  </button>
                ))}
              </div>
            </div>

            {activePack && activePack.price > 0 && (
              <div className="flex items-baseline gap-3 pt-2">
                <span className="text-3xl font-bold text-ink">
                  {formatINR(activePack.price)}
                </span>
                {activePack.mrp > activePack.price && (
                  <span className="text-base text-ink-muted line-through">
                    MRP {formatINR(activePack.mrp)}
                  </span>
                )}
                <span className="text-sm font-semibold text-safe">
                  Incl. {product.gstSlab}% GST
                </span>
              </div>
            )}

            <div className="flex items-center gap-2 rounded-lg border border-info/30 bg-surface p-3 text-sm font-semibold text-info">
              <Truck className="h-5 w-5 shrink-0" />
              <span>
                {product.shippingClass.replace(/_/g, " ")} •{" "}
                {product.shippingEta}
              </span>
            </div>
          </div>

          <ComplianceGateCTA
            sku={product.sku}
            productName={product.name.en}
            checkoutMode={
              compliance.eligible || product.checkoutMode !== "CART"
                ? product.checkoutMode
                : "OFFLINE_RESTRICTED"
            }
            requiresRegNumber={product.requiresRegNumber}
            regNumber={product.regNumber}
            whatsappPhone={SITE_CONFIG.whatsappPhone}
            onAddToCart={() => addToCart(product, activePack, 1)}
            onOpenBooking={() => router.push("/nursery")}
          />
        </div>
      </section>

      <DosageScheduleTable
        rows={product.dosageSchedule}
        audioGuideSummary={product.audioGuideSummary}
      />

      {activePack && activePack.price > 0 && (
        <MrpGstSummary
          items={[{ product, pack: activePack, quantity: 1 }]}
          showGstinInput={false}
        />
      )}
    </div>
  );
}
