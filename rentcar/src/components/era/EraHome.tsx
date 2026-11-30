"use client";

/**
 * Sections de l'accueil construites sur la structure d'ERA Residence :
 * arche + titre courbe, slider à grand titre, citation plein écran,
 * concept + défilement horizontal avec tracé, slider « appartements » pour la flotte.
 * Uniquement des véhicules détourés (fond transparent) dans les fenêtres d'image.
 */
import Image from "next/image";
import Link from "next/link";
import { useId, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ButtonLink } from "@/components/ui/Button";
import { CarCutout } from "@/components/fleet/CarCutout";
import { VehiclePrice } from "@/components/fleet/VehicleSpecs";
import { getCategory, vehicles } from "@/data/fleet";
import { href, vehicleHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { BREAKPOINT, animateCtn, animateSlide, animateTextA, animateTextH, animateTextP, durL } from "@/components/motion/era";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type T = Dictionary;
const cut = (id: string) => vehicles.find((v) => v.id === id)?.cutout ?? vehicles[0]!.cutout;

/* -------------------------------------------------------------------------- */
/* Slider ERA : le grand titre et les textes se masquent puis se révèlent,    */
/* l'image suivante entre par un volet en biais (animateSlide).               */
/* -------------------------------------------------------------------------- */

function useEraSlider(count: number) {
  const root = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const busy = useRef(false);
  const first = useRef(true);
  const z = useRef(2);

  const q = (k: string) => root.current?.querySelectorAll<HTMLElement>(`[data-sl="${k}"]`) ?? [];
  const reveal = (delay: number) => {
    const all = root.current?.querySelectorAll<HTMLElement>("[data-sl]");
    if (all) gsap.set(all, { visibility: "visible" });
    animateTextA(q("a"), "reveal", delay);
    animateTextH(q("h"), "reveal", delay + 0.05);
    animateTextP(q("p"), "reveal", delay + 0.2);
    animateCtn(q("ctn"), "reveal", delay + 0.3);
  };

  const go = (d: number) => {
    if (busy.current) return;
    busy.current = true;
    animateTextA(q("a"), "hide", 0);
    animateTextH(q("h"), "hide", 0);
    animateTextP(q("p"), "hide", 0);
    animateCtn(q("ctn"), "hide", 0);
    window.setTimeout(() => {
      setIndex((i) => (i + d + count) % count);
      busy.current = false;
    }, 420);
  };

  // Première révélation au scroll, puis à chaque changement de slide
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    if (first.current) {
      first.current = false;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(el.querySelectorAll("[data-sl]"), { visibility: "visible" });
        return;
      }
      animateTextA(q("a"), "initial");
      animateTextH(q("h"), "initial");
      animateTextP(q("p"), "initial");
      animateCtn(q("ctn"), "initial");
      gsap.set(el.querySelectorAll("[data-sl]"), { visibility: "visible" });
      const st = ScrollTrigger.create({ trigger: el, start: "top 70%", once: true, onEnter: () => reveal(0) });
      return () => st.kill();
    }
    reveal(0.05);
    const img = el.querySelector<HTMLElement>(`[data-sl-img="${index}"]`);
    if (img) {
      z.current += 1;
      gsap.set(img, { zIndex: z.current, visibility: "visible" });
      animateSlide(img, "reveal", 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  return { root, index, go };
}

function Arrows({ onPrev, onNext, index, count, t }: { onPrev: () => void; onNext: () => void; index: number; count: number; t: T }) {
  return (
    <div className="flex items-center justify-center gap-5">
      <button type="button" onClick={onPrev} aria-label={t.era.prev} className="tag p-2 transition-colors hover:text-brand">
        ‹
      </button>
      <span className="tag w-5 text-center tabular-nums">{index + 1}</span>
      <span aria-hidden="true" className="relative block h-px w-28 bg-ink/20 sm:w-40">
        <span className="absolute inset-y-0 left-0 bg-ink transition-[width] duration-700 ease-premium" style={{ width: `${((index + 1) / count) * 100}%` }} />
      </span>
      <span className="tag w-5 text-center tabular-nums">{count}</span>
      <button type="button" onClick={onNext} aria-label={t.era.next} className="tag p-2 transition-colors hover:text-brand">
        ›
      </button>
    </div>
  );
}

/** Pile d'images : la nouvelle passe au-dessus et entre par un volet (comme les photos d'ERA). */
function SlideStack({ images, index, sizes }: { images: { src: string; alt: string }[]; index: number; sizes: string }) {
  return (
    <>
      {images.map((im, i) => (
        <div
          key={im.src + i}
          data-sl-img={i}
          className="absolute inset-0 overflow-hidden bg-paper"
          style={{ zIndex: i === 0 ? 2 : 1, visibility: i === 0 ? "visible" : "hidden" }}
          aria-hidden={i !== index}
        >
          <div className="absolute inset-[8%]">
            <CarCutout src={im.src} alt={i === index ? im.alt : ""} sizes={sizes} className="h-full w-full" />
          </div>
        </div>
      ))}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* 06 — Arche : titre courbe « Trois raisons… », pictogramme, filet            */
/* -------------------------------------------------------------------------- */

export function EraArch({ t }: { t: T }) {
  const root = useRef<HTMLElement>(null);
  const id = useId().replace(/:/g, "");
  useGSAP(
    () => {
      gsap.fromTo("[data-arch]", { xPercent: -50, yPercent: 18 }, { xPercent: -50, yPercent: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top top", scrub: true } });
      // ERA (benefits-intro) : les mots du titre courbe s'écartent avec le défilement
      gsap.fromTo("[data-circle-text]", { wordSpacing: "0rem" }, { wordSpacing: "7rem", ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    },
    { scope: root },
  );
  const title = t.era.reasons.toUpperCase();
  return (
    <section ref={root} aria-labelledby="reasons-title" className="relative h-[clamp(34rem,52vw,50rem)] overflow-hidden">
      <div data-arch className="absolute top-0 left-1/2 aspect-square w-[124vw] rounded-full bg-paper md:w-[104vw]">
        <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full text-ink" aria-hidden="true">
          <defs>
            <path id={`arch${id}`} d="M 110 500 A 390 390 0 0 1 890 500" />
          </defs>
          <text data-circle-text className="display fill-current" style={{ fontSize: 34 }} textAnchor="middle">
            <textPath href={`#arch${id}`} startOffset="50%">
              {title}
            </textPath>
          </text>
        </svg>
      </div>
      <div className="relative flex h-full flex-col items-center pt-[clamp(9rem,16vw,15rem)] text-center">
        <h2 id="reasons-title" className="sr-only">{t.era.reasons}</h2>
        <div className="flex items-center gap-5">
          <span data-scroll-reveal="p" className="tag">Rentcar</span>
          <span data-scroll-reveal="ctn">
            <Image src="/icon.png" alt="" width={34} height={34} className="size-[34px]" />
          </span>
          <span data-scroll-reveal="p" className="tag">Marrakech</span>
        </div>
        <span aria-hidden="true" data-scroll-reveal="line" className="mt-8 block h-20 w-px bg-ink/40" />
        <p data-scroll-reveal="p" className="tag mt-8 max-w-[16rem]">
          {t.home.whyLabel} — {t.era.fleetLabel}
        </p>
      </div>
    </section>
  );
}

/* 06 (suite) — Slider des avantages : grand titre, petite fenêtre centrale */
export function BenefitsSlider({ lang, t }: { lang: Locale; t: T }) {
  const items = t.about.values;
  const images = ["renault-clio", "peugeot-suv", "hyundai-tucson"].map((v) => ({ src: cut(v), alt: `${vehicles.find((x) => x.id === v)?.name} — Rentcar Marrakech` }));
  const { root, index, go } = useEraSlider(items.length);
  const cur = items[index]!;
  return (
    <section ref={root} aria-label={t.home.whyLabel} className="relative py-24 text-center sm:py-32">
      <div key={index} className="container-x">
        <h3 data-sl="h" className="display invisible text-[clamp(3.4rem,11vw,11rem)] [perspective:60rem]">
          {cur.title}
        </h3>
      </div>
      <div className="relative mx-auto mt-10 aspect-[4/3] w-[78vw] max-w-[26rem] sm:w-[30vw]">
        <SlideStack images={images} index={index} sizes="(min-width: 640px) 30vw, 78vw" />
      </div>
      <div className="mt-6">
        <Arrows onPrev={() => go(-1)} onNext={() => go(1)} index={index} count={items.length} t={t} />
      </div>
      <div key={`t${index}`} className="container-x mt-14">
        <p data-sl="p" className="body-s invisible mx-auto max-w-sm">
          {cur.text}
        </p>
        <p data-sl="a" className="tag invisible mt-8 [perspective:30rem]">
          <Link href={href(lang, "about")} className="hover:text-brand">
            {t.nav.about} →
          </Link>
        </p>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 04 — Citation plein écran (photo studio de la vidéo, même fond que le site) */
/* -------------------------------------------------------------------------- */

export function QuoteBand({ lang, t }: { lang: Locale; t: T }) {
  return (
    <section data-parallax="w" id="presentation" aria-label={t.home.aboutLabel} className="relative min-h-[100svh] overflow-hidden bg-brand text-white">
      <div aria-hidden="true" className="absolute right-[-12%] bottom-[4%] h-[52%] w-[96%] sm:right-[-6%] sm:h-[66%] sm:w-[72%]">
        <div data-parallax="img-in" className="h-full w-full">
          <CarCutout src={cut("hyundai-tucson")} alt="" sizes="(min-width: 640px) 72vw, 96vw" className="h-full w-full" />
        </div>
      </div>
      <div className="container-x relative pt-[18svh] pb-[52svh] sm:pb-[40svh]">
        <div className="max-w-[32rem]">
          <p data-scroll-reveal="a" className="eyebrow gap-3 text-white/80">{t.home.aboutLabel}</p>
          <span aria-hidden="true" data-scroll-reveal="ctn" className="display mt-6 block text-[3.4rem] leading-[0.6] text-white/70">
            “
          </span>
          <p data-scroll-reveal="p" className="display mt-2 text-[clamp(1.5rem,2.6vw,2.5rem)] leading-[0.98]">
            {t.era.statement}
          </p>
          <p data-scroll-reveal="p" className="body-s mt-6 max-w-xs text-white/85">
            {t.era.statementSmall}
          </p>
          <div data-scroll-reveal="ctn" className="mt-7">
            <ButtonLink href={href(lang, "about")} variant="ghost-light" arrow>
              {t.nav.about}
            </ButtonLink>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 05 + 07 — Concept, puis défilement horizontal : services + tracé méthode    */
/* -------------------------------------------------------------------------- */

export function ConceptTrack({ lang, t }: { lang: Locale; t: T }) {
  const root = useRef<HTMLElement>(null);
  const services = t.services.items.slice(0, 3);
  const svcImages = ["mercedes-classe-c", "hyundai-tucson", "renault-clio"];

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`(min-width: ${BREAKPOINT}px) and (prefers-reduced-motion: no-preference)`, () => {
        const area = root.current!.querySelector<HTMLElement & { _horizontalTween?: gsap.core.Tween }>("[data-scroll-horizontal]")!;
        const track = area.querySelector<HTMLElement>("[data-track]")!;
        const dist = () => track.scrollWidth - window.innerWidth;
        area.style.height = `${track.scrollWidth}px`;
        const tween = gsap.to(track, {
          x: () => -dist(),
          ease: "horScroll",
          scrollTrigger: { trigger: area, start: "2.5% top", end: "97.5% bottom", scrub: 0.25, invalidateOnRefresh: true },
        });
        area._horizontalTween = tween;

        // Lignes du grand titre décalées (loc-intro-s_title_line)
        gsap.utils.toArray<HTMLElement>("[data-hpanel]").forEach((panel) => {
          const lines = panel.querySelectorAll("[data-hline]");
          if (lines.length)
            gsap.fromTo(lines, { xPercent: gsap.utils.wrap([-5, 25, -15]) }, { xPercent: gsap.utils.wrap([5, -25, 25]), ease: "none", scrollTrigger: { trigger: panel, containerAnimation: tween, start: "left right", end: "right left", scrub: 0.25 } });
          const win = panel.querySelector("[data-hwin]");
          if (win)
            gsap.fromTo(win, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 2 * durL, ease: "Out", scrollTrigger: { trigger: panel, containerAnimation: tween, start: "left 70%", once: true } });
        });
        // Coins : véhicules qui glissent pendant le défilement (comme les fleurs d'ERA)
        gsap.fromTo("[data-corner]", { xPercent: 0 }, { xPercent: -25, ease: "none", scrollTrigger: { trigger: area, start: "top top", end: "bottom bottom", scrub: 0.25 } });
        // Tracé de la méthode qui se dessine
        const path = root.current!.querySelector<SVGPathElement>("[data-route]");
        if (path) {
          const len = path.getTotalLength();
          gsap.fromTo(path, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, ease: "none", scrollTrigger: { trigger: "[data-route-panel]", containerAnimation: tween, start: "left 80%", end: "right right", scrub: 0.25 } });
        }
        return () => {
          area.style.height = "";
          delete area._horizontalTween;
        };
      });
    },
    { scope: root },
  );

  const dots = [
    { x: 120, y: 250 },
    { x: 420, y: 170 },
    { x: 720, y: 260 },
    { x: 1020, y: 180 },
  ];

  return (
    <section ref={root} aria-labelledby="services-title" className="relative">
      <div data-scroll-horizontal className="relative">
        <div className="lg:sticky lg:top-0 lg:h-svh lg:overflow-hidden">
          <div data-track className="flex flex-col lg:h-full lg:w-max lg:flex-row">
            {/* Concept */}
            <div data-hpanel className="relative flex min-h-svh w-full items-center justify-center overflow-hidden lg:h-full lg:w-screen">
              <div data-corner aria-hidden="true" className="absolute -top-[6%] -left-[14%] h-[44%] w-[52%] -scale-x-100 lg:w-[38%]">
                <CarCutout src={cut("peugeot-suv")} alt="" sizes="40vw" className="h-full w-full" />
              </div>
              <div data-corner aria-hidden="true" className="absolute -right-[16%] -bottom-[4%] h-[40%] w-[54%] lg:w-[36%]">
                <CarCutout src={cut("mercedes-classe-c")} alt="" sizes="40vw" className="h-full w-full" />
              </div>
              <div className="container-x relative py-28 text-center">
                <p data-scroll-reveal="a" className="eyebrow flex w-full justify-center gap-3">
                  {t.home.servicesLabel}
                </p>
                <h2 id="services-title" data-scroll-reveal="h" className="display mx-auto mt-6 max-w-4xl text-[clamp(1.9rem,3.6vw,3.4rem)] leading-[0.95]">
                  {t.services.title}
                </h2>
                <p data-scroll-reveal="p" className="body-s mx-auto mt-10 max-w-[17rem]">
                  {t.services.subtitle}
                </p>
                <div data-scroll-reveal="ctn" className="mt-8 flex justify-center">
                  <Image src="/icon.png" alt="" width={30} height={30} />
                </div>
              </div>
            </div>

            {/* Services : grand titre sur plusieurs lignes + fenêtre image + texte */}
            {services.map((s, i) => {
              const words = s.title.split(" ");
              return (
                <div key={s.title} data-hpanel className="relative flex w-full items-center py-16 lg:h-full lg:w-[92vw] lg:py-0">
                  <div className="relative mx-5 grid w-full items-center gap-8 sm:mx-8 lg:mx-[6vw] lg:grid-cols-[1fr_auto_0.7fr]">
                    <h3 className="relative z-10 display text-[clamp(3rem,8vw,8.4rem)] leading-[0.86] lg:-mr-[5vw]">
                      {words.map((w, k) => (
                        <span key={w + k} data-hline className="block" style={{ paddingLeft: `${k * 0.6}em` }}>
                          <span data-scroll-reveal="h" className="inline-block">{w}</span>
                        </span>
                      ))}
                    </h3>
                    <div data-hwin className="relative aspect-[3/4] w-full max-w-[22rem] overflow-hidden bg-paper lg:h-[72svh] lg:w-auto lg:max-w-none">
                      <div className="absolute inset-x-[6%] inset-y-[26%]">
                        <CarCutout src={cut(svcImages[i] ?? "renault-clio")} alt="" sizes="(min-width: 992px) 30vw, 80vw" className="h-full w-full" />
                      </div>
                    </div>
                    <div className="self-end lg:pb-[10svh]">
                      <p data-scroll-reveal="a" className="tag text-brand tabular-nums">0{i + 1}</p>
                      <p data-scroll-reveal="h" className="display mt-3 text-[1.4rem]">{s.title}</p>
                      <p data-scroll-reveal="p" className="body-s mt-3 max-w-[16rem]">{s.text}</p>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* 07 — Méthode : tracé avec quatre étapes */}
            <div data-hpanel data-route-panel className="relative flex w-full flex-col justify-center py-24 lg:h-full lg:w-[110vw] lg:py-0">
              <div className="px-5 text-center sm:px-8">
                <p data-scroll-reveal="a" className="eyebrow flex w-full justify-center gap-3">
                  {t.home.methodLabel}
                </p>
                <h3 className="relative mt-6 inline-block">
                  <span data-scroll-reveal="h" className="display block text-[clamp(2.4rem,5vw,5rem)]">{t.home.methodTitleA}</span>
                  <span data-scroll-reveal="ctn" className="script relative z-10 -my-[0.2em] block -rotate-6 text-[clamp(2.2rem,4.4vw,4.2rem)] text-brand">
                    {t.home.methodScript}
                  </span>
                  <span data-scroll-reveal="h" className="display block text-[clamp(2.4rem,5vw,5rem)]">{t.home.methodTitleB}</span>
                </h3>
              </div>
              {/* Tracé (desktop) */}
              <div className="relative mx-auto mt-4 hidden w-[78vw] lg:block">
                <svg viewBox="0 0 1140 320" className="w-full overflow-visible" aria-hidden="true">
                  <path d="M0,240 C80,240 90,250 120,250 C240,250 300,170 420,170 C540,170 600,260 720,260 C840,260 900,180 1020,180 C1080,180 1110,200 1140,200" fill="none" stroke="currentColor" strokeOpacity="0.15" strokeWidth="1.5" />
                  <path data-route d="M0,240 C80,240 90,250 120,250 C240,250 300,170 420,170 C540,170 600,260 720,260 C840,260 900,180 1020,180 C1080,180 1110,200 1140,200" fill="none" stroke="var(--color-brand)" strokeWidth="1.5" />
                  {dots.map((d, i) => (
                    <circle key={i} cx={d.x} cy={d.y} r="5" fill="var(--color-ink)" />
                  ))}
                </svg>
                {t.home.method.map((m, i) => (
                  <div key={m.title} className="absolute w-48 -translate-x-1/2 text-center" style={{ left: `${(dots[i]!.x / 1140) * 100}%`, top: `${((dots[i]!.y - 110) / 320) * 100}%` }}>
                    <p data-scroll-reveal="a" className="tag text-brand">0{i + 1}</p>
                    <p data-scroll-reveal="p" className="tag mt-1">{m.title}</p>
                  </div>
                ))}
                <div className="mt-6 grid grid-cols-4 gap-6 px-[4%]">
                  {t.home.method.map((m) => (
                    <p key={m.title} data-scroll-reveal="p" className="body-s text-center">{m.text}</p>
                  ))}
                </div>
              </div>
              {/* Liste (mobile) */}
              <ol className="mx-5 mt-12 border-l border-ink/25 pl-6 lg:hidden">
                {t.home.method.map((m, i) => (
                  <li key={m.title} className="relative pb-8">
                    <span aria-hidden="true" className="absolute top-1 -left-[1.72rem] size-2.5 rounded-full bg-ink" />
                    <p data-scroll-reveal="a" className="tag text-brand">0{i + 1}</p>
                    <p data-scroll-reveal="h" className="display mt-1 text-[1.6rem]">{m.title}</p>
                    <p data-scroll-reveal="p" className="body-s mt-1">{m.text}</p>
                  </li>
                ))}
              </ol>
              <div data-scroll-reveal="ctn" className="mt-10 flex justify-center">
                <ButtonLink href={href(lang, "services")} variant="ghost-dark" arrow>
                  {t.nav.services}
                </ButtonLink>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* 08 — Flotte : disposition des « appartements » d'ERA                        */
/* -------------------------------------------------------------------------- */

export function FleetSlider({ lang, t }: { lang: Locale; t: T }) {
  const { root, index, go } = useEraSlider(vehicles.length);
  const v = vehicles[index]!;
  const images = vehicles.map((x) => ({ src: x.cutout, alt: `${x.name} — Rentcar Marrakech` }));
  return (
    <section ref={root} id="flotte" aria-labelledby="flotte-title" className="relative scroll-mt-20 overflow-hidden py-24 sm:py-32">
      <div className="container-x">
        <div className="text-center">
          <p data-scroll-reveal="a" className="eyebrow flex w-full justify-center gap-3">
            {t.home.workLabel} · {t.era.fleetTitle}
          </p>
          <h2 id="flotte-title" className="sr-only">{t.era.fleetTitle}</h2>
        </div>
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1fr_auto_1fr]">
          <div key={`l${index}`} className="order-2 grid grid-cols-2 gap-6 lg:order-1 lg:grid-cols-1 lg:justify-self-start">
            <div>
              <p data-sl="a" className="tag invisible text-anthracite">{t.fleet.seats}</p>
              <p data-sl="h" className="display invisible mt-2 text-[2rem]">{v.seats}</p>
            </div>
            <div>
              <p data-sl="a" className="tag invisible text-anthracite">{t.fleet.doors}</p>
              <p data-sl="h" className="display invisible mt-2 text-[2rem]">{v.doors}</p>
            </div>
            <div className="col-span-2 lg:col-span-1">
              <p data-sl="a" className="tag invisible text-anthracite">{getCategory(v.category)?.name[lang]}</p>
              <p data-sl="p" className="body-s invisible mt-2">{v.luggage[lang]}</p>
            </div>
          </div>
          <div className="relative order-1 mx-auto aspect-[4/3] w-[86vw] max-w-[34rem] sm:w-[44vw] lg:order-2">
            <SlideStack images={images} index={index} sizes="(min-width: 640px) 44vw, 86vw" />
          </div>
          <div key={`r${index}`} className="order-3 lg:max-w-[17rem] lg:justify-self-end">
            <p data-sl="p" className="body-s invisible">{v.description[lang]}</p>
            <div data-sl="ctn" className="invisible mt-5">
              <VehiclePrice v={v} t={t.fleet} />
            </div>
            <div data-sl="ctn" className="invisible mt-6 flex flex-wrap gap-2">
              <ButtonLink href={`${href(lang, "booking")}?vehicle=${v.id}`}>{t.fleet.book}</ButtonLink>
              <ButtonLink href={vehicleHref(lang, v.id)} variant="ghost-dark">
                {t.fleet.details}
              </ButtonLink>
            </div>
          </div>
        </div>
        <div key={`n${index}`} className="mt-10 text-center">
          <p data-sl="h" className="display invisible text-[clamp(2.8rem,8vw,8rem)] leading-[0.9] [perspective:60rem]">
            {v.name}
          </p>
        </div>
        <div className="mt-6">
          <Arrows onPrev={() => go(-1)} onNext={() => go(1)} index={index} count={vehicles.length} t={t} />
        </div>
      </div>
    </section>
  );
}
