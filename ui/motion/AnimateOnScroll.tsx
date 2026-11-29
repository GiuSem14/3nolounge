'use client';

import {useEffect, useRef, useState, type ElementType} from 'react';
import {cn} from '../cn';
import type {RevealDirection, RevealProps} from './types';

/**
 * Stato "nascosto" iniziale per direzione: dissolvenza + leggero slittamento
 * (24px). Lo stato "visibile" è quello naturale dell'elemento (opacità piena,
 * nessuno slittamento), quindi non serve una classe dedicata.
 *
 * NB1: le classi sono scritte come letterali interi così che il compilatore
 * Tailwind (che scansiona `packages/ui/src`, vedi `@source` in globals.css) le
 * includa nel CSS generato.
 * NB2: in Tailwind v4 le utility `translate-*` agiscono sulla proprietà CSS
 * `translate` (non su `transform`): la transizione qui sotto anima quindi
 * `opacity` + `translate` (vedi `TRANSITION`), altrimenti lo slittamento
 * "scatterebbe" invece di scorrere.
 */
const HIDDEN_BY_DIRECTION: Record<RevealDirection, string> = {
  left: 'opacity-0 -translate-x-6',
  right: 'opacity-0 translate-x-6',
  up: 'opacity-0 translate-y-6',
  down: 'opacity-0 -translate-y-6',
  fade: 'opacity-0'
};

/** Transizione d'ingresso (sobria): opacità + slittamento, 700ms, ease-out. */
const TRANSITION = 'transition-[opacity,translate] duration-700 ease-out';

/**
 * Fasi del ciclo di vita:
 * - 'static': stato naturale (SSR / no-JS / reduced-motion → contenuto visibile);
 * - 'hidden': stato di partenza applicato SENZA transizione (nessun flash inverso);
 * - 'shown':  transizione attiva → ingresso verso lo stato naturale.
 */
type RevealPhase = 'static' | 'hidden' | 'shown';

export interface AnimateOnScrollProps extends RevealProps {
  /** Ritardo d'ingresso in ms: utile per sfalsare (stagger) più elementi. */
  delay?: number;
  /** Frazione dell'elemento visibile che fa scattare l'animazione (0–1). */
  threshold?: number;
  /**
   * Margine applicato al viewport dell'observer. Il default fa partire
   * l'ingresso quando l'elemento è appena entrato in vista dal fondo.
   */
  rootMargin?: string;
  /** Elemento/tag del contenitore (default 'div'; es. 'figure' per un'immagine). */
  as?: ElementType;
}

/**
 * Rivela i figli con un ingresso sobrio (fade + slide direzionale) quando
 * entrano nel viewport, tramite IntersectionObserver nativo — zero dipendenze.
 * Riutilizzabile su qualunque sezione (ed ereditata da 3No). Per l'aggancio
 * "testo-da-sinistra / immagine-da-destra" vedi `SplitSection` (prop `reveal`).
 *
 * Accessibilità e robustezza:
 * - `prefers-reduced-motion: reduce` → contenuto statico, senza transizione né
 *   slittamento (l'animazione non viene mai attivata: resta nella fase 'static').
 * - Senza JS o senza IntersectionObserver il contenuto resta visibile: l'HTML
 *   server-render parte già nello stato naturale e lo stato "nascosto" viene
 *   applicato SOLO dopo il mount, quando il movimento è consentito — nessun
 *   rischio di contenuto intrappolato invisibile.
 * - Nessun "flash inverso" all'avvio: lo stato nascosto è applicato senza
 *   transizione; la transizione entra solo alla rivelazione.
 * - Ingresso "one-shot": niente ri-animazione ai passaggi successivi.
 */
export function AnimateOnScroll({
  children,
  direction = 'up',
  delay = 0,
  threshold = 0.2,
  rootMargin = '0px 0px -10% 0px',
  as: Tag = 'div',
  className
}: AnimateOnScrollProps) {
  const ref = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<RevealPhase>('static');

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    // Movimento non consentito o API assente → resta 'static' (visibile, statico).
    if (prefersReducedMotion || typeof IntersectionObserver === 'undefined') {
      return;
    }

    // Snap allo stato nascosto SENZA transizione (nessuna dissolvenza inversa):
    // la transizione entra solo con la fase 'shown', all'ingresso in vista.
    setPhase('hidden');

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setPhase('shown');
            observer.disconnect(); // one-shot: nessuna ri-animazione al ri-scroll
            break;
          }
        }
      },
      {threshold, rootMargin}
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  return (
    <Tag
      ref={ref}
      className={cn(
        phase === 'hidden' && HIDDEN_BY_DIRECTION[direction],
        phase === 'shown' && TRANSITION,
        className
      )}
      style={phase === 'shown' && delay ? {transitionDelay: `${delay}ms`} : undefined}
    >
      {children}
    </Tag>
  );
}
