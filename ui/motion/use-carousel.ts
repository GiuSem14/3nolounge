'use client';

import {useCallback, useEffect, useMemo, useState} from 'react';

/**
 * Comportamento condiviso dei caroselli: indice corrente, autoplay, pausa,
 * reduced-motion e navigazione da tastiera.
 *
 * PERCHÉ UN HOOK E NON UN COMPONENTE UNICO. (Oggi lo usa solo `ImageCarousel`:
 * `ReviewCarousel`, l'altro consumatore, è stato rimosso a settembre 2026
 * perché nessuna app lo montava. Il ragionamento resta valido per il prossimo.)
 * `ImageCarousel` e `ReviewCarousel`
 * avevano lo stesso identico stato copiato due volte — stesse due `useEffect`,
 * stesso `goTo`, stessa riga di `transition` — e differiscono SOLO per come
 * disegnano le slide e i controlli (foto a tutta cornice con frecce in overlay
 * vs card di testo con frecce sotto, palette diverse). Fondere anche la resa
 * avrebbe prodotto un componente con due rami e una dozzina di prop di stile:
 * più codice, non meno. Il comportamento invece è identico al 100%, ed è quello
 * che vale la pena avere in un posto solo — è anche l'unico pezzo dove un bug
 * di accessibilità si moltiplica.
 *
 * Contratto rispettato da entrambi:
 * - autoplay ciclico, in pausa su hover E su focus da tastiera;
 * - `prefers-reduced-motion: reduce` → nessun autoplay e nessuna transizione;
 * - frecce ← → per cambiare slide quando il focus è dentro il carosello;
 * - ogni cambio manuale fa ripartire il timer da capo (vedi `index` fra le
 *   dipendenze), così dopo un'interazione la slide resta a schermo per
 *   l'intervallo pieno invece di sparire dopo un residuo di timer.
 */

/** Millisecondi per slide nei caroselli fotografici. Una foto si guarda. */
export const PHOTO_INTERVAL = 3000;

/**
 * Millisecondi per slide nel carosello recensioni. Molto più lento dei
 * fotografici: una recensione si LEGGE, e 3s non bastano a finire la frase.
 */
export const REVIEW_INTERVAL = 7500;

export interface UseCarouselOptions {
  /** Numero di slide. Con meno di 2 l'autoplay e i controlli non hanno senso. */
  count: number;
  /** Durata di ogni slide in autoplay (ms). */
  interval: number;
}

export interface CarouselState {
  /** Indice della slide attiva. */
  index: number;
  /** Vai alla slide `i` (l'indice viene normalizzato, quindi -1 → ultima). */
  goTo: (i: number) => void;
  /**
   * `true` quando l'utente ha chiesto meno movimento. I componenti lo usano per
   * NON applicare la transizione di dissolvenza: lo swap diventa istantaneo.
   */
  reduced: boolean;
  /** `true` quando i controlli vanno resi (più di una slide). */
  hasControls: boolean;
  /**
   * Props da spandere sul contenitore del carosello: gestiscono pausa e
   * tastiera. Sono qui e non nel componente perché sono parte del contratto di
   * accessibilità, non dello stile.
   */
  containerProps: {
    onMouseEnter: () => void;
    onMouseLeave: () => void;
    onFocusCapture: () => void;
    onBlurCapture: () => void;
    onKeyDown: (event: React.KeyboardEvent) => void;
  };
}

export function useCarousel({count, interval}: UseCarouselOptions): CarouselState {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [autoplay, setAutoplay] = useState(false);
  const [reduced, setReduced] = useState(false);

  /*
   * Reduced-motion letto DOPO il mount, non durante il render: `matchMedia` non
   * esiste sul server, e leggerlo in fase di render darebbe markup diverso fra
   * server e client. Da qui anche il valore iniziale `autoplay: false` — il
   * primo render è sempre "fermo", e l'autoplay parte solo se l'utente non ha
   * chiesto il contrario.
   */
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setReduced(query.matches);
      setAutoplay(!query.matches && count > 1);
    };
    apply();
    // L'utente può cambiare la preferenza a sistema mentre la pagina è aperta.
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, [count]);

  useEffect(() => {
    if (!autoplay || paused || count < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % count), interval);
    return () => window.clearInterval(id);
  }, [autoplay, paused, count, interval, index]);

  const goTo = useCallback(
    (i: number) => {
      if (count === 0) return;
      setIndex(((i % count) + count) % count);
    },
    [count]
  );

  const containerProps = useMemo(
    () => ({
      onMouseEnter: () => setPaused(true),
      onMouseLeave: () => setPaused(false),
      onFocusCapture: () => setPaused(true),
      onBlurCapture: () => setPaused(false),
      /*
       * Frecce ← →. L'evento arriva qui per bubbling dai bottoni interni, che
       * sono gli unici elementi focalizzabili del carosello: chi ci entra col
       * Tab può poi scorrere le slide senza inseguire i puntini. Il contenitore
       * NON prende `tabIndex`: aggiungere una fermata di tabulazione che non fa
       * nulla è peggio che non averla.
       */
      onKeyDown: (event: React.KeyboardEvent) => {
        if (count < 2) return;
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          setIndex((i) => (i - 1 + count) % count);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          setIndex((i) => (i + 1) % count);
        }
      }
    }),
    [count]
  );

  return {index, goTo, reduced, hasControls: count > 1, containerProps};
}
