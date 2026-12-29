"use client";

import React from "react";
import { QrCode, ShieldCheck } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { Product } from "@/lib/types";
import { useApp } from "@/components/providers/AppProviders";

export function SafeDosePassportCard({ product }: { product: Product }) {
  const { lang } = useApp();

  return (
    <div className="rounded-xl border border-line bg-subtle p-4 text-sm space-y-2">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-ink">
          <ShieldCheck className="h-4 w-4 text-safe" />
          <span>
            {lang === "en"
              ? "Legal Label & Safe-Dose Passport"
              : "சட்ட விவரம் & பாதுகாப்பு பாஸ்போர்ட்"}
          </span>
        </div>
        <Link
          href={product.qrVerifyUrl}
          className="inline-flex items-center gap-1 rounded-md border border-forest bg-mint-tint px-2.5 py-1 text-xs font-bold text-safe hover:bg-forest hover:text-white"
        >
          <QrCode className="h-3.5 w-3.5" />
          <span>{lang === "en" ? "QR Passport" : "QR சான்று"}</span>
        </Link>
      </div>

      <div className="grid gap-1 text-ink-soft">
        <p>
          <strong>Batch No:</strong> {product.batchNo} • <strong>Expiry:</strong>{" "}
          {product.expiryDate}
        </p>
        <p>
          <strong>Reg Type / No:</strong> {product.regType}{" "}
          {product.regNumber ? `(${product.regNumber})` : "(Exempt / General)"}
        </p>
        {product.regAuthority && (
          <p className="text-xs text-ink-muted">{product.regAuthority}</p>
        )}
        <p className="text-xs text-ink-soft pt-1">
          <strong>Manufacturer & Packer (Rule 6(10)):</strong>{" "}
          {product.manufacturerAndPacker} • Origin: {product.countryOfOrigin}
        </p>
      </div>
    </div>
  );
}
