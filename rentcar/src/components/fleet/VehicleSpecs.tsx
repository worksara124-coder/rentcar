import type { Vehicle } from "@/data/fleet";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";

const icons = {
  seats: (
    <>
      <circle cx="9" cy="8" r="3" />
      <path d="M3.5 19c.6-3 2.8-5 5.5-5s4.9 2 5.5 5M16 5.2a3 3 0 0 1 0 5.6M17.5 14.2c1.6.7 2.7 2.4 3 4.8" />
    </>
  ),
  transmission: (
    <>
      <path d="M6 5v14M12 5v14M18 5v7H6" />
      <circle cx="6" cy="4" r="1.2" />
      <circle cx="12" cy="4" r="1.2" />
      <circle cx="18" cy="4" r="1.2" />
    </>
  ),
  doors: (
    <>
      <path d="M4 15.5 5.6 10a2 2 0 0 1 1.9-1.4h9a2 2 0 0 1 1.9 1.4l1.6 5.5V18H4z" />
      <path d="M4 15.5h16M7 18v1.5M17 18v1.5" />
      <circle cx="7.5" cy="13.2" r=".8" />
      <circle cx="16.5" cy="13.2" r=".8" />
    </>
  ),
  luggage: (
    <>
      <rect x="4" y="8" width="16" height="11" rx="2" />
      <path d="M9 8V6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M4 12.5h16" />
    </>
  ),
};

export function transmissionLabel(v: Vehicle, t: Dictionary["fleet"]) {
  return t.transmissionLabels[v.transmission ?? "unknown"];
}

export function VehicleSpecs({ v, lang, t, compact = false }: { v: Vehicle; lang: Locale; t: Dictionary["fleet"]; compact?: boolean }) {
  const items: { key: keyof typeof icons; label: string }[] = [
    { key: "seats", label: `${v.seats} ${t.seats}` },
    { key: "transmission", label: transmissionLabel(v, t) },
    { key: "doors", label: `${v.doors} ${t.doors}` },
    { key: "luggage", label: v.luggage[lang] },
  ];
  return (
    <ul aria-label={t.specsLabel} className={`grid grid-cols-2 ${compact ? "gap-3" : "gap-x-5 gap-y-4"}`}>
      {items.map((it) => (
        <li key={it.key} className="flex items-center gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand/[0.08] text-brand" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="size-[1.05rem] fill-none stroke-current stroke-[1.6] [stroke-linecap:round] [stroke-linejoin:round]">
              {icons[it.key]}
            </svg>
          </span>
          <span className="text-[0.8rem] font-medium text-ink">{it.label}</span>
        </li>
      ))}
    </ul>
  );
}

export function VehiclePrice({ v, t, tone = "light" }: { v: Vehicle; t: Dictionary["fleet"]; tone?: "light" | "dark" }) {
  if (v.pricePerDay === null) {
    return (
      <div>
        <p className={`display text-[1.15rem] ${tone === "light" ? "text-ink" : "text-white"}`}>{t.priceOnRequest}</p>
      </div>
    );
  }
  return (
    <div>
      <p className="text-[0.75rem] font-light text-anthracite/70">{t.from}</p>
      <p className="mt-0.5 flex items-baseline gap-2">
        <span className="text-[1.8rem] leading-none font-semibold tracking-tight text-brand">
          {new Intl.NumberFormat("fr-FR").format(v.pricePerDay)} MAD
        </span>
        <span className="text-[0.85rem] font-light text-anthracite/70">{t.perDay}</span>
      </p>
    </div>
  );
}
