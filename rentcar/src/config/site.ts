/**
 * Configuration officielle de l'agence.
 *
 * IMPORTANT : aucune coordonnée n'a été inventée. Renseignez uniquement des
 * informations réelles et validées par Rentcar Marrakech. Tout champ laissé à
 * `null` est simplement masqué sur le site.
 */
export type SiteContact = {
  /** Numéro au format international, ex. "+212600000000" */
  phone: string | null;
  /** Numéro WhatsApp au format international sans "+", ex. "212600000000" */
  whatsapp: string | null;
  email: string | null;
  address: string | null;
  /** Lien Google Maps de l'agence */
  mapsUrl: string | null;
  openingHours: { fr: string; en: string } | null;
};

export type SiteLegal = {
  companyName: string | null;
  legalForm: string | null;
  registeredOffice: string | null;
  rc: string | null;
  ice: string | null;
  publicationDirector: string | null;
  host: string | null;
};

export const siteConfig = {
  name: "Rentcar Marrakech",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
  contact: {
    phone: null,
    whatsapp: null,
    email: null,
    address: null,
    mapsUrl: null,
    openingHours: null,
  } satisfies SiteContact as SiteContact,
  legal: {
    companyName: null,
    legalForm: null,
    registeredOffice: null,
    rc: null,
    ice: null,
    publicationDirector: null,
    host: null,
  } satisfies SiteLegal as SiteLegal,
  social: {
    instagram: null as string | null,
    facebook: null as string | null,
  },
} as const;

/**
 * Lieux de prise en charge proposés dans le formulaire.
 * À valider avec l'agence : retirez ou ajoutez des lieux selon l'offre réelle.
 */
export const pickupLocations = [
  { id: "agence", fr: "Agence Rentcar Marrakech", en: "Rentcar Marrakech office" },
  { id: "aeroport-menara", fr: "Aéroport Marrakech-Menara", en: "Marrakech-Menara Airport" },
  { id: "gare", fr: "Gare de Marrakech", en: "Marrakech train station" },
  { id: "hotel-riad", fr: "Hôtel ou riad à Marrakech", en: "Hotel or riad in Marrakech" },
  { id: "autre", fr: "Autre lieu (à préciser)", en: "Other place (to specify)" },
] as const;

export type PickupLocationId = (typeof pickupLocations)[number]["id"];

export const hasDirectChannel = (): boolean =>
  Boolean(siteConfig.contact.whatsapp || siteConfig.contact.email || siteConfig.contact.phone);
