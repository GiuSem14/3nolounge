'use client';

import {useEffect, useState} from 'react';
import Image from 'next/image';

export interface HeroVideoSource {
  src: string;
  type: string;
}

export interface HeroBackgroundVideoProps {
  /** Poster = immagine attuale: mostrata finché il video carica, e come fallback. */
  poster: string;
  /** Alt del poster (accessibilità). */
  alt: string;
  /** Sorgenti in ordine di preferenza (webm prima, mp4 poi). */
  sources: readonly HeroVideoSource[];
  /** Classi `object-position` per il crop, allineate a quelle dell'hero. */
  className?: string;
}

/*
 * Video di sfondo dell'hero, iniettato nello slot `video` di Hero (@repo/ui).
 *
 * Regole richieste:
 * - loop, muto, playsinline, autoplay;
 * - poster = immagine attuale come fallback finché carica;
 * - su `prefers-reduced-motion` O se il video non parte/erra: POSTER STATICO,
 *   nessun movimento.
 *
 * Come garantisce il fallback: il primo render (SSR, no-JS, reduced-motion) è
 * il POSTER via next/image — quindi l'LCP resta l'immagine, veloce, e chi ha il
 * moto ridotto non vede mai il video. Solo dopo il mount, se il moto è concesso,
 * si passa al `<video>`; un errore di caricamento (`onError`) torna al poster.
 */
export function HeroBackgroundVideo({poster, alt, sources, className = ''}: HeroBackgroundVideoProps) {
  const [showVideo, setShowVideo] = useState(false);

  useEffect(() => {
    // Solo lato client e solo se il moto è concesso: allora si monta il video.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduce) setShowVideo(true);
  }, []);

  if (!showVideo) {
    // Poster statico: SSR, no-JS, prefers-reduced-motion, o dopo un errore video.
    return (
      <Image src={poster} alt={alt} fill priority sizes="100vw" className={`object-cover ${className}`} />
    );
  }

  return (
    <video
      className={`absolute inset-0 h-full w-full object-cover ${className}`}
      autoPlay
      muted
      loop
      playsInline
      poster={poster}
      aria-label={alt || undefined}
      onError={() => setShowVideo(false)}
    >
      {sources.map((s) => (
        <source key={s.src} src={s.src} type={s.type} />
      ))}
    </video>
  );
}
