"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { pickupLocations } from "@/config/site";
import { getCategory, getVehicle, vehicles } from "@/data/fleet";
import { routes, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { plural } from "@/i18n/plural";
import { rentalDays, validateTrip, type TripInput } from "@/lib/booking";
import { ContactFields, StatusMessage, submitJson, validateContact, type ContactErrors, type ContactValues, type Status } from "@/components/forms/shared";
import { isoDate } from "./TripFields";

type T = Pick<Dictionary, "modal" | "booking" | "form" | "common" | "fleet">;

const ease = [0.22, 1, 0.36, 1] as const;
const STEPS = 4;
const emptyContact: ContactValues = { name: "", email: "", phone: "", message: "", consent: false, company: "" };
const defaultImage = "/sequence/v3/desktop/020.webp";

/** Titre d'étape façon ERA : serif étroite + mot manuscrit rouge. */
function StepTitle({ a, script, b }: { a: string; script: string; b: string }) {
  return (
    <h2 className="relative">
      <span className="display block text-[clamp(2.2rem,4.4vw,4.4rem)]">{a}</span>
      <span className="script relative z-10 my-[0.02em] block -rotate-3 pl-[0.5em] text-[clamp(2rem,3.8vw,3.8rem)] leading-[1.1] text-brand">{script}</span>
      {b && <span className="display block text-[clamp(2.2rem,4.4vw,4.4rem)]">{b}</span>}
    </h2>
  );
}

/**
 * Fenêtre de réservation : s'ouvre en arche, 4 étapes animées, écran de remerciement.
 * Elle intercepte automatiquement tous les liens vers /{lang}/reservation du site
 * (Ctrl/Cmd + clic garde l'ouverture de la page classique).
 */
export function BookingModal({ lang, t }: { lang: Locale; t: T }) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [trip, setTrip] = useState<TripInput>({ pickup: "", startDate: "", startTime: "10:00", endDate: "", endTime: "10:00", category: "", vehicle: "" });
  const [contact, setContact] = useState<ContactValues>(emptyContact);
  const [tripErrors, setTripErrors] = useState<ReturnType<typeof validateTrip>>({});
  const [contactErrors, setContactErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [today, setToday] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMounted(true);
    setToday(isoDate(new Date()));
  }, []);

  const openWith = useCallback((params: URLSearchParams) => {
    const v = getVehicle(params.get("vehicle"));
    const cat = params.get("category") ?? "";
    setTrip((tr) => ({ ...tr, vehicle: v?.id ?? tr.vehicle, category: v?.category ?? (cat || tr.category) }));
    setStep(0);
    setDir(1);
    setStatus("idle");
    lastFocus.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);

  // Interception des liens « Réserver » du site
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement)) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      const isBooking = url.pathname === `/${lang}${routes.booking}`;
      const isHomeAnchor = url.hash === "#reservation" && url.pathname === `/${lang}`;
      if (!isBooking && !isHomeAnchor) return;
      if (pathname === `/${lang}${routes.booking}`) return; // déjà sur la page de réservation
      e.preventDefault();
      openWith(url.searchParams);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [lang, pathname, openWith]);

  const close = useCallback(() => setOpen(false), []);

  // Verrouillage du scroll, Échap, piège du focus
  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    window.rcLenis?.stop();
    const focusT = window.setTimeout(() => panel.current?.querySelector<HTMLElement>("[data-autofocus], button, input, select")?.focus(), 700);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !panel.current) return;
      const f = [...panel.current.querySelectorAll<HTMLElement>("a, button, input, select, textarea")].filter((el) => !el.hasAttribute("disabled"));
      const first = f[0];
      const last = f[f.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = "";
      window.rcLenis?.start();
      window.clearTimeout(focusT);
      window.removeEventListener("keydown", onKey);
      lastFocus.current?.focus?.();
    };
  }, [open, close]);

  const vehicle = getVehicle(trip.vehicle);
  const pickup = pickupLocations.find((p) => p.id === trip.pickup);
  const days = rentalDays(trip);
  const image = vehicle?.images[0] ?? defaultImage;

  const stepValid = (s: number): boolean => {
    if (s === 0) {
      const e = validateTrip(trip);
      setTripErrors(e.pickup ? { pickup: e.pickup } : {});
      return !e.pickup;
    }
    if (s === 1) {
      const e = validateTrip(trip);
      const { pickup: _p, ...rest } = e;
      setTripErrors(rest);
      return Object.keys(rest).length === 0;
    }
    if (s === 3) {
      const e = validateContact(contact, { phoneRequired: true, messageRequired: false });
      setContactErrors(e);
      return Object.keys(e).length === 0;
    }
    return true;
  };

  const goTo = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStep(n);
  };
  const next = () => stepValid(step) && goTo(Math.min(step + 1, STEPS - 1));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (step < STEPS - 1) return next();
    if (!stepValid(0) || !stepValid(1) || !stepValid(3)) return;
    setStatus("sending");
    const res = await submitJson("/api/reservation", { ...trip, ...contact, lang });
    setStatus(res);
    if (res === "success") {
      setDir(1);
      setStep(STEPS);
    }
  };

  const setT = <K extends keyof TripInput>(k: K, v: TripInput[K]) => {
    setTrip((tr) => {
      const nx = { ...tr, [k]: v };
      if (k === "startDate" && v && (!nx.endDate || nx.endDate < v)) {
        const d = new Date(`${v}T12:00:00`);
        d.setDate(d.getDate() + 3);
        nx.endDate = isoDate(d);
      }
      if (k === "vehicle") nx.category = getVehicle(v)?.category ?? "";
      return nx;
    });
  };

  const fallbackText = [
    `${t.booking.pickup}: ${pickup?.[lang] ?? "—"}`,
    `${t.booking.start}: ${trip.startDate} ${trip.startTime}`,
    `${t.booking.end}: ${trip.endDate} ${trip.endTime}`,
    `${t.booking.vehicle}: ${vehicle?.name ?? t.modal.any}`,
    `${t.form.name}: ${contact.name}`,
    `${t.form.phone}: ${contact.phone}`,
    `${t.form.email}: ${contact.email}`,
  ].join("\n");

  const variants = {
    enter: (d: number) => ({ opacity: 0, y: d > 0 ? 50 : -50, filter: "blur(6px)" }),
    center: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: (d: number) => ({ opacity: 0, y: d > 0 ? -40 : 40, filter: "blur(6px)" }),
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[95]"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.5, delay: 0.35 } }}
        >
          {/* Voile */}
          <motion.div
            className="absolute inset-0 bg-ink/55 backdrop-blur-md"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease }}
            onClick={close}
          />

          {/* Panneau : s'ouvre en arche depuis le bas */}
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={t.modal.label}
            className="absolute inset-0 overflow-hidden bg-studio sm:inset-4 sm:rounded-[1.6rem] lg:inset-6"
            initial={{ clipPath: "inset(100% 30% 0% 30% round 999px 999px 0 0)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0% round 26px 26px 26px 26px)" }}
            exit={{ clipPath: "inset(100% 30% 0% 30% round 999px 999px 0 0)" }}
            transition={{ duration: 1.05, ease }}
          >
            <div className="grid h-full lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              {/* Visuel : arche avec le véhicule choisi */}
              <div className="relative hidden items-end justify-center overflow-hidden bg-ink lg:flex">
                <p
                  aria-hidden="true"
                  className="script pointer-events-none absolute inset-x-0 top-[8%] text-center text-[clamp(5rem,10vw,10rem)] text-white/[0.06] select-none"
                >
                  Rentcar
                </p>
                <motion.div
                  className="relative mb-[6%] h-[74%] w-[66%] overflow-hidden"
                  style={{ borderRadius: "999px 999px 0 0" }}
                  initial={{ y: "30%", opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 1.2, delay: 0.35, ease }}
                >
                  <AnimatePresence initial={false}>
                    <motion.div
                      key={image}
                      className="absolute inset-0"
                      initial={{ clipPath: "inset(100% 0 0 0)", scale: 1.15 }}
                      animate={{ clipPath: "inset(0% 0 0 0)", scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 1, ease }}
                    >
                      <Image src={image} alt="" fill sizes="35vw" className="object-cover" />
                    </motion.div>
                  </AnimatePresence>
                </motion.div>

                {/* Récapitulatif vivant */}
                <dl className="absolute inset-x-8 bottom-6 grid grid-cols-3 gap-4 text-white">
                  <div>
                    <dt className="tag text-white/50">{t.booking.pickup}</dt>
                    <dd className="tag mt-1">{pickup?.[lang] ?? "—"}</dd>
                  </div>
                  <div>
                    <dt className="tag text-white/50">{t.booking.start}</dt>
                    <dd className="tag mt-1">
                      {trip.startDate || "—"}
                      {days ? ` · ${plural(t.modal.days, days)}` : ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="tag text-white/50">{t.booking.vehicle}</dt>
                    <dd className="tag mt-1">{vehicle?.name ?? "—"}</dd>
                  </div>
                </dl>
              </div>

              {/* Formulaire en étapes */}
              <form noValidate onSubmit={submit} className="relative flex h-full flex-col overflow-y-auto px-6 pt-6 pb-6 sm:px-10 lg:px-14">
                <div className="flex items-center justify-between">
                  <p className="eyebrow">{t.modal.label}</p>
                  <button type="button" onClick={close} className="tag group flex items-center gap-2 hover:text-brand">
                    {t.modal.close}
                    <span aria-hidden="true" className="grid size-8 place-items-center rounded-full border border-ink/30 transition-transform duration-500 group-hover:rotate-90">
                      ✕
                    </span>
                  </button>
                </div>

                {/* Progression */}
                {step < STEPS && (
                  <div className="mt-8">
                    <ol className="flex gap-3">
                      {t.modal.steps.map((label, i) => (
                        <li key={label} className="flex-1">
                          <button
                            type="button"
                            disabled={i > step}
                            onClick={() => goTo(i)}
                            className={`tag w-full text-left transition-colors ${i === step ? "text-ink" : i < step ? "text-ink/60 hover:text-brand" : "text-ink/30"}`}
                          >
                            <span className="text-brand tabular-nums">0{i + 1}</span> {label}
                          </button>
                          <span className="mt-2 block h-px bg-ink/15">
                            <motion.span
                              className="block h-px origin-left bg-brand"
                              initial={false}
                              animate={{ scaleX: i <= step ? 1 : 0 }}
                              transition={{ duration: 0.7, ease }}
                            />
                          </span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                <div className="relative mt-10 flex-1">
                  <AnimatePresence mode="wait" custom={dir} initial={false}>
                    <motion.div key={step} custom={dir} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.55, ease }}>
                      {step === 0 && (
                        <div>
                          <StepTitle a={t.modal.whereA} script={t.modal.whereScript} b={t.modal.whereB} />
                          <ul className="mt-8 border-t border-ink/15" role="radiogroup" aria-label={t.booking.pickup}>
                            {pickupLocations.map((p, i) => {
                              const on = trip.pickup === p.id;
                              return (
                                <li key={p.id}>
                                  <button
                                    type="button"
                                    role="radio"
                                    aria-checked={on}
                                    data-autofocus={i === 0 ? "" : undefined}
                                    onClick={() => {
                                      setT("pickup", p.id);
                                      setTripErrors({});
                                    }}
                                    className={`group flex w-full items-center justify-between border-b border-ink/15 py-3.5 text-left transition-colors ${on ? "text-brand" : "hover:text-brand"}`}
                                  >
                                    <span className="display text-[clamp(1.3rem,2vw,1.8rem)] transition-transform duration-500 ease-premium group-hover:translate-x-2">{p[lang]}</span>
                                    <span
                                      aria-hidden="true"
                                      className={`grid size-6 place-items-center rounded-full border transition-colors ${on ? "border-brand bg-brand text-white" : "border-ink/30"}`}
                                    >
                                      {on ? "✓" : ""}
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                          {tripErrors.pickup && <p className="field-error" role="alert">{t.booking.errors.pickup}</p>}
                        </div>
                      )}

                      {step === 1 && (
                        <div>
                          <StepTitle a={t.modal.whenA} script={t.modal.whenScript} b={t.modal.whenB} />
                          <div className="mt-10 grid gap-8 sm:grid-cols-2">
                            {(["start", "end"] as const).map((k) => {
                              const dateKey = k === "start" ? "startDate" : "endDate";
                              const timeKey = k === "start" ? "startTime" : "endTime";
                              const err = tripErrors[dateKey];
                              return (
                                <fieldset key={k}>
                                  <legend className="field-label">{t.booking[k]}</legend>
                                  <div className="grid grid-cols-[1.4fr_1fr] gap-3">
                                    <input
                                      type="date"
                                      aria-label={`${t.booking[k]} — ${t.booking.date}`}
                                      data-autofocus={k === "start" ? "" : undefined}
                                      min={k === "start" ? today || undefined : trip.startDate || today || undefined}
                                      value={trip[dateKey]}
                                      onChange={(e) => setT(dateKey, e.target.value)}
                                      aria-invalid={Boolean(err)}
                                      className="field"
                                    />
                                    <input
                                      type="time"
                                      aria-label={`${t.booking[k]} — ${t.booking.time}`}
                                      value={trip[timeKey]}
                                      onChange={(e) => setT(timeKey, e.target.value)}
                                      className="field"
                                    />
                                  </div>
                                  {err && (
                                    <p className="field-error" role="alert">
                                      {t.booking.errors[err]}
                                    </p>
                                  )}
                                </fieldset>
                              );
                            })}
                          </div>
                          <AnimatePresence>
                            {days && (
                              <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-10 flex items-baseline gap-3">
                                <span className="display text-[clamp(3rem,6vw,5.5rem)] text-brand">{days}</span>
                                <span className="tag">{plural(t.modal.days, days).replace(String(days), "").trim()}</span>
                              </motion.p>
                            )}
                          </AnimatePresence>
                        </div>
                      )}

                      {step === 2 && (
                        <div>
                          <StepTitle a={t.modal.whichA} script={t.modal.whichScript} b={t.modal.whichB} />
                          <ul className="mt-8 grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={t.booking.vehicle}>
                            {vehicles.map((v, i) => {
                              const on = trip.vehicle === v.id;
                              return (
                                <li key={v.id}>
                                  <button
                                    type="button"
                                    role="radio"
                                    aria-checked={on}
                                    data-autofocus={i === 0 ? "" : undefined}
                                    onClick={() => setT("vehicle", v.id)}
                                    className={`group relative block w-full overflow-hidden rounded-2xl border text-left transition-colors ${on ? "border-brand" : "border-ink/15 hover:border-ink/40"}`}
                                  >
                                    <span className="relative block aspect-[16/9] overflow-hidden">
                                      <Image src={v.cutout} alt="" fill sizes="(min-width: 1024px) 22vw, 90vw" className="object-contain p-2 transition-transform duration-700 ease-premium group-hover:scale-105" />
                                    </span>
                                    <span className="flex items-center justify-between gap-3 p-3">
                                      <span>
                                        <span className="tag block text-anthracite">{getCategory(v.category)?.name[lang]}</span>
                                        <span className="display mt-1 block text-[1.4rem]">{v.name}</span>
                                      </span>
                                      <span aria-hidden="true" className={`grid size-6 shrink-0 place-items-center rounded-full border ${on ? "border-brand bg-brand text-white" : "border-ink/30"}`}>
                                        {on ? "✓" : ""}
                                      </span>
                                    </span>
                                  </button>
                                </li>
                              );
                            })}
                            <li className="sm:col-span-2">
                              <button
                                type="button"
                                role="radio"
                                aria-checked={trip.vehicle === ""}
                                onClick={() => setT("vehicle", "")}
                                className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-colors ${trip.vehicle === "" ? "border-brand" : "border-ink/15 hover:border-ink/40"}`}
                              >
                                <span>
                                  <span className="display block text-[1.4rem]">{t.modal.any}</span>
                                  <span className="body-s block text-anthracite">{t.modal.anyText}</span>
                                </span>
                                <span aria-hidden="true" className={`grid size-6 shrink-0 place-items-center rounded-full border ${trip.vehicle === "" ? "border-brand bg-brand text-white" : "border-ink/30"}`}>
                                  {trip.vehicle === "" ? "✓" : ""}
                                </span>
                              </button>
                            </li>
                          </ul>
                        </div>
                      )}

                      {step === 3 && (
                        <div className="relative">
                          <StepTitle a={t.modal.youA} script={t.modal.youScript} b={t.modal.youB} />
                          <div className="mt-8">
                            <ContactFields
                              t={t.form}
                              common={t.common}
                              lang={lang}
                              values={contact}
                              errors={contactErrors}
                              phoneRequired
                              messageRequired={false}
                              onChange={setContact}
                            />
                          </div>
                          <div className="mt-6" aria-live="polite">
                            {status !== "success" && <StatusMessage status={status} t={t.form} fallbackText={fallbackText} />}
                          </div>
                        </div>
                      )}

                      {step === STEPS && (
                        <div className="flex min-h-[60svh] flex-col items-center justify-center text-center">
                          <motion.p
                            className="script text-[clamp(5rem,12vw,10rem)] text-brand"
                            initial={{ clipPath: "inset(0 100% 0 0)" }}
                            animate={{ clipPath: "inset(0 0% 0 0)" }}
                            transition={{ duration: 1.6, ease }}
                          >
                            {t.modal.thanksScript}
                          </motion.p>
                          <h2 className="display mt-2 text-[clamp(1.8rem,3.4vw,3rem)]">{t.modal.thanksTitle}</h2>
                          <p className="body-s mt-4 max-w-sm text-anthracite">{t.modal.thanksText}</p>
                          <button type="button" onClick={close} className="tag mt-10 h-10 rounded-full border border-ink/40 px-6 hover:bg-ink hover:text-white">
                            {t.modal.close}
                          </button>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Navigation */}
                {step < STEPS && (
                  <div className="mt-10 flex items-center justify-between border-t border-ink/15 pt-5">
                    <button
                      type="button"
                      onClick={() => goTo(Math.max(0, step - 1))}
                      className={`tag transition-opacity hover:text-brand ${step === 0 ? "pointer-events-none opacity-0" : ""}`}
                    >
                      ← {t.modal.back}
                    </button>
                    <p className="tag tabular-nums text-anthracite">
                      0{step + 1} / 0{STEPS}
                    </p>
                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="tag group inline-flex h-11 items-center gap-2 rounded-full bg-brand px-6 text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
                    >
                      {step === STEPS - 1 ? (status === "sending" ? t.form.sending : t.form.send) : t.modal.next}
                      <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-1">
                        →
                      </span>
                    </button>
                  </div>
                )}
              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
