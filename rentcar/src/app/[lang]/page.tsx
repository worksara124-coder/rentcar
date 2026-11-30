import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CinematicExperience } from "@/components/cinematic/CinematicExperience";
import { HeroCars } from "@/components/hero/HeroCars";
import { BenefitsSlider, ConceptTrack, EraArch, FleetSlider, QuoteBand } from "@/components/era/EraHome";
import { BlogTeaser, Faq, FinalCta, PartnersStrip, Reviews } from "@/components/era/StructureSections";
import { LogoIntro } from "@/components/motion/LogoIntro";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = await getDictionary(lang);
  return { ...pageMetadata(lang, "home", undefined, t.meta.siteDescription), title: { absolute: t.meta.siteTitle } };
}

/**
 * Accueil sur la structure d'ERA Residence (arche, slider, citation, concept + horizontal,
 * slider flotte, arche FAQ, CTA), avec les 13 contenus demandés :
 * 01 Intro animée · 02 Hero · 03 Confiance · 04 À propos · 05 Services · 06 Avantages
 * 07 Méthode · 08 Flotte (portfolio) · 09 Avis · 10 FAQ · 11 Blog · 12 Devis · 13 Footer (layout)
 */
export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = await getDictionary(lang);

  return (
    <>
      <LogoIntro tagline={t.home.introTagline} skipLabel={lang === "fr" ? "Cliquer pour passer" : "Click to skip"} />
      <CinematicExperience lang={lang} t={{ hero: t.hero, chapters: t.chapters }} />
      <HeroCars t={{ hero: t.hero }} />
      <EraArch t={t} />
      <BenefitsSlider lang={lang} t={t} />
      <QuoteBand lang={lang} t={t} />
      <ConceptTrack lang={lang} t={t} />
      <PartnersStrip t={t} />
      <FleetSlider lang={lang} t={t} />
      <Reviews lang={lang} t={t} />
      <Faq t={t} />
      <BlogTeaser lang={lang} t={t} />
      <FinalCta lang={lang} t={t} />
    </>
  );
}
