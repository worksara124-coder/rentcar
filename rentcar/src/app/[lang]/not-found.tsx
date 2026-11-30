"use client";

import { usePathname } from "next/navigation";
import { ButtonLink } from "@/components/ui/Button";
import { fr } from "@/i18n/dictionaries/fr";
import { en } from "@/i18n/dictionaries/en";

export default function NotFound() {
  const isEn = usePathname().startsWith("/en");
  const t = isEn ? en : fr;
  return (
    <section className="relative flex min-h-[80svh] items-center bg-studio pt-32 pb-20 text-ink">
      <div className="container-x">
        <p className="text-sm font-medium tracking-[0.3em] text-brand">404</p>
        <h1 className="mt-6 max-w-3xl display text-[clamp(1.6rem,3vw,3rem)]">{t.notFound.title}</h1>
        <p className="mt-6 max-w-md text-[0.85rem] font-light text-anthracite/80">{t.notFound.text}</p>
        <ButtonLink href={isEn ? "/en" : "/fr"} className="mt-10">
          {t.common.backHome}
        </ButtonLink>
      </div>
    </section>
  );
}
