import type {ReactNode} from 'react';
import {Container, Heading, Section} from '@repo/ui';

export interface AboutSectionProps {
  /** id ancora della sezione. */
  id: string;
  /** Marchio 3No piccolo e centrato in cima (slot: l'app passa l'<Image>). */
  logo: ReactNode;
  /** Occhiello azzurro (primary) — es. 'Ristorante di pesce — Donnalucata'. */
  eyebrow: ReactNode;
  /** Titolo azzurro (primary) — es. 'Il mare, in tavola'. */
  title: ReactNode;
  /** Paragrafi introduttivi, in ordine di lettura. */
  paragraphs: readonly ReactNode[];
  /**
   * Pulsante "Vedi il menù" + carta che si apre sotto, iniettati come slot.
   *
   * È l'UNICO invito all'azione della sezione, ed è voluto: "Prenota" sta già
   * nell'header e nell'hero, e un terzo pulsante qui competerebbe con loro
   * invece di aiutare. Da qui la sparizione della vecchia prop `cta`, che
   * puntava a '#prenota'.
   *
   * Slot e non import: il pannello ha uno stato (aperto/chiuso) e quindi è un
   * componente CLIENT, mentre questa sezione resta SERVER — stesso patto di
   * `SalaSection.carousel` e `CocktailSection.grid`.
   */
  disclosure: ReactNode;
}

/*
 * SEZIONE DI PRESENTAZIONE + MENÙ, in una sola fascia.
 *
 * Erano due sezioni separate: "Chi siamo" (marchio, occhiello, titolo, due
 * paragrafi) e "La carta", che veniva molto più in basso. Dopo le foto delle
 * creazioni la domanda successiva è sempre la stessa — cosa si mangia — e
 * costringere a scorrere oltre altre tre sezioni per arrivarci era attrito
 * gratuito. Ora la presentazione finisce dove comincia il menù.
 *
 * Il menù non porta altrove: il pulsante lo apre QUI (vedi MenuReveal), quindi
 * l'unione non aggiunge un salto, lo toglie.
 *
 * Marchio piccolo, occhiello e titolo `primary`, poche righe e un pulsante solo.
 *
 * Componente app-local (3No-specifico) e presentazionale: testi e logo arrivano
 * come props, il join config+i18n resta in HomeContent.
 *
 * NB tipografia: il titolo usa `font-display` (Hanken Grotesk, il carattere dei
 * titoli di 3No), non un serif — 3No ha un'identità grottesca/pulita, non
 * serif. Se si vuole un vero serif editoriale qui, va introdotto un font
 * dedicato via next/font e applicato coerentemente alle altre sezioni.
 */
export function AboutSection({
  id,
  logo,
  eyebrow,
  title,
  paragraphs,
  disclosure
}: AboutSectionProps) {
  const headingId = `${id}-title`;

  return (
    <Section
      id={id}
      spacing="lg"
      aria-labelledby={headingId}
      /* Sezione volutamente più BASSA delle altre (~20-25% di padding verticale
         in meno rispetto a `lg`): è una presentazione breve, non deve occupare
         quanto le sezioni piene. Le classi py-* vincono su quelle di `lg` via
         twMerge (cn in Section). */
      className="scroll-mt-20 py-20 sm:py-28"
    >
      <Container width="md" className="flex flex-col items-center text-center">
        {/* Marchio piccolo, centrato. */}
        <div className="mb-8">{logo}</div>

        <p className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm">
          {eyebrow}
        </p>

        <Heading
          id={headingId}
          level={2}
          className="text-primary font-display mt-5 text-[clamp(30px,5vw,48px)] font-medium leading-tight"
        >
          {title}
        </Heading>

        <span className="bg-secondary mt-6 block h-px w-16" aria-hidden="true" />

        <div className="mt-7 max-w-2xl space-y-5">
          {paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className={
                index === 0
                  ? 'font-body text-foreground/85 text-lg leading-relaxed sm:text-xl'
                  : 'font-body text-foreground/85 text-base leading-relaxed sm:text-lg'
              }
            >
              {paragraph}
            </p>
          ))}
        </div>

        {/* `w-full`: il contenitore è `items-center`, e senza questo il pannello
            del menù si stringerebbe sul contenuto invece di prendere la colonna. */}
        <div className="mt-10 w-full">{disclosure}</div>
      </Container>
    </Section>
  );
}
