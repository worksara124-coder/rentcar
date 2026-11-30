import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { locales, routes, type Locale, type RouteKey } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";

export const absoluteUrl = (path: string): string => `${siteConfig.url}${path}`;

export const pageMetadata = (
  lang: Locale,
  route: RouteKey,
  title: string | undefined,
  description: string,
): Metadata => {
  const languages = Object.fromEntries(locales.map((l) => [l, `/${l}${routes[route]}`]));
  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: `/${lang}${routes[route]}`,
      languages: { ...languages, "x-default": `/fr${routes[route]}` },
    },
    openGraph: { title: title ?? siteConfig.name, description, url: `/${lang}${routes[route]}` },
  };
};

/** Données structurées limitées aux informations réellement connues. */
export const organizationJsonLd = (lang: Locale, t: Dictionary) => {
  const c = siteConfig.contact;
  return {
    "@context": "https://schema.org",
    "@type": "AutoRental",
    name: siteConfig.name,
    url: absoluteUrl(`/${lang}`),
    logo: absoluteUrl("/brand/rentcar-marrakech-logo.png"),
    image: absoluteUrl("/video/poster.jpg"),
    description: t.meta.siteDescription,
    areaServed: { "@type": "City", name: "Marrakech" },
    ...(c.phone ? { telephone: c.phone } : {}),
    ...(c.email ? { email: c.email } : {}),
    ...(c.address
      ? { address: { "@type": "PostalAddress", streetAddress: c.address, addressLocality: "Marrakech", addressCountry: "MA" } }
      : {}),
    ...(c.mapsUrl ? { hasMap: c.mapsUrl } : {}),
  };
};
