import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { siteConfig } from "@/config/site";
import { loadPage } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/confidentialite">): Promise<Metadata> {
  const { lang, t } = await loadPage(params);
  return pageMetadata(lang, "privacy", t.privacyPage.title, t.privacyPage.sections[0]?.text ?? t.privacyPage.title);
}

export default async function PrivacyPage({ params }: PageProps<"/[lang]/confidentialite">) {
  const { t } = await loadPage(params);
  return (
    <>
      <PageHero eyebrow={siteConfig.name} title={t.privacyPage.title} />
      <section className="bg-studio py-20 sm:py-28">
        <div className="container-x max-w-3xl space-y-10">
          {t.privacyPage.sections.map((s, i) => (
            <div key={s.title} className="grid gap-3 border-t border-ink/10 pt-8 sm:grid-cols-[3rem_1fr]">
              <span className="text-sm font-medium text-brand">0{i + 1}</span>
              <div>
                <h2 className="text-[0.95rem] font-semibold tracking-tight">{s.title}</h2>
                <p className="mt-3 leading-relaxed font-light text-anthracite/80">{s.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
