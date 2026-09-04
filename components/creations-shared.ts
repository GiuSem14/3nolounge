/*
 * Costanti e tipi della griglia di "Le nostre creazioni" (CreationsSection,
 * server). Modulo neutro (nessun componente): può essere importato da entrambi
 * i lati del confine RSC senza problemi.
 *
 * Nacque condiviso con una griglia ANIMATA in GSAP (CreationsFxGrid), rimossa
 * insieme al suo commutatore di effetti: da qui il taglio generico.
 *
 * LAYOUT: MOSAICO (prova). Masonry a colonne (CSS multi-column): le foto
 * verticali 2:3 vengono ritagliate a rapporti d'aspetto ALTERNATI (aspectFor),
 * così le altezze si sfalsano e il blocco non sembra una griglia regolare.
 */

/** Una foto della galleria creazioni. */
export interface CreationPhoto {
  src: string;
  alt: string;
}

/** Contenitore masonry: 2 colonne su mobile, 3 da sm. */
export const CREATIONS_GRID_CLASS = 'columns-2 gap-4 sm:columns-3 sm:gap-5';

/** Ogni elemento: non si spezza tra colonne, margine sotto = "gap" verticale. */
export const CREATIONS_ITEM_CLASS = 'mb-4 break-inside-avoid sm:mb-5';

/** Cella: ritaglio object-cover, angoli morbidi. L'aspetto lo dà `aspectFor`. */
export const CREATIONS_CELL_CLASS =
  'ring-border/60 bg-surface-dark/5 relative overflow-hidden rounded-xl ring-1';

/**
 * Rapporti d'aspetto alternati per sfalsare le altezze (le foto sono ~2:3, qui
 * si ritagliano leggermente più corte/alte a rotazione). Ordine pensato perché,
 * impacchettate su 2–3 colonne, le foto forti (0,4) restino verticali piene.
 */
const CREATIONS_ASPECTS = [
  'aspect-[2/3]',
  'aspect-[3/4]',
  'aspect-[4/5]',
  'aspect-[3/4]',
  'aspect-[2/3]',
  'aspect-[4/5]',
  'aspect-[3/4]',
  'aspect-[2/3]',
  'aspect-[3/4]'
] as const;

/** Classe d'aspetto della cella i-esima (cicla se le foto superano il pattern). */
export function aspectFor(index: number): string {
  return CREATIONS_ASPECTS[index % CREATIONS_ASPECTS.length] ?? CREATIONS_ASPECTS[0];
}
