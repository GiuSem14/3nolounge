import Image from 'next/image';
import type {ComponentType, ReactNode} from 'react';
import {cn} from '../cn';
import {Container} from '../Container';
import {Heading} from '../Heading';
import type {ImageCarouselLabels, ImageCarouselProps} from '../media/types';
import type {RevealProps} from '../motion/types';
import {Section} from '../Section';

/** Immagine affiancata al testo in una SplitSection. */
export interface SplitSectionImage {
  /** Sorgente (già ottimizzata; le varianti responsive le genera next/image). */
  src: string;
  /** Alt descrittivo. Se l'immagine è puramente decorativa passare ''. */
  alt: string;
}

export interface SplitSectionProps {
  /** id ancora della sezione — bersaglio dei link di navigazione. */
  id: string;
  /** Occhiello sopra il titolo (es. 'La nostra storia'). */
  eyebrow: ReactNode;
  /** Titolo della sezione. */
  title: ReactNode;
  /** Paragrafi del corpo, nell'ordine di lettura. Il primo è trattato come "lead". */
  paragraphs: readonly ReactNode[];
  /**
   * Immagine singola affiancata al testo. Alternativa a `images` (carosello):
   * se sono presenti sia `images` (con `carousel`) sia `image`, vince il
   * carosello. Resta il caso d'uso di base (retrocompatibile).
   */
  image?: SplitSectionImage;
  /**
   * Elenco di immagini per un carosello, in alternativa a `image` singola. Ha
   * effetto solo se viene passato anche il componente `carousel` (iniettato per
   * non legare questo componente SERVER al bundle client — stesso pattern di
   * `reveal`). Con una sola immagine il carosello non mostra i controlli.
   */
  images?: readonly SplitSectionImage[];
  /**
   * Componente carosello (tipicamente `ImageCarousel` da `@repo/ui/client`),
   * iniettato come prop. Reso solo quando è presente anche `images`. Server-safe:
   * questo componente non importa il bundle client.
   */
  carousel?: ComponentType<ImageCarouselProps>;
  /** Etichette accessibili (i18n) inoltrate al carosello. */
  carouselLabels?: ImageCarouselLabels;
  /**
   * Lato dell'immagine su desktop. Default 'end' (destra): il testo apre a
   * sinistra, in linea col flusso di lettura. Su mobile l'immagine sta SEMPRE
   * sotto il testo, così titolo e occhiello restano il primo elemento (a11y/SEO).
   */
  imageSide?: 'start' | 'end';
  /**
   * Wrapper opzionale di animazione allo scroll per le due colonne. Quando
   * passato (tipicamente `AnimateOnScroll` da `@repo/ui/client`), il testo entra
   * da sinistra e l'immagine da destra. Iniettato come prop per non legare questo
   * componente SERVER al bundle client; se assente le colonne sono statiche.
   */
  reveal?: ComponentType<RevealProps>;
  /**
   * Schema cromatico del testo, per adattarsi al fondale della sezione:
   * - 'light' (default): testo scuro su fondo chiaro — occhiello `primary`,
   *   titolo/corpo `foreground`. È il caso di Al Fogher e delle sezioni chiare.
   * - 'dark': testo chiaro su fondo scuro/saturo (3No, "Lo chef" sul teal-mare) —
   *   occhiello sabbia, titolo/corpo near-white. Contrasto AA verificato sul
   *   token `--color-sea`. Il componente NON impone il fondo: lo mette il wrapper
   *   che lo ospita (es. `bg-sea`); qui si adegua solo il colore del testo.
   */
  tone?: 'light' | 'dark';
}

/**
 * Sezione editoriale "testo + immagine" affiancati: lo stampo delle sezioni
 * narrative del sito (storia, cucina, cantina, eventi…). Componente SERVER,
 * presentazionale e i18n-agnostico: occhiello, titolo, paragrafi e immagine
 * arrivano come props (l'app fa il join config + traduzioni).
 *
 * Ritmo verticale: occhiello → titolo → filetto → corpo, con scala di
 * spaziatura coerente; il primo paragrafo è un "lead" leggermente più grande.
 * Tipografia del tema: occhiello in `font-ui` maiuscoletto, titolo in
 * `font-display`, corpo in `font-body`.
 */
