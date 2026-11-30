import type { Metadata } from "next";
import { ReservationForm } from "@/components/forms/ReservationForm";
import { PageHero } from "@/components/PageHero";
import { tripFromSearch } from "@/lib/booking";
import { loadPage } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/reservation">): Promise<Metadata> {
  const { lang, t } = await loadPage(params);
  return pageMetadata(lang, "booking", t.reservation.eyebrow, t.reservation.subtitle);
}

export default async function ReservationPage({ params, searchParams }: PageProps<"/[lang]/reservation">) {
  const { lang, t } = await loadPage(params);
  const initialTrip = tripFromSearch(await searchParams);
  return (
    <>
      <PageHero eyebrow={t.reservation.eyebrow} title={t.reservation.title} subtitle={t.reservation.subtitle} image="/sequence/v3/desktop/236.webp" />
      <section className="bg-studio py-16 sm:py-24">
        <div className="container-x">
          <div className="border border-ink/12 p-5 sm:p-10">
            <ReservationForm
              key={JSON.stringify(initialTrip)}
              lang={lang}
              initialTrip={initialTrip}
              t={{ booking: t.booking, form: t.form, reservation: t.reservation, common: t.common }}
            />
          </div>
        </div>
      </section>
    </>
  );
}
