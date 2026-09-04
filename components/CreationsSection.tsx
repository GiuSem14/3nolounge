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
   * Oggi arrivano due cose diverse: dal sito pubblico `CreationsMosaic`, dalla
   * rotta di anteprima il commutatore che mette mosaico e spirale a confronto.
   * La sezione non conosce né l'uno né l'altro — è la stessa regola di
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
 * vive in `CreationsMosaic`, l'alternativa dove le pare, e questa sezione non
 * cambia né quando se ne aggiunge una né quando se ne toglie una.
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
