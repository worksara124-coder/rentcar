"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { tripToSearch, validateTrip, type TripInput } from "@/lib/booking";
import { TripFields } from "./TripFields";

const empty: TripInput = { pickup: "", startDate: "", startTime: "10:00", endDate: "", endTime: "10:00", category: "", vehicle: "" };

export function BookingWidget({
  lang,
  t,
  initialCategory = "",
  initialVehicle = "",
}: {
  lang: Locale;
  t: Dictionary["booking"];
  initialCategory?: string;
  initialVehicle?: string;
}) {
  const router = useRouter();
  const [trip, setTrip] = useState<TripInput>({ ...empty, category: initialCategory, vehicle: initialVehicle });
  const [errors, setErrors] = useState<ReturnType<typeof validateTrip>>({});
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validateTrip(trip);
    setErrors(found);
    setSubmitted(true);
    if (Object.keys(found).length) {
      e.currentTarget.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
      return;
    }
    router.push(`${href(lang, "booking")}?${tripToSearch(trip)}`);
  };

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6 xl:flex-row xl:items-end">
      <div className="flex-1">
        <TripFields
          lang={lang}
          t={t}
          value={trip}
          onChange={(next) => {
            setTrip(next);
            if (submitted) setErrors(validateTrip(next));
          }}
          errors={errors}
        />
      </div>
      <Button type="submit" className="h-13 w-full shrink-0 xl:w-auto">
        {t.submit}
      </Button>
    </form>
  );
}
