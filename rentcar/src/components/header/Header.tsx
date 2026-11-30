"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { Logo } from "@/components/Logo";
import { HoverRoll } from "@/components/motion/HoverRoll";
import { href, type Locale, type RouteKey } from "@/i18n/config";
import { navItems, type HeaderT } from "./nav";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";

/**
 * Header façon ERA : logo à gauche ; à droite, un appel à l'action en serif
 * sur deux lignes et, dessous, les liens en petites capitales élargies.
 * Transparent en haut de page, flou dès que l'on défile.
 */
export function Header({ lang, t }: { lang: Locale; t: HeaderT }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();
  const raw = useTransform(scrollY, [0, 160], [0, 1], { clamp: true });
  const scrolled = useSpring(raw, { stiffness: 260, damping: 36, mass: 0.4 });
  const openMv = useMotionValue(0);
  useEffect(() => openMv.set(open ? 1 : 0), [open, openMv]);

  const bg = useTransform<number, string>([scrolled, openMv], ([p = 0, o = 0]) =>
    o ? "rgba(244,243,238,1)" : `rgba(244,243,238,${p * 0.7})`,
  );
  const blur = useTransform(scrolled, (p) => `blur(${(p * 18).toFixed(1)}px) saturate(${(1 + p * 0.5).toFixed(2)})`);
  const pad = useTransform(scrolled, [0, 1], [22, 12]);
  const logoW = useTransform(scrolled, [0, 1], [156, 132]);

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (route: RouteKey) => {
    const target = href(lang, route);
    return route === "home" ? pathname === target : pathname.startsWith(target);
  };

  const [ctaA, ...ctaB] = t.common.bookNow.split(" ");

  return (
    <>
      <motion.header className="fixed inset-x-0 top-0 z-50" style={{ backgroundColor: bg, backdropFilter: blur, WebkitBackdropFilter: blur }}>
        <motion.div className="container-x flex items-start justify-between gap-6" style={{ paddingTop: pad, paddingBottom: pad }}>
          <Link href={href(lang, "home")} aria-label="Rentcar Marrakech — accueil" className="relative z-10 shrink-0">
            <motion.span data-header-logo className="block transition-opacity duration-300" style={{ width: logoW }}>
              <Logo tone="original" width={156} priority className="!w-full" />
            </motion.span>
          </Link>

          <div className="relative z-10 flex flex-col items-end gap-2.5 text-right">
            <Link
              href={href(lang, "booking")}
              className="display group relative text-[1.05rem] leading-[0.92] text-ink transition-colors hover:text-brand sm:text-[1.2rem]"
            >
              <HoverRoll mode="link" className="!block">{ctaA ?? ""}</HoverRoll>
              <HoverRoll mode="link" className="!block">{ctaB.join(" ")}</HoverRoll>
              <span
                aria-hidden="true"
                className="absolute right-0 -bottom-1 h-px w-full origin-right bg-current transition-transform duration-500 ease-premium group-hover:scale-x-0"
              />
            </Link>

            <nav aria-label="Navigation principale" className="hidden xl:block">
              <ul className="flex items-center gap-4">
                {navItems
                  .filter((i) => i.route !== "home")
                  .map((item) => {
                    const active = isActive(item.route);
                    return (
                      <li key={item.key}>
                        <Link
                          href={href(lang, item.route)}
                          aria-current={active ? "page" : undefined}
                          className={`tag relative block transition-colors ${active ? "text-brand" : "text-ink hover:text-brand"}`}
                        >
                          <HoverRoll>{t.nav[item.key]}</HoverRoll>
                        </Link>
                      </li>
                    );
                  })}
                <li className="text-ink">
                  <LanguageSwitcher lang={lang} label={t.common.language} />
                </li>
              </ul>
            </nav>

            <div className="flex items-center gap-4 xl:hidden">
              <span className="text-ink">
                <LanguageSwitcher lang={lang} label={t.common.language} />
              </span>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="menu-mobile"
                aria-label={open ? t.common.closeMenu : t.common.openMenu}
                className="tag text-ink"
              >
                {open ? t.common.closeMenu.split(" ")[0] : t.common.menu}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.header>
      <MobileMenu open={open} onClose={() => setOpen(false)} lang={lang} t={t} isActive={isActive} />
    </>
  );
}
