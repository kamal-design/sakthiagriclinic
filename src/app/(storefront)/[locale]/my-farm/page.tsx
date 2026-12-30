"use client";

import React, { useEffect, useState } from "react";
import { FileText, FlaskConical, LogOut, PackageCheck, Sprout, UserCheck } from "lucide-react";
import { PRODUCTS } from "@/lib/data";
import { useApp } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ActionButton } from "@/components/ui/ActionButton";
import { ProductCard } from "@/components/commerce/ProductCard";

interface MyFarmPayload {
  user: {
    userId: string;
    role: string;
    fullName: string;
    phoneWhatsapp: string;
  };
  reports: {
    id: string;
    sampleCode: string;
    reportType: string;
    collectedAt: string;
    ph: number | null;
    ecDsM: number | null;
    organicCarbonPct: number | null;
    nitrogenKgHa: number | null;
    phosphorusKgHa: number | null;
    potassiumKgHa: number | null;
    agronomistNotesEn: string | null;
    agronomistNotesTa: string | null;
    recommendedSkus: string[];
    pdfUrl: string | null;
  }[];
  orders: {
    id: string;
    paymentStatus: string;
    dispatchStatus: string;
    shippingClass: string;
    carrierName: string | null;
    trackingNumber: string | null;
    createdAt: string;
  }[];
  visits: {
    requestId: string;
    district: string;
    preferredDate: string;
    status: string;
    assignedCorridor: string | null;
    agronomistNotes: string | null;
  }[];
}

function getMetricBadge(label: string, val: number | null) {
  if (val === null || val === undefined) return { variant: "info" as const, text: `${label}: N/A` };
  if (label === "pH") {
    if (val >= 6.5 && val <= 7.5) return { variant: "safe" as const, text: `pH ${val} (Optimal)` };
    if (val > 8.2 || val < 5.5) return { variant: "danger" as const, text: `pH ${val} (Action Needed)` };
    return { variant: "warn" as const, text: `pH ${val} (Moderate)` };
  }
  if (label === "OC") {
    if (val >= 0.65) return { variant: "safe" as const, text: `Organic Carbon ${val}% (Healthy)` };
    if (val < 0.5) return { variant: "danger" as const, text: `Organic Carbon ${val}% (Low)` };
    return { variant: "warn" as const, text: `Organic Carbon ${val}% (Moderate)` };
  }
  return {
    variant: val >= 2.0 ? ("danger" as const) : ("safe" as const),
    text: `EC ${val} dS/m`,
  };
}

