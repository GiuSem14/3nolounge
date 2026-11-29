import type {ComponentType, ReactNode} from 'react';
import {Container} from '../Container';
import {Heading} from '../Heading';
import type {RevealProps} from '../motion/types';
import {Section} from '../Section';
import {PhotoMosaic, type PhotoMosaicPhoto} from './PhotoMosaic';

export interface MosaicSectionProps {
  /**
   * id della sezione. Serve SEMPRE, anche quando la sezione non è bersaglio di
   * nav: da qui si deriva l'id del titolo, che etichetta la sezione
   * (`aria-labelledby`). Deve essere unico nella pagina.
   */
  id: string;
  /** Occhiello sopra il titolo (es. 'Gli spazi'). */
  eyebrow: ReactNode;
  /** Titolo della sezione. */
  title: ReactNode;
  /** Riga introduttiva breve sotto il filetto. Opzionale. */
  intro?: ReactNode;
  /** Foto del mosaico, già joinate (config + i18n) dall'app. */
  photos: readonly PhotoMosaicPhoto[];
  /** Larghezza della gabbia. Default 'md', come il mosaico di /menu. */
  width?: 'sm' | 'md' | 'lg' | 'xl';
  /**
   * Wrapper di animazione allo scroll (`AnimateOnScroll` da `@repo/ui/client`).
   * Stessa indirezione di `SplitSection`: questo resta un componente SERVER e
   * non si lega al bundle client. Assente = nessuna animazione.
   */
  reveal?: ComponentType<RevealProps>;
}

/**
 * Sezione "intestazione centrata + mosaico fotografico". Estratta perché il
 * pattern ricorre: il mosaico dei piatti in /menu e "Il locale" in home sono la
 * stessa cosa con foto diverse. Il mosaico vero resta `PhotoMosaic` — qui
 * sopra ci sono solo l'intestazione e il reveal.
 *
 * Nessuna foto (`photos` vuoto) → la sezione NON viene resa: un'intestazione
 * sospesa sul vuoto è peggio dell'assenza. È anche il motivo per cui l'app può
 * dichiarare la sezione in config prima di avere gli scatti.
 *
 * Il reveal avvolge l'intera sezione (intestazione + griglia) e non le singole
 * celle: le foto entrano come un blocco, coerente con SplitSection dove è la
 * colonna a scivolare, non i suoi paragrafi.
 *
 * NB: è il bersaglio di reveal più ALTO del sito (intestazione + 3 righe di
 * mosaico ≈ 1400px su desktop, contro i ~300-500px di una colonna di
 * SplitSection). `AnimateOnScroll` scatta a `threshold: 0.2`, cioè quando il 20%
 * dell'elemento è in vista: qui il margine resta ampio (servirebbe un elemento
 * alto ~4,5 volte il viewport perché non scatti mai), ma se un giorno il
 * mosaico crescesse molto, è questo il numero da guardare.
 */
export function MosaicSection({
  id,
  eyebrow,
  title,
  intro,
  photos,
  width = 'md',
  reveal: Reveal
}: MosaicSectionProps) {
  if (photos.length === 0) return null;

  const headingId = `${id}-title`;

  const body = (
    <Container width={width}>
      {/* Intestazione: stesso ritmo verticale di MenuGallery e ContactSection
          in modalità centrata (occhiello bordeaux → titolo → filetto → intro). */}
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

      <PhotoMosaic photos={photos} className="mt-12" />
    </Container>
  );

  return (
    <Section
      id={id}
      spacing="md"
      aria-labelledby={headingId}
      // scroll-mt: compensa l'header fisso quando si arriva dall'ancora.
      className="scroll-mt-20"
    >
      {Reveal ? <Reveal direction="up">{body}</Reveal> : body}
    </Section>
  );
}
