import type { Locale } from "@/i18n/config";

/**
 * Avis clients RÉELS uniquement (Google, e-mail, formulaire…), avec l'accord des clients.
 * Aucun avis n'a été inventé : tant que la liste est vide, la section « Avis »
 * invite les clients à partager leur expérience.
 */
export type Testimonial = {
  name: string;
  /** Origine ou contexte, ex. « Paris, France » */
  origin?: string;
  quote: Record<Locale, string>;
  /** Note sur 5, si l'avis en comporte une */
  rating?: number;
  /** Source vérifiable, ex. « Google » */
  source?: string;
};

export const testimonials: Testimonial[] = [];
