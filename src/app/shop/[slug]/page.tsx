"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ShieldCheck, Truck } from "lucide-react";
import { PRODUCTS } from "@/lib/data";
import { formatINR, SITE_CONFIG } from "@/lib/config";
import { useApp } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ComplianceGateCTA } from "@/components/commerce/ComplianceGateCTA";
import { DosageScheduleTable } from "@/components/commerce/DosageScheduleTable";
import { MrpGstSummary } from "@/components/commerce/MrpGstSummary";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { lang, addToCart } = useApp();
  const product = PRODUCTS.find((p) => p.slug === params?.slug);
  const [packIdx, setPackIdx] = useState(0);

  if (!product) {
    return (
      <div className="rounded-xl border border-line bg-surface p-8 text-center">
        <h1 className="text-xl font-bold text-ink">Product not found</h1>
        <Link
          href="/shop"
          className="mt-4 inline-flex min-h-12 items-center rounded-lg bg-forest px-5 font-bold text-white"
        >
          Back to Input Store
        </Link>
      </div>
    );
  }

  const activePack = product.packs[packIdx] ?? product.packs[0];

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

      {/* Main Legal-Label Card */}
      <section className="grid gap-6 rounded-2xl border border-line bg-surface p-5 sm:p-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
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

          {/* Batch / Expiry / Regulatory Legal Label Box */}
          <div className="mt-4 rounded-xl border border-line bg-subtle p-4 text-sm space-y-1.5">
            <div className="flex items-center gap-2 font-bold text-ink">
              <ShieldCheck className="h-4 w-4 text-safe" />
              <span>
                {lang === "en"
                  ? "Label & Batch Verification"
                  : "பேட்ச் & சான்றிதழ் விவரம்"}
              </span>
            </div>
            <p className="text-ink-soft">
              <strong>Batch No:</strong> {product.batchNo}
            </p>
            <p className="text-ink-soft">
              <strong>Expiry:</strong> {product.expiryDate}
            </p>
            <p className="text-ink-soft">
              <strong>Registration:</strong>{" "}
              {product.regNumber ?? "General Agricultural Input"}
            </p>
            {product.regAuthority && (
              <p className="text-xs text-ink-muted">{product.regAuthority}</p>
            )}
          </div>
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

            {/* Pack Selector */}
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
            checkoutMode={product.checkoutMode}
            requiresRegNumber={product.requiresRegNumber}
            regNumber={product.regNumber}
            whatsappPhone={SITE_CONFIG.whatsappPhone}
            onAddToCart={() => addToCart(product, activePack, 1)}
            onOpenBooking={() => router.push("/nursery")}
          />
        </div>
      </section>

      {/* Interactive 5-Column Dosage Table + Tamil Audio Guide */}
      <DosageScheduleTable
        rows={product.dosageSchedule}
        audioGuideSummary={product.audioGuideSummary}
      />

      {/* Transparent GST Breakdown Preview */}
      {activePack && activePack.price > 0 && (
        <MrpGstSummary
          items={[{ product, pack: activePack, quantity: 1 }]}
          showGstinInput={false}
        />
      )}
    </div>
  );
}
