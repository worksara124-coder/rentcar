import Image from "next/image";
import { ButtonLink } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";

export function ServicesGrid({ lang, t, withHeading = true }: { lang: Locale; t: Dictionary["services"]; withHeading?: boolean }) {
  return (
    <div>
      {withHeading && (
        <SectionHeading
          eyebrow={t.eyebrow}
          title={t.title}
          aside={
            <ButtonLink href={href(lang, "booking")} variant="ghost-dark">
              {t.cta}
            </ButtonLink>
          }
        />
      )}
      <ul className={`${withHeading ? "mt-12" : ""} border-b border-ink/15`}>
        {t.items.map((s, i) => (
          <Reveal
            as="li"
            key={s.title}
            delay={i * 0.06}
            className="group grid grid-cols-[3rem_1fr] items-baseline gap-x-4 gap-y-2 border-t border-ink/15 py-5 transition-colors sm:grid-cols-[4rem_1fr_1fr] sm:py-6"
          >
            <span className="tag text-brand tabular-nums">0{i + 1}</span>
            <h3 className="display text-[clamp(1.2rem,2.2vw,2rem)] transition-colors group-hover:text-brand">{s.title}</h3>
            <p className="tag col-start-2 leading-snug text-anthracite/70 sm:col-start-3 sm:text-right">{s.text}</p>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}

export function JourneySteps({ t }: { t: Dictionary["journey"] }) {
  return (
    <div className="grid gap-14 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
      <div className="relative aspect-[4/5] overflow-hidden lg:aspect-auto">
        <Image src="/sequence/v3/desktop/130.webp" alt="" fill sizes="(min-width: 1024px) 40vw, 92vw" className="object-cover" />
              </div>
      <div className="flex flex-col justify-center">
        <SectionHeading eyebrow={t.eyebrow} title={t.title} />
        <ol className="mt-12 space-y-0">
          {t.steps.map((s, i) => (
            <Reveal as="li" key={s.title} delay={i * 0.1} className="grid grid-cols-[3.5rem_1fr] border-t border-ink/15 py-6">
              <span className="tag text-brand tabular-nums">0{i + 1}</span>
              <div>
                <h3 className="display text-[clamp(1.2rem,2vw,1.8rem)]">{s.title}</h3>
                <p className="tag mt-2 leading-snug text-anthracite/70">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </div>
  );
}

export function CtaBand({ lang, title, text, cta }: { lang: Locale; title: string; text?: string; cta: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-studio">
      <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 w-full md:w-[60%]">
        <Image src="/sequence/v3/desktop/236.webp" alt="" fill sizes="(min-width: 768px) 60vw, 100vw" className="object-cover opacity-35 md:opacity-100" />
        <div className="absolute inset-0 bg-gradient-to-r from-studio via-studio/40 to-transparent" />
        <div className="absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-studio to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-studio to-transparent" />
      </div>
      <div className="container-x py-24 sm:py-32">
        <Reveal className="max-w-xl">
          <h2 className="display text-[clamp(1.6rem,3vw,3rem)] text-ink">{title}</h2>
          {text && <p className="mt-4 max-w-md text-[0.85rem] font-light text-anthracite/80">{text}</p>}
          <ButtonLink href={href(lang, "booking")} className="mt-8">
            {cta}
          </ButtonLink>
        </Reveal>
      </div>
    </section>
  );
}
