"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Warehouse } from "lucide-react";
import { formatINR } from "@/lib/config";

interface WholesaleRow {
  id: string;
  productId: string;
  sku: string;
  nameEn: string;
  batchNo: string;
  unitType: string;
  totalReceivedQty: number;
  availableWholesaleQty: number;
  wholesaleRateRupees: number;
  expiryDate: string | null;
}

interface ProductOption {
  id: string;
  sku: string;
  nameEn: string;
}

export function WholesaleClient({
  initialStocks,
  products,
}: {
  initialStocks: WholesaleRow[];
  products: ProductOption[];
}) {
  const [stocks, setStocks] = useState(initialStocks);
  const [showAdd, setShowAdd] = useState(false);
  const [productId, setProductId] = useState(products[0]?.id || "");
  const [batchNo, setBatchNo] = useState("");
  const [unitType, setUnitType] = useState<"BAG_50KG" | "BAG_25KG" | "LITER_CAN">("BAG_50KG");
  const [qty, setQty] = useState("100");
  const [rate, setRate] = useState("1200");
  const [msg, setMsg] = useState<string | null>(null);

  const handleReceive = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/admin/fertilizer-jv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "RECEIVE_WHOLESALE",
        productId,
        batchNo: batchNo.trim().toUpperCase(),
        unitType,
        qty: Number(qty),
        wholesaleRateRupees: Number(rate),
      }),
    });
    if (res.ok) {
      setMsg("Batch received into Sakthi Central Godown. Refreshing...");
      window.location.reload();
    } else {
      const d = await res.json();
      setMsg(d.error || "Failed to receive stock");
    }
  };

  const totalBags = stocks.reduce((s, r) => s + r.availableWholesaleQty, 0);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Warehouse className="h-7 w-7 text-forest" />
          <div>
            <h1 className="text-2xl font-bold text-ink">
              Sakthi Central Wholesale Fertilizer Stock
            </h1>
            <p className="text-sm text-ink-soft">
              Live central godown inventory ({totalBags.toLocaleString("en-IN")} units ready for JV shop dispatch).
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="pressable inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-forest px-4 text-sm font-bold text-white"
          >
            <Plus className="h-4 w-4" />
            <span>Receive Central Batch</span>
          </button>
          <Link
            href="/admin/fertilizer-jv/stocks"
            className="pressable inline-flex min-h-11 items-center rounded-lg border border-forest bg-mint-tint px-4 text-sm font-bold text-safe"
          >
            Shop Stock Matrix →
          </Link>
        </div>
      </header>

      {msg && (
        <div className="rounded-xl border border-safe bg-mint-tint p-3 text-sm font-bold text-safe">
          {msg}
        </div>
      )}

      {showAdd && (
        <form
          onSubmit={handleReceive}
          className="rounded-xl border-2 border-forest bg-surface p-5 space-y-3"
        >
          <h2 className="font-bold text-ink">Receive Manufacturer / Supplier Lot</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="min-h-11 rounded-lg border border-line-strong px-3 text-sm font-semibold"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} — {p.nameEn}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Batch No (e.g., NCK-26K-500)"
              value={batchNo}
              onChange={(e) => setBatchNo(e.target.value)}
              className="min-h-11 rounded-lg border border-line-strong px-3 text-sm uppercase"
            />
            <select
              value={unitType}
              onChange={(e) => setUnitType(e.target.value as WholesaleRow["unitType"] & ("BAG_50KG" | "BAG_25KG" | "LITER_CAN"))}
              className="min-h-11 rounded-lg border border-line-strong px-3 text-sm font-semibold"
            >
              <option value="BAG_50KG">50 kg Bag</option>
              <option value="BAG_25KG">25 kg Bag</option>
              <option value="LITER_CAN">Litre Can</option>
            </select>
            <input
              required
              type="number"
              min="1"
              placeholder="Quantity Received"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="min-h-11 rounded-lg border border-line-strong px-3 text-sm"
            />
            <input
              required
              type="number"
              min="1"
              placeholder="Wholesale Rate (INR)"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="min-h-11 rounded-lg border border-line-strong px-3 text-sm"
            />
            <button
              type="submit"
              className="pressable min-h-11 rounded-lg bg-canopy font-bold text-white"
            >
              Add to Central Godown
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[740px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-canopy text-white">
              <th className="p-3">SKU & Fertilizer</th>
              <th className="p-3">Batch No</th>
              <th className="p-3">Unit</th>
              <th className="p-3">Received</th>
              <th className="p-3">Available Central</th>
              <th className="p-3">Wholesale Rate</th>
              <th className="p-3">Expiry</th>
            </tr>
          </thead>
          <tbody>
            {stocks.map((r, i) => (
              <tr key={r.id} className={i % 2 === 1 ? "bg-subtle" : "bg-surface"}>
                <td className="border-t border-line p-3">
                  <div className="font-bold text-ink">{r.sku}</div>
                  <div className="text-xs text-ink-soft">{r.nameEn}</div>
                </td>
                <td className="border-t border-line p-3 font-semibold">{r.batchNo}</td>
                <td className="border-t border-line p-3 text-xs font-bold">{r.unitType}</td>
                <td className="border-t border-line p-3">{r.totalReceivedQty}</td>
                <td className="border-t border-line p-3 text-lg font-bold text-forest">
                  {r.availableWholesaleQty}
                </td>
                <td className="border-t border-line p-3 font-semibold">
                  {formatINR(r.wholesaleRateRupees)}
                </td>
                <td className="border-t border-line p-3 text-xs text-ink-muted">
                  {r.expiryDate ? r.expiryDate.slice(0, 10) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
