"use client";

import React from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  FlaskConical,
  Leaf,
} from "lucide-react";
import { StatusVariant } from "@/lib/types";

interface StatusBadgeProps {
  variant: StatusVariant;
  label: string;
  iconType?: "leaf" | "check" | "calendar" | "warning" | "info";
  className?: string;
}

const STYLE_MAP: Record<StatusVariant, string> = {
  safe: "bg-mint-tint text-safe border border-safe/30",
  warn: "bg-amber-tint text-warn border border-warn/30",
  danger: "bg-red-tint text-danger border border-danger/30",
  info: "bg-surface text-info border border-info/40",
};

export function StatusBadge({
  variant,
  label,
  iconType,
  className = "",
}: StatusBadgeProps) {
  const effectiveIcon =
    iconType ??
    (variant === "safe"
      ? "leaf"
      : variant === "warn"
      ? "calendar"
      : variant === "danger"
      ? "warning"
      : "info");

  const renderIcon = () => {
    const cls = "h-4 w-4 shrink-0 fill-current/15";
    switch (effectiveIcon) {
      case "check":
        return <CheckCircle2 className={cls} aria-hidden="true" />;
      case "calendar":
        return <CalendarClock className={cls} aria-hidden="true" />;
      case "warning":
        return <AlertTriangle className={cls} aria-hidden="true" />;
      case "info":
        return <FlaskConical className={cls} aria-hidden="true" />;
      default:
        return <Leaf className={cls} aria-hidden="true" />;
    }
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-bold leading-tight tracking-tight ${STYLE_MAP[variant]} ${className}`}
    >
      {renderIcon()}
      <span>{label}</span>
    </span>
  );
}