export function SplitSection({
  id,
  eyebrow,
  title,
  paragraphs,
  image,
  images,
  carousel: Carousel,
  carouselLabels,
  imageSide = 'end',
  reveal: Reveal,
  tone = 'light'
}: SplitSectionProps) {
  const headingId = `${id}-title`;
  const imageFirstOnDesktop = imageSide === 'start';
  const onDark = tone === 'dark';

  // Colori del testo per schema cromatico. Su 'dark' (fondale teal-mare) tutto
  // passa al chiaro con l'occhiello sabbia; contrasti AA verificati.
  const eyebrowClassName = onDark ? 'text-secondary' : 'text-primary';
  const titleClassName = onDark ? 'text-background' : 'text-foreground';
  const bodyClassName = onDark ? 'text-background/90' : 'text-foreground/85';

  // Carosello solo se ci sono immagini E il componente iniettato. Altrimenti si
  // ricade sull'immagine singola (retrocompatibile).
  const useCarousel = Boolean(Carousel && images && images.length > 0);

  // Classi a livello di cella-griglia (ordine su desktop): stanno sull'elemento
  // che è figlio diretto della griglia, cioè il wrapper `Reveal` quando presente.
  const textColClassName = cn('max-w-xl', imageFirstOnDesktop && 'lg:order-2');
  const figureColClassName = cn('relative m-0', imageFirstOnDesktop && 'lg:order-1');

  // Direzione del reveal legata al LATO reale della colonna su desktop: ogni
  // colonna scivola verso il centro dal proprio bordo (non attraversa la pagina),
  // per qualsiasi `imageSide`. Con imageSide='end' (immagine a destra): testo da
  // sinistra, immagine da destra; con imageSide='start' è l'inverso.
  const textDirection = imageFirstOnDesktop ? 'right' : 'left';
  const imageDirection = imageFirstOnDesktop ? 'left' : 'right';

  // Contenuto delle colonne, indipendente dall'elemento contenitore: così può
  // essere reso sia in un contenitore statico sia dentro `Reveal`.
  const textContent = (
    <>
      <p
        className={cn(
          'font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm',
          eyebrowClassName
        )}
      >
        {eyebrow}
      </p>

      <Heading id={headingId} level={2} className={cn('mt-5 font-medium', titleClassName)}>
        {title}
      </Heading>

      {/* Filetto in ottone: firma discreta del tema Focolare. */}
      <span className="bg-secondary mt-6 block h-px w-16" aria-hidden="true" />

      <div className="mt-8 space-y-5">
        {paragraphs.map((paragraph, index) => (
          <p
            key={index}
            className={cn(
              'font-body leading-relaxed',
              bodyClassName,
              index === 0 ? 'text-lg sm:text-xl' : 'text-base sm:text-lg'
            )}
          >
            {paragraph}
          </p>
        ))}
      </div>
    </>
  );

  // Cornice calda e discreta (ring ottone + ombra). Dentro: carosello se
  // disponibile, altrimenti immagine singola. Il carosello riempie la cornice
  // (absolute inset-0), l'ingombro 4:5 lo dà la cornice stessa.
  const imageContent = (
    <div className="ring-border/60 shadow-surface-dark/15 relative aspect-[4/5] overflow-hidden rounded-lg shadow-xl ring-1">
      {useCarousel && Carousel && images ? (
        <Carousel
          images={images}
          labels={carouselLabels}
          sizes="(min-width: 1024px) 42vw, 100vw"
          className="absolute inset-0"
        />
      ) : image ? (
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(min-width: 1024px) 42vw, 100vw"
          className="object-cover"
        />
      ) : null}
    </div>
  );

  return (
    <Section id={id} spacing="lg" aria-labelledby={headingId} className="scroll-mt-20">
      <Container width="xl">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16 xl:gap-24">
          {/* Colonna testo: entra dal proprio lato quando `reveal` è passato. */}
          {Reveal ? (
            <Reveal direction={textDirection} className={textColClassName}>
              {textContent}
            </Reveal>
          ) : (
            <div className={textColClassName}>{textContent}</div>
          )}

          {/* Colonna immagine: entra dal proprio lato quando `reveal` è passato. */}
          {Reveal ? (
            <Reveal direction={imageDirection} className={figureColClassName}>
              {imageContent}
            </Reveal>
          ) : (
            <figure className={figureColClassName}>{imageContent}</figure>
          )}
        </div>
      </Container>
    </Section>
  );
}
