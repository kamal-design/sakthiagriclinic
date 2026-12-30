"use client";

import React, { useState } from "react";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import {
  Languages,
  Menu,
  PhoneCall,
  ShoppingCart,
  Sprout,
  WifiOff,
  X,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { SITE_CONFIG } from "@/lib/config";
import { VoiceSearchBar } from "@/components/navigation/VoiceSearchBar";
import { Tooltip } from "@/components/ui/Tooltip";

export function SiteHeader() {
  const { lang, toggleLang, cartCount, isOnline, lastToast, dismissToast } =
    useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { href: "/shop", label: lang === "en" ? "Shop" : "கடை" },
    { href: "/crop-doctor", label: lang === "en" ? "Crop Doctor" : "பயிர் மருத்துவர்" },
    { href: "/nursery", label: lang === "en" ? "Nursery" : "நாற்றங்கால்" },
    { href: "/book-farm-visit", label: lang === "en" ? "Farm Visit" : "கள வருகை" },
    { href: "/advisory-services", label: lang === "en" ? "Soil Lab" : "மண் ஆய்வகம்" },
    { href: "/my-farm", label: lang === "en" ? "My Farm" : "என் பண்ணை" },
    { href: "/sustainability", label: lang === "en" ? "ESG & Drip" : "நீர் சேமிப்பு" },
    { href: "/case-studies", label: lang === "en" ? "Field Results" : "கள முடிவுகள்" },
    { href: "/about", label: lang === "en" ? "About" : "எங்களை பற்றி" },
    { href: "/contact", label: lang === "en" ? "Contact" : "தொடர்பு" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-brand-gradient text-white shadow-md">
      {/* Top Trust / Missed-Call Strip */}
      <div className="border-b border-white/20 bg-canopy/40">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-1.5 text-xs font-semibold">
          <div className="flex items-center gap-2 truncate">
            <span className="truncate">
              {lang === "en"
                ? "21+ Years • Karamadai, Coimbatore • Bio-First Agritech"
                : "21+ ஆண்டுகள் • காரமடை, கோயம்புத்தூர் • உயிர்-முதன்மை"}
            </span>
          </div>
          <a
            href={`tel:${SITE_CONFIG.missedCallPhone.replace(/\s+/g, "")}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded bg-terracotta px-2.5 py-1 text-white hover:bg-terracotta-hover"
          >
            <PhoneCall className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {lang === "en"
                ? `Missed Call: ${SITE_CONFIG.missedCallPhone}`
                : `அழைப்பு: ${SITE_CONFIG.missedCallPhone}`}
            </span>
          </a>
        </div>
      </div>

      {/* Offline Banner */}
      {!isOnline && (
        <div className="bg-amber-tint px-4 py-2 text-center text-sm font-bold text-warn border-b border-warn/30">
          <WifiOff className="mr-2 inline h-4 w-4" />
          {lang === "en"
            ? "You are offline. Viewed dosage tables & drafts stay saved on your phone."
            : "இணைய இணைப்பு இல்லை. பார்த்த மருந்து அளவுகள் மற்றும் படிவங்கள் சேமிக்கப்பட்டுள்ளன."}
        </div>
      )}

      {/* Main Header Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-forest text-white border border-white/20">
            <Sprout className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <div className="text-base font-bold sm:text-lg">
              {lang === "en" ? SITE_CONFIG.brandName : SITE_CONFIG.brandNameTa}
            </div>
            <div className="text-xs font-medium text-white/85">
              {lang === "en" ? "Karamadai Living Soil" : "காரமடை வளமான மண்"}
            </div>
          </div>
        </Link>

        {/* Desktop Voice Search */}
        <div className="hidden lg:block flex-1 max-w-md mx-4">
          <VoiceSearchBar
            value={search}
            onChange={setSearch}
            onSubmit={(q) =>
              router.push(`/shop?q=${encodeURIComponent(q.trim())}`)
            }
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Tooltip
            label={lang === "en" ? "Switch to Tamil (தமிழ்)" : "Switch to English"}
          >
            <button
              type="button"
              onClick={toggleLang}
              data-testid="lang-toggle-btn"
              className="pressable inline-flex min-h-12 items-center gap-1.5 rounded-lg border border-white/30 bg-forest px-3 text-sm font-bold text-white hover:bg-forest-hover"
              aria-label="Switch language between English and Tamil"
            >
              <Languages className="h-4 w-4 shrink-0" />
              <span>{lang === "en" ? "தமிழ்" : "ENG"}</span>
            </button>
          </Tooltip>

          <Tooltip
            align="right"
            label={lang === "en" ? "View Cart & GST 2.0" : "கூடை & GST விவரம்"}
          >
            <Link
              href="/checkout"
              data-testid="cart-link"
              className="pressable relative inline-flex min-h-12 min-w-12 items-center justify-center gap-1.5 rounded-lg bg-surface px-3 text-sm font-bold text-ink hover:bg-subtle"
              aria-label="View Cart and Checkout"
            >
              <ShoppingCart className="h-5 w-5 text-forest" />
              <span className="hidden sm:inline">
                {lang === "en" ? "Cart" : "கூடை"}
              </span>
              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-terracotta px-1.5 text-xs font-bold text-white">
                  {cartCount}
                </span>
              )}
            </Link>
          </Tooltip>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            data-testid="mobile-menu-btn"
            aria-expanded={menuOpen}
            className="pressable inline-flex min-h-12 min-w-12 items-center justify-center rounded-lg border border-white/30 text-white hover:bg-forest md:hidden"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Desktop Nav Links */}
      <nav
        aria-label="Primary navigation"
        className="hidden md:block border-t border-white/20 bg-leaf"
      >
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-1.5 no-scrollbar">
          {navLinks.map((link) => {
            const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`min-h-10 shrink-0 inline-flex items-center rounded-lg px-3.5 text-sm font-bold transition-colors ${
                  active
                    ? "bg-surface text-canopy"
                    : "text-white hover:bg-white/20"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Drawer (kept mounted for smooth scale(0.95) + visibility transition) */}
      <div
        data-open={menuOpen ? "true" : "false"}
        aria-hidden={!menuOpen}
        className="popover-surface absolute left-0 right-0 top-full border-t border-white/20 bg-canopy px-4 pb-4 pt-3 shadow-xl md:hidden"
      >
        <div className="mb-3">
          <VoiceSearchBar
            value={search}
            onChange={setSearch}
            onSubmit={(q) => {
              setMenuOpen(false);
              router.push(`/shop?q=${encodeURIComponent(q.trim())}`);
            }}
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => setMenuOpen(false)}
              className="pressable flex min-h-12 items-center rounded-lg border border-white/20 bg-forest px-3 text-sm font-bold text-white"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Toast Notification */}
      {lastToast && (
        <div className="toast-surface fixed bottom-20 left-4 right-4 z-50 mx-auto max-w-md rounded-xl border-2 border-safe bg-canopy px-4 py-3 text-sm font-bold text-white shadow-lg md:bottom-6 md:right-6 md:left-auto">
          <div className="flex items-center justify-between gap-3">
            <span>{lastToast}</span>
            <button
              type="button"
              onClick={dismissToast}
              className="hit-area-44 pressable rounded p-1 hover:bg-white/15"
              aria-label="Close notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
