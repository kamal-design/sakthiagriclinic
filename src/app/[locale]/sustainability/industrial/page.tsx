"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, Factory, Leaf } from "lucide-react";
import { TN_DISTRICTS } from "@/lib/data";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ActionButton } from "@/components/ui/ActionButton";

export default function IndustrialSustainabilityPage() {
  const [organizationName, setOrganizationName] = useState("");
  const [contactName, setContactName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [serviceFocus, setServiceFocus] = useState("MICRO_ALGAE_CO2");
  const [siteDistrict, setSiteDistrict] = useState("Coimbatore");
  const [estimatedScale, setEstimatedScale] = useState("");
  const [proposalId, setProposalId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/esg-proposals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        organizationName,
        contactName,
        whatsappOrPhone: phone,
        email,
        serviceFocus,
        siteDistrict,
        estimatedScale,
      }),
    });
    const data = await res.json();
    if (res.ok && data.proposalId) {
      setProposalId(data.proposalId);
    } else {
      setError(data.error ?? "Please verify all fields.");
    }
  };

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-line bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Factory className="h-7 w-7 text-forest" />
            <h1 className="text-2xl font-bold text-ink sm:text-3xl">
              Corporate ESG & Industrial Bio-Remediation Portal
            </h1>
          </div>
          <StatusBadge variant="info" label="Turnkey B2B & Municipal" />
        </div>
        <p className="mt-2 text-base text-ink-soft">
          Structured environmental engineering proposals for thermal power plants, industrial estates, and municipalities across India.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4">
          {[
            {
              icon: Leaf,
              title: "Micro-Algae CO₂ Sequestration",
              desc: "High-density photobioreactor & open-pond algae pilots tailored for thermal power plants and industrial flue-gas capture.",
            },
            {
              icon: Building2,
              title: "Industrial Sewage & Lake Bio-Remediation",
              desc: "Living microbial consortia for BOD/COD reduction, odor control, and watershed revival without toxic sludge buildup.",
            },
            {
              icon: CheckCircle2,
              title: "Municipal Solid & Liquid Waste Management",
              desc: "Accelerated aerobic composting and leachate stabilization turning urban organic waste into FCO-grade soil carbon.",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-xl border border-line bg-surface p-5 space-y-2"
              >
                <Icon className="h-6 w-6 text-forest" />
                <h2 className="text-lg font-bold text-ink">{card.title}</h2>
                <p className="text-sm text-ink-soft">{card.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-7 rounded-xl border border-line bg-surface p-6">
          {proposalId ? (
            <div className="rounded-xl border-2 border-safe bg-mint-tint p-6 space-y-3">
              <StatusBadge variant="safe" iconType="check" label="ESG Proposal Logged" />
              <h2 className="text-xl font-bold text-ink">
                Proposal ID: <span className="text-forest">{proposalId}</span>
              </h2>
              <p className="text-sm text-ink-soft">
                Sakthi Agri Clinic&apos;s environmental & agronomy engineering desk will review your site parameters ({siteDistrict}) and share a technical feasibility schedule.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h2 className="text-xl font-bold text-ink">
                Request Turnkey ESG / Bio-Remediation Proposal
              </h2>
              {error && (
                <div className="rounded-lg border border-danger bg-red-tint p-3 text-sm font-bold text-danger">
                  {error}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  type="text"
                  placeholder="Organization / Municipality Name *"
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  className="min-h-12 rounded-lg border-2 border-line-strong px-3 text-base"
                />
                <input
                  required
                  type="text"
                  placeholder="Contact Person *"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  className="min-h-12 rounded-lg border-2 border-line-strong px-3 text-base"
                />
                <input
                  required
                  type="tel"
                  placeholder="Phone / WhatsApp *"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="min-h-12 rounded-lg border-2 border-line-strong px-3 text-base"
                />
                <input
                  required
                  type="email"
                  placeholder="Work Email *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="min-h-12 rounded-lg border-2 border-line-strong px-3 text-base"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  value={serviceFocus}
                  onChange={(e) => setServiceFocus(e.target.value)}
                  className="min-h-12 rounded-lg border-2 border-line-strong bg-surface px-3 text-base font-medium"
                >
                  <option value="MICRO_ALGAE_CO2">Micro-Algae CO₂ Sequestration</option>
                  <option value="SEWAGE_LAKE_BIOREMEDIATION">Industrial Sewage / Lake Bio-Remediation</option>
                  <option value="MUNICIPAL_WASTE">Municipal Solid/Liquid Waste</option>
                  <option value="CSR_WATERSHED_GREENBELT">CSR Watershed & Greenbelt</option>
                </select>
                <select
                  value={siteDistrict}
                  onChange={(e) => setSiteDistrict(e.target.value)}
                  className="min-h-12 rounded-lg border-2 border-line-strong bg-surface px-3 text-base font-medium"
                >
                  {TN_DISTRICTS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <input
                required
                type="text"
                placeholder="Estimated Scale (e.g., 50 KLD effluent, 20-acre watershed, 10 MW pilot) *"
                value={estimatedScale}
                onChange={(e) => setEstimatedScale(e.target.value)}
                className="min-h-12 w-full rounded-lg border-2 border-line-strong px-3 text-base"
              />

              <ActionButton type="submit" variant="canopy" fullWidth>
                Submit ESG Proposal Request
              </ActionButton>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
