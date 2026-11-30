"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { BREAKPOINT, animators, durM, type RevealKind } from "./era";

gsap.registerPlugin(ScrollTrigger);

const KINDS: RevealKind[] = ["a", "h", "p", "ctn", "line", "slide"];

/**
 * Orchestrateur des animations ERA sur toutes les pages :
 * révélations au scroll, parallaxes, boutons magnétiques et transition d'entrée de page.
 */
export function EraMotion() {
  const pathname = usePathname();

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    if (reduced) {
      root.classList.remove("era-js");
      return;
    }
    let cancelled = false;
    const ctx = gsap.context(() => {});
    const cleanups: (() => void)[] = [];

    // Transition de page : le contenu réapparaît en fondu (comme la transition barba d'ERA)
    const main = document.getElementById("contenu");
    if (main) gsap.fromTo(main, { opacity: 0 }, { opacity: 1, duration: durM, ease: "InOut", clearProps: "opacity" });

    const run = () => {
      if (cancelled) return;
      ctx.add(() => {
        // Anciennes balises → révélation de titre ERA
        document.querySelectorAll<HTMLElement>("[data-wipe]:not([data-scroll-reveal])").forEach((el) => el.setAttribute("data-scroll-reveal", "h"));

        // ——— initScrollElementsReveal ———
        KINDS.forEach((kind) => {
          const els = document.querySelectorAll<HTMLElement>(`[data-scroll-reveal="${kind}"]`);
          const groups = new Map<HTMLElement, HTMLElement[]>();
          els.forEach((el) => {
            const w = (el.closest('[data-scroll-reveal="w"]') as HTMLElement | null) ?? el;
            if (!groups.has(w)) groups.set(w, []);
            groups.get(w)!.push(el);
          });
          groups.forEach((items, trigger) => {
            gsap.set(items, { visibility: "visible" });
            animators[kind](items, "initial");
            const h = trigger.closest("[data-scroll-horizontal]") as (HTMLElement & { _horizontalTween?: gsap.core.Tween }) | null;
            const container = h?._horizontalTween;
            ScrollTrigger.create({
              trigger,
              containerAnimation: container,
              start: container ? "left 92%" : "top bottom",
              once: true,
              onEnter: () => animators[kind](items, "reveal"),
            });
          });
        });

        // ——— initAllParallax ———
        const mob = window.innerWidth < BREAKPOINT;
        const allowed = (el: HTMLElement) => !(mob && el.dataset.mob === "off") && !(!mob && el.dataset.desk === "off");
        gsap.utils.toArray<HTMLElement>('[data-parallax="img"]').forEach((el) => {
          const w = el.closest<HTMLElement>('[data-parallax="w"]');
          if (!w || !allowed(w)) return;
          gsap.fromTo(el, { yPercent: -15 }, { yPercent: 15, ease: "none", scrollTrigger: { trigger: w, start: "top bottom", end: "bottom top", scrub: 0.5 } });
        });
        gsap.utils.toArray<HTMLElement>('[data-parallax="img-in"]').forEach((el) => {
          const w = el.closest<HTMLElement>('[data-parallax="w"]');
          if (!w || !allowed(w)) return;
          gsap.fromTo(el, { yPercent: -20 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: w, start: "top bottom", end: "bottom bottom", scrub: true } });
        });
        gsap.utils.toArray<HTMLElement>('[data-parallax="img-out"]').forEach((el) => {
          const w = el.closest<HTMLElement>('[data-parallax="w"]');
          if (!w || !allowed(w)) return;
          gsap.fromTo(el, { yPercent: 0 }, { yPercent: 20, ease: "none", scrollTrigger: { trigger: w, start: "bottom bottom", end: "bottom top", scrub: 0.5 } });
        });
        gsap.utils.toArray<HTMLElement>('[data-parallax="ctn-down"]').forEach((el) => {
          if (!allowed(el)) return;
          gsap.fromTo(el, { yPercent: -10 }, { yPercent: 10, ease: "none", scrollTrigger: { trigger: el, start: "top 125%", end: "bottom -25%", scrub: 0.5 } });
        });
        gsap.utils.toArray<HTMLElement>('[data-parallax="ctn-up"]').forEach((el) => {
          if (!allowed(el)) return;
          gsap.fromTo(el, { yPercent: 10 }, { yPercent: -10, ease: "none", scrollTrigger: { trigger: el, start: "top 125%", end: "bottom -25%", scrub: 0.5 } });
        });
      });

      // ——— initMagneticEffect (desktop uniquement) ———
      if (window.matchMedia(`(min-width: ${BREAKPOINT}px) and (pointer: fine)`).matches) {
        document.querySelectorAll<HTMLElement>("[data-magnetic-btn]").forEach((btn) => {
          const inners = () => btn.querySelectorAll<HTMLElement>("[data-magnetic-inner]");
          const reset = (el: HTMLElement, instant: boolean) => {
            gsap.killTweensOf(el);
            if (instant) gsap.set(el, { x: 0, y: 0, clearProps: "transform" });
            else gsap.to(el, { x: 0, y: 0, ease: "elastic.out(1, 0.3)", duration: 1.6, clearProps: "transform" });
          };
          const enter = () => {
            reset(btn, true);
            inners().forEach((i) => reset(i, true));
          };
          const move = (e: MouseEvent) => {
            const r = btn.getBoundingClientRect();
            const s = parseFloat(btn.dataset.magneticStrength ?? "") || 25;
            const si = parseFloat(btn.dataset.magneticStrengthInner ?? "") || s;
            const px = (e.clientX - r.left) / btn.offsetWidth - 0.5;
            const py = (e.clientY - r.top) / btn.offsetHeight - 0.5;
            gsap.to(btn, { x: `${px * (s / 16)}em`, y: `${py * (s / 16)}em`, ease: "power4.out", duration: 1.6 });
            inners().forEach((i) => gsap.to(i, { x: `${px * (si / 16)}em`, y: `${py * (si / 16)}em`, ease: "power4.out", duration: 2 }));
          };
          const leave = () => {
            reset(btn, false);
            inners().forEach((i) => reset(i, false));
          };
          btn.addEventListener("mouseenter", enter);
          btn.addEventListener("mousemove", move);
          btn.addEventListener("mouseleave", leave);
          cleanups.push(() => {
            btn.removeEventListener("mouseenter", enter);
            btn.removeEventListener("mousemove", move);
            btn.removeEventListener("mouseleave", leave);
          });
        });
      }

      // ——— initLogo : rotation continue dont la vitesse suit la vitesse du scroll ———
      const spinners = Array.from(document.querySelectorAll<HTMLElement>("[data-spin]"));
      if (spinners.length) {
        let angle = 0;
        let speed = 30;
        let dir = 1;
        const tick = (_t: number, dtMs: number) => {
          const dt = Math.min(dtMs, 100);
          const v = window.rcLenis?.velocity ?? 0;
          if (v !== 0) dir = v > 0 ? 1 : -1;
          const target = dir * (30 + 10 * Math.abs(v));
          const tau = v !== 0 ? 300 : 1200;
          speed += (target - speed) * (1 - Math.exp(-dt / tau));
          angle += speed * (dt / 1000);
          spinners.forEach((el) => gsap.set(el, { rotation: angle, transformOrigin: "50% 50%" }));
        };
        gsap.ticker.add(tick);
        cleanups.push(() => gsap.ticker.remove(tick));
      }

      ScrollTrigger.refresh();
    };

    void document.fonts.ready.then(() => requestAnimationFrame(run));
    return () => {
      cancelled = true;
      cleanups.forEach((c) => c());
      ctx.revert();
      document.querySelectorAll<HTMLElement & { _split?: unknown }>("[data-scroll-reveal]").forEach((el) => {
        delete el._split;
      });
    };
  }, [pathname]);

  return null;
}
