"use client";

import React, { useEffect } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, CloudOff, Save } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";
import { ActionButton } from "@/components/ui/ActionButton";

interface StepWizardShellProps {
  title: string;
  steps: { id: string; label: string }[];
  currentStep: number;
  onStepChange: (step: number) => void;
  onSubmit: () => void;
  canProceed?: boolean;
  submitLabel?: string;
  draftKey?: string;
  completed?: boolean;
  confirmationContent?: React.ReactNode;
  children: React.ReactNode;
}

export function StepWizardShell({
  title,
  steps,
  currentStep,
  onStepChange,
  onSubmit,
  canProceed = true,
  submitLabel,
  draftKey,
  completed = false,
  confirmationContent,
  children,
}: StepWizardShellProps) {
  const { lang, isOnline } = useApp();
  const isLastStep = currentStep === steps.length - 1;

  useEffect(() => {
    if (draftKey && typeof window !== "undefined") {
      try {
        localStorage.setItem(`${draftKey}_step`, String(currentStep));
      } catch {
        // ignore
      }
    }
  }, [currentStep, draftKey]);

  if (completed && confirmationContent) {
    return (
      <div className="rounded-xl border-2 border-safe bg-mint-tint p-6">
        <div className="mb-3 flex items-center gap-2 text-safe">
          <CheckCircle2 className="h-7 w-7 shrink-0" />
          <h2 className="text-xl font-bold">{title}</h2>
        </div>
        {confirmationContent}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-line bg-surface p-4 sm:p-6 shadow-sm">
      {/* Header + Progress */}
      <div className="mb-5 border-b border-line pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-ink">{title}</h2>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-line bg-subtle px-3 py-1 text-xs font-bold text-ink-soft">
            {isOnline ? (
              <>
                <Save className="h-3.5 w-3.5 text-safe" />
                <span>
                  {lang === "en" ? "Draft autosaved" : "தானாக சேமிக்கப்படுகிறது"}
                </span>
              </>
            ) : (
              <>
                <CloudOff className="h-3.5 w-3.5 text-warn" />
                <span>
                  {lang === "en" ? "Offline mode — saved locally" : "இணையம் இல்லை — உள்ளூரில் சேமிக்கப்பட்டது"}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Step Indicator */}
        <div className="mt-4 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {steps.map((step, idx) => {
            const active = idx === currentStep;
            const done = idx < currentStep;
            return (
              <div key={step.id} className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={!done && !active}
                  onClick={() => done && onStepChange(idx)}
                  className={`flex min-h-10 items-center gap-2 rounded-lg border px-3 text-xs font-bold transition-colors ${
                    active
                      ? "border-canopy bg-canopy text-white"
                      : done
                      ? "border-safe bg-mint-tint text-safe"
                      : "border-line bg-subtle text-ink-muted"
                  }`}
                >
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-surface/20 text-xs">
                    {idx + 1}
                  </span>
                  <span>{step.label}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Step Content (1 decision per screen) */}
      <div className="min-h-[180px]">{children}</div>

      {/* Navigation Footer */}
      <div className="mt-6 flex flex-col-reverse gap-3 border-t border-line pt-4 sm:flex-row sm:justify-between">
        <ActionButton
          variant="outline"
          disabled={currentStep === 0}
          onClick={() => onStepChange(Math.max(0, currentStep - 1))}
          icon={<ArrowLeft className="h-5 w-5" />}
        >
          {lang === "en" ? "Back" : "பின்செல்"}
        </ActionButton>

        {isLastStep ? (
          <ActionButton
            variant="forest"
            disabled={!canProceed}
            offlineQueued={!isOnline}
            onClick={onSubmit}
          >
            {submitLabel ??
              (lang === "en" ? "Confirm & Get Request ID" : "உறுதி செய்து எண் பெறுக")}
          </ActionButton>
        ) : (
          <ActionButton
            variant="forest"
            disabled={!canProceed}
            onClick={() =>
              onStepChange(Math.min(steps.length - 1, currentStep + 1))
            }
            icon={<ArrowRight className="h-5 w-5" />}
          >
            {lang === "en" ? "Continue" : "தொடர்க"}
          </ActionButton>
        )}
      </div>
    </div>
  );
}
