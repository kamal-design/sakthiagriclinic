"use client";

import React, { useState } from "react";
import { ArrowRightLeft, Building2, MinusCircle } from "lucide-react";

interface WholesaleCell {
  id: string;
  productId: string;
  sku: string;
  nameEn: string;
  batchNo: string;
  availableWholesaleQty: number;
}

interface ShopHeader {
  id: string;
  shopCode: string;
  shopName: string;
  creditPaused: boolean;
}

interface ShopStockCell {
  id: string;
  shopId: string;
  productId: string;
  batchNo: string;
  availableQty: number;
  reorderLevel: number;
}

export function ShopStocksMatrixClient({
  wholesaleRows,
  shops,
  shopStocks,
}: {
  wholesaleRows: WholesaleCell[];
  shops: ShopHeader[];
  shopStocks: ShopStockCell[];
}) {
  const [transferTarget, setTransferTarget] = useState<{
    wholesale: WholesaleCell;
    shop: ShopHeader;
  } | null>(null);
  const [transferQty, setTransferQty] = useState("25");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferTarget) return;
    setError(null);
    setFeedback(null);

    const res = await fetch("/api/admin/fertilizer-jv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "TRANSFER_STOCK",
        wholesaleStockId: transferTarget.wholesale.id,
        shopId: transferTarget.shop.id,
        qty: Number(transferQty),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Transfer failed");
      return;
    }
    setFeedback(
      `Transferred ${transferQty} units & auto-created B2B GST Invoice ${data.invoiceNo} (₹${data.totalRupees})`
    );
    setTransferTarget(null);
    window.location.reload();
  };

  const handleDeductSale = async (cell: ShopStockCell) => {
    setError(null);
    setFeedback(null);
    const res = await fetch("/api/admin/fertilizer-jv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "LOG_SHOP_SALE",
        shopStockId: cell.id,
        soldOrDamagedQty: 1,
        reason: "SOLD",
      }),
    });
    if (res.ok) {
      window.location.reload();
    } else {
      const d = await res.json();
      setError(d.error || "Failed to deduct stock");
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-2.5">
        <Building2 className="h-7 w-7 text-forest" />
        <div>
          <h1 className="text-2xl font-bold text-ink">
            Wholesale vs. Per-Shop Live Stock Matrix
          </h1>
          <p className="text-sm text-ink-soft">
            Compare Sakthi Central Godown stock with every JV Shop. Low-stock cells (&lt; reorder threshold) highlight red/amber for 1-click lorry dispatch & invoice generation.
          </p>
        </div>
      </header>

      {feedback && (
        <div className="rounded-xl border border-safe bg-mint-tint p-3.5 text-sm font-bold text-safe">
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-danger bg-red-tint p-3.5 text-sm font-bold text-danger">
          {error}
        </div>
      )}

      {transferTarget && (
        <form
          onSubmit={handleTransfer}
          className="rounded-xl border-2 border-forest bg-surface p-5 space-y-3"
        >
          <h2 className="font-bold text-ink">
            Transfer {transferTarget.wholesale.nameEn} ({transferTarget.wholesale.batchNo}) →{" "}
            {transferTarget.shop.shopName}
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="number"
              min="1"
              max={transferTarget.wholesale.availableWholesaleQty}
              value={transferQty}
              onChange={(e) => setTransferQty(e.target.value)}
              className="min-h-11 w-36 rounded-lg border-2 border-line-strong px-3 text-base font-bold"
            />
            <button
              type="submit"
              className="pressable inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-forest px-5 text-sm font-bold text-white"
            >
              <ArrowRightLeft className="h-4 w-4" />
              <span>Transfer Stock & Generate GST Invoice</span>
            </button>
            <button
              type="button"
              onClick={() => setTransferTarget(null)}
              className="min-h-11 rounded-lg border border-line px-4 text-sm font-bold"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-xl border border-line bg-surface">
        <table className="w-full min-w-[820px] border-collapse text-left text-sm">
          <thead>
            <tr className="bg-canopy text-white">
              <th className="p-3">Fertilizer SKU & Batch</th>
              <th className="p-3">Sakthi Central</th>
              {shops.map((s) => (
                <th key={s.id} className="p-3">
                  <div>{s.shopCode}</div>
                  <div className="text-[11px] font-normal text-white/80">
                    {s.shopName}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {wholesaleRows.map((w, idx) => (
              <tr key={w.id} className={idx % 2 === 1 ? "bg-subtle" : "bg-surface"}>
                <td className="border-t border-line p-3">
                  <div className="font-bold text-ink">{w.nameEn}</div>
                  <div className="text-xs text-ink-muted">
                    {w.sku} • Batch {w.batchNo}
                  </div>
                </td>
                <td className="border-t border-line p-3 text-lg font-bold text-forest">
                  {w.availableWholesaleQty}
                </td>
                {shops.map((shop) => {
                  const cell = shopStocks.find(
                    (c) =>
                      c.shopId === shop.id &&
                      c.productId === w.productId &&
                      c.batchNo === w.batchNo
                  );
                  const qty = cell?.availableQty ?? 0;
                  const reorder = cell?.reorderLevel ?? 20;
                  const isLow = qty < reorder;

                  return (
                    <td
                      key={shop.id}
                      className={`border-t border-line p-3 ${
                        qty === 0
                          ? "bg-red-tint/60"
                          : isLow
                          ? "bg-amber-tint/70"
                          : ""
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-base font-bold ${
                            qty === 0
                              ? "text-danger"
                              : isLow
                              ? "text-warn"
                              : "text-safe"
                          }`}
                        >
                          {qty} {isLow ? "(Low)" : ""}
                        </span>
                        {cell && qty > 0 && (
                          <button
                            type="button"
                            onClick={() => handleDeductSale(cell)}
                            title="Log 1 bag sold at shop"
                            className="hit-area-44 pressable rounded border border-line bg-surface p-1 text-xs font-bold text-ink-soft hover:text-terracotta"
                          >
                            <MinusCircle className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        disabled={shop.creditPaused || w.availableWholesaleQty === 0}
                        onClick={() =>
                          setTransferTarget({ wholesale: w, shop })
                        }
                        className="pressable mt-1.5 w-full rounded border border-forest bg-mint-tint px-2 py-1 text-[11px] font-bold text-safe disabled:opacity-50"
                      >
                        {shop.creditPaused ? "Credit Paused" : "Transfer & Bill"}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
