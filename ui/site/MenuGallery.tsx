import Image from 'next/image';
import type {ReactNode} from 'react';
import {cn} from '../cn';
import {Container} from '../Container';
import {Heading} from '../Heading';
import {Section} from '../Section';

/**
 * Un piatto della vetrina. `src`/`alt` sono sempre presenti; `name` e
 * `ingredients` sono OPZIONALI e pensati per il futuro: oggi non li passiamo
 * (vetrina solo fotografica), ma quando arriveranno bastano nel JSON — il
 * componente li mostra automaticamente sotto la foto, senza modifiche.
 */
export interface MenuGalleryDish {
  /** Sorgente immagine (già ottimizzata; le varianti le genera next/image). */
  src: string;
  /** Alt descrittivo del piatto (utile per SEO e accessibilità). */
  alt: string;
  /** Nome del piatto. Opzionale: se assente, non viene reso alcun testo. */
  name?: ReactNode;
  /** Ingredienti / breve descrizione. Reso solo se presente. */
  ingredients?: ReactNode;
}

export interface MenuGalleryProps {
  /** id ancora della sezione — bersaglio dei link di navigazione. */
  id: string;
  /** Occhiello sopra il titolo (es. 'La nostra cucina'). */
  eyebrow: ReactNode;
  /** Titolo della sezione. */
  title: ReactNode;
  /** Riga introduttiva breve sotto il titolo. Opzionale. */
  intro?: ReactNode;
  /**
   * Allineamento del blocco intestazione (occhiello, titolo, filetto, intro):
   * 'start' (default) o 'center'. La griglia dei piatti sotto non cambia.
   */
  align?: 'start' | 'center';
  /** Piatti della vetrina, in ordine di rendering. */
  dishes: readonly MenuGalleryDish[];
  /**
   * Slot in fondo alla vetrina: il rimando al menù completo (es. un Link i18n
   * verso /menu). Resta uno SLOT e non una prop `href` perché il routing —
   * prefisso di lingua incluso — è responsabilità dell'app.
   */
  cta?: ReactNode;
}

/**
 * Vetrina Menù: griglia fotografica dei piatti. Secondo stampo di sezione del
 * sito (dopo SplitSection), pensato per le griglie future. Componente SERVER,
 * presentazionale e i18n-agnostico: intestazione e piatti arrivano come props
 * (l'app fa il join config + traduzioni).
 *
 * Approccio "vetrina": di default mostra solo le foto (niente nomi né prezzi —
 * il menù vero cambia e si scopre al tavolo). Ogni piatto può però portare
 * `name`/`ingredients`: se presenti, compaiono come didascalia sotto la foto.
 * L'intestazione riusa il ritmo tipografico di SplitSection (occhiello bordeaux
 * maiuscoletto → titolo display → filetto ottone → intro).
 */
export function MenuGallery({
  id,
  eyebrow,
  title,
  intro,
  align = 'start',
  dishes,
  cta
}: MenuGalleryProps) {
  const headingId = `${id}-title`;
  const centered = align === 'center';

  return (
    <Section id={id} spacing="lg" aria-labelledby={headingId} className="scroll-mt-20">
      <Container width="xl">
        {/* Intestazione: stesso ritmo verticale delle altre sezioni. */}
        <div className={cn('max-w-2xl', centered && 'mx-auto text-center')}>
          <p className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm">
            {eyebrow}
          </p>
          <Heading id={headingId} level={2} className="text-foreground mt-5 font-medium">
            {title}
          </Heading>
          <span
            className={cn('bg-secondary mt-6 block h-px w-16', centered && 'mx-auto')}
            aria-hidden="true"
          />
          {intro != null ? (
            <p className="font-body text-foreground/85 mt-6 text-lg leading-relaxed">{intro}</p>
          ) : null}
        </div>

        {/* Griglia: 2 colonne su mobile, 4 da desktop. Righe pulite con 8 piatti. */}
        <ul className="mt-12 grid grid-cols-2 gap-4 sm:mt-16 sm:gap-6 lg:grid-cols-4">
          {dishes.map((dish, index) => {
            const hasCaption = dish.name != null || dish.ingredients != null;
            return (
              <li key={index}>
                <figure className="group m-0">
                  <div className="ring-border/60 bg-surface-dark/5 relative aspect-square overflow-hidden rounded-lg ring-1">
                    <Image
                      src={dish.src}
                      alt={dish.alt}
                      fill
                      sizes="(min-width: 1024px) 22vw, 50vw"
                      className="object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-105"
                    />
                  </div>
                  {hasCaption ? (
                    <figcaption className="mt-3">
                      {dish.name != null ? (
                        <p className="font-display text-foreground text-lg font-medium leading-tight">
                          {dish.name}
                        </p>
                      ) : null}
                      {dish.ingredients != null ? (
                        <p className="font-body text-muted mt-1 text-sm leading-snug">
                          {dish.ingredients}
                        </p>
                      ) : null}
                    </figcaption>
                  ) : null}
                </figure>
              </li>
            );
          })}
        </ul>

        {cta != null ? (
          <div className={cn('mt-10 flex sm:mt-12', centered ? 'justify-center' : 'justify-start')}>
            {cta}
          </div>
        ) : null}
      </Container>
    </Section>
  );
}
