import type {ReactNode} from 'react';
import {HeroVideoMedia, type HeroVideoSource} from '@/components/HeroVideoMedia';

/** Un CTA dell'hero: destinazione (ancora) + etichetta localizzata. */
interface HeroSplitCta {
  href: string;
  label: ReactNode;
}

export interface HeroSplitProps {
  /** Wordmark chiaro (slot: l'app passa l'<Image> di 3no-logo-chiaro.svg). */
  logo: ReactNode;
  /** Claim — es. "Il mare, in tavola". */
  claim: ReactNode;
  /** Riga località — es. "Donnalucata — Zafran Boutique Hotel". */
  locationLine: ReactNode;
  /** CTA primario: apre il form ('#prenota'). */
  reserveCta: HeroSplitCta;
  /** CTA secondario: ancora '#menu'. */
  menuCta: HeroSplitCta;
  /** Poster/fallback e sorgenti del video (blur-hero). */
  poster: string;
  alt: string;
  sources: readonly HeroVideoSource[];
  /** Onda di transizione in fondo (colore come classe testo). */
  wave?: {colorClassName: string};
}

/*
 * Hero SPLIT: testo a sinistra su fascia teal (primary), blur-hero a destra.
 *
 *  DESKTOP (≥lg): due colonne a 100vh.
 *   - sinistra ~50%: fascia `primary` (#1b6e86, come il bottone Prenota) con i
 *     testi CHIARI (primary-foreground) centrati; contrasto AA verificato.
 *   - destra ~50%: il blur-hero (video contain centrato + fondo sfocato dello
 *     stesso video), confinato nella metà.
 *  MOBILE (<lg): colonna singola — il video (9:16, cover pieno, niente fondo
 *   sfocato perché il contenitore è già 9:16) SOPRA, poi la fascia teal coi testi
 *   SOTTO. Testo su fondo pieno = massima leggibilità.
 *
 * L'ordine flex inverte tra mobile e desktop: media order-1 in cima su mobile,
 * order-2 a destra su desktop; teal order-2 sotto su mobile, order-1 a sinistra
 * su desktop. L'onda in fondo attraversa tutta la larghezza.
 */
export function HeroSplit({
  logo,
  claim,
  locationLine,
  reserveCta,
  menuCta,
  poster,
  alt,
  sources,
  wave
}: HeroSplitProps) {
  return (
    <section className="bg-surface-dark relative w-full overflow-hidden lg:h-screen lg:min-h-[600px]">
      <div className="flex h-full flex-col lg:flex-row">
        {/* FASCIA TEAL coi testi — sotto su mobile, a sinistra su desktop. */}
        <div className="bg-primary text-primary-foreground order-2 flex w-full flex-col items-center justify-center gap-6 px-6 py-16 text-center lg:order-1 lg:h-full lg:w-1/2 lg:px-12 lg:py-0">
          {/* Wordmark chiaro. */}
          <div className="motion-safe:rt-hero-lockup">{logo}</div>

          <h1 className="motion-safe:rt-hero-tagline font-display text-[clamp(30px,4.5vw,52px)] font-medium leading-tight">
            {claim}
          </h1>

          {locationLine != null ? (
            <p className="motion-safe:rt-hero-location text-primary-foreground/90 font-ui text-[12px] font-medium uppercase tracking-[0.28em] sm:text-[13px]">
              {locationLine}
            </p>
          ) : null}

          <div className="motion-safe:rt-hero-ctas mt-2 flex w-full flex-col items-stretch justify-center gap-4 sm:w-auto sm:flex-row sm:items-center">
            {/* Primario: bianco su teal (contrasto forte), apre il form. */}
            <a
              href={reserveCta.href}
              className="bg-background text-primary font-ui hover:bg-background/90 focus-visible:ring-background focus-visible:ring-offset-primary inline-flex min-h-[52px] items-center justify-center rounded-full px-8 text-[13px] font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            >
              {reserveCta.label}
            </a>
            {/* Secondario: ghost chiaro. */}
            <a
              href={menuCta.href}
              className="border-primary-foreground/50 text-primary-foreground font-ui hover:bg-primary-foreground/10 focus-visible:ring-background focus-visible:ring-offset-primary inline-flex min-h-[52px] items-center justify-center rounded-full border px-8 text-[13px] font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
            >
              {menuCta.label}
            </a>
          </div>
        </div>

        {/* BLUR-HERO — in cima su mobile (contenitore 9:16), a destra su desktop
            (metà, altezza piena). `relative` perché i video dentro sono absolute. */}
        <div className="bg-surface-dark relative order-1 aspect-[9/16] w-full overflow-hidden lg:order-2 lg:aspect-auto lg:h-full lg:w-1/2">
          <HeroVideoMedia poster={poster} alt={alt} sources={sources} />
        </div>
      </div>

      {/* Onda di transizione verso Chi siamo, a tutta larghezza. */}
      {wave != null ? (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-[1] ${wave.colorClassName}`}
        >
          <svg
            viewBox="0 0 1440 80"
            preserveAspectRatio="none"
            className="block h-[clamp(32px,4.5vw,60px)] w-full"
          >
            <path
              fill="currentColor"
              d="M0,44 C240,80 480,80 720,54 C960,28 1200,28 1440,50 L1440,80 L0,80 Z"
            />
          </svg>
        </div>
      ) : null}
    </section>
  );
}
