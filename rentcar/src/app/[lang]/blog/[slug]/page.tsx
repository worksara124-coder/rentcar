import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { getPost, posts } from "@/data/blog";
import { href, isLocale, locales, postHref } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { absoluteUrl } from "@/lib/seo";
import { siteConfig } from "@/config/site";

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((lang) => posts.map((p) => ({ lang, slug: p.slug })));

async function load(params: Promise<{ lang: string; slug: string }>) {
  const { lang, slug } = await params;
  const post = getPost(slug);
  if (!isLocale(lang) || !post) notFound();
  return { lang, post, t: await getDictionary(lang) };
}

export async function generateMetadata({ params }: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const { lang, post } = await load(params);
  return {
    title: post.title[lang],
    description: post.excerpt[lang],
    alternates: {
      canonical: postHref(lang, post.slug),
      languages: { fr: postHref("fr", post.slug), en: postHref("en", post.slug), "x-default": postHref("fr", post.slug) },
    },
    openGraph: { type: "article", title: post.title[lang], description: post.excerpt[lang], images: [{ url: post.image }], publishedTime: post.date },
  };
}

export default async function PostPage({ params }: PageProps<"/[lang]/blog/[slug]">) {
  const { lang, post, t } = await load(params);
  const fmt = new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
  const others = posts.filter((p) => p.slug !== post.slug).slice(0, 2);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title[lang],
    description: post.excerpt[lang],
    datePublished: post.date,
    image: absoluteUrl(post.image),
    inLanguage: lang,
    publisher: { "@type": "Organization", name: siteConfig.name, logo: absoluteUrl("/brand/rentcar-marrakech-logo.png") },
    mainEntityOfPage: absoluteUrl(postHref(lang, post.slug)),
  };

  return (
    <article className="pt-36 pb-32 sm:pt-44">
      <header className="container-x text-center">
        <p className="tag text-anthracite">
          <Link href={href(lang, "blog")} className="hover:text-brand">
            {t.home.blogLabel}
          </Link>{" "}
          · {fmt.format(new Date(post.date))} · {post.minutes} {t.blogPage.minutes}
        </p>
        <h1 data-scroll-reveal="h" className="display mx-auto mt-6 max-w-5xl text-[clamp(2.4rem,6vw,6rem)]">
          {post.title[lang]}
        </h1>
      </header>
      <div className="relative mx-auto mt-14 aspect-[16/9] w-[92vw] max-w-6xl overflow-hidden" style={{ borderRadius: "999px 999px 0 0" }}>
        <Image src={post.image} alt="" fill priority sizes="92vw" className="object-cover" />
      </div>
      <div className="container-x mt-16">
        <div className="mx-auto max-w-2xl">
          {post.body[lang].map((b, i) =>
            b.type === "h2" ? (
              <h2 key={i} className="display mt-12 text-[clamp(1.6rem,2.6vw,2.4rem)]">
                {b.text}
              </h2>
            ) : b.type === "list" ? (
              <ul key={i} className="mt-5 space-y-3">
                {b.items.map((it) => (
                  <li key={it} className="flex gap-3 text-[0.92rem] leading-relaxed text-anthracite">
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" />
                    {it}
                  </li>
                ))}
              </ul>
            ) : (
              <p key={i} className={`mt-5 text-[0.92rem] leading-relaxed text-anthracite ${i === 0 ? "first-letter:float-left first-letter:mr-2 first-letter:font-[family-name:var(--font-display)] first-letter:text-[3.4rem] first-letter:leading-[0.8] first-letter:text-ink" : ""}`}>
                {b.text}
              </p>
            ),
          )}
          <div className="mt-14 flex flex-wrap gap-2 border-t border-ink/20 pt-8">
            <ButtonLink href={href(lang, "booking")}>{t.common.bookNow}</ButtonLink>
            <ButtonLink href={href(lang, "blog")} variant="ghost-dark">
              ← {t.blogPage.back}
            </ButtonLink>
          </div>
        </div>
      </div>
      {others.length > 0 && (
        <aside className="container-x mt-24">
          <h2 className="eyebrow">{t.blogPage.related}</h2>
          <ul className="mt-6 grid gap-6 border-t border-ink/20 pt-6 md:grid-cols-2">
            {others.map((p) => (
              <li key={p.slug} className="group relative">
                <h3 className="display text-[clamp(1.5rem,2.2vw,2rem)] transition-colors group-hover:text-brand">
                  <Link href={postHref(lang, p.slug)} className="after:absolute after:inset-0 after:content-['']">
                    {p.title[lang]}
                  </Link>
                </h3>
                <p className="body-s mt-2 text-anthracite">{p.excerpt[lang]}</p>
              </li>
            ))}
          </ul>
        </aside>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </article>
  );
}
