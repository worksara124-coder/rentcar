"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { locales, switchLocalePath, type Locale } from "@/i18n/config";

type Props = { lang: Locale; label: string; size?: "sm" | "lg" };

const remember = (l: Locale) => {
  document.cookie = `NEXT_LOCALE=${l}; path=/; max-age=31536000; samesite=lax`;
};

function Switcher({ lang, label, size = "sm" }: Props) {
  const pathname = usePathname();
  const search = useSearchParams();
  const qs = search.toString();

  return (
    <nav aria-label={label}>
      <ul className={`tag flex items-center ${size === "lg" ? "gap-3 !text-[0.8rem]" : "gap-1"}`}>
        {locales.map((l, i) => (
          <li key={l} className="flex items-center gap-1.5">
            {i > 0 && (
              <span aria-hidden="true" className="opacity-40">
                /
              </span>
            )}
            <Link
              href={`${switchLocalePath(pathname, l)}${qs ? `?${qs}` : ""}`}
              hrefLang={l}
              lang={l}
              onClick={() => remember(l)}
              aria-current={l === lang ? "true" : undefined}
              className={`relative px-0.5 uppercase transition-opacity duration-300 ${
                l === lang ? "text-brand" : "opacity-55 hover:opacity-100"
              }`}
            >
              {l}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function LanguageSwitcher(props: Props) {
  return (
    <Suspense fallback={<span className="text-[0.8rem] font-medium uppercase">{props.lang}</span>}>
      <Switcher {...props} />
    </Suspense>
  );
}
