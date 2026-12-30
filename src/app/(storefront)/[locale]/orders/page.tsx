"use client";

import React, { useState } from "react";
import { MessageCircle, PackageCheck, Search } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/config";
import { useApp } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ActionButton } from "@/components/ui/ActionButton";

interface LookupResult {
  found: boolean;
  kind?: "ORDER" | "FARM_VISIT" | "ESG_PROPOSAL";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  record?: Record<string, any>;
}

export default function OrdersPage() {
  const { lang } = useApp();
  const [orderRef, setOrderRef] = useState("");
  const [loading, setLoading] = useState(false);
  const [lookup, setLookup] = useState<LookupResult | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderRef.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(
        `/api/orders/${encodeURIComponent(orderRef.trim())}`
      );
      if (res.ok) {
        setLookup(await res.json());
      } else {
        setLookup({ found: false });
      }
    } catch {
      setLookup({ found: false });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="rounded-2xl border border-line bg-surface p-6">
        <div className="flex items-center gap-2.5">
          <PackageCheck className="h-7 w-7 text-forest" />
          <h1 className="text-2xl font-bold text-ink">
            {lang === "en" ? "Track Your Order & Requests" : "ஆர்டர் & கோரிக்கை நிலை"}
          </h1>
        </div>
        <p className="mt-2 text-sm text-ink-soft">
          {lang === "en"
            ? "Check live status for Order IDs (SAC-...), Farm Visits (FV-...), or ESG Proposals (ESG-...), or message our Karamadai dispatch desk on WhatsApp."
            : "உங்கள் ஆர்டர் (SAC-...), கள வருகை (FV-...) அல்லது ESG எண்ணை உள்ளிட்டு நிலையை அறியுங்கள்."}
        </p>

        <form onSubmit={handleLookup} className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={orderRef}
            onChange={(e) => setOrderRef(e.target.value.toUpperCase())}
            placeholder="e.g., SAC-482910 or FV-2026-1024"
            className="min-h-12 flex-1 rounded-lg border-2 border-line-strong px-3 text-base font-bold uppercase"
          />
          <ActionButton
            type="submit"
            variant="forest"
            loading={loading}
            icon={<Search className="h-4 w-4" />}
          >
            {lang === "en" ? "Check Status" : "நிலையைப் பார்"}
          </ActionButton>
          <a
            href={buildWhatsAppUrl(
              `Vanakkam Sakthi Agri Clinic, please share dispatch status for Order/Request: ${
                orderRef || "LATEST"
              }`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-whatsapp px-5 font-bold text-white hover:bg-whatsapp-hover"
          >
            <MessageCircle className="h-5 w-5" />
            <span>WhatsApp</span>
          </a>
        </form>
      </header>

      {lookup && (
        <section className="rounded-xl border border-line bg-surface p-5 space-y-2">
          {lookup.found && lookup.record ? (
            <>
              <StatusBadge
                variant="safe"
                iconType="check"
                label={`${lookup.kind}: ${
                  lookup.record.paymentStatus ?? lookup.record.status
                }`}
              />
              <pre className="mt-2 overflow-x-auto rounded-lg bg-subtle p-3 text-xs text-ink">
                {JSON.stringify(lookup.record, null, 2)}
              </pre>
            </>
          ) : (
            <>
              <StatusBadge
                variant="warn"
                label="Not found in live database — verify ID or check on WhatsApp"
              />
              <p className="text-sm text-ink-soft">
                If your order was placed offline or via WhatsApp, tap the WhatsApp button above for live lorry/parcel tracking.
              </p>
            </>
          )}
        </section>
      )}

      <div className="rounded-xl border border-line bg-surface p-5 space-y-2">
        <StatusBadge variant="info" label="Typical Rural Shipping ETA: 2–7 Days" />
        <p className="text-sm text-ink-soft">
          Live microbial bio-inputs dispatch via cool-pack surface logistics or TN Lorry Parcel to protect viable CFU count.
        </p>
      </div>
    </div>
  );
}
