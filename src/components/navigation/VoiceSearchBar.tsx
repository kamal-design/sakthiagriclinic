"use client";

import React, { useState } from "react";
import { Mic, Search, Volume2, X } from "lucide-react";
import { useApp } from "@/components/providers/AppProviders";

interface VoiceSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  showSuggestions?: boolean;
  className?: string;
}

const SUGGESTIONS = [
  { en: "Coconut wilt", ta: "தென்னை வாடல்", query: "Coconut" },
  { en: "Banana root rot", ta: "வாழை வேரழுகல்", query: "Banana" },
  { en: "Soil test kit", ta: "மண் பரிசோதனை", query: "Soil" },
  { en: "Sugarcane drip", ta: "கரும்பு சொட்டுநீர்", query: "Sugarcane" },
];

export function VoiceSearchBar({
  value,
  onChange,
  onSubmit,
  placeholder,
  showSuggestions = false,
  className = "",
}: VoiceSearchBarProps) {
  const { lang } = useApp();
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState<string | null>(null);

  const handleVoiceClick = () => {
    setListening(true);
    setVoiceNote(
      lang === "en"
        ? "Sarvam AI Voice Ready — listening for Tamil / English crop symptom..."
        : "சர்வம் AI குரல் தேடல் தயார் — தமிழ் / ஆங்கிலத்தில் பயிர் பிரச்சினையை சொல்லுங்கள்..."
    );

    const SpeechRecognition =
      typeof window !== "undefined"
        ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ((window as any).SpeechRecognition ||
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (window as any).webkitSpeechRecognition)
        : null;

    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.lang = lang === "ta" ? "ta-IN" : "en-IN";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      rec.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? "";
        if (transcript) {
          onChange(transcript);
          onSubmit?.(transcript);
        }
        setListening(false);
        setVoiceNote(null);
      };
      rec.onerror = () => {
        setListening(false);
        setVoiceNote(
          lang === "en"
            ? "Voice mic unavailable on this browser. Tap a quick chip below or type."
            : "இந்த உலாவியில் மைக் கிடைக்கவில்லை. கீழே உள்ள பட்டனை தட்டவும்."
        );
      };
      rec.onend = () => {
        setListening(false);
      };
      rec.start();
    } else {
      setTimeout(() => {
        setListening(false);
        setVoiceNote(
          lang === "en"
            ? "Tap a crop chip below or type (Sarvam AI voice hook ready for API key)."
            : "கீழே உள்ள பயிர் பட்டனை தட்டவும் அல்லது தட்டச்சு செய்யவும்."
        );
      }, 900);
    }
  };

  return (
    <div className={`w-full ${className}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit?.(value);
        }}
        className="flex items-center gap-2 rounded-xl border-2 border-line-strong bg-surface p-1.5 shadow-sm focus-within:border-forest"
      >
        <Search
          className="ml-2 h-5 w-5 shrink-0 text-ink-soft"
          aria-hidden="true"
        />
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={
            placeholder ??
            (lang === "en"
              ? "Search crop, problem or product (e.g., Coconut wilt)..."
              : "பயிர், நோய் அல்லது மருந்து தேடுங்கள் (எ.கா. தென்னை வாடல்)...")
          }
          className="min-h-11 w-full bg-transparent text-base font-medium text-ink placeholder:text-ink-muted focus:outline-none"
          aria-label={lang === "en" ? "Search products and crops" : "பொருள் தேடல்"}
        />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="hit-area-44 pressable flex min-h-11 min-w-11 items-center justify-center rounded-lg text-ink-soft hover:bg-subtle"
            aria-label="Clear search"
          >
            <X className="h-5 w-5" />
          </button>
        )}
        <button
          type="button"
          onClick={handleVoiceClick}
          className={`pressable flex min-h-12 min-w-12 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 font-semibold ${
            listening
              ? "bg-terracotta text-white animate-pulse"
              : "bg-mint-tint text-safe hover:bg-forest hover:text-white"
          }`}
          aria-label={
            lang === "en" ? "Speak in Tamil or English" : "தமிழில் பேசி தேடுங்கள்"
          }
          title={lang === "en" ? "Voice Search (Tamil/English)" : "குரல் தேடல்"}
        >
          <Mic className="h-5 w-5" />
          <span className="hidden sm:inline text-sm">
            {listening
              ? lang === "en"
                ? "Listening"
                : "கேட்கிறது"
              : lang === "en"
              ? "Speak"
              : "பேசுக"}
          </span>
        </button>
      </form>

      {voiceNote && (
        <div className="mt-2 flex items-center gap-2 rounded-lg border border-line bg-subtle px-3 py-2 text-sm font-medium text-ink-soft">
          <Volume2 className="h-4 w-4 shrink-0 text-forest" />
          <span>{voiceNote}</span>
        </div>
      )}

      {showSuggestions && (
        <div className="mt-2.5 flex flex-wrap gap-2">
          {SUGGESTIONS.map((item) => (
            <button
              key={item.query}
              type="button"
              onClick={() => {
                onChange(item.query);
                onSubmit?.(item.query);
              }}
              className="pressable min-h-10 rounded-full border border-line bg-subtle px-3.5 py-1.5 text-sm font-semibold text-ink hover:border-forest hover:bg-mint-tint"
            >
              {lang === "en" ? item.en : item.ta}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
