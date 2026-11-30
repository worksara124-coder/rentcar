import Image from "next/image";

/** Ratio d'origine du logo officiel (1929 × 490). */
export const LOGO_RATIO = 1929 / 490;

type Props = {
  tone?: "original" | "light";
  width?: number;
  className?: string;
  priority?: boolean;
};

export function Logo({ tone = "original", width = 196, className = "", priority = false }: Props) {
  return (
    <Image
      src={tone === "light" ? "/brand/rentcar-marrakech-logo-light.png" : "/brand/rentcar-marrakech-logo.png"}
      alt="Rentcar Marrakech"
      width={1929}
      height={490}
      priority={priority}
      sizes={`${width}px`}
      className={className}
      style={{ width, height: "auto" }}
    />
  );
}
