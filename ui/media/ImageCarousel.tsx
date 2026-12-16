'use client';

import Image from 'next/image';
import {cn} from '../cn';
import {PHOTO_INTERVAL, useCarousel} from '../motion/use-carousel';
import type {ImageCarouselProps} from './types';

const DEFAULT_LABELS = {
  region: 'Galleria fotografica',
  previous: 'Foto precedente',
  next: 'Foto successiva',
  goToImage: 'Vai alla foto {n}'
};

/**
 * Carosello di immagini con crossfade morbido. Client component (interattivo):
 * esportato da `@repo/ui/client`. In `SplitSection` è iniettato come prop, così
 * il componente SERVER non tocca il bundle client (stesso pattern di
 * `AnimateOnScroll`).
 *
 * Il COMPORTAMENTO (autoplay, pausa, reduced-motion, tastiera) non vive qui: sta
 * tutto in `useCarousel` (che serviva anche a `ReviewCarousel`, rimosso). Qui resta solo la resa
 * — foto a tutta cornice, frecce in overlay, dot in basso.
 *
 * Comportamento (da useCarousel):
 * - autoplay a ciclo, 3s per foto (`PHOTO_INTERVAL`), sovrascrivibile via prop;
 * - pausa su hover e su focus da tastiera; ripristino all'uscita;
 * - frecce ← → quando il focus è dentro il carosello;
 * - `prefers-reduced-motion: reduce` → niente autoplay e niente transizione.
 *
 * ⚠️ FINESTRA DI MONTAGGIO — non tutte le slide stanno nel DOM.
 * Le slide di un carosello a dissolvenza sono impilate nella STESSA posizione:
 * o sono tutte fuori dalla soglia di lazy-loading del browser, o ci entrano
 * tutte insieme. Con tredici foto voleva dire tredici richieste in un colpo
 * appena la sezione si avvicinava al viewport — misurato: 580 KB scaricati per
 * mostrarne una. `loading="lazy"` non basta, perché il problema non è
 * l'attributo ma la posizione condivisa.
 *
 * Da qui la finestra: viene montata solo la slide CORRENTE più le due adiacenti
 * (precedente e successiva), che è il minimo perché la dissolvenza abbia
 * entrambi i fotogrammi in entrambe le direzioni. Le altre non esistono nel DOM
 * finché non ci si arriva. Al primo render sono 3 immagini invece di N.
 *
 * COSA SI PAGA: senza JS, e per i crawler, nell'HTML iniziale ci sono 3 foto e
 * non tutte. Per una galleria fotografica è uno scambio accettabile — gli alt
 * delle altre non aggiungono informazione indicizzabile che non sia già nella
 * pagina. Se un domani servisse il contrario (tutte nel markup), la finestra va
 * tolta insieme al motivo per cui esiste, non da sola.
 *
 * Robustezza:
 * - navigazione manuale con frecce e dot (ogni azione riparte a ritmo pieno);
 * - senza JS l'HTML server-render mostra la prima immagine a opacità piena, le
 *   adiacenti a opacità 0: nessun contenuto intrappolato;
 * - con una sola immagine i controlli non vengono renderizzati.
 */
export function ImageCarousel({
  images,
  interval = PHOTO_INTERVAL,
  sizes,
  labels,
  className,
  priority = false
}: ImageCarouselProps) {
  const count = images.length;
  const {index, goTo, reduced, hasControls, containerProps} = useCarousel({count, interval});

  const l = {...DEFAULT_LABELS, ...labels};
  const transition = reduced ? '' : 'transition-opacity duration-700 ease-in-out';

  /** Slide montate: la corrente e le due adiacenti (vedi la nota sopra). */
  const isMounted = (i: number) =>
    i === index || i === (index + 1) % count || i === (index - 1 + count) % count;

  return (
    <div
      className={cn('overflow-hidden', className)}
      role="group"
      aria-roledescription="carosello"
      aria-label={l.region}
      {...containerProps}
    >
      {images.map((img, i) =>
        isMounted(i) ? (
          <div
            key={img.src}
            className={cn('absolute inset-0', transition, i === index ? 'opacity-100' : 'opacity-0')}
            aria-hidden={i === index ? undefined : true}
          >
            {/* `loading` esplicito: solo la PRIMA foto di un carosello marcato
                `priority` è eager. Tutte le altre restano lazy — anche le
                adiacenti, che sono coperte e non devono competere con ciò che
                si vede davvero. */}
            <Image
              src={img.src}
              alt={img.alt}
              fill
              sizes={sizes}
              priority={priority && i === 0}
              loading={priority && i === 0 ? 'eager' : 'lazy'}
              className="object-cover"
            />
          </div>
        ) : null
      )}

      {hasControls && (
        <>
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label={l.previous}
            className="text-background bg-surface-dark/40 hover:bg-surface-dark/65 focus-visible:ring-secondary absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full ring-1 ring-white/25 backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
              <path
                d="M15 5l-7 7 7 7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label={l.next}
            className="text-background bg-surface-dark/40 hover:bg-surface-dark/65 focus-visible:ring-secondary absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full ring-1 ring-white/25 backdrop-blur-sm transition-colors focus-visible:outline-none focus-visible:ring-2"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
              <path
                d="M9 5l7 7-7 7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          {/* Pallini. Il BOTTONE è 24×24px (il minimo per il dito, WCAG 2.5.8), il
              pallino che si vede è lo span dentro, 10px. Finché bottone e
              pallino erano la stessa cosa, l'area da toccare era 8px. `bottom-1`
              e non `bottom-3`: il centro dei pallini resta a 16px dal bordo. */}
          <div className="absolute inset-x-0 bottom-1 flex justify-center">
            {images.map((img, i) => (
              <button
                key={img.src}
                type="button"
                onClick={() => goTo(i)}
                aria-label={l.goToImage.replace('{n}', String(i + 1))}
                aria-current={i === index ? 'true' : undefined}
                className={cn(
                  'group flex h-6 items-center justify-center focus-visible:outline-none',
                  i === index ? 'w-9' : 'w-6'
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'group-focus-visible:ring-secondary h-2.5 rounded-full ring-offset-1 transition-all group-focus-visible:ring-2',
                    i === index ? 'bg-secondary w-7' : 'w-2.5 bg-white/60 group-hover:bg-white'
                  )}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
