/**
 * Contratto (server-safe) del carosello immagini. Vive fuori dal componente
 * client (`ImageCarousel`, esportato da `@repo/ui/client`) così che componenti
 * SERVER — in particolare `SplitSection` — possano accettarlo come prop iniettata
 * senza dipendere dal bundle client. Stesso pattern dei tipi di `motion/types`.
 */

/** Una foto del carosello: sorgente (già ottimizzata) + alt descrittivo. */
export interface ImageCarouselImage {
  src: string;
  /** Alt descrittivo. Se puramente decorativa passare ''. */
  alt: string;
}

/**
 * Etichette accessibili dei controlli. Il pacchetto è i18n-agnostico: i testi
 * arrivano dall'app (via props). Se assenti valgono i default italiani.
 */
export interface ImageCarouselLabels {
  /** aria-label del gruppo carosello. */
  region?: string;
  /** aria-label della freccia "precedente". */
  previous?: string;
  /** aria-label della freccia "successiva". */
  next?: string;
  /** aria-label dei dot; il token `{n}` è sostituito col numero (1-based). */
  goToImage?: string;
}

export interface ImageCarouselProps {
  images: readonly ImageCarouselImage[];
  /** Durata di ogni foto in autoplay (ms). Default 3000 (3s). Regolabile per sezione. */
  interval?: number;
  /** Attributo `sizes` passato a next/image (responsive). */
  sizes?: string;
  /** Etichette accessibili dei controlli (i18n). */
  labels?: ImageCarouselLabels;
  /** Classi applicate al contenitore (es. posizionamento nella cornice). */
  className?: string;
  /**
   * Il carosello è sopra la piega: la PRIMA foto viene caricata con priorità,
   * tutte le altre restano `lazy`. Default `false` — sotto la piega nessuna
   * foto deve partire prima che serva.
   *
   * ⚠️ Da alzare al massimo su UN carosello per pagina. `priority` disattiva il
   * lazy loading e inserisce un `<link rel="preload">`: usato ovunque, mette in
   * coda davanti all'immagine dell'hero proprio le foto che non si vedono.
   */
  priority?: boolean;
}
