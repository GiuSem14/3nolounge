import {cn} from '../cn';
import {getInitials} from './helpers';
import {StarRating} from './StarRating';
import type {Review} from './types';

export interface ReviewGridProps {
  /** Recensioni pronte al rendering (join config + i18n fatto dall'app). */
  reviews: readonly Review[];
  /**
   * Etichetta accessibile delle stelle di ogni card (i18n). Il token `{rating}`
   * è sostituito col voto della recensione — es. 'Valutazione {rating} su 5'.
   * Stesso pattern del token `{n}` nelle etichette dei caroselli.
   */
  ratingLabel?: string;
  className?: string;
}

const DEFAULT_RATING_LABEL = 'Valutazione {rating} su 5';

/**
 * Griglia di card recensione: affiancate su desktop, impilate su mobile.
 * Componente SERVER (nessuna interattività: niente stato, niente timer) e
 * i18n-agnostico. Ha sostituito il carosello in `ReviewsSection`: le recensioni
 * si leggono in parallelo, senza aspettare che ruotino.
 *
 * Ogni card: stelle del voto REALE dell'autore (SOLO se `review.rating` è noto),
 * testo in corsivo, firma con avatar a iniziali (generate localmente — nessuna
 * foto profilo scaricata da Google).
 *
 * Le stelle di card mostrano `review.rating`, non il voto medio della scheda: i
 * due dati sono diversi e vanno tenuti separati. Se il voto del singolo non è
 * noto (`rating` omesso) la card non mostra stelle, invece di inventarne uno;
 * la media reale della scheda resta nell'header (testo).
 *
 * LAYOUT: fino a 3 colonne su desktop (`lg:grid-cols-3`) — regge bene sia 4 che
 * 5 card senza righe troppo strette (con 5: 3 + 2).
 */
export function ReviewGrid({reviews, ratingLabel, className}: ReviewGridProps) {
  if (reviews.length === 0) return null;

  const label = ratingLabel ?? DEFAULT_RATING_LABEL;

  return (
    <ul className={cn('grid list-none gap-6 p-0 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {reviews.map((review) => (
        // items-stretch implicito della griglia + h-full: le card di una stessa
        // riga hanno la stessa altezza anche con testi di lunghezza diversa.
        <li key={review.id} className="h-full">
          {/* Cornice unica: 1px bordeaux attenuato all'85% (token `primary`).
              Il filetto ottone in cima non c'è più: in ottone avrebbe sommato
              un secondo accento alla cornice bordeaux, in bordeaux sarebbe
              stato solo un lato più spesso dello stesso colore. L'ottone resta
              dentro la card, dove porta significato: stelle e avatar. */}
          <figure className="ring-primary/85 bg-secondary/5 m-0 flex h-full flex-col rounded-sm px-6 py-7 ring-1">
            {review.rating != null ? (
              <StarRating
                rating={review.rating}
                label={label.replace('{rating}', String(review.rating))}
              />
            ) : null}
            {/* mt-auto sulla firma: il testo resta in alto, la firma si appoggia
                in fondo alla card, così le firme si allineano tra loro. mt-5 solo
                se ci sono le stelle sopra: senza, il testo parte dall'alto. */}
            <blockquote
              className={cn(
                'font-body text-foreground/85 text-base italic leading-relaxed',
                review.rating != null && 'mt-5'
              )}
            >
              {review.text}
            </blockquote>
            <figcaption className="mt-auto flex items-center gap-3 pt-7">
              <span
                className="bg-secondary/15 text-secondary font-ui ring-secondary/30 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold ring-1"
                aria-hidden="true"
              >
                {getInitials(review.author)}
              </span>
              <span className="font-ui text-foreground text-sm font-medium tracking-wide">
                {review.author}
              </span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
