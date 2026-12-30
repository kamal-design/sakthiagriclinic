"use client";

import React, { useState } from "react";
import { AlertTriangle, MessageCircle } from "lucide-react";

interface EscalationRow {
  id: string;
  ticketCode: string;
  farmerName: string;
  phoneWhatsapp: string;
  crop: string;
  symptomText: string;
  photoLabel: string | null;
  confidencePct: number;
  severity: string;
  status: string;
  agronomistReply: string | null;
  recommendedSkus: string[];
}

export function AiEscalationsClient({
  initialRows,
}: {
  initialRows: EscalationRow[];
}) {
  const [rows, setRows] = useState(initialRows);
  const [active, setActive] = useState<EscalationRow | null>(null);
  const [reply, setReply] = useState("");
  const [waReplyUrl, setWaReplyUrl] = useState<string | null>(null);

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!active) return;
    const res = await fetch("/api/admin/ai-escalations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: active.id,
        status: "WHATSAPP_REPLIED",
        agronomistReply: reply,
        recommendedSkus: active.recommendedSkus,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setRows((prev) =>
        prev.map((r) => (r.id === active.id ? { ...r, ...data.escalation } : r))
      );
      setWaReplyUrl(data.whatsappReplyUrl);
      setActive(null);
      setReply("");
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-2.5">
        <AlertTriangle className="h-7 w-7 text-terracotta" />
        <div>
          <h1 className="text-2xl font-bold text-ink">
            AI Crop Doctor Human Escalations
          </h1>
          <p className="text-sm text-ink-soft">
            Leaf-photo submissions with low AI confidence or outbreak severity awaiting agronomist WhatsApp response.
          </p>
        </div>
      </header>

      {waReplyUrl && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-safe bg-mint-tint p-4 text-sm font-bold text-safe">
          <span>Agronomist reply saved to ticket!</span>
          <a
            href={waReplyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-whatsapp px-4 text-xs font-bold text-white"
          >
            <MessageCircle className="h-4 w-4" />
            <span>Open WhatsApp Reply</span>
          </a>
        </div>
      )}

      {active && (
        <form
          onSubmit={handleReply}
          className="rounded-xl border-2 border-forest bg-surface p-5 space-y-3"
        >
          <h2 className="font-bold text-ink">
            Reply to {active.ticketCode} — {active.farmerName} ({active.crop})
          </h2>
          <textarea
            required
            rows={3}
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            placeholder="Write safe Bio-First guidance or schedule Karamadai visit..."
            className="w-full rounded-lg border border-line-strong p-3 text-sm"
          />
          <div className="flex gap-2">
            <button type="submit" className="pressable min-h-11 rounded-lg bg-forest px-5 text-sm font-bold text-white">
              Save & Open WhatsApp
            </button>
            <button type="button" onClick={() => setActive(null)} className="min-h-11 rounded-lg border border-line px-4 text-sm font-bold">
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {rows.map((r) => (
          <div key={r.id} className="rounded-xl border border-line bg-surface p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-terracotta">{r.ticketCode}</span>
              <span className="rounded bg-red-tint px-2 py-0.5 text-xs font-bold text-danger">
                {r.severity} • {r.confidencePct}% AI conf
              </span>
            </div>
            <div className="font-bold text-ink">
              {r.farmerName} ({r.phoneWhatsapp}) — {r.crop}
            </div>
            <p className="text-sm text-ink-soft">{r.symptomText}</p>
            <p className="text-xs text-ink-muted">
              Photo: {r.photoLabel || "None"} • Status: <strong>{r.status}</strong>
            </p>
            {r.agronomistReply && (
              <p className="rounded-lg bg-subtle p-2.5 text-xs text-ink">
                <strong>Reply:</strong> {r.agronomistReply}
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                setActive(r);
                setReply(r.agronomistReply || "");
              }}
              className="pressable rounded-lg border border-forest bg-mint-tint px-3 py-1.5 text-xs font-bold text-safe"
            >
              Respond as Agronomist
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
