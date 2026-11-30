import { z } from "zod";
import { pickupLocations } from "@/config/site";
import { activeCategories, vehicles } from "@/data/fleet";

const pickupIds = pickupLocations.map((p) => p.id) as [string, ...string[]];
const categoryIds = ["", ...activeCategories.map((c) => c.id)] as [string, ...string[]];
const vehicleIds = ["", ...vehicles.map((v) => v.id)] as [string, ...string[]];

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

export type TripInput = {
  pickup: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  category: string;
  vehicle: string;
};

export type TripErrorKey = "pickup" | "start" | "end" | "past" | "order";

/** Combine date + heure (heure locale du navigateur / du serveur). */
export const toDate = (date: string, time: string): Date | null => {
  if (!DATE.test(date) || !TIME.test(time)) return null;
  const d = new Date(`${date}T${time}:00`);
  return Number.isNaN(d.getTime()) ? null : d;
};

export const validateTrip = (trip: TripInput, now = new Date()): Partial<Record<keyof TripInput, TripErrorKey>> => {
  const errors: Partial<Record<keyof TripInput, TripErrorKey>> = {};
  if (!pickupIds.includes(trip.pickup)) errors.pickup = "pickup";
  const start = toDate(trip.startDate, trip.startTime);
  const end = toDate(trip.endDate, trip.endTime);
  if (!start) errors.startDate = "start";
  if (!end) errors.endDate = "end";
  if (start) {
    const today = new Date(now);
    today.setHours(0, 0, 0, 0);
    if (start < today) errors.startDate = "past";
  }
  if (start && end && end <= start) errors.endDate = "order";
  return errors;
};

export const rentalDays = (trip: TripInput): number | null => {
  const s = toDate(trip.startDate, trip.startTime);
  const e = toDate(trip.endDate, trip.endTime);
  if (!s || !e || e <= s) return null;
  return Math.max(1, Math.ceil((e.getTime() - s.getTime()) / 86_400_000));
};

export const tripToSearch = (trip: TripInput): string => {
  const p = new URLSearchParams();
  (Object.keys(trip) as (keyof TripInput)[]).forEach((k) => {
    if (trip[k]) p.set(k, trip[k]);
  });
  return p.toString();
};

export const tripFromSearch = (sp: Record<string, string | string[] | undefined>): TripInput => {
  const get = (k: keyof TripInput) => {
    const v = sp[k];
    return typeof v === "string" ? v.slice(0, 40) : "";
  };
  const category = get("category");
  const pickup = get("pickup");
  const vehicle = get("vehicle");
  const v = vehicles.find((x) => x.id === vehicle);
  return {
    pickup: pickupIds.includes(pickup) ? pickup : "",
    startDate: DATE.test(get("startDate")) ? get("startDate") : "",
    startTime: TIME.test(get("startTime")) ? get("startTime") : "",
    endDate: DATE.test(get("endDate")) ? get("endDate") : "",
    endTime: TIME.test(get("endTime")) ? get("endTime") : "",
    category: v ? v.category : categoryIds.includes(category) ? category : "",
    vehicle: v ? v.id : "",
  };
};

/* ---------- Schémas serveur ---------- */

const phone = z
  .string()
  .trim()
  .min(6)
  .max(25)
  .regex(/^[+()\d\s.-]+$/);

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: phone.optional().or(z.literal("")),
  message: z.string().trim().min(10).max(3000),
  consent: z.literal(true),
  lang: z.enum(["fr", "en"]),
  /** Champ piège anti-robots : doit rester vide */
  company: z.string().max(0).optional(),
});

export const reservationSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(160),
    phone,
    message: z.string().trim().max(3000).optional().or(z.literal("")),
    consent: z.literal(true),
    lang: z.enum(["fr", "en"]),
    company: z.string().max(0).optional(),
    pickup: z.enum(pickupIds),
    startDate: z.string().regex(DATE),
    startTime: z.string().regex(TIME),
    endDate: z.string().regex(DATE),
    endTime: z.string().regex(TIME),
    category: z.enum(categoryIds),
    vehicle: z.enum(vehicleIds).optional().default(""),
  })
  .refine((v) => {
    const s = toDate(v.startDate, v.startTime);
    const e = toDate(v.endDate, v.endTime);
    return Boolean(s && e && e > s);
  }, "order");

export type ContactPayload = z.infer<typeof contactSchema>;
export type ReservationPayload = z.infer<typeof reservationSchema>;
