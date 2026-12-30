"use client";

import React from "react";
import { AlertTriangle, MessageCircle, RotateCcw } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { buildWhatsAppUrl } from "@/lib/config";
import { ActionButton } from "@/components/ui/ActionButton";

export default function LocaleError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border-2 border-warn bg-surface p-6 text-center space-y-4">
      <AlertTriangle className="mx-auto h-10 w-10 text-warn" />
      <h1 className="text-2xl font-bold text-ink">
        Temporary Network / Loading Issue
      </h1>
      <p className="text-sm text-ink-soft">
        Your saved cart and form drafts remain safe on your device. Tap Retry below or contact our Karamadai desk on WhatsApp.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
        <ActionButton
          variant="forest"
          onClick={reset}
          icon={<RotateCcw className="h-4 w-4" />}
        >
          Retry Page
        </ActionButton>
        <a
          href={buildWhatsAppUrl("Vanakkam Sakthi Agri Clinic, I need help with an order.")}
          target="_blank"
          rel="noopener noreferrer"
          className="pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-whatsapp px-5 font-bold text-white"
        >
          <MessageCircle className="h-5 w-5" />
          <span>WhatsApp Help</span>
        </a>
        <Link
          href="/"
          className="pressable inline-flex min-h-12 items-center justify-center rounded-lg border-2 border-line-strong px-5 font-bold text-ink"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
