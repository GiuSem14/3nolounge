import type {ReactNode} from 'react';
import Image from 'next/image';
import {Container, Heading, Section} from '@repo/ui';

/**
 * Sezione "La sala": la stessa sala di giorno e di sera, affiancate.
 *
 * Componente SERVER, presentazionale.
 *
 * LA COMPOSIZIONE, e perché è fatta così.
 * Quattro colonne. Le due di sinistra portano il GIORNO, le due di destra la
 * SERA: il passaggio da una luce all'altra si legge scorrendo con gli occhi da
 * sinistra a destra, che è il motivo per cui la sezione esiste.
 *
 * Le due colonne INTERNE sono più alte delle esterne e fanno da CERNIERA: è lì
 * che il giorno finisce e la sera comincia, e alzarle mette il punto di
 * giunzione al centro dello sguardo invece di lasciarlo cadere in un angolo.
 * L'effetto si ottiene spingendo GIÙ le esterne (`lg:mt-16`), non tirando su le
 * interne: così il blocco non sfora verso l'alto e il margine della sezione
 * resta quello di tutte le altre.
 *
 * Distribuzione delle 10 foto: 2 + 3 + 3 + 2. Le colonne interne, avendo una
 * foto in più, sono anche materialmente più lunghe — la cerniera regge da sé,
 * l'offset non è un trucco visivo appiccicato sopra.
 *
 * RESPONSIVE
 * - sotto sm: una colonna sola. L'ordine del DOM è colonna 1 → 4, cioè
 *   giorno, giorno, sera, sera: **l'ordine giorno→sera è preservato** senza
 *   nessun `order-*`, e chi legge con uno screen reader trova la stessa
 *   sequenza di chi guarda.
 * - a sm: due colonne (giorno sopra, sera sotto), offset disattivato.
 * - da lg: le quattro colonne affiancate e la cerniera attiva.
 */

/** Una foto della sala, già risolta (src + alt) e assegnata al suo gruppo. */
export interface SalaPhoto {
  src: string;
  alt: string;
}

export interface SalaSectionProps {
  id: string;
  eyebrow: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  /** Foto del gruppo GIORNO, nell'ordine in cui riempiono le due colonne sinistre. */
  day: readonly SalaPhoto[];
  /** Foto del gruppo SERA, nell'ordine in cui riempiono le due colonne destre. */
  evening: readonly SalaPhoto[];
  /** Etichette dei due gruppi: solo per screen reader, non appaiono a schermo. */
  dayLabel: string;
  eveningLabel: string;
}

/**
 * Spezza le foto di un gruppo in due colonne: `outer` (2 foto) e `inner` (3).
 * Il gruppo giorno ha l'esterna a sinistra, quello sera a destra — da qui
 * `reverse`, che decide quale delle due colonne va verso il bordo.
 */
function splitColumns<T>(photos: readonly T[]): {outer: T[]; inner: T[]} {
  const outerCount = Math.floor(photos.length / 2);
  return {outer: photos.slice(0, outerCount), inner: photos.slice(outerCount)};
}

const CELL_CLASS =
  'ring-border/60 bg-surface-dark/5 relative overflow-hidden rounded-xl ring-1 aspect-[3/4]';

/* Tre colonne e mezzo di gabbia: ogni cella vale ~1/4 di viewport da lg. */
const CELL_SIZES = '(min-width: 1024px) 23vw, (min-width: 640px) 45vw, 92vw';

function Column({photos, className}: {photos: readonly SalaPhoto[]; className?: string}) {
  return (
    <ul className={`m-0 flex list-none flex-col gap-4 p-0 sm:gap-5 ${className ?? ''}`}>
      {photos.map((photo) => (
        <li key={photo.src}>
          <figure className="m-0">
            <div className={CELL_CLASS}>
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes={CELL_SIZES}
                className="object-cover"
              />
            </div>
          </figure>
        </li>
      ))}
    </ul>
  );
}

export function SalaSection({
  id,
  eyebrow,
  title,
  intro,
  day,
  evening,
  dayLabel,
  eveningLabel
}: SalaSectionProps) {
  const headingId = `${id}-title`;
  const dayCols = splitColumns(day);
  const eveningCols = splitColumns(evening);

  /* Le esterne scendono, le interne restano in alto: è la cerniera. */
  const OUTER = 'lg:mt-16';

  return (
    <Section id={id} spacing="lg" aria-labelledby={headingId} className="scroll-mt-20">
      <Container width="xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm">
            {eyebrow}
          </p>
          <Heading id={headingId} level={2} className="text-foreground mt-5 font-medium">
            {title}
          </Heading>
          <span className="bg-secondary mx-auto mt-6 block h-px w-16" aria-hidden="true" />
          {intro != null ? (
            <p className="font-body text-foreground/85 mt-6 text-lg leading-relaxed">{intro}</p>
          ) : null}
        </div>

        {/*
          DUE GRIGLIE ANNIDATE, non una da quattro colonne.
          Ogni gruppo è un <div role="group"> reale con la sua etichetta per
          screen reader — chi non vede la differenza di luce sa comunque dove
          finisce il giorno e comincia la sera. La via più corta sarebbe stata
          una griglia unica con i gruppi a `display: contents`, ma un elemento
          con `display: contents` è stato a lungo escluso dall'albero di
          accessibilità in più browser: l'etichetta ci sarebbe nel markup e non
          arriverebbe a nessuno. Due griglie annidate con lo STESSO `gap` danno
          quattro colonne visivamente identiche e un gruppo che esiste davvero.
        */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:mt-16 sm:gap-5 lg:grid-cols-2">
          <div
            role="group"
            aria-label={dayLabel}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5"
          >
            <Column photos={dayCols.outer} className={OUTER} />
            <Column photos={dayCols.inner} />
          </div>
          <div
            role="group"
            aria-label={eveningLabel}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5"
          >
            <Column photos={eveningCols.inner} />
            <Column photos={eveningCols.outer} className={OUTER} />
          </div>
        </div>
      </Container>
    </Section>
  );
}
