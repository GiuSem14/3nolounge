'use client';

import {useCallback, useEffect, useState} from 'react';
import Image from 'next/image';

export interface HeroVideoSource {
  src: string;
  type: string;
}

export interface HeroVideoMediaProps {
  /** Poster = immagine attuale: fallback statico (reduced-motion / no-JS / errore). */
  poster: string;
  /** Alt del poster. */
  alt: string;
  /** Sorgenti video in ordine di preferenza (webm prima, mp4 poi). */
  sources: readonly HeroVideoSource[];
}

/*
 * Video verticale (9:16) che riempie/entra nel contenitore genitore (`relative`).
 *
 *  MOBILE: `object-cover` (contenitore 9:16 → riempie pieno, niente bande).
 *  DESKTOP: `object-contain` + un lieve `scale` UNIFORME (compromesso). Il
 *   contain entrerebbe intero ma stretto (margini teal larghi); lo scale allarga
 *   il video riducendo i margini, al prezzo di un taglio LIEVE (~15%) sopra/sotto
 *   (clip dell'`overflow-hidden` del contenitore). Scala uniforme ⇒ NIENTE
 *   deformazione; `object-center` tiene il taglio simmetrico.
 *
 * ── AUTOPLAY SU iOS ────────────────────────────────────────────────────────
 *
 * Safari su iPhone riproduce da solo un video solo se è CONTEMPORANEAMENTE
 * `muted`, `playsinline` e `autoplay`. Ne manca uno e mostra il poster fermo.
 * Qui ci sono tutti e tre, ma non basta dichiararli in JSX:
 *
 *  1. `muted` React lo applica come PROPRIETÀ del nodo, non come attributo, e
 *     lo fa durante il commit. L'elemento però entra nel DOM con `autoplay`
 *     già addosso: se Safari valuta la riproduzione prima che la proprietà sia
 *     stata scritta, vede un video non muto e la blocca. Da qui il ref, che
 *     scrive `muted`/`playsInline` sul nodo appena esiste, prima di ogni play.
 *  2. `play()` viene ritentato in `onCanPlay` — NON prima: al momento del ref
 *     la sorgente non è ancora stata scelta e la promessa verrebbe rifiutata
 *     sempre. Se il rifiuto arriva lì, è vero (autoplay negato, Risparmio
 *     energetico) e si ricade sul poster invece di lasciare un rettangolo fermo.
 *  3. `preload="auto"`: senza, iOS può fermarsi ai metadati e non avere
 *     abbastanza buffer per partire da solo.
 *
 * ⚠️ IL VIDEO È COMUNQUE SUBORDINATO A `prefers-reduced-motion`, come i tre
 * caroselli del sito. Su iPhone con "Riduci movimento" attivo il poster fermo è
 * il comportamento CORRETTO, non un guasto: prima di cercare un bug nel video,
 * va escluso quell'interruttore (Impostazioni → Accessibilità → Movimento).
 *
 * `motionOk` parte da false anche per un secondo motivo: il primo render, sia
 * server sia client, deve essere il poster. È l'immagine LCP, ed è l'unica cosa
 * che può essere prerenderizzata.
 */
const FIT = 'object-cover object-center lg:object-contain lg:scale-[1.18]';

export function HeroVideoMedia({poster, alt, sources}: HeroVideoMediaProps) {
  // Server e primo render: poster (LCP veloce, coerente con reduced-motion).
  const [motionOk, setMotionOk] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setMotionOk(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  /*
   * Ref invece di un effetto: gira nel momento esatto in cui il nodo entra nel
   * DOM, quindi `muted` è scritto prima che Safari possa valutare l'autoplay.
   * Un `useEffect` girerebbe dopo il paint, cioè troppo tardi.
   *
   * ⚠️ QUI NON SI CHIAMA `play()`. Ci avevo provato ed è sbagliato: quando il
   * ref scatta il browser non ha ancora eseguito la selezione della sorgente
   * (`readyState` 0, i `<source>` non sono ancora stati valutati), quindi
   * `play()` viene rifiutato SUBITO con NotSupportedError — "no supported
   * sources" — e il fallback scattava sempre, lasciando il poster fisso anche
   * dove il video funzionava benissimo. Il tentativo va fatto in `onCanPlay`.
   */
  const setUpVideo = useCallback((node: HTMLVideoElement | null) => {
    if (node == null) return;
    node.muted = true;
    node.playsInline = true;
    /*
     * Anche l'ATTRIBUTO, non solo la proprietà. React scrive `muted` come
     * proprietà del nodo e NON lo emette nell'HTML — verificato: nel DOM
     * costruito `hasAttribute('muted')` è false mentre `node.muted` è true.
     * Le due cose di solito coincidono, ma la policy di autoplay di iOS è
     * documentata sull'attributo, ed è gratis metterlo.
     */
    node.setAttribute('muted', '');
  }, []);

  /*
   * Rete di sicurezza: se `autoplay` non è bastato ma il video è pronto, si
   * prova una volta. Un rifiuto QUI è un rifiuto vero (autoplay negato,
   * Risparmio energetico su iOS) e vale il ripiego sul poster.
   */
  const tryPlay = useCallback((event: React.SyntheticEvent<HTMLVideoElement>) => {
    const node = event.currentTarget;
    if (!node.paused) return;
    const started = node.play();
    if (started != null) started.catch(() => setFailed(true));
  }, []);

  const showVideo = motionOk && !failed;

  return showVideo ? (
    <video
      ref={setUpVideo}
      className={`absolute inset-0 h-full w-full ${FIT}`}
      poster={poster}
      aria-label={alt || undefined}
      onCanPlay={tryPlay}
      onError={() => setFailed(true)}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
    >
      {sources.map((s) => (
        <source key={s.src} src={s.src} type={s.type} />
      ))}
    </video>
  ) : (
    // Poster statico: SSR, no-JS, prefers-reduced-motion, o autoplay negato.
    <Image src={poster} alt={alt} fill priority sizes="(min-width: 1024px) 60vw, 100vw" className={FIT} />
  );
}
