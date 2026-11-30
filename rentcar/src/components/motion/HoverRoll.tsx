"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { durM, stagger } from "./era";

gsap.registerPlugin(SplitText);

/** Décalage proportionnel à la position horizontale de chaque lettre (initNavItemHover d'ERA). */
const byX = (total: number) => (i: number, _t: unknown, list: Element[]) => {
  const xs = list.map((e) => e.getBoundingClientRect().left);
  const min = Math.min(...xs);
  const span = Math.max(...xs) - min || 1;
  return ((xs[i]! - min) / span) * total;
};

/**
 * Survol des liens façon ERA :
 * - "nav"  : les lettres montent et sont remplacées par une copie qui arrive du bas ;
 * - "link" : les lettres basculent en rotateY et la copie arrive en sens inverse.
 */
export function HoverRoll({ children, mode = "nav", className = "" }: { children: string; mode?: "nav" | "link"; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover)").matches) return;
    const [a, b] = Array.from(el.querySelectorAll<HTMLElement>("[data-roll]"));
    if (!a || !b) return;
    const opts = { type: "words,chars", tag: "span", smartWrap: true, ...(mode === "nav" ? { mask: "words" as const } : {}) };
    const sa = new SplitText(a, opts);
    const sb = new SplitText(b, opts);
    b.style.opacity = "1";
    const trigger = (el.closest("a,button,[data-hover-trigger]") as HTMLElement | null) ?? el;

    let enter: () => void;
    let leave: () => void;
    if (mode === "nav") {
      gsap.set(sb.chars, { yPercent: 100, opacity: 0 });
      const st = byX(2 * stagger);
      enter = () => {
        gsap.fromTo(sa.chars, { opacity: 1, yPercent: 0 }, { opacity: 0, yPercent: -100, duration: durM, ease: "Ease", stagger: st, overwrite: true });
        gsap.fromTo(sb.chars, { opacity: 0, yPercent: 100 }, { opacity: 1, yPercent: 0, duration: durM, ease: "Ease", stagger: st, overwrite: true });
      };
      leave = () => {
        gsap.to(sa.chars, { opacity: 1, yPercent: 0, duration: durM, ease: "Ease", stagger: st, overwrite: true });
        gsap.to(sb.chars, { opacity: 0, yPercent: 100, duration: durM, ease: "Ease", stagger: st, overwrite: true });
      };
    } else {
      gsap.set(sb.chars, { opacity: 0, x: "-0.4em", yPercent: 25, rotateY: 90 });
      enter = () => {
        gsap.fromTo(sa.chars, { opacity: 1, x: "0em", yPercent: 0, rotateY: 0 }, { opacity: 0, x: "0.4em", yPercent: -25, rotateY: -90, duration: durM, ease: "Out", stagger: stagger / 4, overwrite: true });
        gsap.fromTo(sb.chars, { opacity: 0, x: "-0.4em", yPercent: 25, rotateY: 90 }, { opacity: 1, x: "0em", yPercent: 0, rotateY: 0, duration: durM, ease: "Out", delay: 0.2, stagger: stagger / 4, overwrite: true });
      };
      leave = () => {
        gsap.to(sa.chars, { opacity: 1, x: "0em", yPercent: 0, rotateY: 0, duration: durM, ease: "Out", delay: 0.2, stagger: stagger / 4, overwrite: true });
        gsap.to(sb.chars, { opacity: 0, x: "-0.4em", yPercent: 25, rotateY: 90, duration: durM, ease: "Out", stagger: stagger / 4, overwrite: true });
      };
    }
    trigger.addEventListener("mouseenter", enter);
    trigger.addEventListener("mouseleave", leave);
    return () => {
      trigger.removeEventListener("mouseenter", enter);
      trigger.removeEventListener("mouseleave", leave);
      gsap.killTweensOf([...sa.chars, ...sb.chars]);
      sa.revert();
      sb.revert();
      b.style.opacity = "";
    };
  }, [children, mode]);

  return (
    <span ref={ref} className={`relative inline-block [perspective:30rem] ${className}`}>
      <span data-roll className="block">
        {children}
      </span>
      <span data-roll aria-hidden="true" className="absolute inset-0 block opacity-0">
        {children}
      </span>
    </span>
  );
}
