/*
 * Costanti e tipi condivisi tra la griglia STATICA di "Le nostre creazioni"
 * (CreationsSection, server) e quella ANIMATA (CreationsFxGrid, client), così le
 * due hanno lo stesso look. Modulo neutro (nessun componente): può essere
 * importato da entrambi i lati del confine RSC senza problemi.
 */

/** Una foto della galleria creazioni. */
export interface CreationPhoto {
  src: string;
  alt: string;
}

/** Griglia: 2 colonne su mobile, 4 da desktop; foto grandi. */
export const CREATIONS_GRID_CLASS = 'grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4';

/** Cella: verticale 4:5, ritaglio object-cover, angoli morbidi. */
export const CREATIONS_CELL_CLASS =
  'ring-border/60 bg-surface-dark/5 relative aspect-[4/5] overflow-hidden rounded-xl ring-1';
