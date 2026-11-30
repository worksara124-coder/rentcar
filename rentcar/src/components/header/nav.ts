import type { RouteKey } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";

export type HeaderT = { nav: Dictionary["nav"]; common: Dictionary["common"] };

export const navItems: { key: keyof Dictionary["nav"]; route: RouteKey }[] = [
  { key: "home", route: "home" },
  { key: "fleet", route: "fleet" },
  { key: "services", route: "services" },
  { key: "about", route: "about" },
  { key: "blog", route: "blog" },
  { key: "contact", route: "contact" },
];
