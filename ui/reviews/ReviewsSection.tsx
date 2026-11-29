import type {ReactNode} from 'react';
import {Container} from '../Container';
import {Heading} from '../Heading';
import {Section, type SectionProps} from '../Section';
import {ReviewGrid} from './ReviewGrid';
import type {Review} from './types';

/*
 * Base comune alle due CTA: cambia SOLO il riempimento (piena la primaria, a
 * bordo la secondaria), così restano della stessa misura anche quando le
 * etichette hanno lunghezze molto diverse — "Leggi tutte le recensioni su
 * Google" contro "Lascia una recensione". `min-h-[48px]` e non `h-12`: con
 * l'etichetta che va a capo su schermo stretto il bottone deve poter crescere,
 * non tagliare il testo.
 */
const ctaBase =
  'font-ui focus-visible:ring-accent focus-visible:ring-offset-background inline-flex min-h-[48px] items-center justify-center rounded-md px-6 py-2 text-center text-base font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';

export interface ReviewsSectionProps {
  /** id ancora della sezione — bersaglio dei link di navigazione. */
  id: string;
  /** Occhiello sopra il titolo (es. 'Dicono di noi'). */
  eyebrow: ReactNode;
  /** Titolo della sezione (es. 'Le parole dei nostri ospiti'). */
  title: ReactNode;
  /**
   * Riga del dato aggregato già localizzata — es. '4,5 · 349 recensioni su
   * Google'. È solo TESTO: le stelle grafiche vivono unicamente nelle card
   * (vedi ReviewGrid), dove rappresentano il voto del singolo autore.
   *
   * OPZIONALE, e per Al Fogher volutamente OMESSA: voto medio e conteggio sono
   * un dato che invecchia da solo (era 4,5 · 349, oggi Google ne conta 348) e
   * nessuno se ne accorge finché non è sbagliato. Senza questa prop la sezione
   * mostra solo le card, che restano vere per sempre, e la CTA verso Google —
   * dove il dato aggiornato c'è già.
   */
  aggregateLabel?: ReactNode;
  /** Recensioni pronte al rendering (join config + i18n fatto dall'app). */
  reviews: readonly Review[];
  /** Etichetta accessibile delle stelle di card; token `{rating}`. */
  cardRatingLabel?: string;
  /**
   * CTA verso la scheda Google ("Leggi tutte le recensioni su Google").
   * PRIMARIA, resa piena. Resa solo se presente.
   * ATTENZIONE: qui si nasconde SOLO il bottone. La visibilità delle card non
   * dipende da questo link (regressione già vista: un dato mancante non deve
   * mai portarsi via l'intera sezione).
   */
  cta?: {href: string; label: ReactNode};
  /**
   * Rimando al form di scrittura. Reso SOTTO le card, come LINK di testo e non
   * come bottone. Reso solo se presente, e indipendentemente da `cta`.
   *
   * ── PERCHÉ SOTTO, E PERCHÉ UN LINK ────────────────────────────
   *
   * Chi naviga il sito quasi sempre NON ha ancora mangiato lì: sta decidendo,
   * e quello che gli serve è leggere. La domanda "sei già stato da noi?" ha
   * senso solo DOPO aver visto cosa hanno scritto gli altri, e va rivolta a chi
   * è arrivato in fondo alle card: in cima la si farebbe a chi non può
   * rispondere di sì.
   *
   * Un LINK e non un bottone perché sopra il bottone c'è già, ed è quello
   * primario: due pastiglie nella stessa sezione si fanno concorrenza. Resta
   * però un bersaglio da toccare, quindi ha padding suo e almeno 44px di
   * altezza — un link di testo nudo, su un telefono, è una riga da centrare
   * col pollice.
   *
   * NB storica: per un giro questa prop è stata un bottone secondario a bordo,
   * affiancato al primario, e il bordo aveva richiesto `foreground/55` invece
   * di `/25` perché a 1,66:1 stava sotto i 3:1 che WCAG 1.4.11 chiede al
   * contorno di un controllo. Ora che non è più un bottone quel problema non
   * esiste: un link si riconosce dalla sottolineatura, non dal contorno, e
   * sopra le card è tornato a esserci un bottone solo.
   */
  writeCta?: {href: string; label: ReactNode};
  /** Spaziatura verticale della sezione, pass-through a Section. Default: "md". */
  spacing?: SectionProps['spacing'];
}

