"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { BookingWidget } from "@/components/booking/BookingWidget";
import { ButtonLink } from "@/components/ui/Button";
import { posts } from "@/data/blog";
import { testimonials } from "@/data/testimonials";
import { vehicles } from "@/data/fleet";
import { href, postHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ease = [0.22, 1, 0.36, 1] as const;
type T = Dictionary;

/** En-tête de section : numéro + libellé, puis titre serif révélé ligne par ligne. */
function Head({ label, children, center = false }: { n?: string; label: string; children: React.ReactNode; center?: boolean }) {
  return (
    <div className={center ? "text-center" : ""}>
      <p data-scroll-reveal="a" className={`eyebrow gap-3 text-anthracite ${center ? "justify-center" : ""}`}>
        {label}
      </p>
      <div className="mt-6">{children}</div>
    </div>
  );
}

/* 03 — Confiance : bandeau défilant des marques de la flotte */
export function PartnersStrip({ t }: { t: T }) {
  const makes = [...new Set(vehicles.map((v) => v.name.split(" ")[0] ?? v.name))];
  const label = (m: string) => (m === "Mercedes" ? "Mercedes-Benz" : m);
  const row = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center">
      {[...makes, ...makes, ...makes].map((m, i) => (
        <li key={`${m}-${i}`} className="display flex items-center px-10 text-[clamp(2rem,4.4vw,4rem)] whitespace-nowrap text-ink/80">
          {label(m)}
          <span aria-hidden="true" className="script ml-20 text-[0.7em] text-brand">
            ✦
          </span>
        </li>
      ))}
    </ul>
  );
  return (
    <section aria-label={t.home.partnersTitle} className="py-16 sm:py-20">
      <div className="container-x">
        <Head n="03" label={t.home.partnersLabel} center>
          <p data-scroll-reveal="p" className="tag text-anthracite">{t.home.partnersTitle}</p>
        </Head>
      </div>
      <div data-scroll-reveal="ctn" className="group relative mt-10 flex overflow-hidden border-y border-ink/15 py-8">
        <div className="flex w-max animate-[marquee_40s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          {row(false)}
          {row(true)}
        </div>
      </div>
    </section>
  );
}

