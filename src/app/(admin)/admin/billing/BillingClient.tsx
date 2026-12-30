"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, IndianRupee, Link2, MessageCircle, PhoneCall } from "lucide-react";
import { formatINR } from "@/lib/config";

export interface BillingInvoiceRow {
  id: string;
  invoiceNo: string;
  buyerType: string;
  buyerName: string;
  buyerPhone: string;
  totalRupees: number;
  paidRupees: number;
  dueRupees: number;
  paymentStatus: string;
  dueDate: string;
  daysPastDue: number;
  razorpayPaymentLinkUrl: string | null;
  autoFollowupEnabled: boolean;
  creditPaused: boolean;
}

export function BillingClient({
  initialInvoices,
}: {
  initialInvoices: BillingInvoiceRow[];
}) {
  const [invoices, setInvoices] = useState(initialInvoices);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [notice, setNotice] = useState<string | null>(null);
  const [waUrl, setWaUrl] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      statusFilter === "ALL"
        ? invoices
        : invoices.filter((inv) => inv.paymentStatus === statusFilter),
    [invoices, statusFilter]
  );

  const totalDue = invoices.reduce((s, i) => s + i.dueRupees, 0);
  const overdueDue = invoices
    .filter((i) => i.paymentStatus === "OVERDUE")
    .reduce((s, i) => s + i.dueRupees, 0);
  const collectedTotal = invoices.reduce((s, i) => s + i.paidRupees, 0);

  const aging0to30 = invoices
    .filter((i) => i.daysPastDue > 0 && i.daysPastDue <= 30)
    .reduce((s, i) => s + i.dueRupees, 0);
  const aging31to60 = invoices
    .filter((i) => i.daysPastDue > 30 && i.daysPastDue <= 60)
    .reduce((s, i) => s + i.dueRupees, 0);
  const aging60Plus = invoices
    .filter((i) => i.daysPastDue > 60)
    .reduce((s, i) => s + i.dueRupees, 0);

  const runAction = async (
    invoiceId: string,
    action: "GENERATE_LINK" | "TRIGGER_WHATSAPP" | "TRIGGER_AI_CALL" | "RECORD_PAYMENT",
    paidRupees?: number
  ) => {
    setNotice(null);
    setWaUrl(null);
    if (action === "GENERATE_LINK") {
      const linkRes = await fetch("/api/billing/payment-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoiceId }),
      });
      const linkJson = await linkRes.json();
      if (!linkRes.ok) {
        setNotice(linkJson.error || "Failed to generate payment link");
        return;
      }
      setInvoices((prev) =>
        prev.map((inv) =>
          inv.id === invoiceId
            ? { ...inv, razorpayPaymentLinkUrl: linkJson.shortUrl }
            : inv
        )
      );
      setNotice(`Razorpay Partial-Pay Link ready (${linkJson.mode}): ${linkJson.shortUrl}`);
      return;
    }

    const res = await fetch("/api/admin/billing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ invoiceId, action, paidRupees }),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(data.error || "Action failed");
      return;
    }
    if (action === "TRIGGER_WHATSAPP") {
      setWaUrl(data.whatsappUrl);
      setNotice("WhatsApp Utility reminder logged!");
    } else if (action === "TRIGGER_AI_CALL") {
      setNotice("Sarvam AI Tamil/English voice call triggered & logged.");
    } else if (action === "RECORD_PAYMENT") {
      setInvoices((prev) =>
        prev.map((inv) => {
          if (inv.id !== invoiceId) return inv;
          const nextDue = data.amountDueRupees;
          return {
            ...inv,
            dueRupees: nextDue,
            paidRupees: inv.totalRupees - nextDue,
            paymentStatus: data.paymentStatus,
            autoFollowupEnabled: nextDue > 0,
          };
        })
      );
      setNotice(
        `Payment recorded (${data.paymentStatus}). Follow-ups ${
          data.paymentStatus === "PAID" ? "automatically stopped." : "updated."
        }`
      );
    }
  };

  const runCronNow = async () => {
    setNotice(null);
    const res = await fetch("/api/cron/payment-followup?force=true", {
      method: "POST",
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(
        `Cron executed: ${data.processedCount} follow-up(s) queued across WhatsApp & Sarvam AI.`
      );
    } else {
      setNotice(data.error || "Cron failed");
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">
            Billing, Receivables & Automated Follow-Ups
          </h1>
          <p className="text-sm text-ink-soft">
            Track Paid / Partial / Overdue invoices, generate Razorpay UPI links, and run WhatsApp + Sarvam AI voice follow-ups.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={runCronNow}
            className="pressable min-h-11 rounded-lg bg-forest px-4 text-sm font-bold text-white hover:bg-forest-hover"
          >
            Run Follow-Up Schedule Now
          </button>
          <Link
            href="/admin/billing/follow-ups"
            className="pressable inline-flex min-h-11 items-center rounded-lg border border-forest bg-mint-tint px-4 text-sm font-bold text-safe"
          >
            View AI Call & Link Logs →
          </Link>
        </div>
      </header>

      {/* Receivables & Credit Aging */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs font-bold uppercase text-ink-muted">Total Receivables Due</div>
          <div className="mt-1 text-2xl font-bold text-terracotta">{formatINR(totalDue)}</div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs font-bold uppercase text-ink-muted">Overdue Receivables</div>
          <div className="mt-1 text-2xl font-bold text-danger">{formatINR(overdueDue)}</div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs font-bold uppercase text-ink-muted">Total Collected</div>
          <div className="mt-1 text-2xl font-bold text-safe">{formatINR(collectedTotal)}</div>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <div className="text-xs font-bold uppercase text-ink-muted">Credit Aging (30 / 60 / 90d)</div>
          <div className="mt-1 text-sm font-bold text-ink">
            {formatINR(aging0to30)} / {formatINR(aging31to60)} / {formatINR(aging60Plus)}
          </div>
        </div>
      </section>

      {notice && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-safe bg-mint-tint p-3.5 text-sm font-bold text-safe">
          <span>{notice}</span>
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-whatsapp px-3 text-xs font-bold text-white"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Open WhatsApp Link</span>
            </a>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {["ALL", "OVERDUE", "PARTIALLY_PAID", "PENDING", "PAID"].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`pressable min-h-10 rounded-lg border px-3 text-xs font-bold ${
              statusFilter === st
                ? "border-canopy bg-canopy text-white"
                : "border-line bg-surface text-ink"
            }`}
          >
            {st.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[880px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-canopy text-white">
              <th className="p-3">Invoice</th>
              <th className="p-3">Buyer</th>
              <th className="p-3">Total / Paid / Due</th>
              <th className="p-3">Status & Due</th>
              <th className="p-3">Follow-Up Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((inv, idx) => (
              <tr key={inv.id} className={idx % 2 === 1 ? "bg-subtle" : "bg-surface"}>
                <td className="border-t border-line p-3 font-bold text-ink">
                  <div>{inv.invoiceNo}</div>
                  <div className="text-xs text-ink-muted">{inv.buyerType}</div>
                </td>
                <td className="border-t border-line p-3">
                  <div className="font-semibold">{inv.buyerName}</div>
                  <div className="text-xs text-ink-muted">+91 {inv.buyerPhone}</div>
                  {inv.creditPaused && (
                    <span className="mt-1 inline-block rounded bg-red-tint px-2 py-0.5 text-[11px] font-bold text-danger">
                      Credit Paused (+7d Overdue)
                    </span>
                  )}
                </td>
                <td className="border-t border-line p-3">
                  <div className="text-xs text-ink-soft">Total: {formatINR(inv.totalRupees)}</div>
                  <div className="text-xs text-safe font-semibold">Paid: {formatINR(inv.paidRupees)}</div>
                  <div className="font-bold text-terracotta">Due: {formatINR(inv.dueRupees)}</div>
                </td>
                <td className="border-t border-line p-3">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-bold ${
                      inv.paymentStatus === "PAID"
                        ? "bg-mint-tint text-safe"
                        : inv.paymentStatus === "OVERDUE"
                        ? "bg-red-tint text-danger"
                        : "bg-amber-tint text-warn"
                    }`}
                  >
                    {inv.paymentStatus}
                  </span>
                  <div className="mt-1 text-xs text-ink-muted">
                    Due: {inv.dueDate.slice(0, 10)}{" "}
                    {inv.daysPastDue > 0 ? `(${inv.daysPastDue}d overdue)` : ""}
                  </div>
                </td>
                <td className="border-t border-line p-3">
                  {inv.paymentStatus === "PAID" ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-safe">
                      <CheckCircle2 className="h-4 w-4" />
                      Follow-Ups Auto-Stopped
                    </span>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => runAction(inv.id, "GENERATE_LINK")}
                        className="pressable inline-flex items-center gap-1 rounded border border-line-strong bg-surface px-2.5 py-1 text-xs font-bold"
                      >
                        <Link2 className="h-3.5 w-3.5" />
                        <span>{inv.razorpayPaymentLinkUrl ? "Refresh Link" : "Create Pay Link"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => runAction(inv.id, "TRIGGER_WHATSAPP")}
                        className="pressable inline-flex items-center gap-1 rounded bg-whatsapp px-2.5 py-1 text-xs font-bold text-white"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Send WhatsApp Pay Link</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => runAction(inv.id, "TRIGGER_AI_CALL")}
                        className="pressable inline-flex items-center gap-1 rounded bg-terracotta px-2.5 py-1 text-xs font-bold text-white"
                      >
                        <PhoneCall className="h-3.5 w-3.5" />
                        <span>Trigger AI Call Now</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => runAction(inv.id, "RECORD_PAYMENT", inv.dueRupees)}
                        className="pressable inline-flex items-center gap-1 rounded bg-forest px-2.5 py-1 text-xs font-bold text-white"
                      >
                        <IndianRupee className="h-3.5 w-3.5" />
                        <span>Mark Paid</span>
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
