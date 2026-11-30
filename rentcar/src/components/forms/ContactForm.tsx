"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { ContactFields, StatusMessage, submitJson, validateContact, type ContactErrors, type ContactValues, type Status } from "./shared";

export function ContactForm({ lang, t }: { lang: Locale; t: Pick<Dictionary, "form" | "common"> }) {
  const [values, setValues] = useState<ContactValues>({ name: "", email: "", phone: "", message: "", consent: false, company: "" });
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [submitted, setSubmitted] = useState(false);
  const opts = { phoneRequired: false, messageRequired: true };

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const found = validateContact(values, opts);
    setErrors(found);
    setSubmitted(true);
    if (Object.keys(found).length) {
      requestAnimationFrame(() => form.querySelector<HTMLElement>("[aria-invalid='true']")?.focus());
      return;
    }
    setStatus("sending");
    setStatus(await submitJson("/api/contact", { ...values, lang }));
  };

  const fallback = [values.name, values.phone, values.email, "", values.message].filter((l, i) => l || i === 3).join("\n");

  if (status === "success") return <StatusMessage status={status} t={t.form} fallbackText={fallback} />;

  return (
    <form noValidate onSubmit={onSubmit} className="relative space-y-8">
      <ContactFields
        t={t.form}
        common={t.common}
        lang={lang}
        values={values}
        errors={errors}
        phoneRequired={opts.phoneRequired}
        messageRequired={opts.messageRequired}
        onChange={(v) => {
          setValues(v);
          if (submitted) setErrors(validateContact(v, opts));
        }}
      />
      <Button type="submit" disabled={status === "sending"}>
        {status === "sending" ? t.form.sending : t.form.send}
      </Button>
      <div aria-live="polite">
        <StatusMessage status={status} t={t.form} fallbackText={fallback} />
      </div>
    </form>
  );
}
