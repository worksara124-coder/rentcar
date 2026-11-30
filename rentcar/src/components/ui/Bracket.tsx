import type { ReactNode } from "react";

/** Libellé simple (les crochets du style précédent ont été retirés pour le design ERA). */
export function Bracket({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <span className={className}>{children}</span>;
}
