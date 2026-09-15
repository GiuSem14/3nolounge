import type {ReactNode} from 'react';
import {Container, Heading, Section} from '@repo/ui';

export type {CreationPhoto} from '@/components/creations-shared';

export interface CreationsSectionProps {
  id: string;
  eyebrow: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  /**
   * La galleria, iniettata come SLOT. Obbligatoria: la sezione è la cornice
   * (titolo, occhiello, filetto), il contenuto lo mette chi la monta.
   *
   * Oggi arriva una cosa sola, `CreationsMosaic`: la spirale e il commutatore
   * che la metteva a confronto col mosaico sono stati rimossi quando il cliente
   * ha scelto (15/09/2026). Lo slot resta comunque uno slot — la sezione non ha
   * mai saputo cosa ci passa dentro, ed è la stessa regola di
   * `CocktailSection.grid`.
   */
  grid: ReactNode;
}

/*
 * "Le nostre creazioni": galleria dei piatti, foto grandi e poco testo, su fondo
 * CHIARO (background) per far risaltare gli scatti — l'azzurro resta accento
 * della sola sezione chef. Componente SERVER, presentazionale, senza JS proprio.
 *
 * LA GALLERIA È UNO SLOT, non un import. Questa sezione ha avuto tre contenuti
 * diversi — mosaico statico, griglia animata in GSAP, spirale — e finché li
 * teneva dentro, ogni cambio la riscriveva. Ora è solo la cornice: il mosaico
 * vive in `CreationsMosaic`, e questa sezione non cambia né quando se ne
 * aggiunge una né quando se ne toglie una. La prova è che togliendo la spirale
 * (15/09/2026) questo file è cambiato solo nei commenti.
 */
export function CreationsSection({id, eyebrow, title, intro, grid}: CreationsSectionProps) {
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

        {grid}
      </Container>
    </Section>
  );
}
