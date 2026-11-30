import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { posts } from "@/data/blog";
import { postHref } from "@/i18n/config";
import { loadPage } from "@/lib/page";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[lang]/blog">): Promise<Metadata> {
  const { lang, t } = await loadPage(params);
  return pageMetadata(lang, "blog", t.blogPage.title, posts.map((p) => p.title[lang]).join(" · "));
}

export default async function BlogPage({ params }: PageProps<"/[lang]/blog">) {
  const { lang, t } = await loadPage(params);
  const fmt = new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  return (
    <>
      <PageHero eyebrow={t.home.blogLabel} title={t.blogPage.title} image="/sequence/v3/desktop/120.webp" />
      <section className="pb-32">
        <div className="container-x">
          <ul className="border-t border-ink/20">
            {posts.map((p) => (
              <li key={p.slug} className="group relative grid gap-6 border-b border-ink/20 py-10 md:grid-cols-[18rem_1fr_auto] md:items-center md:gap-10">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image src={p.image} alt="" fill sizes="(min-width: 768px) 18rem, 92vw" className="object-cover transition-transform duration-[1.4s] ease-premium group-hover:scale-105" />
                </div>
                <div>
                  <p className="tag text-anthracite">
                    {fmt.format(new Date(p.date))} · {p.minutes} {t.blogPage.minutes}
                  </p>
                  <h2 className="display mt-3 text-[clamp(1.8rem,3vw,3rem)] transition-colors group-hover:text-brand">
                    <Link href={postHref(lang, p.slug)} className="after:absolute after:inset-0 after:content-['']">
                      {p.title[lang]}
                    </Link>
                  </h2>
                  <p className="body-s mt-3 max-w-xl text-anthracite">{p.excerpt[lang]}</p>
                </div>
                <span aria-hidden="true" className="tag text-brand">{t.blogPage.readMore} →</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
