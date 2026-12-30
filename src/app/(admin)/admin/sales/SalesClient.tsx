"use client";

import React, { useMemo, useState } from "react";
import { Download, MessageCircle, Truck } from "lucide-react";
import { formatINRPrecise } from "@/lib/config";

interface OrderRow {
  id: string;
  paymentStatus: string;
  dispatchStatus: string;
  shippingClass: string;
  carrierName: string | null;
  trackingNumber: string | null;
  buyerName: string;
  buyerWhatsapp: string;
  buyerGstin: string | null;
  deliveryState: string;
  createdAt: string;
  totalRupees: number;
}

export function SalesClient({ initialOrders }: { initialOrders: OrderRow[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [shipFilter, setShipFilter] = useState("ALL");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [carrier, setCarrier] = useState("");
  const [tracking, setTracking] = useState("");
  const [dispatchStatus, setDispatchStatus] = useState("DISPATCHED");
  const [waUrl, setWaUrl] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      shipFilter === "ALL"
        ? orders
        : orders.filter((o) => o.shippingClass === shipFilter),
    [orders, shipFilter]
  );

  const handleSaveDispatch = async (orderId: string) => {
    setFeedback(null);
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderId,
        dispatchStatus,
        carrierName: carrier || undefined,
        trackingNumber: tracking || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Dispatch update failed");
      return;
    }
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              dispatchStatus: data.order.dispatchStatus,
              carrierName: data.order.carrierName,
              trackingNumber: data.order.trackingNumber,
            }
          : o
      )
    );
    setWaUrl(data.whatsappUtilityAlertUrl);
    setEditingId(null);
    setFeedback(`Updated ${orderId} → ${data.order.dispatchStatus}`);
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink">
            Sales, Shipping Router & GST 2.0 Dispatch
          </h1>
          <p className="text-sm text-ink-soft">
            Filter by shipping class, enter lorry/courier AWB, and export monthly GSTR-1 CSV.
          </p>
        </div>
        <a
          href="/api/admin/export-gstr1"
          className="pressable inline-flex min-h-11 items-center gap-2 rounded-lg bg-canopy px-4 text-sm font-bold text-white hover:bg-forest"
        >
          <Download className="h-4 w-4" />
          <span>Export GSTR-1 CSV</span>
        </a>
      </header>

      {feedback && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-safe bg-mint-tint p-3 text-sm font-bold text-safe">
          <span>{feedback}</span>
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-whatsapp px-3 text-xs font-bold text-white"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Send WhatsApp Utility Alert (₹0.115)</span>
            </a>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {["ALL", "PARCEL", "COOL_DG_SURFACE", "LORRY_PARCEL", "NURSERY_PICKUP"].map(
          (cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => setShipFilter(cls)}
              className={`pressable min-h-10 rounded-lg border px-3 text-xs font-bold ${
                shipFilter === cls
                  ? "border-canopy bg-canopy text-white"
                  : "border-line bg-surface text-ink"
              }`}
            >
              {cls.replace(/_/g, " ")}
            </button>
          )
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-canopy text-white">
              <th className="p-3">Order ID</th>
              <th className="p-3">Buyer</th>
              <th className="p-3">Shipping Class</th>
              <th className="p-3">Payment / GSTIN</th>
              <th className="p-3">Total (MRP)</th>
              <th className="p-3">Dispatch & Tracking</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((o, i) => (
              <tr key={o.id} className={i % 2 === 1 ? "bg-subtle" : "bg-surface"}>
                <td className="border-t border-line p-3 font-bold text-ink">{o.id}</td>
                <td className="border-t border-line p-3">
                  <div className="font-semibold">{o.buyerName}</div>
                  <div className="text-xs text-ink-muted">{o.buyerWhatsapp} ({o.deliveryState})</div>
                </td>
                <td className="border-t border-line p-3 text-xs font-bold text-info">
                  <Truck className="mr-1 inline h-3.5 w-3.5" />
                  {o.shippingClass}
                </td>
                <td className="border-t border-line p-3">
                  <div className="font-bold">{o.paymentStatus}</div>
                  <div className="text-xs text-ink-muted">{o.buyerGstin || "B2C"}</div>
                </td>
                <td className="border-t border-line p-3 font-bold text-forest">
                  {formatINRPrecise(o.totalRupees)}
                </td>
                <td className="border-t border-line p-3">
                  <div className="font-bold">{o.dispatchStatus}</div>
                  {o.trackingNumber && (
                    <div className="text-xs text-ink-soft">
                      {o.carrierName}: {o.trackingNumber}
                    </div>
                  )}
                </td>
                <td className="border-t border-line p-3">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(o.id);
                      setCarrier(o.carrierName || "TN Lorry Parcel");
                      setTracking(o.trackingNumber || "");
                      setDispatchStatus(o.dispatchStatus);
                    }}
                    className="pressable rounded-lg border border-forest bg-mint-tint px-3 py-1.5 text-xs font-bold text-safe"
                  >
                    Update Dispatch
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingId && (
        <div className="rounded-xl border-2 border-forest bg-surface p-5 space-y-3">
          <h2 className="font-bold text-ink">Update Dispatch for {editingId}</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={dispatchStatus}
              onChange={(e) => setDispatchStatus(e.target.value)}
              className="min-h-11 rounded-lg border border-line-strong px-3 text-sm font-semibold"
            >
              <option value="AWAITING_DISPATCH">AWAITING_DISPATCH</option>
              <option value="PACKED">PACKED</option>
              <option value="DISPATCHED">DISPATCHED</option>
              <option value="DELIVERED">DELIVERED</option>
            </select>
            <input
              type="text"
              placeholder="Carrier / Lorry Service"
              value={carrier}
              onChange={(e) => setCarrier(e.target.value)}
              className="min-h-11 rounded-lg border border-line-strong px-3 text-sm"
            />
            <input
              type="text"
              placeholder="AWB / Lorry Receipt No."
              value={tracking}
              onChange={(e) => setTracking(e.target.value)}
              className="min-h-11 rounded-lg border border-line-strong px-3 text-sm"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => handleSaveDispatch(editingId)}
              className="pressable min-h-11 rounded-lg bg-forest px-4 text-sm font-bold text-white"
            >
              Save & Generate WhatsApp Alert
            </button>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="min-h-11 rounded-lg border border-line px-4 text-sm font-bold"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
