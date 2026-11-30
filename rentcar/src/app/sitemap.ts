import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { vehicles } from "@/data/fleet";
import { posts } from "@/data/blog";
import { locales, postHref, routes, vehicleHref, type RouteKey } from "@/i18n/config";

const indexed: RouteKey[] = ["home", "fleet", "services", "about", "blog", "contact", "booking", "privacy"];

export default function sitemap(): MetadataRoute.Sitemap {
  const vehiclePages = vehicles.flatMap((v) =>
    locales.map((lang) => ({
      url: `${siteConfig.url}${vehicleHref(lang, v.id)}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${siteConfig.url}${vehicleHref(l, v.id)}`])) },
    })),
  );
  const postPages = posts.flatMap((p) =>
    locales.map((lang) => ({
      url: `${siteConfig.url}${postHref(lang, p.slug)}`,
      lastModified: p.date,
      changeFrequency: "yearly" as const,
      priority: 0.6,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${siteConfig.url}${postHref(l, p.slug)}`])) },
    })),
  );
  return [...pages(), ...vehiclePages, ...postPages];
}

function pages(): MetadataRoute.Sitemap {
  return indexed.flatMap((route) =>
    locales.map((lang) => ({
      url: `${siteConfig.url}/${lang}${routes[route]}`,
      changeFrequency: route === "home" ? ("weekly" as const) : ("monthly" as const),
      priority: route === "home" ? 1 : route === "fleet" || route === "booking" ? 0.9 : 0.6,
      alternates: { languages: Object.fromEntries(locales.map((l) => [l, `${siteConfig.url}/${l}${routes[route]}`])) },
    })),
  );
}
