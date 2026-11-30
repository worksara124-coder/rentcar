import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { siteConfig } from "@/config/site";
import { href, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/fr";
import { navItems } from "@/components/header/nav";
import { HoverRoll } from "@/components/motion/HoverRoll";

/**
 * Footer façon ERA : pictogramme centré, une très grande ligne en serif étroite
 * (le numéro de téléphone s'il est renseigné, sinon l'appel à réserver),
 * coordonnées en petites capitales, puis une ligne de bas de page.
 */
export function Footer({ lang, t }: { lang: Locale; t: Dictionary }) {
  const c = siteConfig.contact;
  const year = new Date().getFullYear();
  const link = "tag text-ink transition-colors duration-300 hover:text-brand";

  return (
    <footer className="relative border-t border-ink/15 bg-studio text-ink">
      <div className="container-x flex min-h-[90svh] flex-col pt-24 pb-8">
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <div data-scroll-reveal="ctn">
            <Image src="/icon.png" alt="" width={46} height={46} />
          </div>
          {c.phone ? (
            <a href={`tel:${c.phone.replace(/\s/g, "")}`} data-scroll-reveal="h" className="display mt-8 text-[clamp(3rem,9vw,9rem)] transition-colors hover:text-brand">
              {c.phone}
            </a>
          ) : (
            <Link href={href(lang, "booking")} data-scroll-reveal="h" className="display mt-8 text-[clamp(2.6rem,8vw,8rem)] transition-colors hover:text-brand">
              {t.common.bookNow}
            </Link>
          )}
          <div data-scroll-reveal="ctn" className="tag mt-6 space-y-1 text-anthracite">
            {c.address ? <p>{c.address}</p> : <p>{t.footer.tagline}</p>}
            {c.email && (
              <p>
                <a href={`mailto:${c.email}`} className="hover:text-brand">
                  {c.email}
                </a>
              </p>
            )}
            {c.whatsapp && (
              <p>
                <a href={`https://wa.me/${c.whatsapp}`} target="_blank" rel="noopener noreferrer" className="hover:text-brand">
                  WhatsApp +{c.whatsapp}
                </a>
              </p>
            )}
          </div>
          <nav data-scroll-reveal="ctn" aria-label={t.footer.navigation} className="mt-12">
            <ul className="flex flex-wrap justify-center gap-x-6 gap-y-3">
              {navItems.map((item) => (
                <li key={item.key}>
                  <Link href={href(lang, item.route)} className={link}>
                    <HoverRoll>{t.nav[item.key]}</HoverRoll>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-16 grid items-end gap-6 sm:grid-cols-3">
          <div>
            <Logo tone="original" width={110} />
            <p className="tag mt-3 text-anthracite">
              © {year} {siteConfig.name}. {t.footer.rights}
            </p>
          </div>
          <nav aria-label={t.footer.legal} className="flex gap-5 sm:justify-center">
            <Link href={href(lang, "legal")} className={link}>
              <HoverRoll>{t.footer.legalNotice}</HoverRoll>
            </Link>
            <Link href={href(lang, "privacy")} className={link}>
              <HoverRoll>{t.footer.privacy}</HoverRoll>
            </Link>
          </nav>
          <div className="sm:text-right">
            <Link href={href(lang, "contact")} className={link}>
              {t.footer.contactCta} →
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
