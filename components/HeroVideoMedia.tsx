'use client';

import {useCallback, useEffect, useState} from 'react';
import Image from 'next/image';

export interface HeroVideoSource {
  src: string;
  type: string;
}

export interface HeroVideoMediaProps {
  /** Poster = immagine di base: LCP, fallback reduced-motion, fallback errore. */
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
 * ── DUE LIVELLI, non uno che sostituisce l'altro ───────────────────────────
 *
 * Il poster è SEMPRE nel markup, come strato di base; il video gli sta SOPRA e
 * compare solo quando sta davvero riproducendo (`onPlaying`).
 *
 * Prima era un aut-aut — o il poster o il video — e produceva il lampo: al primo
 * paint usciva il poster, poi il video lo SOSTITUIVA e restava a sua volta
 * fermo sul proprio attributo `poster` finché non aveva buffer, poi saltava al
 * primo fotogramma. Due stacchi visibili, circa un secondo.
 *
 * Ora il poster non se ne va mai: resta sotto e viene semplicemente coperto.
 * L'attributo `poster` sul <video> è stato TOLTO — con l'immagine sotto sarebbe
 * un doppione, e per giunta costoso: il browser lo scaricherebbe come file
 * grezzo, saltando l'ottimizzazione di next/image che serve la stessa foto
 * all'altro strato.
 *
 * Cosa si vede nei tre casi:
 *   video ok        → poster subito (LCP), poi il video sfuma sopra: nessun buco
 *   reduced-motion  → il <video> non viene montato: resta il poster
 *   video fallito   → il <video> viene smontato: torna il poster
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
 *     scrive proprietà E attributo sul nodo appena esiste.
 *  2. `play()` viene ritentato in `onCanPlay` — NON prima: al momento del ref
 *     la sorgente non è ancora stata scelta e la promessa verrebbe rifiutata
 *     sempre. Se il rifiuto arriva lì, è vero (autoplay negato, Risparmio
 *     energetico) e si ricade sul poster invece di lasciare un rettangolo fermo.
 *  3. `preload="auto"`: senza, iOS può fermarsi ai metadati e non avere
 *     abbastanza buffer per partire da solo.
 *
 * ⚠️ IL VIDEO È COMUNQUE SUBORDINATO A `prefers-reduced-motion`, come i
 * caroselli del sito. Su iPhone con "Riduci movimento" attivo il poster fermo è
 * il comportamento CORRETTO, non un guasto: prima di cercare un bug nel video,
 * va escluso quell'interruttore (Impostazioni → Accessibilità → Movimento).
 */
const FIT = 'object-cover object-center lg:object-contain lg:scale-[1.18]';

export function HeroVideoMedia({poster, alt, sources}: HeroVideoMediaProps) {
  // Primo render (server e client): solo poster. È l'immagine LCP.
  const [motionOk, setMotionOk] = useState(false);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    setMotionOk(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  /*
   * Ref invece di un effetto: gira nel momento esatto in cui il nodo entra nel
   * DOM, quindi `muted` è scritto prima che Safari possa valutare l'autoplay.
   * Un `useEffect` girerebbe dopo il paint, cioè troppo tardi.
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
   * prova una volta. Un rifiuto QUI è un rifiuto vero e vale il ripiego.
   */
  const tryPlay = useCallback((event: React.SyntheticEvent<HTMLVideoElement>) => {
    const node = event.currentTarget;
    if (!node.paused) return;
    const started = node.play();
    if (started != null) started.catch(() => setFailed(true));
  }, []);

  const showVideo = motionOk && !failed;

  return (
    <>
      {/* Strato di base, sempre presente. `priority`: è l'LCP dell'hero. */}
      <Image
        src={poster}
        alt={alt}
        fill
        priority
        sizes="(min-width: 1024px) 60vw, 100vw"
        className={FIT}
      />

      {showVideo ? (
        <video
          ref={setUpVideo}
          /* `opacity-0` finché non riproduce davvero: è questo che toglie il
             lampo. La dissolvenza gira solo quando il video esiste, cioè mai
             con reduced-motion attivo. */
          className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${FIT} ${
            playing ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
          onPlaying={() => setPlaying(true)}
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
      ) : null}
    </>
  );
}
