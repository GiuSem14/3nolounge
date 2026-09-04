'use client';

import {InfiniteSpiral} from '@/components/InfiniteSpiral';
import type {CreationPhoto} from '@/components/creations-shared';

/**
 * Adattatore fra "Le nostre creazioni" e `InfiniteSpiral`.
 *
 * Esiste per lo stesso motivo di `CocktailGrid`: la spirale non deve sapere
 * niente della sezione, e la sezione non deve importare la spirale. Passa dallo
 * slot `grid` di `CreationsSection`, attraverso il commutatore delle varianti
 * dell'anteprima. Questo file è l'unico punto che conosce entrambe.
 *
 * ⚠️ Trascina con sé `InfiniteSpiral`, che è codice di terzi sotto MIT +
 * Commons Clause: importarlo da una pagina PUBBLICA porterebbe la spirale nel
 * bundle del sito. Oggi l'unico importatore è la rotta di anteprima.
 *
 * ── I NUMERI, e perché questi ────────────────────────────────────────────
 *
 * CARD 2:3 (120×180), non quadrate. Le nostre foto sono tutte verticali 2:3:
 * con le card 100×100 dell'originale e `imageFit: 'cover'` ogni piatto perdeva
 * un terzo dell'inquadratura, e su una foto di piatto il taglio cade proprio
 * sul soggetto. A 120×180 il ritaglio è nullo.
 *
 * `verticalSpacing` 96 e non 60: con card alte 180 il passo originale le
 * faceva accavallare in verticale. 96 è il minimo che le tiene staccate
 * mantenendo l'elica leggibile (verificato a schermo, non a tavolino).
 *
 * `radius` 210 e `cardsPerTurn` 7: il raggio va cresciuto insieme alla card,
 * altrimenti le facce vicine si toccano ai lati dell'elica.
 *
 * ALTEZZA DEL CONTENITORE. `fit` nel componente vale
 * `min(1, larghezza/(cardWidth*2.8), altezza/(cardHeight*2.35))`: con
 * cardHeight 180 servono almeno 423px di altezza perché la spirale non venga
 * rimpicciolita. Da qui il `min-h` a 620px, che lascia margine anche per le
 * card scalate al centro (centerScale 1.2).
 *
 * `animationMode: 'auto'` — mai 'all'. Vedi la nota nel componente: su mobile
 * lo scroll è il gesto per uscire dalla sezione, e intercettarlo la rende una
 * trappola.
 */
export function CreationsSpiral({photos, label}: {photos: readonly CreationPhoto[]; label: string}) {
  return (
    <div className="mt-12 sm:mt-16">
      <InfiniteSpiral
        items={photos.map((photo) => ({src: photo.src, alt: photo.alt}))}
        label={label}
        animationMode="auto"
        speed={0.5}
        cardWidth={120}
        cardHeight={180}
        verticalSpacing={96}
        radius={210}
        cardsPerTurn={7}
        centerScale={1.2}
        cardRadius={12}
        edgeFade={0.3}
        edgeBlur={5}
        className="min-h-[620px]"
      />
    </div>
  );
}
