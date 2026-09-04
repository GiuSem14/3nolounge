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
  /** Poster/fallback e sorgenti del video. */
  poster: string;
  alt: string;
  sources: readonly HeroVideoSource[];
  /** Onda di transizione in fondo (colore come classe testo). */
  wave?: {colorClassName: string};
}

/*
 * Hero SPLIT — diviso ESATTAMENTE a metà.
 *
 *  DESKTOP (≥lg): due colonne affiancate (flex-row), 50% / 50%, a 100vh.
 *   - SINISTRA: fascia `primary` (teal) coi testi CHIARI (AA), centrati.
 *   - DESTRA: il VIDEO 9:16 in `object-contain` + un lieve scale uniforme
 *     (compromesso): allarga il video nella metà — margini teal ai lati più
 *     stretti — con un taglio LIEVE sopra/sotto e SENZA deformazione (vedi
 *     HeroVideoMedia). L'hero resta a 100vh.
 *  MOBILE (<lg): colonna singola (flex-col) — video 9:16 SOPRA (cover), testi SOTTO.
 *
 * L'ordine flex si inverte tra mobile e desktop (video order-1/testi order-2 su
 * mobile → testi order-1/video order-2 su desktop). Onda in fondo, z-20.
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
    <section className="bg-primary relative w-full overflow-hidden lg:h-screen lg:min-h-[600px]">
      <div className="flex flex-col lg:h-full lg:flex-row">
        {/* TESTI — sotto su mobile (teal pieno), a sinistra su desktop (metà
            ESATTA 50%). Centrati verticalmente; su desktop la colonna riempie
            l'altezza dell'hero (100vh). */}
        <div className="bg-primary text-primary-foreground order-2 flex w-full flex-col items-center justify-center gap-6 px-6 py-16 text-center lg:order-1 lg:w-1/2 lg:items-start lg:px-14 lg:py-0 lg:text-left">
          <div className="motion-safe:rt-hero-lockup">{logo}</div>

          <h1 className="motion-safe:rt-hero-tagline font-display text-[clamp(30px,4.5vw,52px)] font-medium leading-tight">
            {claim}
          </h1>

          {locationLine != null ? (
            <p className="motion-safe:rt-hero-location text-primary-foreground/90 font-ui text-[12px] font-medium uppercase tracking-[0.28em] sm:text-[13px]">
              {locationLine}
            </p>
          ) : null}

          <div className="motion-safe:rt-hero-ctas mt-2 flex w-full flex-col items-stretch justify-center gap-4 sm:w-auto sm:flex-row sm:items-center lg:justify-start">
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

        {/* VIDEO — in cima su mobile (blocco 9:16, cover), a destra su desktop
            (metà esatta 50%). Su desktop la colonna riempie l'altezza dell'hero
            (100vh, `lg:h-full`) e il video (contain + lieve scale) la occupa
            quasi tutta: margini teal (`bg-primary`) stretti ai lati, taglio lieve
            sopra/sotto. `overflow-hidden` ritaglia l'eccedenza dello scale. */}
        <div className="bg-primary relative order-1 aspect-[9/16] w-full overflow-hidden lg:order-2 lg:aspect-auto lg:h-full lg:w-1/2">
          <HeroVideoMedia poster={poster} alt={alt} sources={sources} />
        </div>
      </div>

      {/* Onda di transizione verso la sezione seguente, a tutta larghezza, SOPRA
          tutto (z-20) così resta visibile anche sopra la fascia testi. */}
      {wave != null ? (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 bottom-0 z-20 ${wave.colorClassName}`}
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
          {/*
            FILETTO DI CHIUSURA — è quello che toglie la linea scura sotto l'hero.
            L'ultima riga di pixel dell'SVG cade su un bordo FRAZIONARIO (misurato
            su iPhone 375px: la sezione finisce a 1164,51px) e viene antialiasata:
            resta semitrasparente, e da sotto affiora il fondale teal della
            sezione, che su bianco si legge come un filetto scuro a tutta
            larghezza. Non è un `border` — verificato: nell'hero non esiste NESSUN
            bordo scuro né sfondo scuro.
            Questa striscia ridipinge le ultime due righe in tinta piena
            (`bg-current` = lo stesso colore dell'onda). `-mt-px` la fa
            sovrapporre di un pixel all'SVG, così non si crea una seconda
            giunzione. Non si può invece far debordare l'SVG oltre la sezione:
            il contenitore ha `overflow-hidden`, che serve al ritaglio dello
            scale del video su desktop.
          */}
          <span className="-mt-px block h-[2px] w-full bg-current" />
        </div>
      ) : null}
    </section>
  );
}
