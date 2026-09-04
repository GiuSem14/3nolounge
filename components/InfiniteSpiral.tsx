'use client';

import {useEffect, useMemo, useRef, useState} from 'react';
import Image from 'next/image';

/**
 * Spirale infinita di immagini. Montata SOLO nella rotta di anteprima, come
 * alternativa al mosaico nel commutatore delle varianti — vedi
 * components/anteprima/VariantSwitcher.tsx.
 *
 * Adattato da `InfiniteSpiral` di React Bits (https://reactbits.dev,
 * DavidHDev/react-bits), licenza **MIT + Commons Clause**, © 2026 David Haz.
 *
 * → COPYRIGHT E TESTO DELLE LICENZE: /THIRD-PARTY-NOTICES.md in root.
 *
 * Le licenze impongono di includere copyright e testo in "all copies or
 * substantial portions", e questo file è una porzione sostanziale: la logica
 * dell'elica (offset, angolo, profondità, dissolvenza dei bordi) è quella
 * originale. L'obbligo è assolto dal file di notices, che va tenuto insieme a
 * questo: se un domani il componente viene rimosso, si rimuove anche la sua
 * voce là; se resta, il file di notices non si tocca.
 *
 * ⚠️ QUESTO FILE NON PUÒ ANDARE IN packages/ui. La Commons Clause vieta di
 * "vendere" il software, e nella sua definizione rientra il fornire a terzi un
 * prodotto il cui valore derivi in modo sostanziale dalla funzionalità del
 * software. Una libreria di componenti condivisa è la forma che più si avvicina
 * a quel divieto; dentro l'applicazione, invece, il componente è una parte di
 * un sito. Il vincolo è ripetuto in THIRD-PARTY-NOTICES.md perché è l'unica
 * cosa di questo file che non si può dedurre leggendolo.
 *
 * ── COSA È STATO CAMBIATO RISPETTO ALL'ORIGINALE ──────────────────────────
 *
 * 1. TIPI. Portato a TypeScript, props tipizzate, nessun `any`.
 *
 * 2. `next/image` AL POSTO DI `<img>`. L'originale serve il file pieno a una
 *    card da ~100px: qui sono WebP da 1400px, cioè ~180 KB per mostrarne 25.
 *    Con next/image arrivano srcset e AVIF/WebP dimensionati. È sicuro dal
 *    punto di vista geometrico perché il componente misura SOLO la radice
 *    (`root.getBoundingClientRect()`): i ref delle card servono a scrivere
 *    trasformazioni, non a leggere misure, quindi il markup interno non entra
 *    in nessun calcolo.
 *
 * 3. NIENTE `loading="eager"`. L'originale carica le prime sei foto a
 *    prescindere da dove sia la sezione. Qui tutte le immagini sono `lazy` e —
 *    soprattutto — NON VENGONO MONTATE finché la spirale non è entrata davvero
 *    nel viewport almeno una volta (`hasBeenVisible`). Serve perché le card
 *    sono tutte in `position:absolute` nello stesso punto: sono alla stessa
 *    distanza dal viewport, quindi o restano tutte fuori dalla soglia di lazy
 *    del browser o ci entrano tutte insieme. È lo stesso motivo per cui il
 *    carosello dello chef scaricava tredici foto per mostrarne una.
 *
 * 4. NIENTE CSS SEPARATO. Le classi statiche dell'originale sono diventate
 *    utility Tailwind con i token del tema (convenzione del repo: niente file
 *    CSS per componente). I colori cablati — bordo bianco 24%, fondo bianco 8%,
 *    ombra viola `rgb(8 6 18)` — erano pensati per un fondo scuro; qui la
 *    sezione è su fondo chiaro, quindi bordo e fondo sono gli stessi del
 *    mosaico che la spirale sostituisce (`ring-border/60`, `bg-surface-dark/5`)
 *    e l'ombra è sul blu notte del tema.
 *
 * 5. RIMOSSO IL SUPPORTO `href`/`target`/`label`. L'originale rende la card
 *    come `<a>` se l'item ha un href. Qui nessuna foto è cliccabile, e un
 *    elemento polimorfo con ref tipizzato costa più di quanto renda. Se un
 *    domani le card dovranno linkare, si rimette.
 *
 * 6. `aria-label` COME PROP. Era la stringa inglese "Infinite spiral gallery"
 *    cablata nel markup; ora arriva dall'i18n come tutto il resto.
 *
 * 7. rAF CHE NON LAVORA A VUOTO. Il ciclo dell'originale ricalcola le
 *    trasformazioni di tutte le card a ogni frame anche a sezione fuori
 *    schermo. Qui, se la spirale non è visibile ed è ferma, il ciclo continua
 *    (serve a riprendere subito) ma salta il lavoro per-card.
 */

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const modulo = (value: number, divisor: number) => ((value % divisor) + divisor) % divisor;
const smoothstep = (min: number, max: number, value: number) => {
  const x = clamp((value - min) / (max - min || 1), 0, 1);
  return x * x * (3 - 2 * x);
};

