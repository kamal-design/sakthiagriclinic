"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Product } from "@/lib/types";
import { formatINR, SITE_CONFIG } from "@/lib/config";
import { useApp } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ComplianceGateCTA } from "@/components/commerce/ComplianceGateCTA";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { lang, addToCart } = useApp();
  const router = useRouter();
  const [selectedPackIdx, setSelectedPackIdx] = useState(0);
  const activePack = product.packs[selectedPackIdx] ?? product.packs[0];

  const discountPct =
    activePack && activePack.mrp > activePack.price && activePack.mrp > 0
      ? Math.round(((activePack.mrp - activePack.price) / activePack.mrp) * 100)
      : 0;

  return (
    <article className="flex h-full flex-col justify-between rounded-xl border border-line bg-surface p-4 shadow-sm transition-shadow hover:shadow-md">
      <div>
        {/* Product Visual Block */}
        <Link
          href={`/shop/${product.slug}`}
          className={`relative mb-3 flex h-36 w-full items-center justify-center rounded-lg border border-line ${product.imageTint}`}
        >
          <span className="text-6xl" role="img" aria-label={product.name.en}>
            {product.emojiIcon}
          </span>
          {discountPct > 0 && (
            <span className="absolute left-2.5 top-2.5 rounded-md bg-terracotta px-2 py-1 text-xs font-bold text-white">
              {discountPct}% OFF
            </span>
          )}
          <span className="absolute bottom-2 right-2 rounded bg-surface/95 px-2 py-0.5 text-xs font-semibold text-ink-muted border border-line">
            {product.sku}
          </span>
        </Link>

        {/* Status Badge */}
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          <StatusBadge
            variant={product.badge.variant}
            label={lang === "en" ? product.badge.label.en : product.badge.label.ta}
          />
        </div>

        {/* Bilingual Title */}
        <Link href={`/shop/${product.slug}`} className="group block">
          <h3 className="text-lg font-bold leading-snug text-ink group-hover:text-forest">
            {lang === "en" ? product.name.en : product.name.ta}
          </h3>
          <p className="mt-0.5 text-sm font-medium text-ink-soft">
            {lang === "en" ? product.name.ta : product.name.en}
          </p>
        </Link>

        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          {lang === "en" ? product.shortDesc.en : product.shortDesc.ta}
        </p>

        {/* Pack-size Selector */}
        {product.packs.length > 0 && (
          <div className="mt-3">
            <div className="flex flex-wrap gap-1.5">
              {product.packs.map((pack, idx) => (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => setSelectedPackIdx(idx)}
                  className={`min-h-10 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
                    idx === selectedPackIdx
                      ? "border-forest bg-mint-tint text-forest"
                      : "border-line bg-subtle text-ink-soft hover:border-line-strong"
                  }`}
                >
                  {pack.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Price + Compliance-Gated CTA */}
      <div className="mt-4 border-t border-line pt-3">
        {activePack && activePack.price > 0 ? (
          <div className="mb-3 flex items-baseline gap-2">
            <span className="text-xl font-bold text-ink">
              {formatINR(activePack.price)}
            </span>
            {activePack.mrp > activePack.price && (
              <span className="text-sm font-medium text-ink-muted line-through">
                MRP {formatINR(activePack.mrp)}
              </span>
            )}
            <span className="ml-auto text-xs font-semibold text-ink-muted">
              {lang === "en" ? "Incl. GST" : "GST உட்பட"} ({product.gstSlab}%)
            </span>
          </div>
        ) : (
          <div className="mb-3 text-sm font-bold text-ink-soft">
            {product.checkoutMode === "OFFLINE_RESTRICTED"
              ? lang === "en"
                ? "Offline Permit Verification"
                : "நேரடி அனுமதி சரிபார்ப்பு"
              : lang === "en"
              ? "Custom Bulk Quote"
              : "மொத்த விலைப்பட்டியல்"}
          </div>
        )}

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
    </article>
  );
}
