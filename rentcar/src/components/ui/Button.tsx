import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { HoverRoll } from "@/components/motion/HoverRoll";

type Variant = "primary" | "ghost-light" | "ghost-dark" | "dark";

const variants: Record<Variant, string> = {
  primary: "border-brand bg-brand text-white hover:bg-brand-dark hover:border-brand-dark",
  dark: "border-ink bg-ink text-white hover:bg-brand hover:border-brand",
  "ghost-light": "border-white/70 text-white hover:bg-white hover:text-ink",
  "ghost-dark": "border-ink/40 text-ink hover:border-ink hover:bg-ink hover:text-white",
};

/** Bouton pilule fin, libellé en petites capitales élargies (style ERA). */
const base =
  "tag group/btn relative inline-flex h-10 items-center justify-center gap-2 overflow-hidden rounded-full border px-5 transition-colors duration-500 ease-premium active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60";

function Label({ children, arrow }: { children: ReactNode; arrow: boolean }) {
  return (
    <span data-magnetic-inner className="relative inline-flex items-center gap-2">
      {typeof children === "string" ? (
        <HoverRoll>{children}</HoverRoll>
      ) : (
        <span className="relative block overflow-hidden">{children}</span>
      )}
      {arrow && (
        <span aria-hidden="true" className="transition-transform duration-500 ease-premium group-hover/btn:translate-x-0.5">
          →
        </span>
      )}
    </span>
  );
}

type LinkProps = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: Variant;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
};

export function ButtonLink({ variant = "primary", arrow = false, className = "", children, ...rest }: LinkProps) {
  return (
    <Link data-magnetic-btn="" data-magnetic-strength="14" data-magnetic-strength-inner="8" {...rest} className={`${base} ${variants[variant]} ${className}`}>
      <Label arrow={arrow}>{children}</Label>
    </Link>
  );
}

type BtnProps = Omit<ComponentProps<"button">, "className"> & {
  variant?: Variant;
  arrow?: boolean;
  className?: string;
};

export function Button({ variant = "primary", arrow = false, className = "", children, type = "button", ...rest }: BtnProps) {
  return (
    <button type={type} data-magnetic-btn="" data-magnetic-strength="14" data-magnetic-strength-inner="8" {...rest} className={`${base} ${variants[variant]} ${className}`}>
      <Label arrow={arrow}>{children}</Label>
    </button>
  );
}
