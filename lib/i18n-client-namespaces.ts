/**
 * I namespace di traduzione che finiscono NEL BROWSER, e il filtro che li
 * seleziona.
 *
 * ── PERCHÉ ESISTE QUESTO ELENCO ─────────────────────────────────────────────
 *
 * `NextIntlClientProvider` senza prop `messages` prende quelle della richiesta,
 * cioè TUTTE, e le serializza nel payload di ogni pagina. Nel caso di 3No erano
 * 29,5 KB per pagina — il 51% della /qr, che si apre al tavolo su rete mobile —
 * e dentro c'erano anche i testi integrali di privacy e cookie policy, resi da
 * componenti SERVER e spediti a chiunque aprisse qualunque pagina.
 *
 * Passando `messages` filtrate, nel browser arriva solo ciò che un componente
 * client chiede davvero: 3,2 KB sui 27,8 del dizionario.
 *
 * ── PERCHÉ UNA COSTANTE CONDIVISA E NON DUE ELENCHI ─────────────────────────
 *
 * I provider sono due — `app/[locale]/layout.tsx` per il sito e
 * `app/not-found.tsx` per la 404, che ha un <html> suo — e montano la stessa
 * cornice (`SiteChrome`), quindi hanno esattamente lo stesso fabbisogno. Due
 * elenchi paralleli sarebbero divergenti al primo componente nuovo, e la
 * divergenza si vedrebbe solo a runtime e solo su una delle due pagine.
 *
 * ── COSA SUCCEDE SE QUI MANCA UN NAMESPACE ──────────────────────────────────
 *
 * Il componente client che lo chiede fallisce a RUNTIME. Il compilatore non può
 * accorgersene: `useTranslations('Qualcosa')` è una stringa, non un tipo.
 * Per questo l'elenco NON è lasciato alla memoria di chi modifica: lo verifica
 * `lib/client-namespace-check.ts`, che legge i sorgenti e confronta, e che gira
 * a ogni build (next.config.ts) e con `pnpm check-namespaces`.
 *
 * Quindi: si aggiunge un namespace qui quando un componente client lo usa, e lo
 * si toglie quando non lo usa più. Il controllo dice quale.
 */

/**
 * Namespace usati da almeno un componente client (o da un hook che un
 * componente client importa). In ordine di comparsa nella cornice: header e
 * navigazione, CTA, banner dei cookie, modulo di prenotazione.
 */
export const CLIENT_NAMESPACES = ['Nav', 'Cta', 'Header', 'Consent', 'Reservation'] as const;

export type ClientNamespace = (typeof CLIENT_NAMESPACES)[number];

/**
 * Le sole traduzioni da passare a `NextIntlClientProvider`.
 *
 * Salta i namespace assenti invece di copiarli come `undefined`: se una chiave
 * dell'elenco resta indietro rispetto a `messages/*.json`, nel payload non
 * finisce una voce vuota — e il controllo dei sorgenti, che è l'altra metà di
 * questo meccanismo, se ne accorge comunque.
 */
export function pickClientMessages<T extends Record<string, unknown>>(
  messages: T
): Partial<T> {
  const picked: Partial<T> = {};
  for (const namespace of CLIENT_NAMESPACES) {
    const value = messages[namespace as keyof T & string];
    if (value != null) picked[namespace as keyof T & string] = value;
  }
  return picked;
}
