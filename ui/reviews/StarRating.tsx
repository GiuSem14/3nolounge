import {cn} from '../cn';

const MAX_STARS = 5;

export interface StarRatingProps {
  /** Voto medio reale — es. 4.5. Viene limitato a [0, 5]. */
  rating: number;
  /**
   * Etichetta accessibile che riassume il voto (i18n) — es. 'Valutazione media
   * 4,5 su 5'. Le stelle sono grafica: senza questa, uno screen reader non
   * saprebbe leggerle.
   */
  label: string;
  className?: string;
}

function Star({className}: {className?: string}) {
  return (
    <svg viewBox="0 0 24 24" className={cn('h-5 w-5 shrink-0', className)} fill="currentColor">
      <path d="M12 2.4l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.2l6.5-.9L12 2.4z" />
    </svg>
  );
}

/**
 * Stelle del voto AGGREGATO (es. 4,5 su 5), con riempimento parziale reale:
 * niente arrotondamenti che gonfiano il voto. Componente SERVER, presentazionale
 * e i18n-agnostico.
 *
 * Tecnica: due file di stelle sovrapposte — sotto quelle "vuote", sopra quelle
 * piene ritagliate in larghezza alla percentuale del voto. L'intera grafica è
 * `aria-hidden`; il voto per gli screen reader è `label`.
 *
 * Usato SOLO per il dato aggregato: le singole recensioni non hanno stelle
 * (vedi `Review` in ./types).
 */
export function StarRating({rating, label, className}: StarRatingProps) {
  const clamped = Math.min(Math.max(rating, 0), MAX_STARS);
  const percent = (clamped / MAX_STARS) * 100;

  return (
    <span className={cn('inline-flex items-center', className)} role="img" aria-label={label}>
      <span className="relative inline-flex" aria-hidden="true">
        {/* Fila di sotto: stelle "vuote" (ottone smorzato). */}
        <span className="text-secondary/25 flex">
          {Array.from({length: MAX_STARS}, (_, i) => (
            <Star key={i} />
          ))}
        </span>
        {/* Fila di sopra: stelle piene, ritagliate alla percentuale del voto.
            `width` è un DATO (viene dal rating), non una scelta di stile: non
            esiste una classe Tailwind per un valore calcolato a runtime, e
            arrotondarlo a una frazione fissa falserebbe il voto. */}
        <span
          className="text-secondary absolute inset-y-0 left-0 flex overflow-hidden"
          style={{width: `${percent}%`}}
        >
          {Array.from({length: MAX_STARS}, (_, i) => (
            <Star key={i} />
          ))}
        </span>
      </span>
    </span>
  );
}
