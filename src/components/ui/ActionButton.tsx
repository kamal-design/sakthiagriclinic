"use client";

import React from "react";
import { Loader2, WifiOff } from "lucide-react";

type Variant = "forest" | "terracotta" | "whatsapp" | "canopy" | "outline";

interface ActionButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  loading?: boolean;
  offlineQueued?: boolean;
  fullWidth?: boolean;
  icon?: React.ReactNode;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  forest:
    "bg-forest text-white hover:bg-forest-hover active:bg-canopy border border-transparent",
  terracotta:
    "bg-terracotta text-white hover:bg-terracotta-hover border border-transparent",
  whatsapp:
    "bg-whatsapp text-white hover:bg-whatsapp-hover border border-transparent",
  canopy:
    "bg-canopy text-white hover:bg-forest border border-transparent",
  outline:
    "bg-surface text-ink hover:bg-subtle border-2 border-line-strong",
};

export function ActionButton({
  variant = "forest",
  loading = false,
  offlineQueued = false,
  fullWidth = false,
  icon,
  children,
  className = "",
  disabled,
  type = "button",
  ...rest
}: ActionButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-lg px-5 py-3 text-base font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-turmeric disabled:cursor-not-allowed disabled:opacity-60 ${VARIANT_CLASSES[variant]} ${
        fullWidth ? "w-full" : ""
      } ${className}`}
      {...rest}
    >
      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin shrink-0" aria-hidden="true" />
      ) : offlineQueued ? (
        <WifiOff className="h-5 w-5 shrink-0" aria-hidden="true" />
      ) : icon ? (
        <span className="shrink-0" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
    </button>
  );
}
