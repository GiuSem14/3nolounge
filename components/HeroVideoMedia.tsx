'use client';

import {useEffect, useState} from 'react';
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
 * Loop intero (~26s), muto, playsinline, autoplay. Su prefers-reduced-motion /
 * no-JS / errore: poster statico (stesso fit+scale, così il fallback combacia).
 */
const VIDEO_ATTRS = {autoPlay: true, muted: true, loop: true, playsInline: true} as const;
const FIT = 'object-cover object-center lg:object-contain lg:scale-[1.18]';

export function HeroVideoMedia({poster, alt, sources}: HeroVideoMediaProps) {
  // Server e primo render: poster (LCP veloce, coerente con reduced-motion).
  const [motionOk, setMotionOk] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setMotionOk(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  const showVideo = motionOk && !failed;

  return showVideo ? (
    <video
      className={`absolute inset-0 h-full w-full ${FIT}`}
      poster={poster}
      aria-label={alt || undefined}
      onError={() => setFailed(true)}
      {...VIDEO_ATTRS}
    >
      {sources.map((s) => (
        <source key={s.src} src={s.src} type={s.type} />
      ))}
    </video>
  ) : (
    // Poster statico: SSR, no-JS, prefers-reduced-motion, o errore video.
    <Image src={poster} alt={alt} fill priority sizes="(min-width: 1024px) 60vw, 100vw" className={FIT} />
  );
}
