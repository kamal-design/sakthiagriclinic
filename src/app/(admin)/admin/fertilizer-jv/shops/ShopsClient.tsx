"use client";

import React, { useState } from "react";
import { Plus, Store } from "lucide-react";
import { formatINR } from "@/lib/config";
import { TN_DISTRICTS } from "@/lib/data";

interface ShopRow {
  id: string;
  shopCode: string;
  shopName: string;
  ownerName: string;
  phoneWhatsapp: string;
  district: string;
  address: string;
  gstin: string | null;
  fcoLicenseNo: string;
  jvType: string;
  jvMarginPct: number;
  creditLimitRupees: number;
  pendingBalanceRupees: number;
  creditPaused: boolean;
}

export function ShopsClient({ initialShops }: { initialShops: ShopRow[] }) {
  const [shops] = useState(initialShops);
  const [showForm, setShowForm] = useState(false);
  const [shopCode, setShopCode] = useState("");
  const [shopName, setShopName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [phoneWhatsapp, setPhoneWhatsapp] = useState("");
  const [district, setDistrict] = useState("Coimbatore");
  const [address, setAddress] = useState("");
  const [gstin, setGstin] = useState("");
  const [fcoLicenseNo, setFcoLicenseNo] = useState("");
  const [jvType, setJvType] = useState("JOINT_VENTURE");
  const [jvMarginPct, setJvMarginPct] = useState("10");
  const [creditLimitRupees, setCreditLimitRupees] = useState("200000");
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/admin/fertilizer-jv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CREATE_SHOP",
        shopCode,
        shopName,
        ownerName,
        phoneWhatsapp,
        district,
        address,
        gstin,
        fcoLicenseNo,
        jvType,
        jvMarginPct: Number(jvMarginPct),
        creditLimitRupees: Number(creditLimitRupees),
      }),
    });
    if (res.ok) {
      window.location.reload();
    } else {
      const d = await res.json();
      setError(d.error || "Failed to add partner shop");
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Store className="h-7 w-7 text-forest" />
          <div>
            <h1 className="text-2xl font-bold text-ink">
              Partner & JV Fertilizer Shop Directory
            </h1>
            <p className="text-sm text-ink-soft">
              FCO Fertilizer License numbers, GSTINs, JV margin %, credit limits, and live overdue balances.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="pressable inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-forest px-4 text-sm font-bold text-white"
        >
          <Plus className="h-4 w-4" />
          <span>Add Partner / JV Shop</span>
        </button>
      </header>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="rounded-xl border-2 border-forest bg-surface p-5 space-y-3"
        >
          <h2 className="font-bold text-ink">Register New Fertilizer JV / Dealer Shop</h2>
          {error && (
            <div className="rounded bg-red-tint p-2.5 text-sm font-bold text-danger">
              {error}
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-3">
            <input required placeholder="Shop Code (e.g., JV-SLM-04)" value={shopCode} onChange={(e) => setShopCode(e.target.value)} className="min-h-11 rounded-lg border border-line-strong px-3 text-sm uppercase" />
            <input required placeholder="Shop Name" value={shopName} onChange={(e) => setShopName(e.target.value)} className="min-h-11 rounded-lg border border-line-strong px-3 text-sm" />
            <input required placeholder="Owner Name" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} className="min-h-11 rounded-lg border border-line-strong px-3 text-sm" />
            <input required maxLength={10} placeholder="10-digit WhatsApp" value={phoneWhatsapp} onChange={(e) => setPhoneWhatsapp(e.target.value.replace(/\D/g, ""))} className="min-h-11 rounded-lg border border-line-strong px-3 text-sm" />
            <select value={district} onChange={(e) => setDistrict(e.target.value)} className="min-h-11 rounded-lg border border-line-strong px-3 text-sm">
              {TN_DISTRICTS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <input required placeholder="Mandatory FCO License No." value={fcoLicenseNo} onChange={(e) => setFcoLicenseNo(e.target.value)} className="min-h-11 rounded-lg border border-line-strong px-3 text-sm" />
            <input placeholder="GSTIN (Optional)" value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} className="min-h-11 rounded-lg border border-line-strong px-3 text-sm uppercase" />
            <select value={jvType} onChange={(e) => setJvType(e.target.value)} className="min-h-11 rounded-lg border border-line-strong px-3 text-sm">
              <option value="JOINT_VENTURE">JOINT_VENTURE</option>
              <option value="FRANCHISE">FRANCHISE</option>
              <option value="WHOLESALE_DEALER">WHOLESALE_DEALER</option>
            </select>
            <input type="number" step="0.5" placeholder="Margin %" value={jvMarginPct} onChange={(e) => setJvMarginPct(e.target.value)} className="min-h-11 rounded-lg border border-line-strong px-3 text-sm" />
            <input required placeholder="Full Shop Address" value={address} onChange={(e) => setAddress(e.target.value)} className="sm:col-span-2 min-h-11 rounded-lg border border-line-strong px-3 text-sm" />
            <input type="number" placeholder="Credit Limit (INR)" value={creditLimitRupees} onChange={(e) => setCreditLimitRupees(e.target.value)} className="min-h-11 rounded-lg border border-line-strong px-3 text-sm" />
          </div>
          <button type="submit" className="pressable min-h-11 rounded-lg bg-canopy px-5 text-sm font-bold text-white">
            Save JV Shop
          </button>
        </form>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {shops.map((s) => (
          <div key={s.id} className="rounded-xl border border-line bg-surface p-5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-forest">{s.shopCode}</span>
              <span
                className={`rounded px-2 py-0.5 text-[11px] font-bold ${
                  s.creditPaused
                    ? "bg-red-tint text-danger"
                    : "bg-mint-tint text-safe"
                }`}
              >
                {s.creditPaused ? "CREDIT PAUSED" : s.jvType}
              </span>
            </div>
            <h2 className="text-lg font-bold text-ink">{s.shopName}</h2>
            <p className="text-xs text-ink-soft">
              Owner: {s.ownerName} (+91 {s.phoneWhatsapp}) • {s.district}
            </p>
            <p className="text-xs text-ink-muted">
              FCO License: <strong>{s.fcoLicenseNo}</strong>
              {s.gstin ? ` • GSTIN: ${s.gstin}` : ""}
            </p>
            <div className="grid grid-cols-3 gap-2 rounded-lg bg-subtle p-2.5 text-xs">
              <div>
                <div className="text-ink-muted">Margin</div>
                <div className="font-bold text-ink">{s.jvMarginPct}%</div>
              </div>
              <div>
                <div className="text-ink-muted">Limit</div>
                <div className="font-bold text-ink">{formatINR(s.creditLimitRupees)}</div>
              </div>
              <div>
                <div className="text-ink-muted">Due</div>
                <div className="font-bold text-terracotta">
                  {formatINR(s.pendingBalanceRupees)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
