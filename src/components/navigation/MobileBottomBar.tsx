"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  Home,
  MessageCircle,
  ShoppingBag,
  Stethoscope,
} from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { buildWhatsAppUrl } from "@/lib/config";

export function MobileBottomBar() {
  const pathname = usePathname();
  const { lang, cartCount } = useApp();

  const waHref = buildWhatsAppUrl(
    lang === "en"
      ? "Vanakkam Sakthi Agri Clinic, I need crop advice."
      : "வணக்கம் சக்தி அக்ரி கிளினிக், எனக்கு பயிர் ஆலோசனை தேவை."
  );

  const tabs = [
    {
      href: "/",
      label: lang === "en" ? "Home" : "முகப்பு",
      icon: Home,
      active: pathname === "/",
    },
    {
      href: "/shop",
      label: lang === "en" ? "Shop" : "கடை",
      icon: ShoppingBag,
      active: pathname.startsWith("/shop"),
      badge: cartCount > 0 ? cartCount : undefined,
    },
    {
      href: "/crop-doctor",
      label: lang === "en" ? "Doctor" : "மருத்துவர்",
      icon: Stethoscope,
      active: pathname.startsWith("/crop-doctor"),
    },
    {
      href: "/book-farm-visit",
      label: lang === "en" ? "Visit" : "வருகை",
      icon: CalendarCheck,
      active: pathname.startsWith("/book-farm-visit"),
    },
  ];

  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed bottom-0 left-0 right-0 z-50 border-t-2 border-line bg-surface md:hidden"
    >
      <div className="grid grid-cols-5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`relative flex min-h-16 flex-col items-center justify-center gap-0.5 px-1 text-xs font-bold transition-colors ${
                tab.active
                  ? "bg-mint-tint text-forest"
                  : "text-ink-soft hover:bg-subtle"
              }`}
            >
              <div className="relative">
                <Icon className="h-5 w-5" strokeWidth={tab.active ? 2.5 : 2} />
                {tab.badge && (
                  <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold text-white">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="truncate">{tab.label}</span>
            </Link>
          );
        })}

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-16 flex-col items-center justify-center gap-0.5 bg-whatsapp px-1 text-xs font-bold text-white hover:bg-whatsapp-hover"
        >
          <MessageCircle className="h-5 w-5" strokeWidth={2.5} />
          <span>{lang === "en" ? "WhatsApp" : "வாட்ஸ்அப்"}</span>
        </a>
      </div>
    </nav>
  );
}
