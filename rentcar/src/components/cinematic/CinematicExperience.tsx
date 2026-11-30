"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { preload } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { FRAME_COUNT, HERO_OUT, SEQUENCE_BASE, chapterWindows } from "./frames";
import { useFrameSequence } from "./useFrameSequence";
import { INTRO_DONE_EVENT, introWillPlay } from "@/components/motion/intro";
import { animateCtn, animateLine, animateTextA, animateTextH } from "@/components/motion/era";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Props = {
  lang: Locale;
  t: Pick<Dictionary, "hero" | "chapters">;
};

const subscribeMotion = (cb: () => void) => {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const getReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function CinematicExperience({ lang, t }: Props) {
  const reduced = useSyncExternalStore(subscribeMotion, getReducedMotion, () => false);
  preload(`${SEQUENCE_BASE}/desktop/001.webp`, { as: "image", media: "(min-width: 768px)", fetchPriority: "high" });
  preload(`${SEQUENCE_BASE}/mobile/001.webp`, { as: "image", media: "(max-width: 767px)", fetchPriority: "high" });

  return reduced ? <StaticExperience lang={lang} t={t} /> : <ScrollExperience lang={lang} t={t} />;
}

function HeroContent({ lang, t }: Props) {
  return (
    <div className="relative h-full">
      {/* Grand titre façon ERA : nom en serif étroite + mot manuscrit */}
      <div className="absolute inset-x-0 top-[11svh] text-center sm:top-[11vh]">
        <p className="sr-only">{t.hero.label}</p>
        <h1 className="relative inline-block text-ink">
          <span data-part="h" className="display block text-[clamp(4.2rem,15vw,14.5rem)] [perspective:60rem]">
            Rentcar
          </span>
          <span data-part="ctn" className="script absolute right-[-4%] bottom-[-0.42em] block -rotate-6 text-[clamp(2.4rem,6.2vw,6rem)] text-brand">
            Marrakech
          </span>
        </h1>
        <p data-part="a" className="tag mt-[1.6em] text-anthracite [perspective:40rem]">
          {t.hero.label.split("—")[1]?.trim() ?? t.hero.label}
        </p>
        <div data-part="ctn" className="mt-6 flex flex-wrap justify-center gap-2">
          <ButtonLink href={href(lang, "booking")}>{t.hero.primaryCta}</ButtonLink>
          <ButtonLink href={href(lang, "home", "flotte")} variant="ghost-dark" className="!hidden sm:!inline-flex">
            {t.hero.secondaryCta}
          </ButtonLink>
        </div>
      </div>

      {/* Phrase répartie de part et d'autre, comme « A PLACE … TO RETURN TO » */}
      <div className="absolute inset-x-0 top-[46svh] hidden md:block">
        <div className="container-x flex justify-between">
          <span data-part="h" className="display text-[clamp(1.2rem,1.8vw,1.7rem)]">
            {t.hero.titleLine1}
          </span>
          <span data-part="h" className="display text-[clamp(1.2rem,1.8vw,1.7rem)]">
            {t.hero.titleLine2Before}
            <span className="text-brand">{t.hero.titleHighlight}</span>
            {t.hero.titleLine2After}
          </span>
        </div>
      </div>

    </div>
  );
}

function ScrollExperience({ lang, t }: Props) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(-1);
  // Image entière sur écran large, légère mise à l'échelle sur mobile
  const render = useFrameSequence(canvas, { base: SEQUENCE_BASE, landscapeZoom: 1, portraitZoom: 1.25 });

  useGSAP(
    () => {
      const el = root.current;
      if (!el) return;

      // Entrée du Hero : après l'intro si elle est jouée
      // Entrée du Hero avec les révélations ERA (lettres en rotateY, libellés en rotateX, blocs qui montent)
      const parts = (k: string) => el.querySelectorAll(`[data-hero] [data-part="${k}"]`);
      animateTextH(parts("h"), "initial");
      animateTextA(parts("a"), "initial");
      animateCtn(parts("ctn"), "initial");
      gsap.set("[data-hero]", { autoAlpha: 1 });
      const heroIn = () => {
        animateTextH(parts("h"), "reveal", 0.1);
        animateTextA(parts("a"), "reveal", 0.5);
        animateCtn(parts("ctn"), "reveal", 0.6);
      };
      if (introWillPlay()) window.addEventListener(INTRO_DONE_EVENT, heroIn, { once: true });
      else heroIn();

      const frame = { f: 0 };
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          onUpdate: (self) => {
            const p = self.progress;
            const idx = chapterWindows.findIndex(([s, e]) => p >= s - 0.01 && p <= e);
            setActive((prev) => (prev === idx ? prev : idx));
          },
        },
      });

      tl.to(frame, { f: FRAME_COUNT - 1, duration: 1, onUpdate: () => render(frame.f) }, 0);
      // Sur grand écran, la voiture démarre à droite du titre puis revient au centre
      // Comme ERA : la voiture démarre plus petite et plus bas sous le grand titre, puis prend tout l'écran
      if (window.matchMedia("(min-width: 768px)").matches) {
        tl.fromTo("[data-stage]", { yPercent: 13, scale: 0.8 }, { yPercent: 0, scale: 1, duration: 0.075, ease: "power1.inOut" }, 0);
      }
      tl.to("[data-chapter-veil]", { opacity: 1, duration: 0.05 }, HERO_OUT[1]);
      tl.to("[data-hero]", { autoAlpha: 0, yPercent: -18, duration: HERO_OUT[1] - HERO_OUT[0], ease: "power1.in" }, HERO_OUT[0]);

      gsap.utils.toArray<HTMLElement>("[data-chapter]").forEach((ch, i) => {
        const win = chapterWindows[i];
        if (!win) return;
        const [s, e] = win;
        // Le conteneur s'affiche ; les textes sont joués par les révélations ERA (voir l'effet sur « active »)
        tl.set(ch, { autoAlpha: 1 }, s);
        if (i < chapterWindows.length - 1) tl.set(ch, { autoAlpha: 0 }, e + 0.012);
      });

      requestAnimationFrame(() => ScrollTrigger.refresh());
      void document.fonts?.ready.then(() => ScrollTrigger.refresh());
    },
    { scope: root },
  );

  // Chapitres : même logique qu'ERA (révélation à l'entrée, disparition rapide à la sortie)
  const prevActive = useRef(-1);
  useEffect(() => {
    const chapters = root.current?.querySelectorAll<HTMLElement>("[data-chapter]");
    if (!chapters) return;
    const prev = chapters[prevActive.current];
    if (prev && prevActive.current !== active) {
      animateTextH(prev.querySelectorAll("[data-ch-h]"), "hide", 0);
      animateTextA(prev.querySelectorAll("[data-ch-a]"), "hide", 0);
    }
    const cur = chapters[active];
    if (cur) {
      animateTextH(cur.querySelectorAll("[data-ch-h]"), "reveal", 0.05);
      animateTextA(cur.querySelectorAll("[data-ch-a]"), "reveal", 0);
      animateLine(cur.querySelectorAll("[data-ch-line]"), "reveal", 0.1);
      animateCtn(cur.querySelectorAll("[data-ch-ctn]"), "reveal", 0.3);
    }
    prevActive.current = active;
  }, [active]);

  return (
    <section ref={root} aria-label={t.hero.label} className="relative h-[560svh] bg-studio md:h-[680vh]">
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        <div data-cover className="absolute inset-0 origin-[50%_30%] will-change-transform">
        <div
          data-stage
          className="absolute inset-0 will-change-transform"
          style={{
            maskImage: "linear-gradient(to right, transparent 0%, #000 6%, #000 94%, transparent 100%)",
            WebkitMaskImage: "linear-gradient(to right, transparent 0%, #000 6%, #000 94%, transparent 100%)",
          }}
        >
          <canvas ref={canvas} className="absolute inset-0 h-full w-full [filter:brightness(1.135)]" aria-hidden="true" />
        </div>
        {/* Voile clair discret en bas pour la lisibilité des textes */}
        <div
          data-chapter-veil
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] bg-gradient-to-t from-studio via-studio/60 to-transparent opacity-0"
        />

        <div data-hero className="invisible absolute inset-0">
          <HeroContent lang={lang} t={t} />
        </div>

        <ol className="pointer-events-none absolute inset-0 list-none">
          {t.chapters.map((c, i) => (
            <li
              key={c.title}
              data-chapter
              className="invisible absolute inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+3rem)] opacity-0 sm:bottom-[10vh]"
              aria-hidden={active !== i}
            >
              <div className="container-x">
                <div className="max-w-xl">
                  <p className="tag mb-4 flex items-center gap-4 text-ink">
                    <span data-ch-a className="text-brand tabular-nums [perspective:20rem]">0{i + 1}</span>
                    <span data-ch-line className="block h-px w-12 bg-ink/40" />
                  </p>
                  <h2 data-ch-h className="display text-[clamp(2rem,4.6vw,4.6rem)] text-ink [perspective:60rem]">{c.title}</h2>
                  {i === t.chapters.length - 1 && (
                    <div data-ch-ctn className="pointer-events-auto mt-6">
                      <ButtonLink href={href(lang, "home", "reservation")} tabIndex={active === i ? 0 : -1}>
                        {t.hero.primaryCta}
                      </ButtonLink>
                    </div>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
        </div>
      </div>
    </section>
  );
}

/** Version sans animation pour les visiteurs ayant activé « réduire les animations ». */
function StaticExperience({ lang, t }: Props) {
  return (
    <section aria-label={t.hero.label} className="relative bg-studio">
      <div className="relative h-svh min-h-[560px] overflow-hidden">
        <video
          className="[filter:brightness(1.135)] absolute inset-0 h-full w-full object-contain"
          src="/video/rentcar-marrakech.mp4"
          poster="/video/poster.jpg"
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
        />
        <HeroContent lang={lang} t={t} />
      </div>
      <ol className="container-x grid gap-8 py-16 sm:grid-cols-2 lg:grid-cols-3">
        {t.chapters.map((c, i) => (
          <li key={c.title} className="border-t border-ink/15 pt-5">
            <span className="text-[0.72rem] font-medium text-brand">0{i + 1}</span>
            <h2 className="mt-2 text-base font-semibold tracking-tight">{c.title}</h2>
          </li>
        ))}
      </ol>
    </section>
  );
}
