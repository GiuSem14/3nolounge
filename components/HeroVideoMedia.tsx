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
 * "Blur-hero": due livelli dello STESSO video verticale (9:16), che RIEMPIONO il
 * contenitore genitore (che deve essere `relative`). Usato sia a destra su
 * desktop (metà larghezza) sia in cima su mobile.
 *
 *  FONDO (solo desktop): video in `object-cover`, SFOCATO (blur ~32px) e scurito
 *   (brightness 0.6) → riempie la metà destra di colore/movimento, niente bande.
 *  PRIMO PIANO: video `object-cover` su mobile (contenitore 9:16, riempie pieno)
 *   e `object-contain` su desktop (video INTERO centrato sul fondo sfocato).
 *
 * Peso: stesso src → un solo download (cache). Il fondo decodifica un secondo
 * stream SOLO su desktop (gate `min-width:1024px`); su mobile il contenitore è
 * già 9:16, quindi basta un video in cover, niente fondo.
 *
 * Tutti loop intero (~26s), muto, playsinline, autoplay. Su
 * prefers-reduced-motion / no-JS / errore: poster statico.
 */
const VIDEO_ATTRS = {autoPlay: true, muted: true, loop: true, playsInline: true} as const;

export function HeroVideoMedia({poster, alt, sources}: HeroVideoMediaProps) {
  const [motionOk, setMotionOk] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setMotionOk(!window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  const showVideo = motionOk && !failed;

  return (
    <>
      {/* FONDO sfocato — solo desktop + video attivo. `scale-110` copre il bordo
          che il blur schiarisce. Decorativo (aria-hidden). */}
      {showVideo && isDesktop ? (
        <video
          aria-hidden="true"
          className="absolute inset-0 h-full w-full scale-110 object-cover blur-[32px] brightness-[0.6]"
          {...VIDEO_ATTRS}
        >
          {sources.map((s) => (
            <source key={s.src} src={s.src} type={s.type} />
          ))}
        </video>
      ) : null}

      {/* PRIMO PIANO — cover su mobile (9:16 pieno), contain su desktop (intero). */}
      {showVideo ? (
        <video
          className="absolute inset-0 h-full w-full object-cover lg:object-contain"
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
        <Image src={poster} alt={alt} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover lg:object-contain" />
      )}
    </>
  );
}
