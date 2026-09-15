'use client';

import {usePathname} from '@/i18n/navigation';

/**
 * Rotta di anteprima. È l'unico posto del sito dove "la home" non è `/`: quella
 * pagina rende la stessa home completa, ma vive altrove finché `preLaunch` è
 * alzato — e su `/` in preview c'è la landing di holding, cioè un'altra cosa.
 */
const ANTEPRIMA = '/anteprima';

/**
 * Dove porta "torna alla home" DA QUI.
 *
 * ── PERCHÉ ESISTE ───────────────────────────────────────────────────────────
 *
 * Il marchio dell'header linkava sempre `/`. In anteprima quel link porta fuori
 * dalla pagina che si sta guardando: `/it` in preview è la landing di holding,
 * non la home completa. Chi sta valutando il sito ci clicca sopra e si ritrova
 * altrove, senza un modo ovvio di tornare.
 *
 * ── PERCHÉ IN UN FILE SUO E NON DENTRO Logo ─────────────────────────────────
 *
 * Non è una faccenda del marchio: è il fatto che in anteprima LA HOME È
 * UN'ALTRA. Il marchio è solo il primo che se ne accorge. Se domani serve a un
 * secondo posto — una briciola di pane, un rimando da una 404 interna — quello
 * pesca da qui invece di ricopiare la condizione, e le due copie non possono
 * divergere.
 *
 * E quando la rotta di anteprima verrà cancellata (all'apertura, con `preLaunch`
 * a false, la home mostra lo stesso componente) si cancella questo file e il
 * compilatore elenca da solo chi lo usava. Con la condizione sparsa nei
 * componenti, invece, resterebbe lì a puntare a una rotta che non esiste più.
 *
 * ── SUL RENDER DEL SERVER ───────────────────────────────────────────────────
 *
 * `usePathname` di next-intl legge il percorso SENZA il prefisso di locale
 * (`/anteprima`, non `/it/anteprima`) ed è disponibile anche durante il render
 * lato server dei componenti client: l'href esce già giusto nell'HTML, non si
 * corregge dopo l'idratazione. Verificato leggendo l'HTML costruito, non il DOM
 * — un href che si sistema dopo sarebbe inutile per chi clicca subito.
 */
export function useHomeHref(): string {
  const pathname = usePathname();
  return pathname.startsWith(ANTEPRIMA) ? ANTEPRIMA : '/';
}

/**
 * Se la pagina che si sta guardando È la home — comunque ci si sia arrivati.
 *
 * ── PERCHÉ NON BASTA `pathname === '/'` ─────────────────────────────────────
 *
 * Perché in pre-apertura la home completa vive su `/anteprima`, e chi la guarda
 * lì sta guardando la home: sopra c'è l'hero a tutto schermo, col video. Un
 * header che si credesse "su una pagina interna" si dipingerebbe solido sopra
 * quell'hero, cioè esattamente dove deve essere trasparente.
 *
 * Il difetto è nato con /privacy e /cookie-policy: sono le prime pagine interne
 * di 3No, e per farle funzionare l'header ha dovuto imparare a distinguere la
 * home dal resto (`transparent={isHome}` in components/header/Header.tsx).
 * Senza questa funzione la distinzione sarebbe stata giusta per due pagine e
 * sbagliata per l'anteprima.
 *
 * Sta QUI accanto a `useHomeHref` e non nell'header perché è la stessa
 * conoscenza — "in anteprima la home è un'altra" — e due copie di quella
 * conoscenza divergerebbero. Quando la rotta di anteprima verrà cancellata,
 * questo file se ne va con lei e il compilatore elenca da solo chi lo usava.
 */
export function useIsHome(): boolean {
  const pathname = usePathname();
  return pathname === '/' || pathname.startsWith(ANTEPRIMA);
}
