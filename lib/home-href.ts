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
