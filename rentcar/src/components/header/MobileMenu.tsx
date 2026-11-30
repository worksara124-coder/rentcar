"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { href, type Locale, type RouteKey } from "@/i18n/config";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { navItems, type HeaderT } from "./nav";

type Props = {
  open: boolean;
  onClose: () => void;
  lang: Locale;
  t: HeaderT;
  isActive: (route: RouteKey) => boolean;
};

const ease = [0.22, 1, 0.36, 1] as const;

export function MobileMenu({ open, onClose, lang, t, isActive }: Props) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    html.style.overflow = "hidden";
    window.rcLenis?.stop();
    const focusFirst = window.setTimeout(() => panel.current?.querySelector<HTMLElement>("a")?.focus(), 350);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !panel.current) return;
      const focusables = panel.current.querySelectorAll<HTMLElement>("a, button");
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      html.style.overflow = "";
      window.rcLenis?.start();
      window.clearTimeout(focusFirst);
      window.removeEventListener("keydown", onKey);
      previous?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="menu-mobile"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label={t.common.menu}
          className="fixed inset-0 z-40 flex flex-col bg-studio pt-24 xl:hidden"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.7, ease }}
        >
          <nav aria-label={t.common.menu} className="container-x flex-1 overflow-y-auto">
            <ul>
              {navItems.map((item, i) => {
                const active = isActive(item.route);
                return (
                  <motion.li
                    key={item.key}
                    className=""
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.18 + i * 0.06, ease }}
                  >
                    <Link
                      href={href(lang, item.route)}
                      onClick={onClose}
                      aria-current={active ? "page" : undefined}
                      className={`group flex items-center justify-center py-4 text-center display text-[2.6rem] sm:text-6xl ${
                        active ? "text-brand" : "text-ink"
                      }`}
                    >
                      <span className="flex items-baseline gap-4">
                        <span className="tag text-brand tabular-nums">0{i + 1}</span>
                        {t.nav[item.key]}
                      </span>
                                          </Link>
                  </motion.li>
                );
              })}
            </ul>
          </nav>
          <motion.div
            className="container-x flex flex-wrap items-center justify-between gap-4 py-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
          >
            <div className="text-ink">
              <LanguageSwitcher lang={lang} label={t.common.language} size="lg" />
            </div>
            <Link
              href={href(lang, "booking")}
              onClick={onClose}
              className="tag inline-flex h-10 items-center rounded-full bg-brand px-5 text-white"
            >
              {t.common.bookNow}
            </Link>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
