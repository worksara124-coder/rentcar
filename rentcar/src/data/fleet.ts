import type { Locale } from "@/i18n/config";

/**
 * Flotte de Rentcar Marrakech.
 *
 * Pour ajouter un véhicule : déposez ses photos (16:9, WebP) dans /public/fleet/
 * puis ajoutez une entrée dans `vehicles`. Les catégories sans véhicule ne
 * s'affichent pas.
 *
 * TARIFS : `pricePerDay` reste à `null` tant que l'agence n'a pas communiqué
 * de tarif officiel. Le site affiche alors « Tarif sur demande ».
 */
export type CategoryId = "citadine" | "compacte" | "berline" | "suv" | "familiale" | "premium";

export type Category = { id: CategoryId; name: Record<Locale, string> };

export const categories: Category[] = [
  { id: "citadine", name: { fr: "Citadine", en: "City car" } },
  { id: "compacte", name: { fr: "Compacte", en: "Compact" } },
  { id: "berline", name: { fr: "Berline", en: "Sedan" } },
  { id: "suv", name: { fr: "SUV", en: "SUV" } },
  { id: "familiale", name: { fr: "Familiale", en: "Family" } },
  { id: "premium", name: { fr: "Premium", en: "Premium" } },
];

export type Transmission = "manual" | "automatic" | "both";

export type Vehicle = {
  id: string;
  name: string;
  category: CategoryId;
  /** Photos d'ambiance 16:9 (showroom) */
  images: string[];
  /** Photo détourée sur fond transparent (présentation produit) */
  cutout: string;
  description: Record<Locale, string>;
  seats: number;
  doors: number;
  /** `null` = boîte confirmée à la réservation */
  transmission: Transmission | null;
  luggage: Record<Locale, string>;
  /** Tarif officiel en MAD par jour — `null` tant qu'il n'est pas fourni par l'agence */
  pricePerDay: number | null;
};

export const vehicles: Vehicle[] = [
  {
    id: "renault-clio",
    name: "Renault Clio",
    category: "citadine",
    images: ["/fleet/renault-clio-1.webp"],
    cutout: "/fleet/renault-clio-studio.webp",
    description: {
      fr: "Agile et économique, idéale en ville.",
      en: "Nimble and economical, ideal in town.",
    },
    seats: 5,
    doors: 5,
    transmission: null,
    luggage: { fr: "Coffre compact", en: "Compact boot" },
    pricePerDay: null,
  },
  {
    id: "hyundai-tucson",
    name: "Hyundai Tucson",
    category: "suv",
    images: ["/fleet/hyundai-tucson-1.webp", "/fleet/hyundai-tucson-2.webp", "/fleet/hyundai-tucson-3.webp"],
    cutout: "/fleet/hyundai-tucson-studio.webp",
    description: {
      fr: "Polyvalent et spacieux, pour la ville comme la route.",
      en: "Versatile and spacious, for city and road.",
    },
    seats: 5,
    doors: 5,
    transmission: null,
    luggage: { fr: "Grand coffre", en: "Large boot" },
    pricePerDay: null,
  },
  {
    // Modèle exact à confirmer par l'agence (photo fournie : SUV Peugeot gris)
    id: "peugeot-suv",
    name: "Peugeot SUV",
    category: "suv",
    images: [],
    cutout: "/fleet/peugeot-suv.webp",
    description: {
      fr: "Robuste et confortable, prêt pour la ville comme pour les routes de l'Atlas.",
      en: "Sturdy and comfortable, ready for the city and Atlas roads.",
    },
    seats: 5,
    doors: 5,
    transmission: null,
    luggage: { fr: "Grand coffre", en: "Large boot" },
    pricePerDay: null,
  },
  {
    id: "mercedes-classe-c",
    name: "Mercedes Classe C",
    category: "premium",
    images: ["/fleet/mercedes-classe-c-1.webp"],
    cutout: "/fleet/mercedes-classe-c-studio.webp",
    description: {
      fr: "Le confort premium pour vos grandes occasions.",
      en: "Premium comfort for special occasions.",
    },
    seats: 5,
    doors: 4,
    transmission: null,
    luggage: { fr: "Coffre généreux", en: "Generous boot" },
    pricePerDay: null,
  },
];

/** Catégories qui contiennent au moins un véhicule, dans l'ordre défini plus haut. */
export const activeCategories = categories.filter((c) => vehicles.some((v) => v.category === c.id));

export const isCategoryId = (v: string | undefined | null): v is CategoryId => categories.some((c) => c.id === v);
export const getVehicle = (id: string | undefined | null) => vehicles.find((v) => v.id === id);
export const getCategory = (id: string | undefined | null) => categories.find((c) => c.id === id);
