/*
 * Costanti e tipi della griglia di "Le nostre creazioni" (CreationsSection,
 * server). Modulo neutro (nessun componente): può essere importato da entrambi
 * i lati del confine RSC senza problemi.
 *
 * Nacque condiviso con una griglia ANIMATA in GSAP (CreationsFxGrid), rimossa
 * insieme al suo commutatore di effetti: da qui il taglio generico.
 *
 * LAYOUT: MOSAICO, ed è l'unico. Masonry a colonne (CSS multi-column): le foto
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

/*
 * `sizes` della cella. DERIVATO dal layout qui sopra, non stimato a occhio: è
 * l'unico numero che dice al browser quale variante scaricare, e sbagliarlo non
 * si vede a schermo — si vede solo nei byte.
 *
 * La gabbia è `Container width="xl"` = max-w-7xl (1280px) con padding px-4 →
 * sm:px-6 → lg:px-8. Larghezza di UNA cella:
 *
 *   < 640px   2 colonne, gap 16, padding 16 → (vw − 48)/2   → 43–46vw
 *   640–1023  3 colonne, gap 20, padding 24 → (vw − 88)/3   → 29–30,5vw
 *   1024–1279 3 colonne, gap 20, padding 32 → (vw − 104)/3  → 30–30,6vw
 *   ≥ 1280px  contenitore al massimo        → (1280−104)/3  → 392px FISSI
 *
 * ⚠️ IL PUNTO È L'ULTIMA RIGA. Oltre i 1280px il contenitore smette di
 * crescere, ma un `vw` no: il vecchio valore (33vw) continuava a salire e a
 * 1920px dichiarava 634px per una cella che ne misura 392. Su uno schermo
 * retina la richiesta diventava 1267px e Next serviva la variante da 1920 —
 * per un riquadro di 392. Il plateau in testa è ciò che chiude la falla.
 *
 * I valori sono arrotondati per ECCESSO (31vw copre 30,6; 47vw copre 46,2):
 * dichiarare meno del vero fa scaricare un'immagine troppo piccola, e quella
 * si vede.
 */
export const CREATIONS_CELL_SIZES = '(min-width: 1280px) 392px, (min-width: 640px) 31vw, 47vw';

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
