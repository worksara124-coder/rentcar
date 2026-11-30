import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { siteConfig, type SiteLegal } from "@/config/site";
import { loadPage } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/mentions-legales">): Promise<Metadata> {
  const { lang, t } = await loadPage(params);
  return { ...pageMetadata(lang, "legal", t.legalPage.title, t.legalPage.title), robots: { index: false } };
}

export default async function LegalPage({ params }: PageProps<"/[lang]/mentions-legales">) {
  const { t } = await loadPage(params);
  const keys = Object.keys(t.legalPage.fields) as (keyof SiteLegal)[];
  return (
    <>
      <PageHero eyebrow={siteConfig.name} title={t.legalPage.title} />
      <section className="bg-studio py-20 sm:py-28">
        <div className="container-x max-w-3xl">
          <dl className="divide-y divide-ink/10 border-y border-ink/10">
            {keys.map((k) => (
              <div key={k} className="grid gap-1 py-5 sm:grid-cols-[14rem_1fr]">
                <dt className="text-sm text-anthracite/60">{t.legalPage.fields[k]}</dt>
                <dd className={siteConfig.legal[k] ? "font-medium" : "font-light text-anthracite/50 italic"}>
                  {siteConfig.legal[k] ?? t.legalPage.toComplete}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-10 leading-relaxed font-light text-anthracite/80">{t.legalPage.ip}</p>
        </div>
      </section>
    </>
  );
}
