import Image from 'next/image';
import type {ReactNode} from 'react';
import {cn} from '../cn';

/** Un CTA dell'Hero: destinazione (ancora) + etichetta GIÀ localizzata. */
export interface HeroCta {
  href: string;
  label: string;
}

export interface HeroProps {
  /** Sorgente dell'immagine full-bleed (elemento LCP della pagina). */
  imageSrc: string;
  /**
   * Slot media ALTERNATIVO all'immagine di sfondo (opzionale). Se presente,
   * sostituisce l'`<Image>` full-bleed — tipicamente un video di sfondo client
   * (che gestisce da sé autoplay/poster/`prefers-reduced-motion`). Deve riempire
   * la scatola: `absolute inset-0 h-full w-full object-cover`. Overlay, onda e
   * contenuto restano invariati (stessa scatola). Iniettato come ReactNode così
   * l'Hero resta un componente SERVER e non trascina il bundle client (stesso
   * pattern di `reveal`/`carousel`). Assente = immagine (default).
   */
  video?: ReactNode;
  /** Alt dell'immagine di sfondo. Default '' (decorativa). */
  imageAlt?: string;
  /**
   * Classi Tailwind di `object-position` per calibrare il crop dell'immagine
   * (foto verticali/orizzontali croppano diversamente tra mobile e desktop).
   * Default tarato sulla foto verticale della sala: su mobile la foto entra
   * quasi intera (crop laterale), su desktop resta il crop centrale che tiene
   * insieme mosaico + tavolo.
   */
  imagePosition?: string;
  /**
   * Lockup principale come TESTO (nome del brand nel font display). Usato quando
   * `titleImage` è assente. Resta l'accessible name dell'h1.
   */
  title: ReactNode;
  /**
   * Lockup come IMMAGINE (wordmark SVG) al posto del testo. Quando presente, l'h1
   * mostra questa immagine invece di `title`; `title` diventa l'alt/accessible
   * name. Serve dove il marchio ha una tipografia propria che un font generico
   * non riproduce (3No: Bodoni del logo).
   */
  titleImage?: {src: string; width: number; height: number};
  /**
   * Classi extra sul titolo TESTO (h1), per adattare la tipografia al brand.
   * Merge via tailwind-merge, quindi possono sovrascrivere i default — es.
   * `not-italic font-medium` per un titolo dritto/500 (Al Fogher, per avvicinarlo
   * al logo). Default: il trattamento corsivo del componente.
   */
  titleClassName?: string;
  /** Riga sotto il titolo — es. 'Piazza Armerina · 1992'. Omessa se assente. */
  locationLine?: ReactNode;
  /** Frase evocativa localizzata. Omessa se assente. */
  tagline?: ReactNode;
  /** CTA primario (bottone pieno). */
  primaryCta: HeroCta;
  /** CTA secondario (ghost). */
  secondaryCta: HeroCta;
  /**
   * Intensità dell'overlay di leggibilità.
   * - 'soft' (default): un gradiente dal basso + firma bordeaux, tarato sulla
   *   foto della sala di Al Fogher, che regge il testo già da sé.
   * - 'strong': velo uniforme + gradiente verticale più denso e alto + rinforzo
   *   basso-sinistra, per foto luminose dove il testo cade su zone chiare
   *   (3No: piatto sul mare, acqua scintillante).
   */
  overlay?: 'soft' | 'strong';
  /**
   * Onda di transizione in fondo all'hero (opzionale). Una curva morbida, dello
   * stesso colore del fondale della sezione che segue, che "risale" sulla foto e
   * salda hero e sezione successiva senza uno stacco netto. È OPT-IN: senza
   * questo prop l'hero resta a taglio pieno (Al Fogher non la usa).
   *
   * `colorClassName` è una classe di COLORE TESTO Tailwind (es. 'text-background'):
   * l'onda dipinge con `currentColor`, così il colore resta legato ai token del
   * tema. Deve combaciare col fondale della sezione sotto, o lo stacco si vede.
   */
  wave?: {colorClassName: string};
}

/**
 * Hero della Home. Immagine full-bleed con overlay scuro/bordeaux per la
 * leggibilità, lockup tipografico centrale e due CTA. Componente SERVER,
 * presentazionale e config-agnostico: ogni testo/URL arriva come prop (l'app
 * fa il join config + i18n). Le animazioni d'ingresso sono solo CSS (utility
 * `rt-hero-*` da @repo/config-tailwind/animations.css, applicate col variant
 * `motion-safe:`), orchestrate in sequenza.
 */
