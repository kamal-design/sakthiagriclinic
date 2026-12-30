"use client";

import React, { useMemo, useState } from "react";
import { Award, Building2, Cpu, Globe2, Users } from "lucide-react";
import {
  LEGACY_CLIENTS,
  LEGACY_TEAM_MEMBERS,
  LEGACY_TECHNOLOGIES,
} from "@/../../prisma/seed-data/about";
import { useApp } from "@/components/providers/AppProviders";
import { StatusBadge } from "@/components/ui/StatusBadge";

const CROP_FILTERS = ["All", "Sugarcane", "Coconut", "Banana", "Turmeric", "Coffee", "Jatropha", "Millets"];
const DOMAIN_FILTERS = ["All", "Microbiology", "Drip Fertigation", "Bio-Energy", "CO2 Sequestration"];

export default function AboutPage() {
  const { lang } = useApp();
  const [cropFilter, setCropFilter] = useState("All");
  const [domainFilter, setDomainFilter] = useState("All");

  const filteredTech = useMemo(() => {
    return LEGACY_TECHNOLOGIES.filter((t) => {
      if (cropFilter !== "All" && t.cropTag !== cropFilter) return false;
      if (domainFilter !== "All" && t.domainTag !== domainFilter) return false;
      return true;
    });
  }, [cropFilter, domainFilter]);

  const domesticClients = LEGACY_CLIENTS.filter((c) => !c.isInternational);
  const intlClients = LEGACY_CLIENTS.filter((c) => c.isInternational);

  return (
    <div className="space-y-8">
      {/* Director Bio & Heritage */}
      <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8 space-y-4">
        <StatusBadge
          variant="safe"
          iconType="check"
          label={
            lang === "en"
              ? "21+ Years • Karamadai, Coimbatore"
              : "21+ ஆண்டுகள் • காரமடை, கோயம்புத்தூர்"
          }
        />
        <h1 className="text-3xl font-bold text-ink">
          {lang === "en"
            ? "About Sakthi Agri Clinic & Director P. Balasubramanian"
            : "சக்தி அக்ரி கிளினிக் & இயக்குநர் ப. பாலசுப்பிரமணியன்"}
        </h1>
        <p className="text-base leading-relaxed text-ink-soft">
          {lang === "en"
            ? "Founded by P. Balasubramanian in Karamadai, Sakthi Agri Clinic integrates living soil microbiology, SAB Nursery agroforestry, and precision drip fertigation. Our work has received appreciation from Dr. A.P.J. Abdul Kalam, Sakthi Sugars (140 MT/ha drip sugarcane benchmark), and international agricultural missions."
            : "ப. பாலசுப்பிரமணியன் அவர்களால் காரமடையில் நிறுவப்பட்ட சக்தி அக்ரி கிளினிக், உயிர் மண் நுண்ணுயிரியல், SAB நாற்றங்கால் மற்றும் சொட்டுநீர் உரப்பாசனத்தை இணைத்து செயல்படுகிறது. டாக்டர் அப்துல் கலாம் அவர்களின் பாராட்டையும் 140 MT/ஹெக்டேர் கரும்பு சாதனையையும் பெற்றுள்ளது."}
        </p>
        <div className="rounded-xl border border-line bg-mint-tint p-4 text-sm font-semibold text-safe flex items-center gap-2.5">
          <Award className="h-5 w-5 shrink-0" />
          <span>
            {lang === "en"
              ? "Mission: Sustain Nature while serving Tamil Nadu farmers and estates with residue-safe, high-yield agricultural solutions."
              : "நோக்கம்: இயற்கையைப் பாதுகாத்து, விவசாயிகளுக்கு இரசாயன எச்சமற்ற அதிக மகசூல் தீர்வுகளை வழங்குதல்."}
          </span>
        </div>
      </section>

      {/* Team of Excellence (7 Members, Initials Badges replacing repeated placeholder avatar) */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-6 w-6 text-forest" />
          <h2 className="text-2xl font-bold text-ink">
            {lang === "en" ? "Team of Excellence (7 Specialists)" : "நிபுணர் குழு (7 பேர்)"}
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LEGACY_TEAM_MEMBERS.map((m) => {
            const initials = m.name
              .split(" ")
              .filter(Boolean)
              .slice(0, 2)
              .map((p) => p[0])
              .join("");
            return (
              <div
                key={m.slug}
                className="rounded-xl border border-line bg-surface p-4 space-y-2"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-gradient text-base font-bold text-white">
                    {initials}
                  </span>
                  <div>
                    <h3 className="font-bold text-ink">{m.name}</h3>
                    <p className="text-xs font-bold text-forest">
                      {lang === "en" ? m.roleEn : m.roleTa}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-ink-soft">
                  {lang === "en" ? m.bioEn : m.bioTa}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Filterable Documented Technologies (#technologies) */}
      <section id="technologies" className="rounded-2xl border border-line bg-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu className="h-6 w-6 text-forest" />
            <h2 className="text-2xl font-bold text-ink">
              {lang === "en"
                ? "Documented Agronomic & Microbial Technologies"
                : "ஆவணப்படுத்தப்பட்ட வேளாண் தொழில்நுட்பங்கள்"}
            </h2>
          </div>
          <StatusBadge variant="info" label="AI Crop Doctor Grounded Knowledge" />
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap gap-1.5">
            {CROP_FILTERS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCropFilter(c)}
                className={`min-h-10 rounded-lg border px-3 text-xs font-bold ${
                  cropFilter === c
                    ? "border-forest bg-mint-tint text-forest"
                    : "border-line bg-subtle text-ink-soft"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DOMAIN_FILTERS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDomainFilter(d)}
                className={`min-h-10 rounded-lg border px-3 text-xs font-bold ${
                  domainFilter === d
                    ? "border-canopy bg-canopy text-white"
                    : "border-line bg-surface text-ink-soft"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTech.map((tech) => (
            <div
              key={tech.slug}
              className="rounded-xl border border-line bg-subtle p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between text-xs font-bold text-forest">
                <span>{tech.code}</span>
                <span>{tech.cropTag} • {tech.domainTag}</span>
              </div>
              <h3 className="font-bold text-ink">
                {lang === "en" ? tech.titleEn : tech.titleTa}
              </h3>
              <p className="text-sm text-ink-soft">
                {lang === "en" ? tech.summaryEn : tech.summaryTa}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Clients (15 Domestic + 5 International) */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-line bg-surface p-5 space-y-3">
          <div className="flex items-center gap-2 font-bold text-ink text-lg">
            <Building2 className="h-5 w-5 text-forest" />
            <span>Domestic Partners & Estates ({domesticClients.length})</span>
          </div>
          <ul className="grid gap-2 sm:grid-cols-2 text-sm text-ink-soft">
            {domesticClients.map((c) => (
              <li key={c.slug} className="rounded-lg bg-subtle px-3 py-2 font-medium text-ink">
                {c.name} <span className="block text-xs text-ink-muted">{c.region}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-line bg-surface p-5 space-y-3">
          <div className="flex items-center gap-2 font-bold text-ink text-lg">
            <Globe2 className="h-5 w-5 text-forest" />
            <span>International Collaborations ({intlClients.length})</span>
          </div>
          <ul className="space-y-2 text-sm text-ink-soft">
            {intlClients.map((c) => (
              <li key={c.slug} className="rounded-lg bg-mint-tint px-3 py-2.5 font-semibold text-safe">
                {c.name} — <span className="text-ink-soft">{c.region}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