/**
 * Sezione "Dicono di noi": header con il dato aggregato reale in solo testo
 * (voto medio + numero di recensioni + CTA alla scheda Google) e, sotto, la
 * GRIGLIA delle card. Componente SERVER, presentazionale e i18n-agnostico:
 * riusabile da 3No.
 *
 * Fondo CHIARO di proposito: la Cantina che la precede è bordeaux, e due fasce
 * bordeaux adiacenti si fondono in un blocco unico (già successo con la
 * striscia Prenota).
 *
 * Due rating distinti, entrambi reali: qui il voto MEDIO della scheda (testo),
 * nelle card il voto del singolo autore (`review.rating`, con le stelle). Le
 * stelle grafiche sono SOLO nelle card: nell'header confonderebbero la media
 * della scheda con un voto pieno.
 */
export function ReviewsSection({
  id,
  eyebrow,
  title,
  aggregateLabel,
  reviews,
  cardRatingLabel,
  cta,
  writeCta,
  spacing = 'md'
}: ReviewsSectionProps) {
  const headingId = `${id}-title`;

  return (
    <Section
      id={id}
      spacing={spacing}
      aria-labelledby={headingId}
      className="bg-background text-foreground scroll-mt-20"
    >
      <Container width="xl">
        <div className="flex flex-col items-center text-center">
          {/* Stesso trattamento degli occhielli delle altre sezioni su fondo
              chiaro (SplitSection, MenuGallery, ContactSection): token `primary`
              e tracking 0.28em. */}
          <p className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm">
            {eyebrow}
          </p>
          <Heading id={headingId} level={2} className="mt-5 font-medium">
            {title}
          </Heading>

          {/* Dato aggregato: voto MEDIO della scheda + conteggio, in solo testo.
              Diverso dai voti delle singole card, che sono quelli dei rispettivi
              autori: le stelle grafiche stanno solo lì. Omesso da chi (come Al
              Fogher) preferisce non pubblicare un numero che invecchia. */}
          {aggregateLabel != null ? (
            <p className="font-ui text-foreground/70 mt-6 text-sm">{aggregateLabel}</p>
          ) : null}

          {/* SOPRA le card, un bottone solo: "Leggi tutte le recensioni su
              Google", pieno. L'invito a scriverne una sta sotto la griglia,
              dov'è sensato farlo (vedi `writeCta`). `w-full sm:w-auto`: a 375px
              l'etichetta è lunga e a larghezza piena non va a capo. */}
          {cta != null ? (
            <a
              href={cta.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${ctaBase} bg-primary text-background mt-7 w-full hover:opacity-90 sm:w-auto`}
            >
              {cta.label}
            </a>
          ) : null}
        </div>

        <ReviewGrid reviews={reviews} ratingLabel={cardRatingLabel} className="mt-14" />

        {/*
          SOTTO le card, il rimando a scrivere. `mt-12` e non `mt-6`: deve
          leggersi come la coda della sezione, non come la didascalia
          dell'ultima card.

          `min-h-[44px]` con padding proprio: è il minimo che l'EAA chiede a un
          bersaglio da toccare, e un link di testo nudo sta sotto quella misura
          — una riga da 16px col suo interlinea non ci arriva.
          `inline-flex` e non `block`: l'area cliccabile sta intorno al testo e
          non per tutta la riga, altrimenti toccare accanto alla frase aprirebbe
          Google.
        */}
        {writeCta != null ? (
          <div className="mt-12 text-center">
            <a
              href={writeCta.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-ui text-foreground hover:text-primary focus-visible:ring-accent focus-visible:ring-offset-background decoration-primary/60 hover:decoration-primary inline-flex min-h-[44px] items-center justify-center rounded-md px-4 py-2 text-base underline decoration-2 underline-offset-[6px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            >
              {writeCta.label}
            </a>
          </div>
        ) : null}
      </Container>
    </Section>
  );
}
