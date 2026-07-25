import type {ReactNode} from 'react';
import {Container, Heading, Section} from '@repo/ui';

/** Una recensione segnaposto: nome generico + testo neutro. */
export interface PlaceholderReviewItem {
  /** Nome generico (es. 'Cliente 1') — NON un nome credibile. */
  name: ReactNode;
  /** Testo neutro segnaposto. */
  text: ReactNode;
}

export interface PlaceholderReviewsProps {
  /** id ancora della sezione. */
  id: string;
  eyebrow: ReactNode;
  title: ReactNode;
  /** Nota che dichiara la natura provvisoria (mostrata sotto il titolo). */
  note?: ReactNode;
  items: readonly PlaceholderReviewItem[];
}

/*
 * ⚠️ SEGNAPOSTO — sostituire con recensioni reali dalla scheda Google dopo
 * l'apertura. Volutamente NON usa `ReviewsSection` di @repo/ui: quel componente
 * mostra le stelle del voto e il dato aggregato Google, che qui sarebbero una
 * dichiarazione falsa (3No non ha ancora una scheda né voti reali). Quindi:
 *   - nomi GENERICI ('Cliente 1'…), mai nomi credibili inventati;
 *   - NESSUNA stella, NESSUN voto, NESSUN logo/marchio Google;
 *   - testi neutri segnaposto.
 * Quando arriveranno le recensioni vere, questa sezione va rimpiazzata da
 * `ReviewsSection` con i dati reali (rating, count, googleUrl, item con voto).
 */
export function PlaceholderReviews({id, eyebrow, title, note, items}: PlaceholderReviewsProps) {
  const headingId = `${id}-title`;

  return (
    <Section id={id} spacing="lg" aria-labelledby={headingId} className="scroll-mt-20">
      <Container width="xl">
        <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
          <p className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm">
            {eyebrow}
          </p>
          <Heading id={headingId} level={2} className="text-foreground mt-5 font-medium">
            {title}
          </Heading>
          <span className="bg-secondary mt-6 block h-px w-16" aria-hidden="true" />
          {note != null ? (
            <p className="font-body text-muted mt-6 text-sm italic leading-relaxed">{note}</p>
          ) : null}
        </div>

        <ul className="mt-12 grid list-none grid-cols-1 gap-6 p-0 sm:mt-16 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <li key={index}>
              <figure className="border-border bg-background/60 m-0 flex h-full flex-col rounded-lg border p-6">
                <blockquote className="font-body text-foreground/80 flex-1 text-base italic leading-relaxed">
                  {item.text}
                </blockquote>
                <figcaption className="font-ui text-foreground/60 mt-5 text-sm font-medium">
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
