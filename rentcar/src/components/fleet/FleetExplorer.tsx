"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { activeCategories, getCategory, vehicles, type CategoryId, type Vehicle } from "@/data/fleet";
import { vehicleHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { plural } from "@/i18n/plural";
import { ArrowIcon } from "@/components/ui/ArrowIcon";
import { VehiclePrice, VehicleSpecs } from "./VehicleSpecs";
import { CarCutout } from "./CarCutout";

type Props = { lang: Locale; t: Dictionary["fleet"] };

const ease = [0.22, 1, 0.36, 1] as const;

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`h-9 shrink-0 rounded-full border px-4 text-[0.78rem] font-medium whitespace-nowrap transition-colors duration-300 ${
        active ? "border-ink bg-ink text-white" : "border-ink/12 text-anthracite hover:border-ink/40 hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function VehicleCard({ v, lang, t }: { v: Vehicle; lang: Locale; t: Dictionary["fleet"] }) {
  return (
    <motion.li
      layout
      id={v.id}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.6, ease }}
      className="group relative flex scroll-mt-28 flex-col overflow-hidden border border-ink/12 transition-shadow duration-700 ease-premium hover:shadow-[0_40px_80px_-40px_rgba(8,8,13,0.35)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <CarCutout src={v.cutout} alt={v.name} sizes="(min-width: 1280px) 30vw, (min-width: 640px) 45vw, 92vw" className="absolute inset-[6%] transition-transform duration-1000 ease-premium group-hover:scale-[1.04]" />
        <span className="absolute top-4 left-4 rounded-full bg-studio/90 px-3 py-1 text-[0.68rem] font-medium text-ink backdrop-blur">
          {getCategory(v.category)?.name[lang]}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-base font-semibold tracking-tight">
          <Link href={vehicleHref(lang, v.id)} data-hover-text={t.details} className="after:absolute after:inset-0 after:content-['']">
            {v.name}
          </Link>
        </h3>
        <p className="mt-2 text-[0.8rem] leading-relaxed font-light text-anthracite/80">{v.description[lang]}</p>
        <div className="mt-5">
          <VehicleSpecs v={v} lang={lang} t={t} compact />
        </div>
        <div className="mt-auto pt-6">
          <div className="flex items-end justify-between gap-4 border-t border-ink/10 pt-5">
          <VehiclePrice v={v} t={t} />
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand text-white transition-transform duration-500 ease-premium group-hover:rotate-45" aria-hidden="true">
            <ArrowIcon className="size-3.5" />
          </span>
          </div>
        </div>
      </div>
    </motion.li>
  );
}

export function FleetExplorer({ lang, t }: Props) {
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [seats, setSeats] = useState<number | "all">("all");
  const seatOptions = useMemo(() => [...new Set(vehicles.map((v) => v.seats))].sort((a, b) => a - b), []);

  const results = vehicles.filter((v) => (category === "all" || v.category === category) && (seats === "all" || v.seats === seats));
  const filtered = category !== "all" || seats !== "all";

  return (
    <div>
      <div role="search" aria-label={t.filtersLabel} className="flex flex-col gap-4 border-y border-ink/10 py-5 lg:flex-row lg:items-center lg:justify-between">
        <div role="group" aria-label={t.categoryLabel} className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          <Chip active={category === "all"} onClick={() => setCategory("all")}>
            {t.all}
          </Chip>
          {activeCategories.map((c) => (
            <Chip key={c.id} active={category === c.id} onClick={() => setCategory(c.id)}>
              {c.name[lang]}
            </Chip>
          ))}
        </div>
        {seatOptions.length > 1 && (
          <div role="group" aria-label={t.seatsLabel} className="flex gap-1.5">
            <Chip active={seats === "all"} onClick={() => setSeats("all")}>
              {t.anySeats}
            </Chip>
            {seatOptions.map((s) => (
              <Chip key={s} active={seats === s} onClick={() => setSeats(s)}>
                {s} {t.seats}
              </Chip>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between py-5 text-[0.8rem] text-anthracite/70">
        <p aria-live="polite">{plural(t.vehicleCount, results.length)}</p>
        {filtered && (
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setSeats("all");
            }}
            className="font-medium text-ink underline decoration-brand underline-offset-4 hover:text-brand"
          >
            {t.reset}
          </button>
        )}
      </div>

      <motion.ul layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {results.map((v) => (
            <VehicleCard key={v.id} v={v} lang={lang} t={t} />
          ))}
        </AnimatePresence>
      </motion.ul>
      {results.length === 0 && <p className="py-16 text-center text-anthracite/70">{t.empty}</p>}
      <p className="mt-8 text-[0.72rem] font-light text-anthracite/60">{t.disclaimer}</p>
    </div>
  );
}
