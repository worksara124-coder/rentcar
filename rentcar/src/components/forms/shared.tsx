"use client";

import Link from "next/link";
import { useId, type ReactNode } from "react";
import { siteConfig } from "@/config/site";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";

export type Status = "idle" | "sending" | "success" | "error" | "not_configured";

export type ContactValues = { name: string; email: string; phone: string; message: string; consent: boolean; company: string };
export type ContactErrors = Partial<Record<"name" | "email" | "phone" | "message" | "consent", true>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^[+()\d\s.-]{6,25}$/;

export const validateContact = (v: ContactValues, opts: { phoneRequired: boolean; messageRequired: boolean }): ContactErrors => {
  const e: ContactErrors = {};
  if (v.name.trim().length < 2) e.name = true;
  if (!EMAIL.test(v.email.trim())) e.email = true;
  if ((opts.phoneRequired || v.phone.trim()) && !PHONE.test(v.phone.trim())) e.phone = true;
  if (opts.messageRequired ? v.message.trim().length < 10 : false) e.message = true;
  if (!v.consent) e.consent = true;
  return e;
};

export async function submitJson(url: string, payload: unknown): Promise<Status> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    if (res.ok) return "success";
    const data = (await res.json().catch(() => null)) as { code?: string } | null;
    return data?.code === "not_configured" ? "not_configured" : "error";
  } catch {
    return "error";
  }
}

type FieldProps = {
  label: string;
  error?: string | null;
  required?: boolean;
  requiredLabel: string;
  children: (props: { id: string; "aria-invalid": boolean; "aria-describedby"?: string }) => ReactNode;
  className?: string;
};

export function Field({ label, error, required, requiredLabel, children, className = "" }: FieldProps) {
  const id = useId();
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
        {required && (
          <span className="text-brand" aria-hidden="true">
            {" "}
            *
          </span>
        )}
        {required && <span className="sr-only"> ({requiredLabel})</span>}
      </label>
      {children({ id, "aria-invalid": Boolean(error), "aria-describedby": error ? `${id}-err` : undefined })}
      {error && (
        <p id={`${id}-err`} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function ContactFields({
  t,
  common,
  values,
  errors,
  onChange,
  lang,
  phoneRequired,
  messageRequired,
}: {
  t: Dictionary["form"];
  common: Dictionary["common"];
  values: ContactValues;
  errors: ContactErrors;
  onChange: (v: ContactValues) => void;
  lang: Locale;
  phoneRequired: boolean;
  messageRequired: boolean;
}) {
  const set = <K extends keyof ContactValues>(k: K, v: ContactValues[K]) => onChange({ ...values, [k]: v });
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field label={t.name} required requiredLabel={common.required} error={errors.name ? t.errors.name : null} className="sm:col-span-2">
        {(p) => (
          <input {...p} type="text" name="name" autoComplete="name" required value={values.name} onChange={(e) => set("name", e.target.value)} className="field" />
        )}
      </Field>
      <Field label={t.email} required requiredLabel={common.required} error={errors.email ? t.errors.email : null}>
        {(p) => (
          <input {...p} type="email" name="email" autoComplete="email" inputMode="email" required value={values.email} onChange={(e) => set("email", e.target.value)} className="field" />
        )}
      </Field>
      <Field label={t.phone} required={phoneRequired} requiredLabel={common.required} error={errors.phone ? t.errors.phone : null}>
        {(p) => (
          <input {...p} type="tel" name="phone" autoComplete="tel" inputMode="tel" required={phoneRequired} value={values.phone} onChange={(e) => set("phone", e.target.value)} className="field" />
        )}
      </Field>
      <Field label={t.message} required={messageRequired} requiredLabel={common.required} error={errors.message ? t.errors.message : null} className="sm:col-span-2">
        {(p) => (
          <textarea {...p} name="message" rows={4} required={messageRequired} placeholder={t.messagePlaceholder} value={values.message} onChange={(e) => set("message", e.target.value)} className="field resize-y" />
        )}
      </Field>
      {/* Champ piège anti-robots, invisible pour les visiteurs */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" value={values.company} onChange={(e) => set("company", e.target.value)} />
        </label>
      </div>
      <div className="sm:col-span-2">
        <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-anthracite/80">
          <input
            type="checkbox"
            name="consent"
            checked={values.consent}
            onChange={(e) => set("consent", e.target.checked)}
            aria-invalid={Boolean(errors.consent)}
            className="mt-1 size-4 shrink-0 accent-brand"
          />
          <span>
            {t.consent}{" "}
            <Link href={href(lang, "privacy")} className="underline decoration-brand underline-offset-4 hover:text-brand">
              {t.privacyLink}
            </Link>
          </span>
        </label>
        {errors.consent && (
          <p className="field-error" role="alert">
            {t.errors.consent}
          </p>
        )}
      </div>
    </div>
  );
}

export function StatusMessage({ status, t, fallbackText }: { status: Status; t: Dictionary["form"]; fallbackText: string }) {
  const { whatsapp, email } = siteConfig.contact;
  if (status === "idle" || status === "sending") return null;
  if (status === "success")
    return (
      <div role="status" className="border border-ink/12 p-5 text-sm leading-relaxed text-ink">
        <span className="mr-2 inline-block size-2 rounded-full bg-brand align-middle" aria-hidden="true" />
        {t.success}
      </div>
    );
  if (status === "error")
    return (
      <div role="alert" className="border border-brand/30 bg-brand/5 p-5 text-sm text-brand-dark">
        {t.error}
      </div>
    );
  const hasChannel = Boolean(whatsapp || email);
  return (
    <div role="alert" className="border border-ink/12 p-5 text-sm leading-relaxed text-ink">
      <p>{hasChannel ? t.notConfigured : t.notConfiguredNoChannel}</p>
      {hasChannel && (
        <div className="mt-4 flex flex-wrap gap-3">
          {whatsapp && (
            <a
              className="inline-flex h-10 items-center rounded-full bg-ink px-5 text-white hover:bg-anthracite"
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(fallbackText)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {t.sendWhatsapp}
            </a>
          )}
          {email && (
            <a
              className="inline-flex h-10 items-center rounded-full border border-ink/20 px-5 hover:border-ink"
              href={`mailto:${email}?subject=${encodeURIComponent("Rentcar Marrakech")}&body=${encodeURIComponent(fallbackText)}`}
            >
              {t.sendEmail}
            </a>
          )}
        </div>
      )}
    </div>
  );
}
