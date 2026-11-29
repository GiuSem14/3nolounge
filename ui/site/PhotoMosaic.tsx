import Image from 'next/image';
import {cn} from '../cn';

/** Posizione di una foto nel mosaico. */
export type PhotoMosaicSlot = 'large' | 'wide' | 'tall' | 'normal';

/** Una foto del mosaico, già pronta al rendering (l'app fa il join config + i18n). */
export interface PhotoMosaicPhoto {
  /** Chiave stabile (per la key React). */
  id: string;
  /** Sorgente (già ottimizzata; le varianti le genera next/image). */
  src: string;
  /** Alt descrittivo. */
  alt: string;
  /** Cella occupata. Default 'normal'. */
  slot?: PhotoMosaicSlot;
  /** `object-position` dentro la cella — es. '50% 30%'. Default 'center'. */
  focus?: string;
}

export interface PhotoMosaicProps {
  photos: readonly PhotoMosaicPhoto[];
  className?: string;
}

/**
 * Le celle hanno ALTEZZA DI RIGA FISSA e le foto le riempiono con object-cover:
 * l'ingombro lo decide la griglia, mai la proporzione dello scatto. È questo che
 * rende il mosaico immune al formato delle foto — verticali, orizzontali o
 * quadrate, la cella resta quella e nessuna immagine sborda o deforma il layout.
 * L'unico effetto del formato è QUANTO viene ritagliato, che si governa con
 * `focus` (object-position).
 *
 * Altezze scelte perché la cella 'normal' risulti circa quadrata a ogni
 * breakpoint: ~42vw su 2 colonne, ~26vw su 3, 280px quando la gabbia si ferma.
 */
const GRID_CLASSES = [
  'grid gap-3 sm:gap-4',
  // Mobile: 2 colonne, righe ~quadrate.
  'grid-cols-2 auto-rows-[42vw]',
  // Da sm: 3 colonne, è qui che il mosaico diventa asimmetrico.
  'sm:grid-cols-3 sm:auto-rows-[26vw]',
  // Oltre la larghezza della gabbia le vw non servono più: altezza fissa.
  'lg:auto-rows-[280px]'
].join(' ');

/**
 * Classi per cella. NB: gli span verticali (row-span) e la cella 'wide' valgono
 * SOLO da sm in su. Su 2 colonne uno span romperebbe la griglia o ridurrebbe le
 * altre foto a francobolli: lì il mosaico collassa a griglia semplice, con la
 * sola 'large' a tutta larghezza come apertura.
 *
 * 'tall' è l'unica cella che NON occupa due colonne: una colonna sola, due
 * righe. Utile dove il mosaico vive in una gabbia stretta, in cui una 'large'
 * 2×2 mangerebbe due terzi della griglia. Al momento nessuna sezione la usa —
 * resta come cella disponibile. Su mobile è 1×1 come le altre, così le 2
 * colonne restano leggibili.
 */
const SLOT_CLASSES: Record<PhotoMosaicSlot, string> = {
  large: 'col-span-2 sm:row-span-2',
  wide: 'sm:col-span-2',
  tall: 'sm:row-span-2',
  normal: ''
};

/**
 * Galleria a mosaico asimmetrico: una cella protagonista (2×2), una larga (2×1)
 * e alcune celle singole. STATICA — nessun autoplay, nessuno stato: è un
 * componente SERVER, si guarda e basta. Ha sostituito il carosello in /menu.
 *
 * Composizione: con 5 foto nell'ordine large → normal → normal → wide → normal
 * la griglia si chiude in un rettangolo 3×3 esatto, senza celle vuote. Cambiando
 * numero o slot il layout regge lo stesso (auto-placement), ma il bordo inferiore
 * può risultare frastagliato: è il motivo per cui l'assegnazione è nel config e
 * non automatica.
 */
export function PhotoMosaic({photos, className}: PhotoMosaicProps) {
  if (photos.length === 0) return null;

  return (
    <ul className={cn(GRID_CLASSES, 'list-none p-0', className)}>
      {photos.map((photo) => (
        <li
          key={photo.id}
          className={cn(
            // overflow-hidden + rounded: il ritaglio avviene DENTRO la cella,
            // angoli coerenti con le altre immagini del sito.
            'ring-border/60 relative overflow-hidden rounded-lg ring-1',
            SLOT_CLASSES[photo.slot ?? 'normal']
          )}
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            // La cella grande occupa 2/3 della gabbia, le altre 1/3.
            // 'tall' occupa una colonna sola come 'normal': stessa larghezza,
            // solo più alta — quindi eredita le sizes delle celle singole.
            sizes={
              photo.slot === 'large' || photo.slot === 'wide'
                ? '(min-width: 640px) 45vw, 100vw'
                : '(min-width: 640px) 22vw, 50vw'
            }
            className="object-cover"
            // `objectPosition` è un DATO (viene dal config, uno per foto): non
            // esiste una classe Tailwind per un valore arbitrario a runtime.
            style={photo.focus != null ? {objectPosition: photo.focus} : undefined}
          />
        </li>
      ))}
    </ul>
  );
}
