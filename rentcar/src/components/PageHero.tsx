import Image from "next/image";

type Props = { eyebrow: string; title: string; subtitle?: string; image?: string };

/**
 * En-tête des pages intérieures, sur le même fond studio que la vidéo :
 * la photo du véhicule se fond directement dans la page.
 */
export function PageHero({ eyebrow, title, subtitle, image = "/sequence/v3/desktop/236.webp" }: Props) {
  return (
    <section data-parallax="w" className="relative isolate overflow-hidden bg-studio pt-36 pb-16 sm:pt-44 sm:pb-24">
      <div aria-hidden="true" data-parallax="img-out" className="absolute inset-y-0 right-0 -z-10 w-full md:w-[62%]">
        <Image src={image} alt="" fill priority sizes="(min-width: 768px) 62vw, 100vw" className="object-cover object-center opacity-35 md:opacity-100" />
        <div className="absolute inset-0 bg-gradient-to-r from-studio via-studio/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-studio to-transparent" />
        <div className="absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-studio to-transparent" />
      </div>
      <div className="container-x">
        <div className="max-w-xl">
          <p data-scroll-reveal="a" className="eyebrow text-brand">{eyebrow}</p>
          <h1 data-scroll-reveal="h" className="display mt-5 text-[clamp(1.9rem,4.4vw,4.4rem)] text-ink">{title}</h1>
          {subtitle && <p data-scroll-reveal="p" className="mt-5 max-w-md text-[0.85rem] leading-relaxed font-light text-anthracite/80">{subtitle}</p>}
        </div>
      </div>
    </section>
  );
}
