'use client';

import {useRef} from 'react';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {
  aspectFor,
  CREATIONS_CELL_CLASS,
  CREATIONS_GRID_CLASS,
  CREATIONS_ITEM_CLASS,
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
 * REGOLE (viste bruciare in un bug reale, non teoriche):
 * 1. FALLBACK VISIBILE: le foto partono e restano VISIBILI. Il reveal usa
 *    `immediateRender: false`, quindi lo stato nascosto NON è applicato al mount:
 *    viene messo solo quando il trigger fa partire l'animazione. Se il trigger
 *    non scatta mai (o reduced-motion, o un errore), le foto restano visibili —
 *    mai foto sparite. (Il bug precedente usava `gsap.from({autoAlpha:0})`, che
 *    nasconde subito e lascia tutto invisibile se lo ScrollTrigger non fa fire.)
 * 2. REFRESH DOPO LE IMMAGINI: i trigger si ricalcolano quando le foto hanno
 *    finito di caricare (prima hanno altezza 0 e il trigger cade nel punto
 *    sbagliato → non scatta mai). `ScrollTrigger.refresh()` a caricamento finito.
 * 3. CAMBIO EFFETTO = RE-INIT: `dependencies: [fx]` fa sì che useGSAP reverta il
 *    vecchio effetto e ne ricrei uno nuovo a ogni cambio di data-fx.
 *
 * Le immagini NON sono `loading="lazy"`: dentro un contenitore che un effetto può
 * nascondere, le lazy non si caricherebbero mai (erano parte del deadlock).
 */
export function CreationsFxGrid({photos}: {photos: readonly CreationPhoto[]}) {
  const ctx = useFx();
  const fx = ctx?.fx ?? FX_DEFAULT;
  const root = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      const el = root.current;
      if (el == null) return;

      const cells = gsap.utils.toArray<HTMLElement>('[data-fx-cell]', el);
      const imgs = gsap.utils.toArray<HTMLElement>('[data-fx-img]', el);

      // SLATE PULITO a ogni cambio effetto: uccidi gli ScrollTrigger di QUESTA
      // griglia rimasti dall'effetto precedente (il trigger è la ul stessa o una
      // cella), altrimenti il `ScrollTrigger.refresh()` più sotto li ri-applica e
      // un effetto si trascina addosso quello di prima (es. lo scale del
      // parallax che resta anche tornando a reveal). Poi azzera tween e transform.
      ScrollTrigger.getAll().forEach((st) => {
        const t = st.trigger as Node | undefined;
        if (t != null && (t === el || el.contains(t))) st.kill();
      });
      gsap.killTweensOf([...cells, ...imgs]);
      // Baseline PULITA e VISIBILE prima di qualsiasi effetto (fallback).
      gsap.set([...cells, ...imgs], {clearProps: 'all'});

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return; // niente moto: griglia statica e visibile

      if (fx === 'reveal' || fx === 'zoom') {
        // fade + slide dal basso, in stagger, allo scroll. immediateRender:false
        // = niente stato nascosto finché il trigger non parte (vedi regola 1).
        gsap.from(cells, {
          opacity: 0,
          y: 40,
          duration: 0.7,
          ease: 'power2.out',
          stagger: 0.12,
          immediateRender: false,
          scrollTrigger: {trigger: el, start: 'top 85%', once: true}
        });
      }

      if (fx === 'zoom') {
        // Ken Burns: zoom lento e continuo, avanti e indietro (non dipende dallo
        // scroll, quindi non nasconde nulla).
        imgs.forEach((img) => {
          gsap.to(img, {scale: 1.12, duration: 8, ease: 'sine.inOut', repeat: -1, yoyo: true});
        });
      }

      if (fx === 'parallax') {
        // Scala base 1.2 come margine: lo scorrimento verticale (±8%) non deve
        // scoprire i bordi della cella (overflow-hidden). Nessuna opacità toccata
        // → le foto restano visibili anche se lo scrub non si aggiorna.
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

      // Ricalcolo dei trigger a immagini caricate: prima hanno altezza 0 e le
      // posizioni di start/end sarebbero sbagliate (il trigger non scatterebbe).
      const media = imgs.filter((n): n is HTMLImageElement => n instanceof HTMLImageElement);
      const pending = media.filter((im) => !im.complete);
      if (pending.length === 0) {
        ScrollTrigger.refresh();
        return;
      }
      let left = pending.length;
      const handlers: Array<() => void> = [];
      const onOne = () => {
        left -= 1;
        if (left === 0) ScrollTrigger.refresh();
      };
      pending.forEach((im) => {
        im.addEventListener('load', onOne, {once: true});
        im.addEventListener('error', onOne, {once: true});
        handlers.push(() => {
          im.removeEventListener('load', onOne);
          im.removeEventListener('error', onOne);
        });
      });
      // Cleanup dei listener a cambio effetto / smontaggio (useGSAP la esegue).
      return () => handlers.forEach((off) => off());
    },
    {scope: root, dependencies: [fx]}
  );

  return (
    <ul ref={root} className={`mt-12 list-none p-0 sm:mt-16 ${CREATIONS_GRID_CLASS}`}>
      {photos.map((photo, index) => (
        <li key={index} className={CREATIONS_ITEM_CLASS}>
          <figure className="m-0">
            <div className={`${CREATIONS_CELL_CLASS} ${aspectFor(index)}`} data-fx-cell>
              {/* <img> semplice (non next/image): GSAP trasforma direttamente
                  l'elemento, e le foto sono già webp ottimizzate. Prototipo. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.src}
                alt={photo.alt}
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
