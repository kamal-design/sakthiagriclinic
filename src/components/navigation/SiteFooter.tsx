"use client";

import React from "react";
import { Link } from "@/i18n/navigation";
import { MapPin, MessageCircle, PhoneCall } from "lucide-react";
import { buildWhatsAppUrl, SITE_CONFIG } from "@/lib/config";
import { useApp } from "@/components/providers/AppProviders";

export function SiteFooter() {
  const { lang } = useApp();

  return (
    <footer className="mt-12 bg-brand-gradient pb-16 text-white md:pb-0">
      {/* Top thin bright-green accent border matching Image #1 */}
      <div className="h-1.5 w-full bg-leaf" />

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {/* About Us */}
        <div>
          <h3 className="text-xl font-bold text-white">
            {lang === "en" ? "About Us" : "எங்களை பற்றி"}
          </h3>
          <div className="mt-2 mb-4 h-1 w-10 rounded-full bg-leaf" />
          <p className="text-sm leading-relaxed text-white/95">
            {lang === "en"
              ? "Our endeavor is to sustain Nature and consolidate it while serving fellow farmers with quality agricultural and horticultural produce from Karamadai."
              : "காரமடை, கோயம்புத்தூரில் இருந்து 21+ ஆண்டுகளாக இயற்கையை பாதுகாத்து தமிழ்நாடு விவசாயிகளுக்கு தரமான உயிர்-முதன்மை வேளாண் தீர்வுகள்."}
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4 className="text-xl font-bold text-white">
            {lang === "en" ? "Quick Links" : "முக்கிய பக்கங்கள்"}
          </h4>
          <div className="mt-2 mb-4 h-1 w-10 rounded-full bg-leaf" />
          <ul className="space-y-2.5 text-sm font-medium">
            {[
              { href: "/", en: "Home", ta: "முகப்பு" },
              { href: "/about", en: "About Us & Team", ta: "எங்களை பற்றி" },
              { href: "/shop", en: "Bio-First Input Store", ta: "உயிர் இடுபொருள் கடை" },
              { href: "/crop-doctor", en: "AI Crop Doctor", ta: "AI பயிர் மருத்துவர்" },
              { href: "/nursery", en: "SAB Nursery Calculator", ta: "SAB நாற்றங்கால் கணக்கிடு" },
              { href: "/book-farm-visit", en: "Book Farm Visit", ta: "கள வருகை முன்பதிவு" },
              { href: "/my-farm", en: "My Farm (Reports & Orders)", ta: "என் பண்ணை" },
              { href: "/contact", en: "Contact Us", ta: "தொடர்பு" },
              { href: "/admin/login", en: "Staff Admin Portal", ta: "நிர்வாக தளம்" },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="inline-flex items-center gap-2 text-white/95 hover:text-white hover:underline"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border-2 border-leaf shrink-0"
                    aria-hidden="true"
                  />
                  <span>{lang === "en" ? item.en : item.ta}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Get In Touch */}
        <div>
          <h4 className="text-xl font-bold text-white">
            {lang === "en" ? "Get In Touch" : "தொடர்பு கொள்ள"}
          </h4>
          <div className="mt-2 mb-4 h-1 w-10 rounded-full bg-leaf" />
          <p className="text-sm leading-relaxed text-white/95">
            {lang === "en"
              ? "We are always ready to answer any questions you may have or help you select products."
              : "உங்கள் பயிர் மற்றும் இடுபொருள் தேர்வு சார்ந்த கேள்விகளுக்கு உதவ எப்போதும் தயாராக உள்ளோம்."}
          </p>
          <a
            href={buildWhatsAppUrl("Vanakkam Sakthi Agri Clinic, I need assistance.")}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-lg bg-whatsapp px-5 text-base font-bold text-white shadow-sm hover:bg-whatsapp-hover"
          >
            <MessageCircle className="h-5 w-5" />
            <span>{SITE_CONFIG.missedCallPhone}</span>
          </a>
        </div>

        {/* Locations & Compliance */}
        <div>
          <h4 className="text-xl font-bold text-white">
            {lang === "en" ? "Contact & Locations" : "முகவரிகள்"}
          </h4>
          <div className="mt-2 mb-4 h-1 w-10 rounded-full bg-leaf" />
          <div className="space-y-3 text-sm text-white/95">
            <p className="flex items-center gap-2 font-semibold">
              <PhoneCall className="h-4 w-4 shrink-0 text-white" />
              <span>{SITE_CONFIG.missedCallPhone}</span>
            </p>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white" />
              <div>
                <p className="font-bold">{SITE_CONFIG.clinicAndNursery.title}</p>
                <p className="text-white/85">{SITE_CONFIG.clinicAndNursery.address}</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white" />
              <div>
                <p className="font-bold">{SITE_CONFIG.corporateOffice.title}</p>
                <p className="text-white/85">{SITE_CONFIG.corporateOffice.address}</p>
              </div>
            </div>
            <p className="text-xs text-white/80">GSTIN: {SITE_CONFIG.gstin}</p>
          </div>
        </div>
      </div>

      {/* Bright light-green copyright strip matching Image #1 */}
      <div className="bg-leaf px-4 py-3.5 text-center text-sm font-semibold text-white">
        © {new Date().getFullYear()} www.sakthiagriclinic.com — Sakthi Agri Clinic, Karamadai, Coimbatore. All rights reserved.
      </div>
    </footer>
  );
}
