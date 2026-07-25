'use client';

import {useRef} from 'react';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {
  CREATIONS_CELL_CLASS,
  CREATIONS_GRID_CLASS,
  type CreationPhoto
} from '@/components/creations-shared';
import {FX_DEFAULT} from './fx';
import {useFx} from './FxProvider';

// Plugin registrati UNA volta (questo modulo è client). useGSAP fa da sé la
// cleanup di animazioni e ScrollTrigger allo smontaggio e a ogni cambio di `fx`.
gsap.registerPlugin(useGSAP, ScrollTrigger);

/*
 * Griglia di "Le nostre creazioni" con effetti GSAP — SOLO anteprima (prototipo).
 * L'effetto corrente arriva dal contesto (switcher). Tre opzioni:
 *   - reveal   → le foto entrano in fade + slide dal basso, in stagger;
 *   - zoom     → reveal + Ken Burns (zoom lento continuo) sulla foto;
 *   - parallax → le foto scorrono a velocità diverse rispetto allo scroll.
 *
 * Le foto sono VISIBILI di default (nessun stato nascosto in CSS): senza JS o con
 * prefers-reduced-motion la griglia resta statica e leggibile. useGSAP rilancia
 * l'effetto quando cambia `fx` e reverta il precedente (dependencies: [fx]).
 */
export function CreationsFxGrid({photos}: {photos: readonly CreationPhoto[]}) {
  const ctx = useFx();
  const fx = ctx?.fx ?? FX_DEFAULT;
  const root = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return; // niente moto: griglia statica

      const cells = gsap.utils.toArray<HTMLElement>('[data-fx-cell]', root.current);
      const imgs = gsap.utils.toArray<HTMLElement>('[data-fx-img]', root.current);

      // reveal è la base di reveal e zoom: fade + slide dal basso, in stagger,
      // agganciato allo scroll (parte quando la griglia entra in viewport).
      if (fx === 'reveal' || fx === 'zoom') {
        gsap.from(cells, {
          y: 40,
          autoAlpha: 0,
          duration: 0.7,
          ease: 'power2.out',
          stagger: 0.12,
          scrollTrigger: {trigger: root.current, start: 'top 80%'}
        });
      }

      if (fx === 'zoom') {
        // Ken Burns: zoom lento e continuo, avanti e indietro.
        imgs.forEach((img) => {
          gsap.to(img, {scale: 1.12, duration: 8, ease: 'sine.inOut', repeat: -1, yoyo: true});
        });
      }

      if (fx === 'parallax') {
        // Scala base 1.2 come margine: lo scorrimento verticale (±8%) non deve
        // scoprire i bordi della cella (overflow-hidden). Velocità alternata per
        // riga così le foto non si muovono tutte insieme.
        gsap.set(imgs, {scale: 1.2});
        cells.forEach((cell, i) => {
          const img = cell.querySelector<HTMLElement>('[data-fx-img]');
          if (img == null) return;
          gsap.fromTo(
            img,
            {yPercent: i % 2 === 0 ? -8 : -4},
            {
              yPercent: i % 2 === 0 ? 8 : 4,
              ease: 'none',
              scrollTrigger: {trigger: cell, start: 'top bottom', end: 'bottom top', scrub: true}
            }
          );
        });
      }
    },
    {scope: root, dependencies: [fx]}
  );

  return (
    <ul ref={root} className={`mt-12 list-none p-0 sm:mt-16 ${CREATIONS_GRID_CLASS}`}>
      {photos.map((photo, index) => (
        <li key={index}>
          <figure className="m-0">
            <div className={CREATIONS_CELL_CLASS} data-fx-cell>
              {/* <img> semplice (non next/image): GSAP trasforma direttamente
                  l'elemento, e le foto sono già webp ottimizzate. Prototipo. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                data-fx-img
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
          </figure>
        </li>
      ))}
    </ul>
  );
}