/* 09 — Avis clients (uniquement des avis réels, voir src/data/testimonials.ts) */
export function Reviews({ lang, t }: { lang: Locale; t: T }) {
  const [i, setI] = useState(0);
  const has = testimonials.length > 0;
  const cur = testimonials[i % Math.max(1, testimonials.length)];
  return (
    <section aria-labelledby="reviews-title" className="py-28 sm:py-40">
      <div className="container-x text-center">
        <Head n="09" label={t.home.reviewsLabel} center>
          <h2 id="reviews-title" className="relative inline-block">
            <span data-scroll-reveal="h" className="display block text-[clamp(2.4rem,6vw,6rem)]">{t.home.reviewsTitleA}</span>
            <span data-scroll-reveal="ctn" className="script relative z-10 block -rotate-3 text-[clamp(2.2rem,5vw,4.6rem)] leading-[1.1] text-brand">{t.home.reviewsScript}</span>
          </h2>
        </Head>

        {has && cur ? (
          <div className="mx-auto mt-14 max-w-3xl">
            <AnimatePresence mode="wait">
              <motion.figure key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.6, ease }}>
                <span aria-hidden="true" className="display block text-[4rem] leading-none text-brand">“</span>
                <blockquote className="display text-[clamp(1.5rem,2.8vw,2.6rem)] leading-[1]">{cur.quote[lang]}</blockquote>
                <figcaption className="tag mt-8">
                  {cur.name}
                  {cur.origin ? ` — ${cur.origin}` : ""}
                  {cur.source ? <span className="text-anthracite"> · {cur.source}</span> : null}
                </figcaption>
              </motion.figure>
            </AnimatePresence>
            {testimonials.length > 1 && (
              <div className="mt-8 flex justify-center gap-2">
                {testimonials.map((r, k) => (
                  <button key={r.name + k} type="button" onClick={() => setI(k)} aria-label={r.name} className={`h-1.5 rounded-full transition-all ${k === i ? "w-6 bg-brand" : "w-1.5 bg-ink/25"}`} />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="mx-auto mt-12 max-w-md">
            <p data-scroll-reveal="p" className="body-s text-anthracite">{t.home.reviewsEmpty}</p>
            <div data-scroll-reveal="ctn" className="mt-8 flex justify-center">
              <ButtonLink href={href(lang, "contact")} variant="ghost-dark" arrow>
                {t.home.reviewsCta}
              </ButtonLink>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/* 10 — FAQ : accordéon */
export function Faq({ t }: { t: T }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 overflow-hidden pt-16 pb-0 sm:pt-24">
      {/* Arche ERA (« The space to live in ») */}
      <div data-scroll-reveal="ctn" className="mx-auto w-[min(100%-2.5rem,72rem)] rounded-t-[36rem] bg-paper px-5 pt-28 pb-24 sm:px-12 sm:pt-40">
      <div className="mx-auto grid max-w-3xl gap-12">
        <Head label={t.home.faqLabel} center>
          <h2 id="faq-title" data-scroll-reveal="h" className="display text-center text-[clamp(2.4rem,5vw,5rem)]">
            {t.home.faqTitle}
          </h2>
        </Head>
        <ul data-scroll-reveal="w" className="relative">
          <li aria-hidden="true" data-scroll-reveal="line" className="h-px bg-ink/20" />
          {t.home.faq.map((f, i) => {
            const isOpen = open === i;
            const id = `faq-${i}`;
            return (
              <li key={f.q} data-scroll-reveal="ctn" className="border-b border-ink/20">
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={id}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="group flex w-full items-center justify-between gap-6 py-6 text-left"
                  >
                    <span className={`display text-[clamp(1.25rem,1.8vw,1.7rem)] transition-colors ${isOpen ? "text-brand" : "group-hover:text-brand"}`}>{f.q}</span>
                    <span aria-hidden="true" className="relative grid size-8 shrink-0 place-items-center rounded-full border border-ink/30">
                      <span className="absolute h-px w-3 bg-current" />
                      <span className={`absolute h-3 w-px bg-current transition-transform duration-500 ease-premium ${isOpen ? "scale-y-0" : ""}`} />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={id}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.5, ease }}
                      className="overflow-hidden"
                    >
                      <p className="body-s max-w-xl pb-6 text-anthracite">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: t.home.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }),
        }}
      />
    </section>
  );
}

/* 11 — Derniers articles */
export function BlogTeaser({ lang, t }: { lang: Locale; t: T }) {
  const fmt = new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  return (
    <section aria-labelledby="blog-title" className="py-28 sm:py-36">
      <div className="container-x">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <Head n="11" label={t.home.blogLabel}>
            <h2 id="blog-title" data-scroll-reveal="h" className="display text-[clamp(2.4rem,6vw,6rem)]">
              {t.home.blogTitle}
            </h2>
          </Head>
          <div data-scroll-reveal="ctn">
            <ButtonLink href={href(lang, "blog")} variant="ghost-dark" arrow>
              {t.home.blogAll}
            </ButtonLink>
          </div>
        </div>
        <ul data-scroll-reveal="w" className="mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          {posts.slice(0, 3).map((p) => (
            <li key={p.slug} className="group relative">
              <div data-scroll-reveal="slide" className="relative aspect-[4/3] overflow-hidden">
                <Image src={p.image} alt="" fill sizes="(min-width: 768px) 30vw, 92vw" className="object-cover transition-[scale] duration-[1.4s] ease-premium group-hover:scale-105" />
              </div>
              <p data-scroll-reveal="p" className="tag mt-5 text-anthracite">
                {fmt.format(new Date(p.date))} · {p.minutes} {t.blogPage.minutes}
              </p>
              <h3 data-scroll-reveal="h" className="display mt-3 text-[clamp(1.5rem,2.1vw,2rem)] leading-[0.95] transition-colors group-hover:text-brand">
                <Link href={postHref(lang, p.slug)} className="after:absolute after:inset-0 after:content-['']">
                  {p.title[lang]}
                </Link>
              </h3>
              <p data-scroll-reveal="p" className="body-s mt-3 text-anthracite">{p.excerpt[lang]}</p>
              <p data-scroll-reveal="a" className="tag mt-4 text-brand">{t.blogPage.readMore} →</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* 12 — Appel à l'action final : demi-cercle + formulaire de devis */
export function FinalCta({ lang, t }: { lang: Locale; t: T }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: "[data-cta-stage]", start: "top top", end: "bottom bottom", scrub: 0.6 } });
      tl.fromTo("[data-cta-disc]", { xPercent: -50, yPercent: 70 }, { xPercent: -50, yPercent: 6, ease: "none", duration: 0.7 })
        .fromTo("[data-cta-text] > *", { yPercent: 40, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, stagger: 0.06, duration: 0.3 }, 0.25)
        .fromTo("[data-cta-img]", { scale: 1.15 }, { scale: 1, ease: "none", duration: 1 }, 0);
    },
    { scope: root },
  );
  return (
    <section ref={root} id="reservation" aria-labelledby="cta-title" className="scroll-mt-20">
      <div data-cta-stage className="relative h-[220svh]">
        <div className="sticky top-0 h-svh overflow-hidden">
          <div data-cta-img className="absolute inset-0">
            <Image src="/fleet/renault-clio-1.webp" alt="" fill sizes="100vw" className="object-cover" />
          </div>
          <div data-cta-disc className="absolute top-[10svh] left-1/2 aspect-square w-[120vw] rounded-full bg-studio md:w-[82vw]">
            <div data-cta-text className="absolute inset-x-0 top-[8%] flex flex-col items-center text-center">
              <p className="eyebrow gap-3 text-anthracite">
                {t.home.ctaLabel}
              </p>
              <h2 id="cta-title" className="mt-6 flex flex-col items-center">
                <span className="display block text-[clamp(3rem,9vw,8.4rem)]">{t.home.ctaTitleA}</span>
                <span className="display block text-[clamp(3rem,9vw,8.4rem)]">{t.home.ctaTitleB}</span>
                <span className="script -mt-[0.05em] block -rotate-6 text-[clamp(3rem,8vw,7.4rem)] text-brand">{t.home.ctaScript}</span>
              </h2>
            </div>
          </div>
        </div>
      </div>
      <div className="container-x pt-10 pb-32">
        <p data-scroll-reveal="p" className="body-s mx-auto max-w-md text-center text-anthracite">{t.home.ctaText}</p>
        <div data-scroll-reveal="ctn" className="mx-auto mt-12 max-w-6xl border-t border-ink/20 pt-10">
          <BookingWidget lang={lang} t={t.booking} />
        </div>
      </div>
    </section>
  );
}
