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
 * ⚠️ IL FERMO IMMAGINE NON SEGUE QUESTE CLASSI, ma un riquadro 9:16 definito
 * in globals.css (`[data-hero-still]`). I due file hanno rapporti diversi —
 * video 720×1280 (9:16), foto 1600×2400 (2:3) — e con lo stesso `contain` la
 * foto dipingerebbe più larga del video. Cambiare il fit del video QUI senza
 * aggiornare quella regola là li fa divergere: sono due metà della stessa cosa.
 *
 * ── UNO SOLO ALLA VOLTA ───────────────────────────────────────
 *
 * Video e fermo immagine non convivono mai: o l'uno o l'altro, e per un tratto
 * né l'uno né l'altro.
 *
 * PRIMA la foto stava SEMPRE sotto, come strato di base, e il video le sfumava
 * sopra. Serviva a coprire il buco iniziale, ma il buco lo riempiva con la cosa
 * sbagliata: quella foto e il primo fotogramma del video sono DUE SCATTI
 * DIVERSI — piatto di gamberi in primo piano contro campo lungo sul mare, media
 * dei colori rgb(191,176,164) contro rgb(120,138,137), 1,72 volte più scuro.
 * La dissolvenza fra i due non si leggeva come un caricamento ma come uno
 * stacco di montaggio, e nessuna durata di fade poteva nasconderlo.
 *
 * Ora l'apertura non ha nessuna immagine ferma: si vede il fondo teal della
 * colonna finché il video non riproduce davvero, e poi il video. Il teal è il
 * colore della metà accanto, quindi l'hero resta un blocco solo invece di
 * mostrare una foto che verrà sostituita.
 *
 * Cosa si vede nei tre casi:
 *   video ok        → teal, poi il video sfuma sopra (nessuna foto, mai)
 *   reduced-motion  → il <video> non viene montato: resta la FOTO, ferma
 *   video fallito   → il <video> viene smontato: torna la FOTO, ferma
 *
 * La foto resta nei due casi permanenti perché là non stona con niente — non
 * c'è nessun video con cui confrontarla — e mezzo hero vuoto per sempre sarebbe
 * stato peggio, per giunta proprio per chi ha chiesto meno movimento.
 *
 * L'attributo `poster` sul <video> resta TOLTO: farebbe scaricare la stessa
 * foto una seconda volta, grezza, saltando next/image — e la rimetterebbe
 * proprio nell'istante in cui non deve esserci.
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
/** Fit del VIDEO soltanto — vedi l'avvertenza sul poster qui sopra. */
const FIT = 'object-cover object-center lg:object-contain lg:scale-[1.18]';

export function HeroVideoMedia({poster, alt, sources}: HeroVideoMediaProps) {
  /*
   * TRE valori, non due, e la differenza è tutto il punto:
   *   null  = non lo sappiamo ancora (server e primo paint) → non si mostra NULLA
   *   true  = si può animare → video
   *   false = movimento ridotto → fermo immagine
   *
   * Con un booleano che parte da `false` il fermo immagine sarebbe comparso su
   * OGNI apertura, per la frazione di secondo prima che l'effetto giri: cioè
   * esattamente l'immagine ferma che qui non si vuole vedere. Il terzo stato la
   * toglie di mezzo senza rinunciare al ripiego.
   */
  const [motionOk, setMotionOk] = useState<boolean | null>(null);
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

  /*
   * Video quando si può animare e non è fallito. Fermo immagine SOLO nei due
   * casi in cui il video non arriverà mai: movimento ridotto, o errore. Con
   * `motionOk` ancora `null`, o mentre il video carica, non si rende né l'uno né
   * l'altro: resta il teal della colonna.
   */
  const showVideo = motionOk === true && !failed;
  const showStill = motionOk === false || failed;

  return (
    /*
     * Il contenitore è QUI e non in HeroSplit perché è il container query di
     * `[data-hero-still]`: la CSS in globals.css misura questo riquadro per
     * calcolare dove cadrebbe il video. Tenendoli insieme, chi tocca l'uno vede
     * l'altro.
     */
    <div data-hero-media className="absolute inset-0">
      {/*
        FERMO IMMAGINE, e SOLO quando il video non arriverà.
        All'apertura non c'è: si vede il teal della colonna finché il video non
        parte, e poi il video. Un'immagine ferma al posto suo, anche solo per un
        istante, è ciò che si notava — questa foto e il primo fotogramma del
        video sono due scatti diversi (piatto in primo piano contro campo lungo
        sul mare, 1,72 volte più scuro), quindi la dissolvenza fra i due si
        leggeva come uno stacco di montaggio, non come un caricamento.

        Nei due casi in cui il video NON arriva mai — movimento ridotto, video
        fallito — la foto torna, e lì non stona con niente perché non c'è
        nessun video con cui confrontarla. Mezzo hero vuoto per sempre sarebbe
        stato peggio, e proprio per chi ha chiesto meno movimento.

        `loading="eager"` e non `priority`: questo nodo esiste solo DOPO
        l'idratazione, quindi un preload nell'head arriverebbe comunque tardi.
        Eager basta a non farlo trattare come immagine sotto la piega.
      */}
      {showStill ? (
        <span data-hero-still>
          <Image
            src={poster}
            alt={alt}
            fill
            loading="eager"
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover object-center"
          />
        </span>
      ) : null}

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
    </div>
  );
}
