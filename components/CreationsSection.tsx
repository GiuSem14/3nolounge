import type {ReactNode} from 'react';
import Image from 'next/image';
import {Container, Heading, Section} from '@repo/ui';
import {
  aspectFor,
  CREATIONS_CELL_CLASS,
  CREATIONS_CELL_SIZES,
  CREATIONS_GRID_CLASS,
  CREATIONS_ITEM_CLASS,
  type CreationPhoto
} from '@/components/creations-shared';

export type {CreationPhoto} from '@/components/creations-shared';

export interface CreationsSectionProps {
  id: string;
  eyebrow: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  photos: readonly CreationPhoto[];
}

/*
 * "Le nostre creazioni": galleria dei piatti, foto grandi e poco testo, su fondo
 * CHIARO (background) per far risaltare gli scatti — l'azzurro resta accento
 * della sola sezione chef. Componente SERVER, presentazionale, senza JS.
 *
 * C'era uno slot `fxGrid` che permetteva di scavalcare il mosaico con una resa
 * alternativa lato client: prima una griglia animata in GSAP, poi la spirale
 * provata su branch. Nessuna delle due è rimasta, e uno slot senza chiamanti è
 * solo un ramo morto. Se ne servisse un'altra, il modello da riusare è quello
 * VIVO di `CocktailSection`, che riceve la griglia come slot obbligatorio.
 */
export function CreationsSection({id, eyebrow, title, intro, photos}: CreationsSectionProps) {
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

        <ul className={`mt-12 list-none p-0 sm:mt-16 ${CREATIONS_GRID_CLASS}`}>
          {photos.map((photo, index) => (
            <li key={index} className={CREATIONS_ITEM_CLASS}>
              <figure className="m-0">
                <div className={`${CREATIONS_CELL_CLASS} ${aspectFor(index)}`}>
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes={CREATIONS_CELL_SIZES}
                    className="object-cover"
                  />
                </div>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
