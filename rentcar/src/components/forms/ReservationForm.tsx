"use client";

import { useState, type FormEvent } from "react";
import { TripFields } from "@/components/booking/TripFields";
import { Button } from "@/components/ui/Button";
import { pickupLocations } from "@/config/site";
import { getCategory, getVehicle } from "@/data/fleet";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { plural } from "@/i18n/plural";
import { rentalDays, validateTrip, type TripInput } from "@/lib/booking";
import { ContactFields, StatusMessage, submitJson, validateContact, type ContactErrors, type ContactValues, type Status } from "./shared";

type Props = {
  lang: Locale;
  initialTrip: TripInput;
  t: Pick<Dictionary, "booking" | "form" | "reservation" | "common">;
};

const formatDate = (lang: Locale, date: string, time: string) => {
  if (!date) return "—";
  const d = new Date(`${date}T${time || "00:00"}:00`);
  return new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "long",
    ...(time ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(d);
};

export function ReservationForm({ lang, initialTrip, t }: Props) {
  const [trip, setTrip] = useState<TripInput>({
    ...initialTrip,
    startTime: initialTrip.startTime || "10:00",
    endTime: initialTrip.endTime || "10:00",
  });
  const [contact, setContact] = useState<ContactValues>({ name: "", email: "", phone: "", message: "", consent: false, company: "" });
  const [tripErrors, setTripErrors] = useState<ReturnType<typeof validateTrip>>({});
  const [contactErrors, setContactErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [submitted, setSubmitted] = useState(false);

  const opts = { phoneRequired: true, messageRequired: false };
  const days = rentalDays(trip);
  const pickup = pickupLocations.find((p) => p.id === trip.pickup);
  const category = getCategory(trip.category);
  const vehicle = getVehicle(trip.vehicle);

  const summaryText = [
    `${t.booking.pickup}: ${pickup?.[lang] ?? "—"}`,
    `${t.booking.start}: ${trip.startDate} ${trip.startTime}`,
    `${t.booking.end}: ${trip.endDate} ${trip.endTime}`,
    `${t.booking.category}: ${category?.name[lang] ?? t.booking.anyCategory}`,
    vehicle ? `${t.booking.vehicle}: ${vehicle.name}` : "",
    `${t.form.name}: ${contact.name}`,
    `${t.form.phone}: ${contact.phone}`,
    `${t.form.email}: ${contact.email}`,
    contact.message ? `${t.form.message}: ${contact.message}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const te = validateTrip(trip);
    const ce = validateContact(contact, opts);
    setTripErrors(te);
    setContactErrors(ce);
    setSubmitted(true);
    if (Object.keys(te).length || Object.keys(ce).length) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      return;
    }
    setStatus("sending");
    setStatus(await submitJson("/api/reservation", { ...trip, ...contact, lang }));
  };

  if (status === "success") {
    return <StatusMessage status={status} t={t.form} fallbackText={summaryText} />;
  }

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-14">
      <div className="space-y-12">
        <section aria-labelledby="trip-title">
          <h2 id="trip-title" className="mb-6 flex items-center gap-4 text-[0.95rem] font-semibold tracking-tight">
            <span className="text-sm font-medium text-brand">01</span>
            {t.reservation.trip}
          </h2>
          <TripFields
            lang={lang}
            t={t.booking}
            value={trip}
            onChange={(next) => {
              setTrip(next);
              if (submitted) setTripErrors(validateTrip(next));
            }}
            errors={tripErrors}
            layout="stack"
          />
        </section>
        <section aria-labelledby="you-title" className="relative">
          <h2 id="you-title" className="mb-6 flex items-center gap-4 text-[0.95rem] font-semibold tracking-tight">
            <span className="text-sm font-medium text-brand">02</span>
            {t.reservation.you}
          </h2>
          <ContactFields
            t={t.form}
            common={t.common}
            lang={lang}
            values={contact}
            errors={contactErrors}
            phoneRequired={opts.phoneRequired}
            messageRequired={opts.messageRequired}
            onChange={(v) => {
              setContact(v);
              if (submitted) setContactErrors(validateContact(v, opts));
            }}
          />
        </section>
      </div>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="border border-ink/12 p-7 text-ink">
          <p className="eyebrow text-brand">{t.reservation.summary}</p>
          <dl className="mt-6 space-y-5 text-sm">
            <div>
              <dt className="text-anthracite/60">{t.booking.pickup}</dt>
              <dd className="mt-1 font-medium">{pickup?.[lang] ?? "—"}</dd>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-anthracite/60">{t.booking.start}</dt>
                <dd className="mt-1 font-medium first-letter:uppercase">{formatDate(lang, trip.startDate, trip.startTime)}</dd>
              </div>
              <div>
                <dt className="text-anthracite/60">{t.booking.end}</dt>
                <dd className="mt-1 font-medium first-letter:uppercase">{formatDate(lang, trip.endDate, trip.endTime)}</dd>
              </div>
            </div>
            <div>
              <dt className="text-anthracite/60">{t.booking.category}</dt>
              <dd className="mt-1 font-medium">
                {category?.name[lang] ?? t.booking.anyCategory}
                {vehicle ? ` — ${vehicle.name}` : ""}
              </dd>
            </div>
          </dl>
          {days && (
            <p className="mt-6 border-t border-ink/10 pt-5 text-xl font-semibold tracking-tight">
              {plural(t.reservation.duration, days)}
            </p>
          )}
          <Button type="submit" className="mt-7 w-full" disabled={status === "sending"}>
            {status === "sending" ? t.form.sending : t.form.send}
          </Button>
        </div>
        <div className="mt-4" aria-live="polite">
          <StatusMessage status={status} t={t.form} fallbackText={summaryText} />
        </div>
      </aside>
    </form>
  );
}
