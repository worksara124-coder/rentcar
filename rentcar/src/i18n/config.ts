export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "fr";

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

export const routes = {
  home: "",
  fleet: "/vehicules",
  services: "/services",
  about: "/a-propos",
  contact: "/contact",
  blog: "/blog",
  booking: "/reservation",
  legal: "/mentions-legales",
  privacy: "/confidentialite",
} as const;

export type RouteKey = keyof typeof routes;

export const href = (lang: Locale, route: RouteKey, hash?: string): string =>
  `/${lang}${routes[route]}${hash ? `#${hash}` : ""}`;

/** Remplace le préfixe de langue d'un chemin. */
export const switchLocalePath = (pathname: string, target: Locale): string => {
  const parts = pathname.split("/");
  if (parts[1] && isLocale(parts[1])) {
    parts[1] = target;
    return parts.join("/") || `/${target}`;
  }
  return `/${target}${pathname === "/" ? "" : pathname}`;
};

export const vehicleHref = (lang: Locale, id: string): string => `/${lang}${routes.fleet}/${id}`;

export const postHref = (lang: Locale, slug: string): string => `/${lang}${routes.blog}/${slug}`;
