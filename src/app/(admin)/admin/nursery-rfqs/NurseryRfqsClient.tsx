"use client";

import React, { useState } from "react";
import { TreePine } from "lucide-react";

interface BookingRow {
  id: string;
  bookingRef: string;
  cropEn: string;
  isForestRestricted: boolean;
  farmerName: string;
  phoneWhatsapp: string;
  quantity: number;
  seasonSlot: string;
  advancePaid: number;
  status: string;
}

interface EsgRow {
  id: string;
  proposalId: string;
  organizationName: string;
  contactName: string;
  serviceFocus: string;
  siteDistrict: string;
  estimatedScale: string;
  status: string;
}

export function NurseryRfqsClient({
  initialBookings,
  initialEsg,
}: {
  initialBookings: BookingRow[];
  initialEsg: EsgRow[];
}) {
  const [bookings, setBookings] = useState(initialBookings);
  const [esgRows, setEsgRows] = useState(initialEsg);

  const updateBooking = async (id: string, status: string) => {
    const res = await fetch("/api/admin/nursery-rfqs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "NURSERY", id, status }),
    });
    if (res.ok) {
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
    }
  };

  const updateEsg = async (id: string, status: string) => {
    const res = await fetch("/api/admin/nursery-rfqs", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "ESG", id, status }),
    });
    if (res.ok) {
      setEsgRows((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex items-center gap-2.5">
        <TreePine className="h-7 w-7 text-forest" />
        <div>
          <h1 className="text-2xl font-bold text-ink">
            Nursery Slots, Forest-Restricted Queue & ESG RFQs
          </h1>
          <p className="text-sm text-ink-soft">
            Manage advance sapling slots, offline Red Sandal/Rosewood permits, and B2B/ESG remediation quotes.
          </p>
        </div>
      </header>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-ink">Nursery Bookings & Forest Queue</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {bookings.map((b) => (
            <div key={b.id} className="rounded-xl border border-line bg-surface p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-forest">{b.bookingRef}</span>
                <span
                  className={`rounded px-2 py-0.5 text-xs font-bold ${
                    b.isForestRestricted
                      ? "bg-red-tint text-danger"
                      : "bg-mint-tint text-safe"
                  }`}
                >
                  {b.status}
                </span>
              </div>
              <div className="font-bold text-ink">{b.cropEn} ({b.quantity} saplings)</div>
              <p className="text-sm text-ink-soft">
                {b.farmerName} ({b.phoneWhatsapp}) • {b.seasonSlot} • Advance: ₹{b.advancePaid}
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => updateBooking(b.id, "CONFIRMED")}
                  className="pressable rounded-lg border border-forest bg-mint-tint px-3 py-1.5 text-xs font-bold text-safe"
                >
                  Confirm Slot
                </button>
                <button
                  type="button"
                  onClick={() => updateBooking(b.id, "HANDED_OVER")}
                  className="pressable rounded-lg border border-line bg-subtle px-3 py-1.5 text-xs font-bold text-ink"
                >
                  Mark Handed Over
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-ink">Corporate ESG & Bio-Remediation RFQs</h2>
        <div className="grid gap-4 md:grid-cols-2">
          {esgRows.map((e) => (
            <div key={e.id} className="rounded-xl border border-line bg-surface p-5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-info">{e.proposalId}</span>
                <span className="rounded bg-amber-tint px-2 py-0.5 text-xs font-bold text-warn">
                  {e.status}
                </span>
              </div>
              <div className="font-bold text-ink">{e.organizationName}</div>
              <p className="text-sm text-ink-soft">
                {e.serviceFocus} • {e.siteDistrict} • {e.estimatedScale}
              </p>
              <button
                type="button"
                onClick={() => updateEsg(e.id, "PROPOSAL_SENT")}
                className="pressable rounded-lg bg-canopy px-3 py-1.5 text-xs font-bold text-white"
              >
                Mark Proposal Sent
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
