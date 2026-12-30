"use client";

import React, { useState } from "react";
import { Lock, ShieldCheck } from "lucide-react";

interface ProductRow {
  id: string;
  sku: string;
  nameEn: string;
  category: string;
  checkoutMode: "CART" | "NURSERY_PREBOOK" | "RFQ_ONLY" | "OFFLINE_RESTRICTED";
  mrpPaise: number;
  sellingPricePaise: number;
  hsnCode: string;
  gstRate: number;
  batchNo: string;
  expiryDate: string;
  regType: "FCO_SCH_VI" | "FCO_BIOFERT" | "CIBRC" | "SEEDS_ACT" | "NONE";
  regNumber: string | null;
  stockQty: number;
}

export function ProductsClient({
  initialProducts,
}: {
  initialProducts: ProductRow[];
}) {
  const [products, setProducts] = useState(initialProducts);
  const [editing, setEditing] = useState<ProductRow | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setError(null);
    setSavedMsg(null);

    const res = await fetch("/api/admin/products", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editing.id,
        checkoutMode: editing.checkoutMode,
        mrpPaise: editing.mrpPaise,
        sellingPricePaise: editing.sellingPricePaise,
        hsnCode: editing.hsnCode,
        gstRate: editing.gstRate,
        batchNo: editing.batchNo,
        expiryDate: editing.expiryDate,
        regType: editing.regType,
        regNumber: editing.regNumber,
        stockQty: editing.stockQty,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Update blocked by compliance rules");
      return;
    }

    setProducts((prev) =>
      prev.map((p) => (p.id === editing.id ? { ...p, ...data.product } : p))
    );
    setSavedMsg(`Updated ${editing.sku} (${data.product.checkoutMode}) — logged to AdminAuditLog`);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-ink">
          Products, Batch/Expiry & Compliance Gates
        </h1>
        <p className="text-sm text-ink-soft">
          Hard compliance lock: cannot switch a product to CART without valid HSN, GST slab (0%/5%/18%), and verified FCO Schedule VI / CIB&RC registration number.
        </p>
      </header>

      {savedMsg && (
        <div className="rounded-xl border border-safe bg-mint-tint p-3 text-sm font-bold text-safe">
          {savedMsg}
        </div>
      )}

      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-xl border-2 border-forest bg-surface p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">
              Edit Compliance & Pricing: {editing.sku} ({editing.nameEn})
            </h2>
            <Lock className="h-5 w-5 text-forest" />
          </div>
          {error && (
            <div className="rounded-lg border border-danger bg-red-tint p-3 text-sm font-bold text-danger">
              {error}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="text-xs font-bold text-ink-muted">Checkout Mode</label>
              <select
                value={editing.checkoutMode}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    checkoutMode: e.target.value as ProductRow["checkoutMode"],
                  })
                }
                className="mt-1 min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm font-bold"
              >
                <option value="CART">CART</option>
                <option value="NURSERY_PREBOOK">NURSERY_PREBOOK</option>
                <option value="RFQ_ONLY">RFQ_ONLY</option>
                <option value="OFFLINE_RESTRICTED">OFFLINE_RESTRICTED</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-ink-muted">Reg Type</label>
              <select
                value={editing.regType}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    regType: e.target.value as ProductRow["regType"],
                  })
                }
                className="mt-1 min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm font-bold"
              >
                <option value="FCO_SCH_VI">FCO_SCH_VI</option>
                <option value="FCO_BIOFERT">FCO_BIOFERT</option>
                <option value="CIBRC">CIBRC</option>
                <option value="SEEDS_ACT">SEEDS_ACT</option>
                <option value="NONE">NONE</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-ink-muted">Reg Number</label>
              <input
                type="text"
                value={editing.regNumber ?? ""}
                onChange={(e) =>
                  setEditing({ ...editing, regNumber: e.target.value || null })
                }
                placeholder="FCO / CIB&RC Number"
                className="mt-1 min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-ink-muted">HSN Code</label>
              <input
                type="text"
                value={editing.hsnCode}
                onChange={(e) => setEditing({ ...editing, hsnCode: e.target.value })}
                className="mt-1 min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-muted">GST Slab %</label>
              <select
                value={editing.gstRate}
                onChange={(e) =>
                  setEditing({ ...editing, gstRate: Number(e.target.value) })
                }
                className="mt-1 min-h-11 w-full rounded-lg border border-line-strong px-3 text-sm font-bold"
              >
                <option value={0}>0%</option>
                <option value={5}>5%</option>
                <option value={18}>18%</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-ink-muted">Batch & Expiry</label>
              <div className="mt-1 flex gap-2">
                <input
                  type="text"
                  value={editing.batchNo}
                  onChange={(e) => setEditing({ ...editing, batchNo: e.target.value })}
                  className="min-h-11 w-1/2 rounded-lg border border-line-strong px-2 text-xs"
                />
                <input
                  type="text"
                  value={editing.expiryDate}
                  onChange={(e) => setEditing({ ...editing, expiryDate: e.target.value })}
                  className="min-h-11 w-1/2 rounded-lg border border-line-strong px-2 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="pressable min-h-11 rounded-lg bg-forest px-5 text-sm font-bold text-white"
            >
              Save & Audit Log
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setError(null);
              }}
              className="min-h-11 rounded-lg border border-line px-4 text-sm font-bold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-canopy text-white">
              <th className="p-3">SKU</th>
              <th className="p-3">Product</th>
              <th className="p-3">Checkout Mode</th>
              <th className="p-3">HSN / GST</th>
              <th className="p-3">Reg Proof</th>
              <th className="p-3">Batch / Exp</th>
              <th className="p-3">Edit</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p, idx) => (
              <tr key={p.id} className={idx % 2 === 1 ? "bg-subtle" : "bg-surface"}>
                <td className="border-t border-line p-3 font-bold">{p.sku}</td>
                <td className="border-t border-line p-3 font-semibold">{p.nameEn}</td>
                <td className="border-t border-line p-3">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-bold ${
                      p.checkoutMode === "CART"
                        ? "bg-mint-tint text-safe"
                        : p.checkoutMode === "OFFLINE_RESTRICTED"
                        ? "bg-red-tint text-danger"
                        : "bg-amber-tint text-warn"
                    }`}
                  >
                    {p.checkoutMode}
                  </span>
                </td>
                <td className="border-t border-line p-3 text-xs">
                  {p.hsnCode} ({p.gstRate}%)
                </td>
                <td className="border-t border-line p-3 text-xs">
                  <ShieldCheck className="mr-1 inline h-3.5 w-3.5 text-forest" />
                  {p.regType} {p.regNumber ? `• ${p.regNumber}` : "• Missing"}
                </td>
                <td className="border-t border-line p-3 text-xs">
                  {p.batchNo} / {p.expiryDate}
                </td>
                <td className="border-t border-line p-3">
                  <button
                    type="button"
                    onClick={() => setEditing(p)}
                    className="pressable rounded-lg border border-forest bg-mint-tint px-3 py-1.5 text-xs font-bold text-safe"
                  >
                    Edit Gate
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
