"use client";

import React from "react";
import Link from "next/link";
import { MapPin, MessageCircle, PhoneCall } from "lucide-react";
import { buildWhatsAppUrl, SITE_CONFIG } from "@/lib/config";
import { useApp } from "@/components/providers/AppProviders";

export function SiteFooter() {
  const { lang } = useApp();

  return (
    <footer className="mt-12 bg-canopy pb-24 text-white md:pb-8">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <h3 className="text-lg font-bold">
            {lang === "en" ? SITE_CONFIG.brandName : SITE_CONFIG.brandNameTa}
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-white/85">
            {lang === "en"
              ? "Serving Tamil Nadu farmers, coconut groves, banana growers, and timber estates for over 21 years from Karamadai, Coimbatore."
              : "காரமடை, கோயம்புத்தூரில் இருந்து 21+ ஆண்டுகளாக தமிழ்நாடு விவசாயிகளுக்கு உயிர்-முதன்மை வேளாண் தீர்வுகள்."}
          </p>
          <a
            href={buildWhatsAppUrl("Vanakkam Sakthi Agri Clinic, I need assistance.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-lg bg-whatsapp px-4 text-sm font-bold text-white hover:bg-whatsapp-hover"
          >
            <MessageCircle className="h-5 w-5" />
            <span>{lang === "en" ? "WhatsApp Desk" : "வாட்ஸ்அப் உதவி"}</span>
          </a>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white/80">
            {lang === "en" ? "Quick Links" : "முக்கிய பக்கங்கள்"}
          </h4>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/shop" className="hover:underline">
                {lang === "en" ? "Bio-First Input Store" : "உயிர் இடுபொருள் கடை"}
              </Link>
            </li>
            <li>
              <Link href="/crop-doctor" className="hover:underline">
                {lang === "en" ? "AI Crop Doctor" : "AI பயிர் மருத்துவர்"}
              </Link>
            </li>
            <li>
              <Link href="/nursery" className="hover:underline">
                {lang === "en" ? "SAB Nursery Calculator" : "SAB நாற்றங்கால் கணக்கிடு"}
              </Link>
            </li>
            <li>
              <Link href="/book-farm-visit" className="hover:underline">
                {lang === "en" ? "Book Farm Visit" : "கள வருகை முன்பதிவு"}
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:underline">
                {lang === "en" ? "Track Orders" : "ஆர்டர் நிலை"}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white/80">
            {lang === "en" ? "Locations" : "முகவரிகள்"}
          </h4>
          <div className="mt-3 space-y-3 text-sm text-white/90">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-bold">{SITE_CONFIG.clinicAndNursery.title}</p>
                <p className="text-white/80">{SITE_CONFIG.clinicAndNursery.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-bold">{SITE_CONFIG.corporateOffice.title}</p>
                <p className="text-white/80">{SITE_CONFIG.corporateOffice.address}</p>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-bold uppercase tracking-wider text-white/80">
            {lang === "en" ? "Compliance & Contact" : "சட்ட விவரம் & தொடர்பு"}
          </h4>
          <div className="mt-3 space-y-2 text-sm text-white/85">
            <p className="flex items-center gap-2 font-semibold">
              <PhoneCall className="h-4 w-4 shrink-0" />
              <span>{SITE_CONFIG.missedCallPhone}</span>
            </p>
            <p>GSTIN: {SITE_CONFIG.gstin}</p>
            <p className="text-xs text-white/75">
              {SITE_CONFIG.grievanceOfficer.name}:{" "}
              {SITE_CONFIG.grievanceOfficer.email}
            </p>
            <Link href="/contact" className="inline-block pt-1 font-bold underline">
              {lang === "en" ? "View full Contact & Trust Hub" : "முழு தொடர்பு விவரங்கள்"}
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/15 py-4 text-center text-xs text-white/75">
        © {new Date().getFullYear()} Sakthi Agri Clinic, Karamadai, Coimbatore. All rights reserved.
      </div>
    </footer>
  );
}
