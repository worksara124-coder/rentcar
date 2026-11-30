export type Plural = { one: string; other: string };

export const plural = (p: Plural, n: number): string => (n > 1 ? p.other : p.one).replace("{n}", String(n));
