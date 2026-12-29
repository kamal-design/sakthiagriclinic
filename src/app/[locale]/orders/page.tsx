"use client";

import React, { useState } from "react";
import { MessageCircle, PackageCheck } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/config";
import { useApp } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/ui/StatusBadge";

export default function OrdersPage() {
  const { lang } = useApp();
  const [orderRef, setOrderRef] = useState("");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="rounded-2xl border border-line bg-surface p-6">
        <div className="flex items-center gap-2.5">
          <PackageCheck className="h-7 w-7 text-forest" />
          <h1 className="text-2xl font-bold text-ink">
            {lang === "en" ? "Track Your Order" : "ஆர்டர் நிலையை அறிய"}
          </h1>
        </div>
        <p className="mt-2 text-sm text-ink-soft">
          {lang === "en"
            ? "Enter your SAC Order ID or Request ID to check Karamadai parcel / TN Lorry dispatch status via WhatsApp."
            : "உங்கள் ஆர்டர் எண்ணை உள்ளிட்டு வாட்ஸ்அப் மூலம் விவரத்தை பெறுங்கள்."}
        </p>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={orderRef}
            onChange={(e) => setOrderRef(e.target.value.toUpperCase())}
            placeholder="e.g., SAC-482910 or FV-2026-1024"
            className="min-h-12 flex-1 rounded-lg border-2 border-line-strong px-3 text-base font-bold uppercase"
          />
          <a
            href={buildWhatsAppUrl(
              `Vanakkam Sakthi Agri Clinic, please share dispatch status for Order/Request: ${
                orderRef || "LATEST"
              }`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-whatsapp px-5 font-bold text-white hover:bg-whatsapp-hover"
          >
            <MessageCircle className="h-5 w-5" />
            <span>Track on WhatsApp</span>
          </a>
        </div>
      </header>

      <div className="rounded-xl border border-line bg-surface p-5 space-y-2">
        <StatusBadge variant="info" label="Typical Rural Shipping ETA: 2–7 Days" />
        <p className="text-sm text-ink-soft">
          Live microbial bio-inputs dispatch via cool-pack surface logistics or TN Lorry Parcel to protect viable CFU count.
        </p>
      </div>
    </div>
  );
}