export default function MyFarmPage() {
  const { lang } = useApp();
  const [phone, setPhone] = useState("9842211111");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<MyFarmPayload | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadFarm = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/my-farm");
      if (res.ok) {
        setData(await res.json());
      } else {
        setData(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFarm();
  }, []);

  const handleLogin = async (targetPhone: string) => {
    setError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        phoneWhatsapp: targetPhone,
        fullName: name || undefined,
        mode: "FARMER",
      }),
    });
    const d = await res.json();
    if (!res.ok) {
      setError(d.error || "Login failed");
      return;
    }
    await loadFarm();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setData(null);
  };

  if (loading) {
    return (
      <div className="rounded-xl border border-line bg-surface p-8 text-center text-ink-soft">
        Loading your farm profile...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-line bg-surface p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Sprout className="h-7 w-7 text-forest" />
          <h1 className="text-2xl font-bold text-ink">
            {lang === "en" ? "My Farm Portal" : "என் பண்ணை பக்கம்"}
          </h1>
        </div>
        <p className="text-sm text-ink-soft">
          {lang === "en"
            ? "Sign in with your WhatsApp mobile number to view your published Green/Amber/Red Soil Lab reports, orders, and farm visits (protected by PostgreSQL Row-Level Security)."
            : "உங்கள் வாட்ஸ்அப் மொபைல் எண்ணுடன் உள்நுழைந்து மண் பரிசோதனை அறிக்கை மற்றும் ஆர்டர்களைப் பார்க்கவும்."}
        </p>

        {error && (
          <div className="rounded-lg border border-danger bg-red-tint p-3 text-sm font-bold text-danger">
            {error}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleLogin(phone);
          }}
          className="space-y-3"
        >
          <input
            type="tel"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
            placeholder="10-digit WhatsApp Mobile"
            className="min-h-12 w-full rounded-lg border-2 border-line-strong px-3 text-base font-semibold"
          />
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name (for new farmers)"
            className="min-h-12 w-full rounded-lg border-2 border-line-strong px-3 text-base"
          />
          <ActionButton type="submit" variant="forest" fullWidth>
            {lang === "en" ? "Open My Farm" : "என் பண்ணையைத் திற"}
          </ActionButton>
        </form>

        <div className="border-t border-line pt-4 space-y-2">
          <div className="text-xs font-bold uppercase text-ink-muted">
            Demo Seeded Farmers
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleLogin("9842211111")}
              className="pressable min-h-10 rounded-lg border border-forest bg-mint-tint px-3 text-xs font-bold text-safe"
            >
              Senthil Kumar (Coimbatore • Published Soil Report)
            </button>
            <button
              type="button"
              onClick={() => handleLogin("9842222222")}
              className="pressable min-h-10 rounded-lg border border-line bg-subtle px-3 text-xs font-bold text-ink"
            >
              Muruganandam (Erode • Order & Visit)
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-gradient text-white">
            <UserCheck className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-ink">{data.user.fullName}</h1>
            <p className="text-sm font-medium text-ink-soft">
              WhatsApp: +91 {data.user.phoneWhatsapp} • PostgreSQL RLS Active
            </p>
          </div>
        </div>
        <ActionButton
          variant="outline"
          onClick={handleLogout}
          icon={<LogOut className="h-4 w-4" />}
        >
          {lang === "en" ? "Sign Out" : "வெளியேறு"}
        </ActionButton>
      </header>

      {/* Published Soil & Water Reports */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <FlaskConical className="h-6 w-6 text-forest" />
          <h2 className="text-xl font-bold text-ink">
            {lang === "en"
              ? "My Soil & Water Lab Reports"
              : "என் மண் & நீர் ஆய்வக அறிக்கைகள்"}
          </h2>
        </div>

        {data.reports.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface p-6 text-sm text-ink-soft">
            No published lab reports yet. Order a prepaid lab kit from Advisory Services to get started.
          </div>
        ) : (
          <div className="space-y-6">
            {data.reports.map((rep) => {
              const phBadge = getMetricBadge("pH", rep.ph);
              const ocBadge = getMetricBadge("OC", rep.organicCarbonPct);
              const ecBadge = getMetricBadge("EC", rep.ecDsM);
              const recommended = PRODUCTS.filter((p) =>
                rep.recommendedSkus.includes(p.sku)
              );

              return (
                <div
                  key={rep.id}
                  className="rounded-2xl border border-line bg-surface p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold uppercase text-forest">
                        {rep.reportType} REPORT • {rep.sampleCode}
                      </span>
                      <h3 className="text-lg font-bold text-ink">
                        Collected {new Date(rep.collectedAt).toLocaleDateString()}
                      </h3>
                    </div>
                    {rep.pdfUrl && (
                      <a
                        href={rep.pdfUrl}
                        className="pressable inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-forest bg-mint-tint px-3 text-xs font-bold text-safe"
                      >
                        <FileText className="h-4 w-4" />
                        <span>Download Signed PDF</span>
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <StatusBadge variant={phBadge.variant} label={phBadge.text} />
                    <StatusBadge variant={ocBadge.variant} label={ocBadge.text} />
                    <StatusBadge variant={ecBadge.variant} label={ecBadge.text} />
                  </div>

                  <div className="rounded-xl border border-line bg-subtle p-4 text-sm text-ink">
                    <strong>Agronomist Advice:</strong>{" "}
                    {lang === "ta"
                      ? rep.agronomistNotesTa || rep.agronomistNotesEn
                      : rep.agronomistNotesEn}
                  </div>

                  {recommended.length > 0 && (
                    <div>
                      <h4 className="mb-3 text-sm font-bold uppercase text-ink-muted">
                        Recommended Bio-First Inputs for This Report
                      </h4>
                      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {recommended.map((p) => (
                          <ProductCard key={p.id} product={p} />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Orders & Farm Visits */}
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-line bg-surface p-5 space-y-3">
          <div className="flex items-center gap-2 font-bold text-ink text-lg">
            <PackageCheck className="h-5 w-5 text-forest" />
            <span>My Orders ({data.orders.length})</span>
          </div>
          {data.orders.length === 0 ? (
            <p className="text-sm text-ink-soft">No orders yet.</p>
          ) : (
            <div className="space-y-2.5">
              {data.orders.map((o) => (
                <div key={o.id} className="rounded-lg border border-line bg-subtle p-3 text-sm">
                  <div className="flex items-center justify-between font-bold">
                    <span>{o.id}</span>
                    <StatusBadge variant="info" label={`${o.paymentStatus} • ${o.dispatchStatus}`} />
                  </div>
                  {o.trackingNumber && (
                    <p className="mt-1 text-xs text-ink-soft">
                      Carrier: {o.carrierName} • Tracking: {o.trackingNumber}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-line bg-surface p-5 space-y-3">
          <div className="flex items-center gap-2 font-bold text-ink text-lg">
            <Sprout className="h-5 w-5 text-forest" />
            <span>My Farm Visits ({data.visits.length})</span>
          </div>
          {data.visits.length === 0 ? (
            <p className="text-sm text-ink-soft">No farm visits scheduled.</p>
          ) : (
            <div className="space-y-2.5">
              {data.visits.map((v) => (
                <div key={v.requestId} className="rounded-lg border border-line bg-subtle p-3 text-sm">
                  <div className="flex items-center justify-between font-bold">
                    <span>{v.requestId} ({v.district})</span>
                    <StatusBadge variant="safe" label={v.status} />
                  </div>
                  <p className="mt-1 text-xs text-ink-soft">
                    Preferred Date: {v.preferredDate}
                    {v.assignedCorridor ? ` • Corridor: ${v.assignedCorridor}` : ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
