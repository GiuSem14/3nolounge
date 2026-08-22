import type {ReactNode} from 'react';
import Image from 'next/image';
import {Container, Heading, Section} from '@repo/ui';
import {
  aspectFor,
  CREATIONS_CELL_CLASS,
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
  /**
   * Griglia ALTERNATIVA (client, con effetti) iniettata dall'anteprima. Se
   * presente sostituisce la griglia statica; assente (sito pubblico) → griglia
   * statica senza JS/GSAP. È la stessa regola d'iniezione dei componenti client
   * (AnimateOnScroll, ImageCarousel): la sezione resta server e config-agnostica.
   */
  fxGrid?: ReactNode;
}

/*
 * "Le nostre creazioni": galleria dei piatti, foto grandi e poco testo, su fondo
 * CHIARO (background) per far risaltare gli scatti — l'azzurro resta accento
 * della sola sezione chef. Componente SERVER, presentazionale.
 *
 * Gli effetti sulle foto (reveal/zoom/parallax) sono un prototipo di anteprima:
 * arrivano via `fxGrid` iniettato, così il sito pubblico monta solo la griglia
 * statica (niente GSAP nel bundle pubblico).
 */
export function CreationsSection({
  id,
  eyebrow,
  title,
  intro,
  photos,
  fxGrid
}: CreationsSectionProps) {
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

        {fxGrid != null ? (
          fxGrid
        ) : (
          <ul className={`mt-12 list-none p-0 sm:mt-16 ${CREATIONS_GRID_CLASS}`}>
            {photos.map((photo, index) => (
              <li key={index} className={CREATIONS_ITEM_CLASS}>
                <figure className="m-0">
                  <div className={`${CREATIONS_CELL_CLASS} ${aspectFor(index)}`}>
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(min-width: 640px) 33vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                </figure>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </Section>
  );
}
