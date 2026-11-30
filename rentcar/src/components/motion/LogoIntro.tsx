"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { INTRO_DONE_EVENT, INTRO_KEY, introWillPlay } from "./intro";

type Props = { skipLabel: string; tagline: string };

/**
 * Introduction animée (branding) :
 * 1. le logo officiel apparaît au centre (révélation de gauche à droite, compteur) ;
 * 2. une accroche s'écrit sous le logo ;
 * 3. le voile se lève et le logo glisse jusqu'à sa place exacte dans le header.
 * Une fois par session ; clic ou Échap pour passer.
 */
export function LogoIntro({ skipLabel, tagline }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const logo = useRef<HTMLDivElement>(null);
  const counter = useRef<HTMLSpanElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = root.current;
    const mark = logo.current;
    if (!el || !mark || !introWillPlay()) {
      document.documentElement.classList.remove("intro-logo-pending");
      setDone(true);
      return;
    }
    document.documentElement.classList.add("intro-lock", "intro-logo-pending");
    window.scrollTo(0, 0);
    window.rcLenis?.stop();

    const finish = () => {
      try {
        sessionStorage.setItem(INTRO_KEY, "1");
      } catch {
        /* navigation privée */
      }
      document.documentElement.classList.remove("intro-lock", "intro-logo-pending");
      window.rcLenis?.start();
      window.dispatchEvent(new Event(INTRO_DONE_EVENT));
      setDone(true);
    };

    /** Décalage et échelle pour amener le logo de l'intro sur celui du header. */
    const toHeader = () => {
      const target = document.querySelector<HTMLElement>("[data-header-logo]");
      if (!target) return { x: 0, y: -window.innerHeight / 2, scale: 0.4 };
      const a = mark.getBoundingClientRect();
      const b = target.getBoundingClientRect();
      // On mesure sans la transformation en cours
      const scaleNow = Number(gsap.getProperty(mark, "scale")) || 1;
      const xNow = Number(gsap.getProperty(mark, "x")) || 0;
      const yNow = Number(gsap.getProperty(mark, "y")) || 0;
      const w = a.width / scaleNow;
      const h = a.height / scaleNow;
      const left = a.left + a.width / 2 - xNow - w / 2;
      const top = a.top + a.height / 2 - yNow - h / 2;
      const scale = b.width / w;
      return {
        x: b.left + b.width / 2 - (left + w / 2),
        y: b.top + b.height / 2 - (top + h / 2),
        scale,
      };
    };

    const ctx = gsap.context(() => {
      const count = { v: 0 };
      const tl = gsap.timeline({ onComplete: finish });
      tl.fromTo("[data-logo-mask]", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 1.2, ease: "power3.inOut" }, 0.2)
        .fromTo(mark, { scale: 0.92 }, { scale: 1, duration: 1.8, ease: "power2.out" }, 0.2)
        .fromTo("[data-logo-line]", { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "power3.inOut" }, 0.9)
        .fromTo("[data-logo-tagline]", { yPercent: 110 }, { yPercent: 0, duration: 0.9, ease: "expo.out" }, 1.2)
        .to(count, {
          v: 100,
          duration: 1.8,
          ease: "power1.inOut",
          onUpdate: () => {
            if (counter.current) counter.current.textContent = String(Math.round(count.v)).padStart(3, "0");
          },
        }, 0.1)
        .to(["[data-logo-line]", "[data-logo-tagline]", "[data-logo-ui]"], { autoAlpha: 0, duration: 0.4, ease: "power2.in" }, 2.3)
        // Le voile se lève pendant que le logo rejoint le header
        .to("[data-intro-veil]", { yPercent: -100, duration: 1.1, ease: "power3.inOut" }, 2.55)
        .to(mark, {
          x: () => toHeader().x,
          y: () => toHeader().y,
          scale: () => toHeader().scale,
          duration: 1.1,
          ease: "power3.inOut",
        }, 2.55);

      const skip = () => tl.progress(1);
      el.addEventListener("click", skip);
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && skip();
      window.addEventListener("keydown", onKey);
      return () => {
        el.removeEventListener("click", skip);
        window.removeEventListener("keydown", onKey);
      };
    }, el);

    return () => {
      ctx.revert();
      document.documentElement.classList.remove("intro-lock", "intro-logo-pending");
      window.rcLenis?.start();
    };
  }, []);

  if (done) return null;

  return (
    <div ref={root} data-intro role="presentation" className="intro-overlay pointer-events-auto fixed inset-0 z-[90] cursor-pointer">
      <div data-intro-veil className="absolute inset-0 bg-studio" />
      <div className="absolute inset-0 grid place-items-center">
        <div className="flex flex-col items-center">
          <div ref={logo} className="relative will-change-transform" style={{ width: "min(68vw, 23rem)" }}>
            <div data-logo-mask>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/rentcar-marrakech-logo.png" alt="Rentcar Marrakech" width={1929} height={490} className="block h-auto w-full" />
            </div>
          </div>
          <span data-logo-line aria-hidden="true" className="mt-8 block h-px w-40 origin-left bg-ink/30" />
          <span className="mt-5 block overflow-hidden">
            <span data-logo-tagline className="script block text-[clamp(1.8rem,4vw,2.8rem)] text-brand">
              {tagline}
            </span>
          </span>
        </div>
      </div>
      <div data-logo-ui className="pointer-events-none absolute inset-0">
        <p className="tag absolute top-1/2 left-6 -translate-y-1/2 text-ink/60 sm:left-12">
          <span ref={counter} className="tabular-nums">000</span>
        </p>
        <p className="tag absolute bottom-8 left-1/2 -translate-x-1/2 text-ink/45">{skipLabel}</p>
      </div>
    </div>
  );
}