export function Hero({
  imageSrc,
  video,
  imageAlt = '',
  imagePosition = 'object-[50%_50%] lg:object-[50%_45%]',
  title,
  titleImage,
  titleClassName,
  locationLine,
  tagline,
  primaryCta,
  secondaryCta,
  overlay = 'soft',
  wave
}: HeroProps) {
  return (
    <section className="relative flex h-screen min-h-[600px] w-full items-end overflow-hidden">
      {/* Sfondo full-bleed (elemento LCP). Slot media: se l'app inietta `video`
          (video di sfondo client), vince sull'immagine — la scatola è la stessa,
          overlay e contenuto non cambiano. Altrimenti l'`<Image>` di default. */}
      {video != null ? (
        video
      ) : (
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority
          sizes="100vw"
          className={`object-cover ${imagePosition}`}
        />
      )}

      {overlay === 'strong' ? (
        <>
          {/*
            Overlay RINFORZATO (3No). La foto è un piatto sul mare: acqua
            scintillante ovunque, il testo bianco casca su zone luminose. Tre
            strati calibrati sui pixel reali (contrasto AA verificato):
            1. velo uniforme leggero, stacca il testo anche a metà altezza;
            2. gradiente verticale denso e alto (fino al 62% dal basso), copre
               anche il wordmark che sta in alto nel blocco;
            3. rinforzo radiale basso-sinistra, dove il testo si annida, senza
               spegnere il piatto (centro-destra) che resta ben visibile.
          */}
          <div className="bg-surface-dark/10 absolute inset-0" aria-hidden="true" />
          <div
            className="bg-linear-to-t from-surface-dark/82 via-surface-dark/45 via-40% to-transparent to-62% absolute inset-0"
            aria-hidden="true"
          />
          <div
            className="bg-radial-[at_26%_82%] from-surface-dark/74 via-surface-dark/30 via-45% to-transparent to-80% absolute inset-0"
            aria-hidden="true"
          />
        </>
      ) : (
        <>
          {/*
            Overlay SOFT (default, Al Fogher). Un solo gradiente dal basso: scuro
            alla base (dove atterrano titolo e CTA, sulla fascia sedie/pavimento)
            che sfuma a trasparente entro il 50% dell'altezza — la metà alta
            (mosaico, credenza, arco) resta pulita. La foto è protagonista.
          */}
          <div
            className="bg-linear-to-t from-surface-dark/85 via-surface-dark/35 via-22% to-transparent to-50% absolute inset-0"
            aria-hidden="true"
          />
          {/* Tinta bordeaux del tema Focolare, firma, non velo. */}
          <div
            className="bg-radial-[at_25%_92%] from-primary/20 to-transparent to-55% absolute inset-0"
            aria-hidden="true"
          />
        </>
      )}

      {/* Onda di transizione verso la sezione sotto (opt-in). Sta SOPRA gli
          overlay ma SOTTO il contenuto (z-10), e bassa abbastanza da non toccare
          i CTA in basso: dipinge con `currentColor` (colore dai token del tema),
          preserveAspectRatio="none" per stirarsi a qualsiasi larghezza. */}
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

      {/* Contenuto: ancorato in basso a sinistra, allineato a sinistra con
          margine generoso — atterra sulla fascia bassa più scura e uniforme.
          Con l'onda attiva, il padding basso cresce di ~3rem così i CTA restano
          sopra la cresta a ogni dimensione (l'onda è alta fino a 60px). */}
      <div
        className={`relative z-10 flex w-full max-w-3xl flex-col items-start px-6 text-left sm:px-10 lg:px-16 ${
          wave != null
            ? 'pb-[calc(10vh+3rem)] sm:pb-[calc(12vh+3rem)]'
            : 'pb-[10vh] sm:pb-[12vh]'
        }`}
      >
        {titleImage != null ? (
          // Wordmark come immagine. L'h1 resta il titolo della pagina: l'alt
          // porta il nome del brand (accessible name). Altezza responsiva,
          // grande ma non invadente; leggibile sul gradiente rinforzato.
          <h1 className="motion-safe:rt-hero-lockup m-0 leading-none">
            <Image
              src={titleImage.src}
              alt={typeof title === 'string' ? title : ''}
              width={titleImage.width}
              height={titleImage.height}
              priority
              className="h-[clamp(52px,8vw,104px)] w-auto"
            />
          </h1>
        ) : (
          <h1
            className={cn(
              'motion-safe:rt-hero-lockup text-background font-display text-[clamp(56px,10vw,150px)] italic leading-[0.95]',
              titleClassName
            )}
          >
            {title}
          </h1>
        )}

        {/* Linea sottile in ottone/terracotta. */}
        <span className="motion-safe:rt-hero-rule bg-accent mt-6 block h-px w-20" aria-hidden="true" />

        {locationLine != null ? (
          <p className="motion-safe:rt-hero-location text-background/85 font-ui mt-6 text-[12px] font-medium uppercase tracking-[0.28em] sm:text-[14px]">
            {locationLine}
          </p>
        ) : null}

        {tagline != null ? (
          <p className="motion-safe:rt-hero-tagline text-background/90 font-display mt-7 max-w-[600px] text-[clamp(20px,3vw,28px)] leading-snug">
            {tagline}
          </p>
        ) : null}

        <div className="motion-safe:rt-hero-ctas mt-10 flex w-full flex-col items-stretch justify-start gap-4 sm:w-auto sm:flex-row sm:items-center">
          {/* CTA primario: bottone pieno bordeaux. */}
          <a
            href={primaryCta.href}
            className="bg-primary text-primary-foreground font-ui hover:bg-primary/90 focus-visible:ring-accent focus-visible:ring-offset-surface-dark inline-flex min-h-[52px] w-full max-w-xs items-center justify-center rounded-full px-8 text-[13px] font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:w-auto"
          >
            {primaryCta.label}
          </a>

          {/* CTA secondario: ghost con bordo chiaro sopra l'immagine. */}
          <a
            href={secondaryCta.href}
            className="border-background/40 text-background font-ui hover:bg-background/10 focus-visible:ring-accent focus-visible:ring-offset-surface-dark inline-flex min-h-[52px] w-full max-w-xs items-center justify-center rounded-full border px-8 text-[13px] font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 sm:w-auto"
          >
            {secondaryCta.label}
          </a>
        </div>
      </div>
    </section>
  );
}
