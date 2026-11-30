import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

type Props = {
  eyebrow: string;
  title: string;
  subtitle?: string;
  tone?: "dark" | "light";
  aside?: ReactNode;
  as?: "h1" | "h2";
  id?: string;
};

export function SectionHeading({ eyebrow, title, subtitle, tone = "dark", aside, as: H = "h2", id }: Props) {
  const muted = tone === "dark" ? "text-anthracite/75" : "text-white/70";
  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-3xl">
        <p data-scroll-reveal="a" className={`eyebrow ${tone === "dark" ? "text-brand" : "text-white/70"}`}>{eyebrow}</p>
        <H
          id={id}
          data-scroll-reveal="h"
          className={`mt-5 display text-[clamp(1.6rem,3vw,3rem)] ${
            tone === "dark" ? "text-ink" : "text-white"
          }`}
        >
          {title}
        </H>
        {subtitle && <p data-scroll-reveal="p" className={`mt-5 max-w-xl text-[0.82rem] leading-relaxed font-light sm:text-[0.85rem] ${muted}`}>{subtitle}</p>}
      </div>
      {aside && <Reveal delay={0.1}>{aside}</Reveal>}
    </div>
  );
}
