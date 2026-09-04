/**
 * URL per SCRIVERE una recensione sulla scheda Google di 3No.
 *
 * ── PERCHÉ STA QUI E NON NEL CONFIG ─────────────────────────────────────────
 *
 * Il posto naturale sarebbe `restaurantConfig.reviews`, accanto a `googleUrl`.
 * Non ci può stare: `ReviewsConfig` è dichiarata in
 * `packages/ui/src/restaurant/types.ts`, cioè nel pacchetto condiviso con Al
 * Fogher, che è in produzione — e il config di 3No è tipizzato su
 * quell'interfaccia, quindi una proprietà in più verrebbe rifiutata dal
 * compilatore prima ancora di essere una scelta di design.
 *
 * Questo modulo è la via che NON tocca il pacchetto: un solo valore, esportato
 * una volta, importato da chi serve. Se un domani si decide di aggiungere
 * `writeUrl?: string` a `ReviewsConfig`, questo file sparisce e le sue due
 * importazioni puntano al config — è una sostituzione meccanica.
 *
 * ── DUE URL DIVERSI, NON DUE COPIE ──────────────────────────────────────────
 *
 * `restaurantConfig.reviews.googleUrl` è l'URL di LETTURA
 * (`search.google.com/local/reviews?placeid=…`): porta all'elenco delle
 * recensioni già scritte. Questo è quello di SCRITTURA: apre il form "lascia
 * una recensione" già sulla scheda giusta. Sono due risorse distinte, con due
 * bottoni distinti in pagina — non due modi di scrivere lo stesso indirizzo.
 *
 * NON è derivabile dal `placeId`: la forma breve `g.page/r/<id>/review` usa il
 * CID della scheda codificato in base64 (`CX_6xwmFkdhmEBM`), che è un'altra
 * cosa dal Place ID (`ChIJcWEH4MK_ERMRf_rHCYWR2GY`). Valore VERIFICATO il
 * 30/08/2026 insieme al Place ID: se la scheda Google viene ricreata, vanno
 * riverificati entrambi.
 */
export const GOOGLE_REVIEW_WRITE_URL = 'https://g.page/r/CX_6xwmFkdhmEBM/review';
