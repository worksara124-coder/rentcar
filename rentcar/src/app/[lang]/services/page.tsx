import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { CtaBand, JourneySteps, ServicesGrid } from "@/components/sections";
import { loadPage } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/services">): Promise<Metadata> {
  const { lang, t } = await loadPage(params);
  return pageMetadata(lang, "services", t.nav.services, `${t.services.title} ${t.services.subtitle}`);
}

export default async function ServicesPage({ params }: PageProps<"/[lang]/services">) {
  const { lang, t } = await loadPage(params);
  return (
    <>
      <PageHero eyebrow={t.services.eyebrow} title={t.services.title} image="/sequence/v3/desktop/212.webp" />
      <section className="bg-studio py-24 sm:py-32">
        <div className="container-x">
          <ServicesGrid lang={lang} t={t.services} withHeading={false} />
        </div>
      </section>
      <section className="bg-studio pb-28 sm:pb-36">
        <div className="container-x">
          <JourneySteps t={t.journey} />
        </div>
      </section>
      <CtaBand lang={lang} title={t.about.ctaTitle} cta={t.services.cta} />
    </>
  );
}
