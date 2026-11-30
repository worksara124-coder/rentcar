"use client";

import { useEffect, useId, useState } from "react";
import { pickupLocations } from "@/config/site";
import { activeCategories, vehicles } from "@/data/fleet";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import type { TripErrorKey, TripInput } from "@/lib/booking";

type Props = {
  lang: Locale;
  t: Dictionary["booking"];
  value: TripInput;
  onChange: (next: TripInput) => void;
  errors: Partial<Record<keyof TripInput, TripErrorKey>>;
  layout?: "bar" | "stack";
};

const pad = (n: number) => String(n).padStart(2, "0");
export const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function SelectChevron() {
  return (
    <svg viewBox="0 0 12 12" aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 size-3 -translate-y-1/2 text-anthracite/60">
      <path d="m3 4.5 3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TripFields({ lang, t, value, onChange, errors, layout = "bar" }: Props) {
  const id = useId();
  const [today, setToday] = useState("");
  useEffect(() => setToday(isoDate(new Date())), []);

  const set = <K extends keyof TripInput>(k: K, v: TripInput[K]) => {
    const next = { ...value, [k]: v };
    // Propose automatiquement un retour cohérent après le départ
    if (k === "startDate" && v && (!next.endDate || next.endDate < v)) {
      const d = new Date(`${v}T12:00:00`);
      d.setDate(d.getDate() + 3);
      next.endDate = isoDate(d);
    }
    if (k === "startTime" && v && !next.endTime) next.endTime = v;
    if (k === "category" && next.vehicle && vehicles.find((x) => x.id === next.vehicle)?.category !== v) next.vehicle = "";
    if (k === "vehicle" && v) next.category = vehicles.find((x) => x.id === v)?.category ?? next.category;
    onChange(next);
  };

  const err = (k: keyof TripInput) => {
    const e = errors[k];
    return e ? t.errors[e] : null;
  };

  const grid =
    layout === "bar"
      ? "grid gap-4 md:grid-cols-2 xl:grid-cols-[1.25fr_1.2fr_1.2fr_1fr]"
      : "grid gap-5 sm:grid-cols-2";

  const startErr = err("startDate");
  const endErr = err("endDate");

  return (
    <div className={grid}>
      <div className={layout === "stack" ? "sm:col-span-2" : ""}>
        <label htmlFor={`${id}-pickup`} className="field-label">
          {t.pickup}
        </label>
        <div className="relative">
          <select
            id={`${id}-pickup`}
            name="pickup"
            required
            value={value.pickup}
            onChange={(e) => set("pickup", e.target.value)}
            aria-invalid={Boolean(err("pickup"))}
            aria-describedby={err("pickup") ? `${id}-pickup-err` : undefined}
            className="field appearance-none pr-10"
          >
            <option value="" disabled>
              {t.pickupPlaceholder}
            </option>
            {pickupLocations.map((p) => (
              <option key={p.id} value={p.id}>
                {p[lang]}
              </option>
            ))}
          </select>
          <SelectChevron />
        </div>
        {err("pickup") && (
          <p id={`${id}-pickup-err`} className="field-error" role="alert">
            {err("pickup")}
          </p>
        )}
      </div>

      <fieldset>
        <legend className="field-label">{t.start}</legend>
        <div className="grid grid-cols-[1.4fr_1fr] gap-2">
          <input
            type="date"
            name="startDate"
            aria-label={`${t.start} — ${t.date}`}
            required
            min={today || undefined}
            value={value.startDate}
            onChange={(e) => set("startDate", e.target.value)}
            aria-invalid={Boolean(startErr)}
            aria-describedby={startErr ? `${id}-start-err` : undefined}
            className="field min-w-0 px-3"
          />
          <input
            type="time"
            name="startTime"
            aria-label={`${t.start} — ${t.time}`}
            required
            value={value.startTime}
            onChange={(e) => set("startTime", e.target.value)}
            aria-invalid={Boolean(startErr) && !value.startTime}
            className="field min-w-0 px-3"
          />
        </div>
        {startErr && (
          <p id={`${id}-start-err`} className="field-error" role="alert">
            {startErr}
          </p>
        )}
      </fieldset>

      <fieldset>
        <legend className="field-label">{t.end}</legend>
        <div className="grid grid-cols-[1.4fr_1fr] gap-2">
          <input
            type="date"
            name="endDate"
            aria-label={`${t.end} — ${t.date}`}
            required
            min={value.startDate || today || undefined}
            value={value.endDate}
            onChange={(e) => set("endDate", e.target.value)}
            aria-invalid={Boolean(endErr)}
            aria-describedby={endErr ? `${id}-end-err` : undefined}
            className="field min-w-0 px-3"
          />
          <input
            type="time"
            name="endTime"
            aria-label={`${t.end} — ${t.time}`}
            required
            value={value.endTime}
            onChange={(e) => set("endTime", e.target.value)}
            aria-invalid={Boolean(endErr) && !value.endTime}
            className="field min-w-0 px-3"
          />
        </div>
        {endErr && (
          <p id={`${id}-end-err`} className="field-error" role="alert">
            {endErr}
          </p>
        )}
      </fieldset>

      <div>
        <label htmlFor={`${id}-category`} className="field-label">
          {t.category}
        </label>
        <div className="relative">
          <select
            id={`${id}-category`}
            name="category"
            value={value.category}
            onChange={(e) => set("category", e.target.value)}
            className="field appearance-none pr-10"
          >
            <option value="">{t.anyCategory}</option>
            {activeCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name[lang]}
              </option>
            ))}
          </select>
          <SelectChevron />
        </div>
      </div>

      {layout === "stack" && (
        <div>
          <label htmlFor={`${id}-vehicle`} className="field-label">
            {t.vehicle}
          </label>
          <div className="relative">
            <select
              id={`${id}-vehicle`}
              name="vehicle"
              value={value.vehicle}
              onChange={(e) => set("vehicle", e.target.value)}
              className="field appearance-none pr-10"
            >
              <option value="">{t.anyVehicle}</option>
              {vehicles
                .filter((v) => !value.category || v.category === value.category)
                .map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}
                  </option>
                ))}
            </select>
            <SelectChevron />
          </div>
        </div>
      )}
    </div>
  );
}
