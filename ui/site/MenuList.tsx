import type {ReactNode} from 'react';
import {Container} from '../Container';
import {Heading} from '../Heading';
import {Section} from '../Section';

/** Un piatto già pronto al rendering: l'app fa il join config + i18n. */
export interface MenuListDish {
  /** Chiave stabile (per la key React). */
  id: string;
  /** Nome del piatto. */
  name: ReactNode;
  /** Descrizione breve (ingredienti principali). Resa solo se presente. */
  description?: ReactNode;
  /** Prezzo GIÀ formattato per la lingua corrente — es. '18,00 €'. */
  price: ReactNode;
}

/** Una portata già pronta al rendering. */
export interface MenuListCourse {
  /** Chiave stabile — es. 'antipasti'. */
  id: string;
  /** Nome della portata, localizzato — es. 'Antipasti'. */
  label: ReactNode;
  dishes: readonly MenuListDish[];
}

export interface MenuListProps {
  /** id ancora della sezione — bersaglio della voce di nav "Menù". */
  id: string;
  /**
   * Livello semantico del titolo. Default 2: nella HOME il menù è una sezione
   * sotto l'h1 del sito. In una PAGINA dedicata (/menu) il titolo del menù È il
   * titolo della pagina e va passato `1`, altrimenti la pagina resta senza h1
   * (difetto di accessibilità e rinuncia al segnale SEO più forte della pagina).
   *
   * Portate e piatti SCALANO con questo valore (titolo → portata → piatto =
   * n, n+1, n+2): cambiando solo il titolo si aprirebbe un salto h1 → h3, che è
   * lo stesso difetto di gerarchia da un'altra parte.
   *
   * La scala visiva non cambia mai: livello semantico e dimensione sono due
   * cose distinte.
   */
  headingLevel?: 1 | 2;
  /** Occhiello sopra il titolo (es. 'La nostra cucina'). */
  eyebrow: ReactNode;
  /** Titolo della pagina. */
  title: ReactNode;
  /** Riga introduttiva breve sotto il titolo. Opzionale. */
  intro?: ReactNode;
  /** Portate in ordine di servizio. */
  courses: readonly MenuListCourse[];
  /**
   * Slot in fondo, dopo l'ultima portata: la CTA di prenotazione. Chi finisce
   * di leggere il menù ha appena deciso se gli piace — è lì che serve il
   * bottone, non solo nell'header. Resta uno SLOT perché il canale di
   * prenotazione dipende dal ristorante (telefono, WhatsApp…) e dalla config.
   */
  cta?: ReactNode;
  /**
   * Slot PRIMA delle portate (sopra la carta): tipicamente i menù degustazione.
   * Reso nella stessa gabbia stretta, così degustazione e à la carte si leggono
   * come un unico documento.
   */
  intro2?: ReactNode;
  /**
   * Note in fondo al menù (allergeni, avvertenze legali). Rese in piccolo e
   * attenuate, come il fine-stampa di un menù di carta.
   */
  footnotes?: readonly ReactNode[];
}

/**
 * Menù in colonna centrale, impaginato come un menù classico: gabbia stretta
 * centrata, portate come intestazioni (occhiello bordeaux + filetto ottone),
 * piatti con nome in Cormorant, descrizione in corsivo e prezzo a destra legato
 * al nome da un filetto punteggiato. Componente SERVER, presentazionale e
 * i18n-agnostico (prezzi già formattati dall'app).
 *
 * NESSUNA foto qui: il menù è un documento da leggere, e la colonna stretta
 * regge solo se non viene interrotta. Le foto dei piatti vivono nella vetrina
 * "La nostra cucina" in home (MenuGallery), che ha un altro scopo — invogliare,
 * non informare.
 *
 * Mobile-first: la colonna singola è la stessa a ogni larghezza; su schermo
 * grande non si allarga, si centra. È il motivo per cui un menù di carta è
 * stretto: righe lunghe rendono difficile riagganciare il prezzo al piatto.
 */