/** Una foto della spirale. `id` opzionale: se assente si usa `src` come chiave. */
export interface SpiralItem {
  id?: string;
  src: string;
  alt: string;
}

export interface InfiniteSpiralProps {
  items: readonly SpiralItem[];
  /** Etichetta accessibile della galleria (i18n). */
  label: string;
  /** Giri al secondo, in card. */
  speed?: number;
  direction?: 'up' | 'down';
  /**
   * ⚠️ Solo 'auto' e 'drag'. `'all'` e `'scroll'` dell'originale NON sono
   * esposti: intercettano lo scroll della pagina, e su mobile lo scroll è il
   * gesto con cui si esce dalla sezione — la spirale diventerebbe una trappola.
   */
  animationMode?: 'auto' | 'drag';
  radius?: number;
  cardWidth?: number;
  cardHeight?: number;
  verticalSpacing?: number;
  perspective?: number;
  cardsPerTurn?: number;
  rotation?: number;
  cardTilt?: number;
  cardRadius?: number;
  centerScale?: number;
  edgeFade?: number;
  edgeBlur?: number;
  pauseOnHover?: boolean;
  imageFit?: 'cover' | 'contain';
  grayscale?: number;
  className?: string;
}

export function InfiniteSpiral({
  items,
  label,
  speed = 0.55,
  direction = 'up',
  animationMode = 'auto',
  radius = 170,
  cardWidth = 100,
  cardHeight = 100,
  verticalSpacing = 60,
  perspective = 1000,
  cardsPerTurn = 7,
  rotation = 0,
  cardTilt = 0,
  cardRadius = 10,
  centerScale = 1.2,
  edgeFade = 0.3,
  edgeBlur = 6,
  pauseOnHover = true,
  imageFit = 'cover',
  grayscale = 0,
  className = ''
}: InfiniteSpiralProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressRef = useRef(0);
  const targetProgressRef = useRef(0);
  const autoSpeedRef = useRef(0);
  const hoveredRef = useRef(false);
  const visibleRef = useRef(true);
  const draggingRef = useRef(false);
  const lastPointerYRef = useRef(0);
  const dragMovedRef = useRef(false);

  /*
   * Cancello di montaggio delle immagini (vedi punto 3 in testa al file).
   * Stato e non ref: deve provocare un render quando scatta. Un observer
   * DEDICATO, separato da quello dell'animazione, così il ciclo rAF non si
   * ricrea quando il cancello si apre.
   */
  const [hasBeenVisible, setHasBeenVisible] = useState(false);
  useEffect(() => {
    const root = rootRef.current;
    if (root == null) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasBeenVisible(true);
          observer.disconnect(); // una volta aperto, resta aperto
        }
      },
      {rootMargin: '200px'}
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  const normalizedItems = useMemo(() => items.slice(), [items]);

  useEffect(() => {
    const root = rootRef.current;
    if (root == null || normalizedItems.length === 0) return;

    let frameId = 0;
    /*
     * Il primo layout va SEMPRE fatto, anche a sezione fuori schermo: senza,
     * le card restano impilate al centro finché la spirale non entra nel
     * viewport, e chi ci arriva scrollando vede il salto da pila a elica.
     * Il salto-lavoro qui sotto vale solo DOPO che le posizioni esistono.
     */
    let hasLaidOut = false;
    let previousTime = performance.now();
    let bounds = root.getBoundingClientRect();
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const resizeObserver = new ResizeObserver(() => {
      bounds = root.getBoundingClientRect();
    });
    resizeObserver.observe(root);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry != null) visibleRef.current = entry.isIntersecting;
      },
      {threshold: 0.02}
    );
    intersectionObserver.observe(root);

    const render = (time: number) => {
      const delta = Math.min((time - previousTime) / 1000, 0.05);
      previousTime = time;

      const motionPaused = draggingRef.current || (pauseOnHover && hoveredRef.current);
      const directionMultiplier = direction === 'down' ? -1 : 1;
      const desiredAutoSpeed =
        animationMode === 'auto' && visibleRef.current && !reducedMotion.matches && !motionPaused
          ? speed * directionMultiplier
          : 0;
      const speedBlend = 1 - Math.exp(-delta * 7);
      autoSpeedRef.current += (desiredAutoSpeed - autoSpeedRef.current) * speedBlend;
      targetProgressRef.current += autoSpeedRef.current * delta;

      const followBlend = 1 - Math.exp(-delta * (draggingRef.current ? 22 : 11));
      progressRef.current += (targetProgressRef.current - progressRef.current) * followBlend;

      // Fuori schermo, ferma e già disposta: niente da ricalcolare (punto 7).
      const settled =
        Math.abs(targetProgressRef.current - progressRef.current) < 0.0005 &&
        Math.abs(autoSpeedRef.current) < 0.0005;
      if (hasLaidOut && !visibleRef.current && settled) {
        frameId = requestAnimationFrame(render);
        return;
      }

      const count = normalizedItems.length;
      const half = count / 2;
      const width = Math.max(bounds.width, 1);
      const height = Math.max(bounds.height, 1);
      const fit = Math.min(1, width / (cardWidth * 2.8), height / (cardHeight * 2.35));
      const responsiveRadius = Math.min(radius, Math.max(72, width * 0.36)) * fit;
      const fadeStart = clamp(1 - edgeFade, 0, 0.98);
      const turnSize = Math.max(cardsPerTurn, 1);

      cardRefs.current.forEach((card, index) => {
        if (card == null) return;
        let offset = index - progressRef.current;
        offset = modulo(offset + half, count) - half;

        const edge = Math.min(Math.abs(offset) / Math.max(half, 1), 1);
        const opacity = 1 - smoothstep(fadeStart, 1, edge);
        const focus = 1 - Math.min(Math.abs(offset) / Math.max(turnSize * 0.65, 1), 1);
        const scale = (1 + (centerScale - 1) * focus) * fit;
        const angle = offset * (360 / turnSize) + rotation;
        const angleRadians = (angle * Math.PI) / 180;
        const x = Math.sin(angleRadians) * responsiveRadius;
        const z = Math.cos(angleRadians) * responsiveRadius;
        const depthScale = clamp(perspective / Math.max(perspective - z, 1), 0.72, 1.45);
        const visualScale = scale * depthScale;
        const depth = (z / Math.max(responsiveRadius, 1) + 1) / 2;
        const blur = edgeBlur * smoothstep(0.35, 1, edge);
        card.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${offset * verticalSpacing * fit}px, 0) rotateZ(${cardTilt}deg) scale(${visualScale})`;
        card.style.opacity = opacity.toFixed(3);
        card.style.filter = blur > 0.01 ? `blur(${blur.toFixed(2)}px)` : 'none';
        card.style.zIndex = String(Math.round(depth * 100000) + index);
        card.style.pointerEvents = opacity > 0.25 ? 'auto' : 'none';
      });
      hasLaidOut = true;

      frameId = requestAnimationFrame(render);
    };

    frameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
    };
  }, [
    normalizedItems,
    speed,
    direction,
    animationMode,
    radius,
    perspective,
    cardWidth,
    cardHeight,
    verticalSpacing,
    cardsPerTurn,
    rotation,
    cardTilt,
    centerScale,
    edgeFade,
    edgeBlur,
    pauseOnHover
  ]);

  const dragEnabled = animationMode === 'drag';

  /*
   * Larghezza MASSIMA a cui una card può essere disegnata: la scala del centro
   * moltiplicata per il massimo guadagno prospettico (`depthScale`, limitato a
   * 1.45 nel ciclo). `fit` può solo rimpicciolire, mai ingrandire, quindi
   * questo è un tetto vero. Serve a `sizes`: senza, next/image servirebbe la
   * variante buona per l'intera larghezza del viewport.
   */
  const maxRenderedWidth = Math.ceil(cardWidth * centerScale * 1.45);

  const stopDragging = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    event.currentTarget.style.cursor = dragEnabled ? 'grab' : 'default';
  };

  return (
    <div
      ref={rootRef}
      className={`relative isolate h-full min-h-[320px] w-full overflow-hidden ${className}`.trim()}
      style={{
        perspective: `${perspective}px`,
        cursor: dragEnabled ? 'grab' : 'default',
        touchAction: dragEnabled ? 'pan-x' : 'auto',
        userSelect: dragEnabled ? 'none' : 'auto'
      }}
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
      onPointerDown={(event) => {
        if (!dragEnabled || event.button !== 0) return;
        draggingRef.current = true;
        dragMovedRef.current = false;
        lastPointerYRef.current = event.clientY;
        targetProgressRef.current = progressRef.current;
        event.currentTarget.setPointerCapture(event.pointerId);
        event.currentTarget.style.cursor = 'grabbing';
      }}
      onPointerMove={(event) => {
        if (!draggingRef.current) return;
        const pointerDelta = event.clientY - lastPointerYRef.current;
        lastPointerYRef.current = event.clientY;
        if (Math.abs(pointerDelta) > 0.5) dragMovedRef.current = true;
        targetProgressRef.current -= pointerDelta / Math.max(verticalSpacing, 1);
      }}
      onPointerUp={stopDragging}
      onPointerCancel={stopDragging}
      onClickCapture={(event) => {
        if (!dragMovedRef.current) return;
        event.preventDefault();
        event.stopPropagation();
        dragMovedRef.current = false;
      }}
    >
      <div className="absolute inset-0 [transform-style:preserve-3d]" role="list" aria-label={label}>
        {normalizedItems.map((item, index) => (
          <div
            key={item.id ?? `${item.src}-${index}`}
            ref={(node) => {
              cardRefs.current[index] = node;
            }}
            /* Bordo e fondo sono quelli del mosaico che la spirale sostituisce
               (CREATIONS_CELL_CLASS), non i bianchi dell'originale: la sezione
               è su fondo chiaro. Ombra sul blu notte del tema, non viola. */
            className="ring-border/60 bg-surface-dark/5 absolute left-1/2 top-1/2 block overflow-hidden shadow-[0_14px_38px_rgb(16_34_43_/_0.18)] ring-1 [backface-visibility:hidden] [transform-style:preserve-3d] [will-change:transform,opacity,filter]"
            style={{width: cardWidth, height: cardHeight, borderRadius: cardRadius}}
            role="listitem"
          >
            {/* Montate solo dopo che la spirale è entrata nel viewport: vedi
                punto 3. Prima di allora la card resta il suo riquadro vuoto. */}
            {hasBeenVisible ? (
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes={`${maxRenderedWidth}px`}
                loading="lazy"
                draggable={false}
                className={imageFit === 'contain' ? 'object-contain' : 'object-cover'}
                style={
                  grayscale > 0
                    ? {filter: `grayscale(${clamp(grayscale, 0, 1)})`}
                    : undefined
                }
              />
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
