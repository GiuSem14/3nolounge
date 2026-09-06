import type {ReactNode} from 'react';
import {Container, Heading, Section} from '@repo/ui';

/**
 * Sezione "Cocktail": ritratti del barman a sinistra, drink a destra.
 *
 * Componente SERVER e puramente strutturale. Non sa cosa gli viene messo dentro:
 * riceve DUE SLOT, `carousel` e `grid`, e si limita a comporli.
 *
 * ⚠️ LA GRIGLIA È UNO SLOT, non un import.
 * È il punto che rende sostituibile la resa dei drink senza riscrivere niente:
 * HomeContent passa oggi `<CocktailGrid photos={...} />`, domani un componente
 * diverso con la stessa firma. Questa sezione, i suoi testi, la sua ancora e il
 * carosello restano identici.
 *
 * È l'ULTIMO slot di questo tipo rimasto: `CreationsSection` ne aveva uno
 * gemello (`fxGrid`), tolto quando anche il secondo prototipo che lo usava è
 * stato scartato. Qui lo slot resta perché ha un chiamante vero.
 *
 * LAYOUT
 * - da lg: due colonne. Sinistra il carosello dei ritratti a TUTTA ALTEZZA
 *   (`items-stretch` + `h-full`), destra la griglia. Le proporzioni sono 2/5 e
 *   3/5: il carosello è un verticale 2:3, la griglia ha bisogno di più larghezza
 *   per stare su tre colonne senza celle minuscole.
 * - sotto lg: colonna singola, carosello SOPRA e griglia SOTTO — l'ordine del
 *   DOM è già questo, quindi non serve nessun `order-*` e la lettura da
 *   tastiera/screen reader coincide con quella visiva.
 */
export interface CocktailSectionProps {
  id: string;
  eyebrow: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  /** Carosello dei ritratti (client, iniettato: la sezione resta server). */
  carousel: ReactNode;
  /** Resa dei drink. Sostituibile per intero — vedi il commento sopra. */
  grid: ReactNode;
  /**
   * Pulsante "Vedi i cocktail" + carta che si apre sotto, iniettati come slot.
   *
   * Stesso schema della presentazione (`AboutSection.disclosure`) e per lo
   * stesso motivo: il pannello ha uno stato e quindi è CLIENT, mentre questa
   * sezione resta SERVER. È anche lo stesso componente — `MenuReveal` — perché
   * la sua parte interattiva non ha mai saputo niente di cibo.
   *
   * Sta SOTTO le due colonne e non dentro una delle due: la carta riguarda
   * tutta la sezione, e in mezza colonna 28 righe di nome e prezzo diventano
   * una colonnina stretta accanto a un carosello.
   */
  disclosure?: ReactNode;
}

export function CocktailSection({
  id,
  eyebrow,
  title,
  intro,
  carousel,
  grid,
  disclosure
}: CocktailSectionProps) {
  const headingId = `${id}-title`;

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

        <div className="mt-12 grid grid-cols-1 items-stretch gap-6 sm:mt-16 lg:grid-cols-5 lg:gap-8">
          {/* Colonna ritratti. `min-h` su mobile perché il carosello è in
              posizione assoluta dentro una cornice `relative`: senza un'altezza
              minima la cornice collasserebbe a zero. Da lg l'altezza la detta la
              griglia accanto (items-stretch), e il verticale riempie. */}
          <div className="relative min-h-[420px] overflow-hidden rounded-xl sm:min-h-[520px] lg:col-span-2 lg:min-h-0">
            {carousel}
          </div>
          <div className="lg:col-span-3">{grid}</div>
        </div>

        {/* Pulsante centrato sotto le due colonne, con la carta che si apre
            lì. `flex-col` e non solo `text-center`: il pannello che si apre è
            un blocco, e centrarne il contenuto non lo centrerebbe. */}
        {disclosure != null ? (
          <div className="mt-12 flex flex-col items-center sm:mt-16">{disclosure}</div>
        ) : null}
      </Container>
    </Section>
  );
}
