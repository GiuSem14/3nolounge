import type {ReactNode} from 'react';
import {Container, Heading, Section} from '@repo/ui';

/** Una recensione segnaposto: nome finto + testo finto. */
export interface PlaceholderReviewItem {
  /** Nome finto placeholder (es. 'Giulia M.'). */
  name: ReactNode;
  /** Testo finto, credibile ma segnaposto. */
  text: ReactNode;
}

export interface PlaceholderReviewsProps {
  /** id ancora della sezione. */
  id: string;
  eyebrow: ReactNode;
  title: ReactNode;
  /** Nota che dichiara la natura provvisoria (mostrata sotto il titolo). */
  note?: ReactNode;
  /** Etichetta accessibile del voto a stelle (screen reader). */
  ratingLabel?: string;
  items: readonly PlaceholderReviewItem[];
  /**
   * Classi colore, per adattarsi al fondale (default: fondo chiaro). Su fondo
   * SCURO (primary teal) l'app passa colori CHIARI per occhiello/titolo/nota
   * (l'AA non regge coi dark) e card CHIARE opache (`bg-background`), così il
   * testo scuro dentro la card resta leggibile. Stelle GIALLE in entrambi i casi.
   */
  eyebrowClassName?: string;
  titleClassName?: string;
  noteClassName?: string;
  starClassName?: string;
  /** Classi della card (bordo + sfondo). Default: card chiara translucida. */
  cardClassName?: string;
}

/** Cinque stelle piene. Colore via `colorClassName`. Grafica: aria-hidden. */
function FiveStars({label, colorClassName}: {label?: string; colorClassName: string}) {
  return (
    <span
      className={`flex gap-0.5 ${colorClassName}`}
      role="img"
      aria-label={label}
      aria-hidden={label == null ? true : undefined}
    >
      {Array.from({length: 5}, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="currentColor">
          <path d="M12 2.4l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3.1-5.8 3.1 1.1-6.5L2.6 9.2l6.5-.9L12 2.4z" />
        </svg>
      ))}
    </span>
  );
}

/*
 * ⚠️ SEGNAPOSTO — sostituire con recensioni reali dalla scheda Google dopo
 * l'apertura. Nomi, testi e le 5 stelle sono TUTTI FINTI: non esiste ancora una
 * scheda Google né voti reali. Volutamente NON usa `ReviewsSection` di @repo/ui,
 * che porta il dato aggregato Google. Regole:
 *   - nomi e testi finti (credibili ma placeholder), da sostituire;
 *   - 5 stelle piene azzurre, ma NESSUN logo/marchio Google, nessun "verificato";
 *   - quando arriveranno le recensioni vere, rimpiazzare con `ReviewsSection`
 *     (rating, count, googleUrl e voto REALE per autore).
 */
export function PlaceholderReviews({
  id,
  eyebrow,
  title,
  note,
  ratingLabel,
  items,
  eyebrowClassName = 'text-primary',
  titleClassName = 'text-foreground',
  noteClassName = 'text-muted',
  starClassName = 'text-primary',
  cardClassName = 'border-border bg-background/60'
}: PlaceholderReviewsProps) {
  const headingId = `${id}-title`;

  return (
    <Section id={id} spacing="lg" aria-labelledby={headingId} className="scroll-mt-20">
      <Container width="xl">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <p
            className={`font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm ${eyebrowClassName}`}
          >
            {eyebrow}
          </p>
          <Heading id={headingId} level={2} className={`mt-5 font-medium ${titleClassName}`}>
            {title}
          </Heading>
          <span className="bg-secondary mt-6 block h-px w-16" aria-hidden="true" />
          {note != null ? (
            <p className={`font-body mt-6 text-sm italic leading-relaxed ${noteClassName}`}>{note}</p>
          ) : null}
        </div>

        <ul className="mt-12 grid list-none grid-cols-1 gap-6 p-0 sm:mt-16 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <li key={index}>
              <figure className={`m-0 flex h-full flex-col rounded-lg border p-6 ${cardClassName}`}>
                <FiveStars label={ratingLabel} colorClassName={starClassName} />
                <blockquote className="font-body text-foreground/80 mt-4 flex-1 text-base italic leading-relaxed">
                  {item.text}
                </blockquote>
                <figcaption className="font-ui text-foreground/70 mt-5 text-sm font-medium not-italic">
                  {item.name}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
