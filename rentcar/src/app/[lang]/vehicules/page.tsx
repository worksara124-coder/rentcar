import type { Metadata } from "next";
import { BookingWidget } from "@/components/booking/BookingWidget";
import { FleetExplorer } from "@/components/fleet/FleetExplorer";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { loadPage } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/vehicules">): Promise<Metadata> {
  const { lang, t } = await loadPage(params);
  return pageMetadata(lang, "fleet", t.nav.fleet, `${t.fleet.title} ${t.fleet.subtitle}`);
}

export default async function FleetPage({ params }: PageProps<"/[lang]/vehicules">) {
  const { lang, t } = await loadPage(params);
  return (
    <>
      <PageHero eyebrow={t.fleet.eyebrow} title={t.fleet.title} image="/sequence/v3/desktop/020.webp" />
      <section className="bg-studio pt-16 pb-28 sm:pt-20">
        <div className="container-x">
          <FleetExplorer lang={lang} t={t.fleet} />
          <Reveal className="mt-20 border border-ink/12 p-5 sm:p-8">
            <h2 className="mb-6 text-base font-semibold tracking-tight">{t.booking.title}</h2>
            <BookingWidget lang={lang} t={t.booking} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
