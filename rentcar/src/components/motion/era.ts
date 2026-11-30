"use client";

/**
 * Système d'animation repris d'ERA Residence : mêmes courbes (CustomEase),
 * mêmes durées et mêmes tweens de révélation, appliqués via
 * data-scroll-reveal="a | h | p | ctn | line | slide" (groupés par [data-scroll-reveal="w"]).
 */
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { CustomEase } from "gsap/CustomEase";

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);

export const BREAKPOINT = 992;
export const durS = 0.4;
export const durM = 0.8;
export const durL = 1.2;
export const stagger = 0.1;
export const delayReveal = 0.3;

let eased = false;
export function registerEases() {
  if (eased) return;
  eased = true;
  CustomEase.create("InOut", "0.75,0,0.25,1");
  CustomEase.create("Out", "0.25,1,0.5,1");
  CustomEase.create("In", "0.5,0,0.75,0");
  CustomEase.create("Ease", "0.25,0.1,0.25,1");
  CustomEase.create("diveIn", "0.6,0,0,1");
  CustomEase.create("horScroll", "0.25,0,0.75,1");
}
registerEases();

export type RevealMode = "reveal" | "hide" | "initial";
type SplitEl = HTMLElement & { _split?: SplitText };
type Targets = Element | Element[] | NodeListOf<Element>;

const list = (e: Targets) => gsap.utils.toArray<SplitEl>(e);

/** Petits libellés : caractères qui basculent en rotateX en glissant depuis la droite. */
export function animateTextA(e: Targets, mode: RevealMode, delay?: number) {
  list(e).forEach((el, i) => {
    if (!el.textContent?.trim()) return;
    el._split ??= new SplitText(el, { type: "chars", tag: "span", charsClass: "split-char", smartWrap: true });
    const o = i * stagger;
    const chars = el._split.chars;
    if (mode === "reveal")
      gsap.fromTo(
        chars,
        { opacity: 0, rotateX: 90, x: "10rem", transformOrigin: "center bottom" },
        { opacity: 1, rotateX: 0, x: "0rem", duration: durL, delay: (delay ?? delayReveal) + o, stagger, ease: "Out", overwrite: true },
      );
    else if (mode === "hide")
      gsap.to(chars, { opacity: 0, rotateX: -90, x: "-10rem", transformOrigin: "center top", duration: durS, delay: delay ?? 0, stagger: 0.5 * stagger, ease: "In", overwrite: true });
    else gsap.set(chars, { opacity: 0, rotateX: -90, x: "-10rem", transformOrigin: "center top" });
  });
}

/** Titres : chaque lettre pivote en rotateY et monte de 50 %. */
export function animateTextH(e: Targets, mode: RevealMode, delay?: number) {
  list(e).forEach((el, i) => {
    if (!el.textContent?.trim()) return;
    el._split ??= new SplitText(el, { type: "words,chars", tag: "span", wordsClass: "split-word", charsClass: "split-char", smartWrap: true });
    const o = i * stagger;
    const chars = el._split.chars;
    if (mode === "reveal")
      gsap.fromTo(
        chars,
        { opacity: 0, yPercent: 50, rotateY: 90 },
        { opacity: 1, yPercent: 0, rotateY: 0, duration: durL, delay: (delay ?? delayReveal) + o, stagger: 0.5 * stagger, ease: "Out", overwrite: true },
      );
    else if (mode === "hide")
      gsap.to(chars, { opacity: 0, yPercent: -50, rotateY: -90, duration: durS, delay: delay ?? 0, stagger: 0.25 * stagger, ease: "In", overwrite: true });
    else gsap.set(chars, { opacity: 0, yPercent: 50, rotateY: 90 });
  });
}

/** Paragraphes : lignes masquées qui montent de 110 %. */
export function animateTextP(e: Targets, mode: RevealMode, delay?: number) {
  list(e).forEach((el, i) => {
    if (!el.textContent?.trim()) return;
    el._split ??= new SplitText(el, { type: "lines,words", tag: "span", linesClass: "split-line", wordsClass: "split-word", mask: "lines" });
    const o = i * stagger;
    const lines = el._split.lines;
    if (mode === "reveal")
      gsap.fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: durL, delay: (delay ?? delayReveal) + o, stagger, ease: "Out", overwrite: true });
    else if (mode === "hide") gsap.to(lines, { yPercent: -110, duration: durS, delay: delay ?? 0, stagger: 0.5 * stagger, ease: "In", overwrite: true });
    else gsap.set(lines, { yPercent: 110 });
  });
}

/** Blocs : fondu + montée (3.333rem desktop / 11.54rem mobile, comme ERA). */
export function animateCtn(e: Targets, mode: RevealMode, delay?: number) {
  const a = list(e);
  if (!a.length) return;
  const y = window.innerWidth >= BREAKPOINT ? "3.333rem" : "4rem";
  if (mode === "reveal")
    gsap.fromTo(a, { opacity: 0, y }, { opacity: 1, y: "0rem", duration: durL, delay: delay ?? delayReveal, stagger, ease: "Out", overwrite: true });
  else if (mode === "hide") gsap.to(a, { opacity: 0, y: "0rem", duration: durS, delay: delay ?? 0, stagger: 0.5 * stagger, ease: "In", overwrite: true });
  else gsap.set(a, { opacity: 0, y });
}

/** Filets verticaux / horizontaux : dévoilement par clip-path depuis le haut. */
export function animateLine(e: Targets, mode: RevealMode, delay?: number) {
  const a = list(e);
  if (!a.length) return;
  if (mode === "reveal")
    gsap.fromTo(a, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: durL, delay: delay ?? delayReveal, stagger, ease: "Out", overwrite: true });
  else if (mode === "hide") gsap.to(a, { clipPath: "inset(100% 0% 0% 0%)", duration: durS, delay: delay ?? 0, stagger: 0.5 * stagger, ease: "In", overwrite: true });
  else gsap.set(a, { clipPath: "inset(0% 0% 100% 0%)" });
}

/** Images : volet en biais + l'image intérieure dézoome depuis 1.5 en glissant. */
export function animateSlide(e: Targets, mode: RevealMode, delay?: number) {
  const a = list(e);
  if (!a.length) return;
  const inner = a.map((el) => el.firstElementChild).filter(Boolean) as Element[];
  if (mode === "reveal") {
    gsap.fromTo(
      a,
      { clipPath: "polygon(100% 0%, 100% 0%, 101% 100%, 125% 100%)" },
      { clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)", duration: durL, delay: delay ?? delayReveal, ease: "InOut", overwrite: true },
    );
    gsap.fromTo(inner, { scale: 1.5, xPercent: 25 }, { scale: 1, xPercent: 0, duration: durL, delay: delay ?? delayReveal, ease: "InOut", overwrite: true });
  } else if (mode === "hide") {
    gsap.to(a, { clipPath: "polygon(0% 0%, 0% 0%, 0% 100%, 0% 100%)", duration: durL, delay: delay ?? 0, ease: "InOut", overwrite: true });
    gsap.to(inner, { scale: 1.5, xPercent: -25, duration: durL, delay: delay ?? 0, ease: "InOut", overwrite: true });
  } else {
    gsap.set(a, { clipPath: "polygon(100% 0%, 100% 0%, 101% 100%, 125% 100%)" });
    gsap.set(inner, { scale: 1.5, xPercent: 25 });
  }
}

export const animators = { a: animateTextA, h: animateTextH, p: animateTextP, ctn: animateCtn, line: animateLine, slide: animateSlide } as const;
export type RevealKind = keyof typeof animators;
