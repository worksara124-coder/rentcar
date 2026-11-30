import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingWidget } from "@/components/booking/BookingWidget";
import { VehiclePrice, VehicleSpecs } from "@/components/fleet/VehicleSpecs";
import { CarCutout } from "@/components/fleet/CarCutout";
import { PageHero } from "@/components/PageHero";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { getCategory, getVehicle, vehicles } from "@/data/fleet";
import { href, isLocale, locales, vehicleHref } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { absoluteUrl } from "@/lib/seo";

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((lang) => vehicles.map((v) => ({ lang, slug: v.id })));

async function load(params: Promise<{ lang: string; slug: string }>) {
  const { lang, slug } = await params;
  const v = getVehicle(slug);
  if (!isLocale(lang) || !v) notFound();
  return { lang, v, t: await getDictionary(lang) };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/vehicules/[slug]">): Promise<Metadata> {
  const { lang, v, t } = await load(params);
  const title = lang === "fr" ? `Location ${v.name} à Marrakech` : `${v.name} rental in Marrakech`;
  return {
    title,
    description: v.description[lang],
    alternates: {
      canonical: vehicleHref(lang, v.id),
      languages: { fr: vehicleHref("fr", v.id), en: vehicleHref("en", v.id), "x-default": vehicleHref("fr", v.id) },
    },
    openGraph: { title, description: v.description[lang], images: [{ url: v.images[0] ?? v.cutout }] },
    keywords: [...t.meta.keywords, v.name],
  };
}

export default async function VehiclePage({ params }: PageProps<"/[lang]/vehicules/[slug]">) {
  const { lang, v, t } = await load(params);
  const category = getCategory(v.category);
  const others = vehicles.filter((x) => x.id !== v.id);
  const main = v.images[0] ?? v.cutout;
  const rest = v.images.filter((src) => src !== v.cutout);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Car",
    name: v.name,
    description: v.description[lang],
    image: [v.cutout, ...v.images].map((i) => absoluteUrl(i)),
    seatingCapacity: v.seats,
    numberOfDoors: v.doors,
    url: absoluteUrl(vehicleHref(lang, v.id)),
  };

  return (
    <>
      <PageHero eyebrow={category?.name[lang] ?? t.fleet.showcaseLabel} title={v.name} image={main} />

      <section className="bg-studio py-16 sm:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:gap-14">
          <Reveal>
            <div className="relative aspect-[16/10] overflow-hidden rounded-[1.6rem]">
              <Image src={main ?? ""} alt={`${v.name} — Rentcar Marrakech`} fill priority sizes="(min-width: 1024px) 60vw, 94vw" className="object-cover" />
            </div>
            {rest.length > 0 && (
              <ul aria-label={t.fleet.gallery} className="mt-4 grid grid-cols-2 gap-4">
                {rest.map((src, i) => (
                  <li key={src} className="relative aspect-[16/10] overflow-hidden rounded-2xl">
                    <Image src={src} alt={`${v.name} — ${t.fleet.photo} ${i + 2}`} fill sizes="(min-width: 1024px) 30vw, 46vw" className="object-cover" />
                  </li>
                ))}
              </ul>
            )}
          </Reveal>

          <Reveal delay={0.1} className="lg:sticky lg:top-24 lg:self-start">
            <div className="border border-ink/12 p-6 sm:p-8">
              <h2 className="text-[clamp(1.25rem,1.8vw,1.6rem)] font-semibold tracking-tight">{v.name}</h2>
              <span aria-hidden="true" className="mt-3 block h-[3px] w-12 rounded-full bg-brand" />
              <div className="mt-6">
                <VehicleSpecs v={v} lang={lang} t={t.fleet} />
              </div>
              <div className="mt-6 border-t border-ink/10 pt-5">
                <VehiclePrice v={v} t={t.fleet} />
              </div>
              <ButtonLink href={`${href(lang, "booking")}?vehicle=${v.id}`} className="mt-6 w-full">
                {t.fleet.book}
              </ButtonLink>
              <p className="mt-4 text-[0.7rem] font-light text-anthracite/60">{t.fleet.disclaimer}</p>
            </div>
          </Reveal>
        </div>

        <div className="container-x mt-16">
          <Reveal className="border border-ink/12 p-5 sm:p-8">
            <h2 className="mb-6 text-base font-semibold tracking-tight">{t.booking.title}</h2>
            <BookingWidget lang={lang} t={t.booking} initialCategory={v.category} initialVehicle={v.id} />
          </Reveal>
        </div>

        {others.length > 0 && (
          <div className="container-x mt-20">
            <h2 className="eyebrow text-brand">{t.fleet.related}</h2>
            <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((o) => (
                <li key={o.id} className="group relative overflow-hidden border border-ink/12">
                  <div className="relative aspect-[16/9] overflow-hidden">
                    <Image src={o.cutout} alt="" fill sizes="(min-width: 1024px) 30vw, 46vw" className="object-contain p-4 transition-transform duration-1000 ease-premium group-hover:scale-[1.04]" />
                  </div>
                  <div className="flex items-center justify-between p-5">
                    <div>
                      <p className="text-[0.7rem] text-anthracite/60">{getCategory(o.category)?.name[lang]}</p>
                      <Link href={vehicleHref(lang, o.id)} className="text-[0.95rem] font-semibold after:absolute after:inset-0 after:content-['']">
                        {o.name}
                      </Link>
                    </div>
                    <span aria-hidden="true" className="text-brand transition-transform duration-500 group-hover:translate-x-1">→</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
