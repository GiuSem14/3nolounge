'use client';

import {COCKTAILS} from '@/lib/cocktail-menu';
import {formatPrice, MenuGroup, MenuNotes, MenuRow} from './qr-menu-shared';

/*
 * Scheda COCKTAIL della /qr — 30 voci, dal modulo dati.
 *
 * ── PERCHÉ È UN FILE A PARTE E 'use client' ─────────────────────────────────
 *
 * Perché `QrMenu` lo carica con `next/dynamic`: questo file e il suo import di
 * `COCKTAILS` finiscono in un chunk separato, che il browser scarica solo
 * quando qualcuno seleziona questa scheda. Al primo caricamento della /qr —
 * quello che conta, con la gente seduta al tavolo e il 4G di Donnalucata — i
 * trenta cocktail non pesano niente perché non ci sono.
 *
 * È l'unica ragione del 'use client': non c'è stato, non c'è un evento, il
 * componente è puramente presentazionale. Un modulo caricato dinamicamente da
 * un componente client dev'essere client a sua volta.
 *
 * ── I DATI NON SI DUPLICANO ─────────────────────────────────────────────────
 *
 * `lib/cocktail-menu.ts` è un modulo di soli dati: zero import, nessun React,
 * nessun next-intl, nessun `restaurantConfig`. Si importa e basta — è la stessa
 * fonte da cui pesca la carta della home. Nomi e prezzi esistono in un posto
 * solo, e un prezzo corretto lì cambia in tutte e due le carte.
 *
 * ── NESSUN GRUPPO, ED È VOLUTO ──────────────────────────────────────────────
 *
 * La carta cocktail è un elenco piatto ordinato per prezzo crescente, come sul
 * menù del locale: nessuna portata da intestare. Vedi il commento in cima a
 * cocktail-menu.ts sul perché l'ordine NON va cambiato in alfabetico.
 *
 * ── GLI ALLERGENI NON SI VEDONO, QUI COME IN HOME ───────────────────────────
 *
 * `CocktailItem.allergens` c'è ma non arriva a schermo: la scala del locale
 * arriva a 17 mentre l'allegato II del Reg. UE 1169/2011 si ferma a 14, quindi
 * senza la mappa numero → allergene quei codici non direbbero niente. Al loro
 * posto c'è la nota che rimanda al BARMAN — che è chi prepara il drink e chi
 * quella mappa ce l'ha in testa. Il ragionamento per esteso è in cima a
 * lib/cocktail-menu.ts.
 */
export interface QrCocktailsProps {
  /** Note obbligatorie, già risolte dall'i18n dalla pagina server. */
  notes: readonly string[];
  /** Locale del formato prezzi ('it-IT', 'en-GB'), deciso dalla pagina. */
  priceLocale: string;
}

export default function QrCocktails({notes, priceLocale}: QrCocktailsProps) {
  return (
    <>
      <MenuGroup>
        {COCKTAILS.map((drink) => (
          <MenuRow
            key={drink.id}
            name={drink.name}
            price={formatPrice(drink.price, priceLocale)}
          />
        ))}
      </MenuGroup>
      <MenuNotes notes={notes} />
    </>
  );
}