export function MenuList({
  id,
  headingLevel = 2,
  eyebrow,
  title,
  intro,
  courses,
  cta,
  intro2,
  footnotes
}: MenuListProps) {
  const headingId = `${id}-title`;
  // Gerarchia derivata dal titolo: portata = titolo + 1, piatto = titolo + 2.
  const CourseHeading = `h${headingLevel + 1}` as 'h2' | 'h3';
  const DishHeading = `h${headingLevel + 2}` as 'h3' | 'h4';

  return (
    <Section id={id} spacing="lg" aria-labelledby={headingId} className="scroll-mt-20">
      {/* width="sm" (max-w-3xl): la gabbia stretta È il layout editoriale. */}
      <Container width="sm">
        <div className="text-center">
          <p className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm">
            {eyebrow}
          </p>
          {/* `visualSize` fissato a 'xl' (la scala di un h2): il titolo del menù
              deve restare della stessa dimensione anche quando è l'h1 della
              pagina — cambia il livello semantico, non il peso grafico. */}
          <Heading
            id={headingId}
            level={headingLevel}
            visualSize="xl"
            className="text-foreground mt-5 font-medium"
          >
            {title}
          </Heading>
          <span className="bg-secondary mx-auto mt-6 block h-px w-16" aria-hidden="true" />
          {intro != null ? (
            <p className="font-body text-foreground/85 mt-6 text-lg leading-relaxed">{intro}</p>
          ) : null}
        </div>

        {/* Menù degustazione (proposte dello chef), sopra la carta. */}
        {intro2 != null ? <div className="mt-16 sm:mt-20">{intro2}</div> : null}

        <div className="mt-16 flex flex-col gap-14 sm:mt-20 sm:gap-16">
          {courses.map((course) => (
            <section key={course.id} aria-labelledby={`${id}-${course.id}`}>
              {/* Intestazione di portata: stesso trattamento degli occhielli di
                  sezione (font-ui maiuscoletto bordeaux) + filetto ottone, così
                  la portata si legge come un capitolo e non compete col nome
                  dei piatti, che è l'unico Cormorant della colonna. */}
              <div className="text-center">
                <CourseHeading
                  id={`${id}-${course.id}`}
                  className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm"
                >
                  {course.label}
                </CourseHeading>
                <span className="bg-secondary mx-auto mt-4 block h-px w-10" aria-hidden="true" />
              </div>

              <ul className="mt-8 flex list-none flex-col gap-7 p-0">
                {course.dishes.map((dish) => (
                  <li key={dish.id}>
                    {/* Nome e prezzo sulla stessa riga, allineati sulla baseline
                        e legati dal filetto punteggiato: è il codice tipografico
                        del menù, guida l'occhio dal piatto al suo prezzo. */}
                    <div className="flex items-baseline gap-3">
                      <DishHeading className="font-display text-foreground text-xl font-medium leading-tight">
                        {dish.name}
                      </DishHeading>
                      <span
                        className="border-border mb-1 min-w-6 flex-1 border-b border-dotted"
                        aria-hidden="true"
                      />
                      <span className="font-ui text-foreground shrink-0 text-sm font-medium tabular-nums">
                        {dish.price}
                      </span>
                    </div>
                    {dish.description != null ? (
                      <p className="font-body text-muted mt-1.5 text-sm italic leading-snug">
                        {dish.description}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {cta != null ? (
          // Filetto ottone come chiusura: chiude la colonna con lo stesso segno
          // grafico che apre ogni portata, e stacca la CTA dall'ultimo dolce.
          <div className="mt-16 flex flex-col items-center sm:mt-20">
            <span className="bg-secondary mb-10 block h-px w-10" aria-hidden="true" />
            {cta}
          </div>
        ) : null}

        {/* Fine-stampa: allergeni e avvertenze legali, in fondo a tutto. */}
        {footnotes != null && footnotes.length > 0 ? (
          <div className="border-border/60 mt-16 border-t pt-6 sm:mt-20">
            {footnotes.map((note, index) => (
              <p key={index} className="font-body text-muted text-xs leading-relaxed [&+p]:mt-2">
                {note}
              </p>
            ))}
          </div>
        ) : null}
      </Container>
    </Section>
  );
}
