import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import "../globals.css";
import { Header } from "@/components/header/Header";
import { Footer } from "@/components/Footer";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import { siteConfig } from "@/config/site";
import { organizationJsonLd } from "@/lib/seo";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { BookingModal } from "@/components/booking/BookingModal";
import { EraMotion } from "@/components/motion/EraMotion";
import { introBootScript } from "@/components/motion/intro";

// Typographie inspirée d'ERA Residence (équivalents libres) :
// sans élargie pour les petits textes, serif étroite très contrastée pour les titres, script pour les accents.
const sans = localFont({
  variable: "--font-sans-src",
  display: "swap",
  src: [{ path: "../../fonts/archivo-latin-wdth-normal.woff2", weight: "100 900", style: "normal" }],
});
const serif = localFont({
  variable: "--font-display-src",
  display: "swap",
  src: [{ path: "../../fonts/oranienbaum-latin-400-normal.woff2", weight: "400", style: "normal" }],
});
const script = localFont({
  variable: "--font-script-src",
  display: "swap",
  src: [{ path: "../../fonts/pinyon-script-latin-400-normal.woff2", weight: "400", style: "normal" }],
});

export const dynamicParams = false;
export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export const viewport: Viewport = {
  themeColor: "#f4f3ee",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = await getDictionary(lang);
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: t.meta.siteTitle, template: `%s | ${siteConfig.name}` },
    description: t.meta.siteDescription,
    keywords: t.meta.keywords,
    applicationName: siteConfig.name,
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      locale: lang === "fr" ? "fr_MA" : "en_US",
      images: [{ url: "/video/poster.jpg", width: 1280, height: 720, alt: siteConfig.name }],
    },
    twitter: { card: "summary_large_image" },
    robots: { index: true, follow: true },
    formatDetection: { telephone: false },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = await getDictionary(lang);

  return (
    <html lang={lang} className={`${sans.variable} ${serif.variable} ${script.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introBootScript }} />
      </head>
      <body>
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-white focus:px-5 focus:py-3 focus:text-sm focus:font-medium focus:text-ink"
        >
          {t.common.skipToContent}
        </a>
        <Header lang={lang} t={{ nav: t.nav, common: t.common }} />
        <main id="contenu">{children}</main>
        <Footer lang={lang} t={t} />
        <SmoothScroll />
        <BookingModal lang={lang} t={{ modal: t.modal, booking: t.booking, form: t.form, common: t.common, fleet: t.fleet }} />
        <EraMotion />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd(lang, t)) }}
        />
      </body>
    </html>
  );
}
