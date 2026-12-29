"use client";

import React, { useState } from "react";
import { MapPin, MessageCircle, PhoneCall, ShieldCheck } from "lucide-react";
import { buildWhatsAppUrl, SITE_CONFIG } from "@/lib/config";
import { useApp } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { ActionButton } from "@/components/ui/ActionButton";

export default function ContactPage() {
  const { lang } = useApp();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
        <h1 className="text-2xl font-bold text-ink sm:text-3xl">
          {lang === "en" ? "Contact & Trust Hub" : "தொடர்பு & நம்பிக்கை மையம்"}
        </h1>
        <p className="mt-2 text-base text-ink-soft">
          {lang === "en"
            ? "Clear separation between our Coimbatore Corporate Office and Karamadai Agri Clinic / SAB Nursery, plus mandatory GSTIN and Grievance Officer details."
            : "கோவை தலைமை அலுவலகம் மற்றும் காரமடை அக்ரி கிளினிக் / SAB நாற்றங்கால் ஆகியவற்றின் தனித்தனி முகவரிகள்."}
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Two Clearly Separated Location Cards */}
        <div className="lg:col-span-6 space-y-4">
          <div className="rounded-xl border border-line bg-surface p-5 space-y-2">
            <StatusBadge variant="safe" iconType="check" label="Clinic & Nursery Dispatch" />
            <h2 className="text-lg font-bold text-ink">
              {lang === "en"
                ? SITE_CONFIG.clinicAndNursery.title
                : SITE_CONFIG.clinicAndNursery.titleTa}
            </h2>
            <p className="text-sm text-ink-soft">
              {SITE_CONFIG.clinicAndNursery.address}
            </p>
            <p className="text-xs font-semibold text-ink-muted">
              {SITE_CONFIG.clinicAndNursery.hours}
            </p>
            <a
              href={SITE_CONFIG.clinicAndNursery.mapQuery}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-forest underline"
            >
              <MapPin className="h-4 w-4" />
              Open Karamadai Pin in Google Maps
            </a>
          </div>

          <div className="rounded-xl border border-line bg-surface p-5 space-y-2">
            <StatusBadge variant="info" label="Corporate Office" />
            <h2 className="text-lg font-bold text-ink">
              {lang === "en"
                ? SITE_CONFIG.corporateOffice.title
                : SITE_CONFIG.corporateOffice.titleTa}
            </h2>
            <p className="text-sm text-ink-soft">
              {SITE_CONFIG.corporateOffice.address}
            </p>
            <p className="text-xs font-semibold text-ink-muted">
              {SITE_CONFIG.corporateOffice.hours}
            </p>
            <a
              href={SITE_CONFIG.corporateOffice.mapQuery}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-bold text-forest underline"
            >
              <MapPin className="h-4 w-4" />
              Open Coimbatore-34 Pin in Google Maps
            </a>
          </div>

          <div className="rounded-xl border border-line bg-subtle p-5 space-y-2 text-sm">
            <div className="flex items-center gap-2 font-bold text-ink">
              <ShieldCheck className="h-5 w-5 text-safe" />
              <span>Regulatory & Grievance Officer</span>
            </div>
            <p className="text-ink-soft">
              <strong>GSTIN:</strong> {SITE_CONFIG.gstin}
            </p>
            <p className="text-ink-soft">
              <strong>Officer:</strong> {SITE_CONFIG.grievanceOfficer.name}
            </p>
            <p className="text-ink-soft">
              <strong>Email:</strong> {SITE_CONFIG.grievanceOfficer.email}
            </p>
            <p className="text-xs text-ink-muted">
              {SITE_CONFIG.grievanceOfficer.responseSla}
            </p>
          </div>
        </div>

        {/* Working Bilingual Contact Form */}
        <div className="lg:col-span-6 rounded-xl border border-line bg-surface p-5 sm:p-6">
          <h2 className="text-xl font-bold text-ink mb-3">
            {lang === "en" ? "Send an Enquiry" : "விசாரணை அனுப்பவும்"}
          </h2>

          {sent ? (
            <div className="rounded-xl border-2 border-safe bg-mint-tint p-5 space-y-3">
              <StatusBadge variant="safe" iconType="check" label="Message Ready" />
              <p className="text-sm font-medium text-ink">
                Thank you, <strong>{name}</strong>. For instant reply from our agronomist team, tap WhatsApp below.
              </p>
              <a
                href={buildWhatsAppUrl(
                  `Vanakkam Sakthi Agri Clinic, Enquiry from ${name} (${phone}): ${message}`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-whatsapp px-4 font-bold text-white"
              >
                <MessageCircle className="h-5 w-5" />
                Send via WhatsApp Now
              </a>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="space-y-4"
            >
              <div>
                <label className="mb-1 block text-sm font-bold text-ink">
                  {lang === "en" ? "Your Name *" : "உங்கள் பெயர் *"}
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="min-h-12 w-full rounded-lg border-2 border-line-strong px-3 text-base"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold text-ink">
                  {lang === "en" ? "Phone / WhatsApp *" : "மொபைல் / வாட்ஸ்அப் *"}
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="min-h-12 w-full rounded-lg border-2 border-line-strong px-3 text-base"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold text-ink">
                  {lang === "en" ? "Message / Crop Details *" : "செய்தி / பயிர் விவரம் *"}
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-lg border-2 border-line-strong p-3 text-base"
                />
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <ActionButton type="submit" variant="forest" fullWidth>
                  {lang === "en" ? "Submit Enquiry" : "விசாரணையை அனுப்புக"}
                </ActionButton>
                <a
                  href={`tel:${SITE_CONFIG.missedCallPhone.replace(/\s+/g, "")}`}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-terracotta px-5 font-bold text-white hover:bg-terracotta-hover"
                >
                  <PhoneCall className="h-5 w-5" />
                  <span>Call</span>
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
