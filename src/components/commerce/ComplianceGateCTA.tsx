"use client";

import React from "react";
import { MessageCircle, ShoppingCart } from "lucide-react";
import { CheckoutMode } from "@/lib/types";
import { useApp } from "@/components/providers/AppProviders";

interface ComplianceGateProps {
  sku: string;
  productName: string;
  checkoutMode: CheckoutMode;
  requiresRegNumber: boolean;
  regNumber?: string | null;
  whatsappPhone: string;
  onAddToCart?: () => void;
  onOpenBooking?: () => void;
}

export function ComplianceGateCTA({
  sku,
  productName,
  checkoutMode,
  requiresRegNumber,
  regNumber,
  whatsappPhone,
  onAddToCart,
  onOpenBooking,
}: ComplianceGateProps) {
  const { lang } = useApp();
  const isComplianceBlocked = requiresRegNumber && !regNumber;
  const waText = encodeURIComponent(
    `Vanakkam Sakthi Agri Clinic, enquiry for ${productName} (${sku})`
  );
  const waUrl = `https://wa.me/${whatsappPhone}?text=${waText}`;

  if (checkoutMode === "OFFLINE_RESTRICTED" || isComplianceBlocked) {
    return (
      <div className="rounded-lg border border-danger/40 bg-red-tint p-3">
        <p className="text-sm font-semibold text-danger">
          {checkoutMode === "OFFLINE_RESTRICTED"
            ? lang === "en"
              ? "Forest Transit Verification Required — Offline Inquiry Only"
              : "வனத்துறை போக்குவரத்து சரிபார்ப்பு அவசியம் — நேரடி விசாரணை மட்டும்"
            : lang === "en"
            ? "Regulatory Verification Pending — Consult Agronomist"
            : "சான்றிதழ் சரிபார்ப்பு நிலுவையில் — வேளாண் நிபுணரை அணுகவும்"}
        </p>
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="whatsapp-order-link"
          className="pressable mt-2 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-whatsapp px-4 font-semibold text-white hover:bg-whatsapp-hover"
        >
          <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>
            {lang === "en"
              ? "Verify & Enquire on WhatsApp"
              : "வாட்ஸ்அப்பில் சரிபார்த்து கேளுங்கள்"}
          </span>
        </a>
      </div>
    );
  }

  if (checkoutMode === "NURSERY_PREBOOK") {
    return (
      <button
        type="button"
        onClick={onOpenBooking}
        data-testid="nursery-prebook-btn"
        className="pressable flex min-h-12 w-full items-center justify-center rounded-lg bg-terracotta px-4 font-semibold text-white hover:bg-terracotta-hover"
      >
        {lang === "en"
          ? "Pre-Book Seasonal Saplings"
          : "பருவ மரக்கன்று முன்பதிவு"}
      </button>
    );
  }

  if (checkoutMode === "RFQ_ONLY") {
    return (
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="rfq-whatsapp-link"
        className="pressable flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-canopy px-4 font-semibold text-white hover:bg-forest"
      >
        <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span>
          {lang === "en"
            ? "Request Bulk Tonnage / Dealer Quote"
            : "மொத்த ஆர்டர் / டீலர் விலை கேளுங்கள்"}
        </span>
      </a>
    );
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <button
        type="button"
        onClick={onAddToCart}
        data-testid="add-to-cart-btn"
        className="pressable flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-forest px-4 font-semibold text-white hover:bg-forest-hover"
      >
        <ShoppingCart className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span>{lang === "en" ? "Add to Cart" : "கூடையில் சேர்"}</span>
      </button>
      <a
        href={waUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="whatsapp-order-link"
        className="pressable flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-whatsapp px-4 font-semibold text-white hover:bg-whatsapp-hover"
      >
        <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
        <span>{lang === "en" ? "WhatsApp" : "வாட்ஸ்அப்"}</span>
      </a>
    </div>
  );
}
