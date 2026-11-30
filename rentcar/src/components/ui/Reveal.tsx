import type { ReactNode } from "react";

type Props = { children: ReactNode; delay?: number; className?: string; y?: number; as?: "div" | "li" };

/** Bloc révélé au scroll avec l'animation « ctn » d'ERA (fondu + montée, courbe Out, 1.2 s). */
export function Reveal({ children, className, as = "div" }: Props) {
  const Comp = as;
  return (
    <Comp data-scroll-reveal="ctn" className={className}>
      {children}
    </Comp>
  );
}
