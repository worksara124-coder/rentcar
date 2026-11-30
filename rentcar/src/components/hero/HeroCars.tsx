"use client";

/**
 * Hero : le fond (bougainvillier) reste fixe pendant que les voitures
 * passent l'une après l'autre au défilement, de droite à gauche.
 */
import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { animateLine, animateTextA, animateTextH } from "@/components/motion/era";
import type { Dictionary } from "@/i18n/dictionaries/fr";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const CARS = [
  { src: "/hero/range-rover-sport.webp", w: 1773, h: 880, scale: 0.92 },
  { src: "/hero/mercedes-classe-s.webp", w: 2133, h: 703, scale: 1.05 },
  { src: "/hero/audi-a5-sportback.webp", w: 2172, h: 724, scale: 1 },
];

export function HeroCars({ t }: { t: Pick<Dictionary, "hero"> }) {
  // Le titre de la section reste lisible pour les lecteurs d'écran (h2 après le h1 du hero vidéo)
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = root.current!;
      const cars = gsap.utils.toArray<HTMLElement>("[data-car]", el);
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const h = el.querySelectorAll("[data-hero-h]");
      const a = el.querySelectorAll("[data-hero-a]");
      const lines = el.querySelectorAll("[data-hero-line]");

      // Distance hors écran : moitié de l'écran + moitié de la voiture
      const off = (car: HTMLElement) => window.innerWidth / 2 + car.offsetWidth / 2 + 24;
      gsap.set(cars, { xPercent: -50, x: (_i: number, car: HTMLElement) => off(car) });
      if (reduced) {
        gsap.set(cars[0]!, { x: 0 });
        gsap.set("[data-hero-in]", { visibility: "visible" });
        return;
      }

      animateTextH(h, "initial");
      animateTextA(a, "initial");
      animateLine(lines, "initial");
      gsap.set("[data-hero-in]", { visibility: "visible" });

      // Entrée : le titre se révèle, la première voiture arrive en roulant
      const play = () => {
        animateLine(lines, "reveal", 0);
        animateTextH(h, "reveal", 0.1);
        animateTextA(a, "reveal", 0.6);
        gsap.to(cars[0]!, { x: 0, duration: 2.2, delay: 0.4, ease: "Out" });
      };
      // Section placée après le hero vidéo : l'entrée se joue quand elle arrive à l'écran
      ScrollTrigger.create({ trigger: el, start: "top 55%", once: true, onEnter: play });

      // Défilement : chaque voiture sort à gauche pendant que la suivante entre à droite
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.6, invalidateOnRefresh: true },
      });
      tl.to({}, { duration: 0.5 });
      cars.forEach((car, i) => {
        const next = cars[i + 1];
        if (!next) {
          tl.to({}, { duration: 0.5 });
          return;
        }
        tl.fromTo(car, { x: 0 }, { x: () => -off(car), duration: 1, ease: "power2.in", immediateRender: false })
          .fromTo(next, { x: () => off(next) }, { x: 0, duration: 1.1, ease: "power2.out", immediateRender: false }, "<0.45")
          .to({}, { duration: 0.6 });
      });
      // Le titre remonte légèrement à la toute fin
      gsap.to("[data-hero-title]", { yPercent: -12, ease: "none", scrollTrigger: { trigger: el, start: "bottom 160%", end: "bottom top", scrub: true } });
    },
    { scope: root },
  );

  return (
    <section ref={root} aria-label={t.hero.headline.join(" ")} className="relative h-[380svh]">
      <div className="sticky top-0 h-svh overflow-hidden">
        {/* Fond fixe */}
        <Image
          src="/hero/fond-bougainvillier.webp"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[82%_0%] max-sm:object-[88%_0%]"
        />

        <div data-hero-in className="invisible absolute inset-0">
          {/* Filets verticaux comme sur la maquette */}
          <span data-hero-line aria-hidden="true" className="absolute top-[5%] left-1/2 block h-[26%] w-px bg-ink/70" />
          <span data-hero-line aria-hidden="true" className="absolute top-[33%] left-[6.5%] hidden h-[31%] w-px bg-ink/70 sm:block" />

          <div data-hero-title className="absolute inset-x-0 top-[38%] text-center sm:top-[38%]">
            <h2 className="display text-[clamp(2.7rem,6.2vw,6.4rem)] leading-[0.9] text-ink">
              {t.hero.headline.map((l) => (
                <span key={l} data-hero-h className="block [perspective:60rem]">
                  {l}
                </span>
              ))}
            </h2>
          </div>

          {/* Indication de défilement (maquette) */}
          <div aria-hidden="true" className="absolute bottom-[4%] left-[6.5%] hidden -translate-x-1/2 flex-col items-center gap-4 sm:flex">
            <span data-hero-a className="tag [writing-mode:vertical-rl] rotate-180">{t.hero.scroll}</span>
            <span data-hero-line className="block h-10 w-px bg-ink/70" />
          </div>
        </div>

        {/* Voitures */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[7%] h-[clamp(5rem,10vw,9.5rem)] max-sm:bottom-[12%] max-sm:h-[24vw]">
          {CARS.map((c, i) => (
            <div
              key={c.src}
              data-car
              className="absolute bottom-0 left-1/2 h-full will-change-transform"
              style={{ aspectRatio: `${c.w} / ${c.h}`, height: `${c.scale * 100}%`, transform: "translateX(-50%) translateX(120vw)" }}
            >
              <span aria-hidden="true" className="absolute inset-x-[6%] -bottom-[3%] h-[14%] rounded-[50%] bg-ink/25 blur-md" />
              <Image src={c.src} alt={i === 0 ? t.hero.label : ""} fill sizes="(min-width: 640px) 32vw, 80vw" priority={i === 0} className="object-contain object-bottom" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
