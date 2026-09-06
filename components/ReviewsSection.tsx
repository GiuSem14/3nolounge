import type {ReactNode} from 'react';
import {Container, Heading, Section, type Review} from '@repo/ui';

/*
 * Sezione "Recensioni" di 3No. Componente SERVER, presentazionale.
 *
 * ⚠️ È UN COMPONENTE D'APP, non quello condiviso. `ReviewsSection` di @repo/ui
 * resta com'è e continua a servire Al Fogher, che è in produzione: là le card
 * hanno cornice bordeaux, corsivo e avatar a iniziali, e devono restare così.
 * Stessa scelta già fatta per SalaSection e CocktailSection — quando la resa
 * diverge fra i due siti, il componente si sdoppia invece di riempirsi di
 * varianti.
 *
 * LA CARD, e perché ogni pezzo è lì:
 *  - fondo BIANCO PIENO su fascia `#f7f9fa`. I due bianchi stanno a 1,08:1,
 *    cioè non si distinguono da soli: a delimitare la card sono il filetto in
 *    cima e l'ombra, non il riempimento. È il motivo per cui l'ombra c'è.
 *  - filetto superiore di 3px in `primary`, angoli tondi SOLO in basso: il
 *    filetto resta una riga piena da bordo a bordo, che è ciò che si vede per
 *    primo. Arrotondare anche sopra lo assottiglierebbe agli estremi.
 *  - nome dell'autore IN TESTA e in grassetto: è la firma che dà credito alla
 *    frase, e leggerla prima cambia come si legge quello che segue.
 *  - stelle sotto il nome, in oro (vedi `--color-gold` in globals.css).
 *  - testo in un grigio più tenue del nome, così la gerarchia si vede senza
 *    bisogno di righe o spazi in più.
 *
 * Le stelle mostrano il voto REALE del singolo autore (`review.rating`), mai
 * dedotto: se un domani un voto mancasse, la card non mostra stelle invece di
 * inventarne uno. Vale la stessa regola del contratto condiviso `Review`.
 */

const MAX_STARS = 5;

function Star() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor">
      <path d="M12 2.4l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.2l6.5-.9L12 2.4z" />
    </svg>
  );
}

/*
 * Due file sovrapposte: sotto le stelle spente, sopra quelle piene ritagliate
 * alla percentuale del voto. Oggi i voti sono tutti interi e la fila piena
 * cadrebbe comunque su un confine netto, ma un 4,5 futuro si disegnerebbe da
 * sé invece di essere arrotondato per eccesso — cioè invece di gonfiare il
 * voto di una persona reale.
 *
 * La grafica è `aria-hidden`: il voto per chi non la vede è in `label`.
 */
function Stars({rating, label}: {rating: number; label: string}) {
  const clamped = Math.min(Math.max(rating, 0), MAX_STARS);
  const percent = (clamped / MAX_STARS) * 100;

  return (
    <span role="img" aria-label={label} className="mt-2 inline-flex">
      <span className="relative inline-flex" aria-hidden="true">
        <span className="text-gold/20 flex">
          {Array.from({length: MAX_STARS}, (_, i) => (
            <Star key={i} />
          ))}
        </span>
        {/* `width` è un DATO (viene dal voto), non una scelta di stile: non
            esiste una classe Tailwind per un valore calcolato a runtime. */}
        <span
          className="text-gold absolute inset-y-0 left-0 flex overflow-hidden"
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

export interface ReviewsSectionProps {
  id: string;
  eyebrow: ReactNode;
  title: ReactNode;
  reviews: readonly Review[];
  /** Etichetta accessibile delle stelle; token `{rating}`. */
  ratingLabel: string;
  /**
   * "Raccontalo su Google" — sotto le card, verso il form di scrittura. È
   * l'UNICO link a Google della sezione, e non è opzionale: senza, la sezione
   * mostra tre recensioni e non chiede niente.
   */
  writeCta: {href: string; label: ReactNode};
}

export function ReviewsSection({
  id,
  eyebrow,
  title,
  reviews,
  ratingLabel,
  writeCta
}: ReviewsSectionProps) {
  const headingId = `${id}-title`;

  return (
    /* Fascia CHIARA, dipinta qui come faceva quella condivisa: l'alternanza
       della home la dà per chiara e non cambia (vedi lo schema in HomeContent). */
    <Section
      id={id}
      spacing="md"
      aria-labelledby={headingId}
      className="bg-background text-foreground scroll-mt-20"
    >
      <Container width="xl">
        <div className="flex flex-col items-center text-center">
          <p className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm">
            {eyebrow}
          </p>
          <Heading id={headingId} level={2} className="mt-5 font-medium">
            {title}
          </Heading>
        </div>

        {/* Tre affiancate da md; sotto, impilate. `md` e non `sm`: a 640px tre
            colonne lascerebbero card troppo strette per una frase intera. */}
        <ul className="mt-14 grid list-none gap-6 p-0 md:grid-cols-3">
          {reviews.map((review) => (
            // `h-full` + stretch della griglia: card della stessa riga alte
            // uguali anche con testi di lunghezza diversa.
            <li key={review.id} className="h-full">
              <figure className="border-primary m-0 flex h-full flex-col rounded-b-xl border-t-[3px] bg-white px-6 py-6 shadow-sm">
                <figcaption className="font-ui text-foreground text-base font-bold">
                  {review.author}
                </figcaption>

                {review.rating != null ? (
                  <Stars
                    rating={review.rating}
                    label={ratingLabel.replace('{rating}', String(review.rating))}
                  />
                ) : null}

                <blockquote className="font-body text-foreground/75 mt-4 text-sm leading-relaxed">
                  {review.text}
                </blockquote>
              </figure>
            </li>
          ))}
        </ul>

        {/*
          Il link di SCRITTURA sta qui, dentro la sezione, e non più appeso
          sotto con un margine negativo che annullava il padding della fascia.
          Quel trucco esisteva perché la sezione condivisa non aveva uno slot
          sotto la griglia: una sezione d'app non ne ha bisogno.
        */}
        <div className="mt-10 text-center">
          <a
            href={writeCta.href}
            target="_blank"
            rel="noopener noreferrer"
            className="font-ui text-foreground/80 hover:text-foreground focus-visible:ring-accent focus-visible:ring-offset-background decoration-secondary inline-flex min-h-[44px] items-center justify-center rounded-md px-3 text-base underline decoration-2 underline-offset-[6px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          >
            {writeCta.label}
          </a>
        </div>
      </Container>
    </Section>
  );
}
