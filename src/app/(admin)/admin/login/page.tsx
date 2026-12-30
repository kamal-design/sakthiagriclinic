"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck, Sprout } from "lucide-react";

const DEMO_STAFF = [
  { role: "SUPER_ADMIN", name: "P. Balasubramanian", phone: "9442253021", desc: "Full pricing, compliance, GSTR-1 & ESG" },
  { role: "LAB_TECH", name: "Dr. S. Ravichandran", phone: "9442253022", desc: "Soil & Water Lab reports + PDFs" },
  { role: "AGRONOMIST", name: "B. Uma Maheswari", phone: "9442253023", desc: "Farm visits & AI photo escalations" },
  { role: "DISPATCHER", name: "K. Shiva", phone: "9442253024", desc: "Order dispatch, lorry AWB & nursery" },
  { role: "SHOP_MANAGER", name: "R. Prakash", phone: "9442253025", desc: "Partner JV Shop daily stock sales & updates" },
];

export default function AdminLoginPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("9442253021");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (targetPhone: string) => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phoneWhatsapp: targetPhone, mode: "STAFF" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unauthorized staff number");
        setLoading(false);
        return;
      }
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-2xl items-center px-4 py-10">
      <div className="w-full rounded-2xl border-2 border-line bg-surface p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-gradient text-white">
            <Sprout className="h-7 w-7" />
          </span>
          <div>
            <h1 className="text-2xl font-bold text-ink">
              Sakthi Agri Clinic — Staff Admin Login
            </h1>
            <p className="text-sm text-ink-soft">
              Edge-protected RBAC console (SUPER_ADMIN, LAB_TECH, AGRONOMIST, DISPATCHER)
            </p>
          </div>
        </div>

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
          <label className="block text-sm font-bold text-ink">
            Staff Registered Mobile Number
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="tel"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
              className="min-h-12 flex-1 rounded-lg border-2 border-line-strong px-3 text-base font-bold"
            />
            <button
              type="submit"
              disabled={loading}
              className="pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-forest px-6 font-bold text-white hover:bg-forest-hover"
            >
              <Lock className="h-4 w-4" />
              <span>{loading ? "Signing in..." : "Sign In"}</span>
            </button>
          </div>
        </form>

        <div className="border-t border-line pt-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase text-ink-muted">
            <ShieldCheck className="h-4 w-4 text-safe" />
            <span>Quick-Switch Seeded RBAC Roles</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {DEMO_STAFF.map((s) => (
              <button
                key={s.role}
                type="button"
                onClick={() => handleLogin(s.phone)}
                className="pressable rounded-xl border border-line bg-subtle p-3.5 text-left hover:border-forest hover:bg-mint-tint"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-ink">{s.name}</span>
                  <span className="rounded bg-canopy px-2 py-0.5 text-[11px] font-bold text-white">
                    {s.role}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-soft">{s.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
