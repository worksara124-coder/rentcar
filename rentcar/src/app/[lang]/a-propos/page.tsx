import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/PageHero";
import { CtaBand } from "@/components/sections";
import { Reveal } from "@/components/ui/Reveal";
import { loadPage } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/a-propos">): Promise<Metadata> {
  const { lang, t } = await loadPage(params);
  return pageMetadata(lang, "about", t.nav.about, t.about.intro);
}

export default async function AboutPage({ params }: PageProps<"/[lang]/a-propos">) {
  const { lang, t } = await loadPage(params);
  return (
    <>
      <PageHero eyebrow={t.about.eyebrow} title={t.about.title} image="/sequence/v3/desktop/001.webp" />
      <section className="bg-studio py-24 sm:py-32">
        <div className="container-x grid gap-14 lg:grid-cols-2 lg:gap-24">
          <Reveal>
            <p className="text-[clamp(1rem,1.3vw,1.15rem)] leading-snug font-medium tracking-tight text-ink">{t.about.intro}</p>
          </Reveal>
          <Reveal delay={0.1} className="relative aspect-[4/3] overflow-hidden rounded-[1.6rem]">
            <Image src="/sequence/v3/desktop/165.webp" alt="" fill sizes="(min-width: 1024px) 45vw, 92vw" className="object-cover" />
          </Reveal>
        </div>
        <ul className="container-x mt-24 grid gap-0 border-t border-ink/10 md:grid-cols-3">
          {t.about.values.map((v, i) => (
            <Reveal as="li" key={v.title} delay={i * 0.08} className="border-b border-ink/10 py-10 md:border-b-0 md:border-l md:px-10 md:first:border-l-0 md:first:pl-0">
              <span className="text-sm font-medium text-brand">0{i + 1}</span>
              <h2 className="mt-5 text-base font-semibold tracking-tight">{v.title}</h2>
              <p className="mt-3 font-light text-anthracite/80">{v.text}</p>
            </Reveal>
          ))}
        </ul>
      </section>
      <CtaBand lang={lang} title={t.about.ctaTitle} cta={t.hero.primaryCta} />
    </>
  );
}
