"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";

interface TooltipGroupContextValue {
  hasWarmTooltip: boolean;
  markWarm: () => void;
}

const TooltipGroupContext = createContext<TooltipGroupContextValue>({
  hasWarmTooltip: false,
  markWarm: () => {},
});

export function TooltipGroup({ children }: { children: React.ReactNode }) {
  const [hasWarmTooltip, setHasWarmTooltip] = useState(false);
  const cooldownRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const markWarm = () => {
    if (cooldownRef.current) clearTimeout(cooldownRef.current);
    setHasWarmTooltip(true);
    cooldownRef.current = setTimeout(() => setHasWarmTooltip(false), 1200);
  };

  useEffect(() => {
    return () => {
      if (cooldownRef.current) clearTimeout(cooldownRef.current);
    };
  }, []);

  return (
    <TooltipGroupContext.Provider value={{ hasWarmTooltip, markWarm }}>
      {children}
    </TooltipGroupContext.Provider>
  );
}

interface TooltipProps {
  label: string;
  children: React.ReactNode;
  align?: "center" | "right";
}

export function Tooltip({ label, children, align = "center" }: TooltipProps) {
  const { hasWarmTooltip, markWarm } = useContext(TooltipGroupContext);
  const [open, setOpen] = useState(false);
  const [instant, setInstant] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = () => {
    if (hasWarmTooltip) {
      setInstant(true);
      setOpen(true);
      markWarm();
      return;
    }
    setInstant(false);
    timerRef.current = setTimeout(() => {
      setOpen(true);
      markWarm();
    }, 260);
  };

  const hide = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setOpen(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const alignClasses =
    align === "right" ? "right-0 origin-top-right" : "left-1/2 -translate-x-1/2 origin-top";

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      <span
        role="tooltip"
        data-open={open ? "true" : "false"}
        data-instant={instant ? "true" : "false"}
        className={`tooltip-surface pointer-events-none absolute top-full z-50 mt-2 whitespace-nowrap rounded-md border border-line bg-canopy px-2.5 py-1 text-xs font-bold text-white shadow-md ${alignClasses}`}
      >
        {label}
      </span>
    </div>
  );
}
