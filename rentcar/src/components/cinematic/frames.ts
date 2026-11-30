/** Séquence d'images extraite de la vidéo officielle (24 images/s, 10 s, 1920 px, débruitée et accentuée). */
export const FRAME_COUNT = 240;

/** Changer de version (v4, v5…) à chaque nouvelle vidéo : les images sont mises en cache un an. */
export const SEQUENCE_BASE = "/sequence/v3";

export type FrameSet = "desktop" | "mobile";

export const framePath = (set: FrameSet, index: number, base = SEQUENCE_BASE): string =>
  `${base}/${set}/${String(index + 1).padStart(3, "0")}.webp`;

/**
 * Ordre de chargement : d'abord une image sur 8 pour couvrir toute la séquence
 * rapidement, puis une sur 4, une sur 2 et enfin le reste.
 */
export const loadOrder = (count: number): number[] => {
  const seen = new Set<number>();
  const order: number[] = [];
  for (const step of [8, 4, 2, 1]) {
    for (let i = 0; i < count; i += step) {
      if (!seen.has(i)) {
        seen.add(i);
        order.push(i);
      }
    }
  }
  if (!seen.has(count - 1)) order.splice(1, 0, count - 1);
  return order;
};

/**
 * Fenêtres d'apparition des textes (progression 0 → 1 de l'expérience),
 * calées sur les plans de la vidéo :
 * 01 face avant · 02 optique & jante · 03 portière & sièges
 * 04 poste de conduite · 05 coffre · 06 vue arrière
 */
export const chapterWindows: [number, number][] = [
  [0.075, 0.17],
  [0.19, 0.31],
  [0.43, 0.57],
  [0.62, 0.73],
  [0.785, 0.875],
  [0.9, 1],
];

/** Fin du Hero (le contenu d'accueil s'efface avant le premier chapitre). */
export const HERO_OUT: [number, number] = [0, 0.06];
