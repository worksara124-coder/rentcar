import type { Metadata } from "next";
import { ContactForm } from "@/components/forms/ContactForm";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { siteConfig } from "@/config/site";
import { loadPage } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/contact">): Promise<Metadata> {
  const { lang, t } = await loadPage(params);
  return pageMetadata(lang, "contact", t.nav.contact, t.contact.subtitle);
}

export default async function ContactPage({ params }: PageProps<"/[lang]/contact">) {
  const { lang, t } = await loadPage(params);
  const c = siteConfig.contact;
  const rows = [
    c.phone && { label: t.contact.phone, value: c.phone, href: `tel:${c.phone.replace(/\s/g, "")}` },
    c.whatsapp && { label: t.contact.whatsapp, value: `+${c.whatsapp}`, href: `https://wa.me/${c.whatsapp}` },
    c.email && { label: t.contact.email, value: c.email, href: `mailto:${c.email}` },
    c.address && { label: t.contact.address, value: c.address, href: c.mapsUrl ?? undefined },
    c.openingHours && { label: t.contact.hours, value: c.openingHours[lang] },
  ].filter(Boolean) as { label: string; value: string; href?: string }[];

  return (
    <>
      <PageHero eyebrow={t.contact.eyebrow} title={t.contact.title} image="/sequence/v3/desktop/090.webp" />
      <section className="bg-studio py-20 sm:py-28">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <Reveal>
            <h2 className="eyebrow text-brand">{t.contact.channels}</h2>
            {rows.length > 0 ? (
              <dl className="mt-8 divide-y divide-ink/10 border-y border-ink/10">
                {rows.map((r) => (
                  <div key={r.label} className="py-5">
                    <dt className="text-xs tracking-wide text-anthracite/60">{r.label}</dt>
                    <dd className="mt-1 text-[0.85rem] font-medium">
                      {r.href ? (
                        <a href={r.href} className="hover:text-brand" {...(r.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                          {r.value}
                        </a>
                      ) : (
                        r.value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-8 max-w-xs text-[0.85rem] font-light text-anthracite/80">{t.contact.noChannels}</p>
            )}
          </Reveal>
          <Reveal delay={0.1} className="border border-ink/12 p-6 sm:p-10">
            <ContactForm lang={lang} t={{ form: t.form, common: t.common }} />
          </Reveal>
        </div>
      </section>
    </>
  );
}
