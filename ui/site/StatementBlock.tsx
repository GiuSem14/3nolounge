import Image from 'next/image';
import type {ReactNode} from 'react';
import {cn} from '../cn';
import {Container} from '../Container';
import {Heading} from '../Heading';
import {Section} from '../Section';

/** Immagine opzionale affiancata al numero in uno StatementBlock. */
export interface StatementBlockImage {
  /** Sorgente (già ottimizzata; le varianti le genera next/image). */
  src: string;
  /** Alt descrittivo. */
  alt: string;
}

export interface StatementBlockProps {
  /** id ancora della sezione — bersaglio dei link di navigazione. */
  id: string;
  /** Occhiello sopra il titolo (es. 'La cantina'). */
  eyebrow: ReactNode;
  /** Numero protagonista, fulcro visivo della sezione (es. 450). */
  number: ReactNode;
  /** Unità sotto il numero (es. 'etichette'). Opzionale. */
  unit?: ReactNode;
  /** Titolo della sezione, accanto al numero. */
  title: ReactNode;
  /** Testo di supporto (2-3 righe). */
  text: ReactNode;
  /**
   * Immagine opzionale: quando presente, viene affiancata al numero. Oggi la
   * cantina non ha foto → si passa solo il numero; quando arriverà la foto
   * basta valorizzare questa prop, senza modificare il componente.
   */
  image?: StatementBlockImage;
  /**
   * Se true, i bordi superiore e inferiore della fascia sono ONDULATI (non
   * dritti): due onde SVG a tutta larghezza, dello stesso colore della fascia,
   * che fanno sembrare mosso il profilo della striscia (es. Cantina: vino che
   * scorre). Ampie e poco profonde (~24px), non frastagliate.
   */
  wavyEdges?: boolean;
}

/**
 * "Statement block": numero grande + affermazione, su fondo bordeaux (tema
 * Focolare). Terzo stampo di sezione del sito (dopo SplitSection e MenuGallery),
 * pensato come RESPIRO nella pagina: il fondo scuro crea stacco dalle sezioni
 * chiare/fotografiche. Componente SERVER, presentazionale e i18n-agnostico.
 *
 * Il numero è trattato come elemento grafico (Cormorant, molto grande); il
 * titolo e il testo gli stanno accanto. Riusabile ovunque serva un dato forte
 * (cantina, coperti, anni…), anche da 3No.
 */
export function StatementBlock({
  id,
  eyebrow,
  number,
  unit,
  title,
  text,
  image,
  wavyEdges = false
}: StatementBlockProps) {
  const headingId = `${id}-title`;

  return (
    <Section
      id={id}
      spacing="sm"
      aria-labelledby={headingId}
      className={cn(
        'bg-primary text-primary-foreground scroll-mt-20',
        wavyEdges && 'relative'
      )}
    >
      {wavyEdges ? (
        <>
          {/* Bordo ondulato SUPERIORE: onda in bordeaux (stesso colore della
              fascia) che sporge nella sezione chiara sopra. preserveAspectRatio
              "none" → si stira in larghezza senza cambiare l'altezza (~24px),
              nessun overflow orizzontale. Decorativa. */}
          <svg
            className="text-primary absolute inset-x-0 top-0 h-6 w-full -translate-y-full"
            viewBox="0 0 1440 24"
            preserveAspectRatio="none"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M0,24 L0,12 Q120,0 240,12 T480,12 T720,12 T960,12 T1200,12 T1440,12 L1440,24 Z" />
          </svg>
          {/* Bordo ondulato INFERIORE: stessa onda ruotata, sporge nella sezione
              chiara sotto. */}
          <svg
            className="text-primary absolute inset-x-0 bottom-0 h-6 w-full translate-y-full rotate-180"
            viewBox="0 0 1440 24"
            preserveAspectRatio="none"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M0,24 L0,12 Q120,0 240,12 T480,12 T720,12 T960,12 T1200,12 T1440,12 L1440,24 Z" />
          </svg>
        </>
      ) : null}
      <Container width="xl">
        {/* items-center: la riga "450 etichette" è centrata verticalmente nella
            fascia, alla stessa altezza del blocco di testo a destra. */}
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          {/* Blocco grafico: numero (+ unità) e, in futuro, l'immagine affiancata. */}
          <div className="flex flex-col items-start gap-10 sm:flex-row sm:items-center">
            {/* Numero + unità sulla STESSA RIGA, affiancati e allineati sulla
                baseline: "450" grande, "etichette" più piccolo accanto.
                translateY: Cormorant ha cifre "old-style" (la 4 scende) e ascender
                alto, quindi l'inchiostro cade basso nel box; lo alzo del ~10% del
                proprio corpo (scala con la dimensione) per centrarlo otticamente
                col testo a destra. Solo allineamento, nessun margine/trim. */}
            <div className="flex flex-row items-baseline gap-3 [transform:translateY(-10%)]">
              <span className="font-display text-[clamp(96px,20vw,240px)] font-medium leading-none tracking-tight">
                {number}
              </span>
              {unit != null ? (
                <span className="text-primary-foreground/70 font-ui text-sm font-medium uppercase tracking-[0.28em]">
                  {unit}
                </span>
              ) : null}
            </div>

            {image != null ? (
              <figure className="relative m-0 w-full max-w-xs">
                <div className="ring-primary-foreground/20 relative aspect-[4/5] overflow-hidden rounded-lg ring-1">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(min-width: 1024px) 25vw, 80vw"
                    className="object-cover"
                  />
                </div>
              </figure>
            ) : null}
          </div>

          {/* Testo: stesso ritmo verticale delle altre sezioni, in chiaro sul fondo. */}
          <div className="max-w-xl">
            <p className="text-primary-foreground/70 font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm">
              {eyebrow}
            </p>
            <Heading id={headingId} level={2} className="text-primary-foreground mt-5 font-medium">
              {title}
            </Heading>
            <span className="bg-secondary mt-6 block h-px w-16" aria-hidden="true" />
            <p className="text-primary-foreground/85 font-body mt-6 text-lg leading-relaxed">
              {text}
            </p>
          </div>
        </div>
      </Container>
    </Section>
  );
}
