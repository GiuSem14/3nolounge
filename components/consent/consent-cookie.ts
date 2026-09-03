/**
 * Lettura e scrittura della scelta sui cookie, su cookie di prima parte.
 *
 * Modulo puro (nessun React), condiviso dal provider e dai componenti che
 * devono sapere se l'utente ha acconsentito.
 *
 * Perché un cookie e non `localStorage`: la scelta è un dato di preferenza
 * legato al dominio e con una scadenza dichiarata nella cookie policy — e un
 * cookie ha la scadenza scritta dentro, che il browser fa rispettare. Con
 * `localStorage` la "durata 6 mesi" sarebbe una promessa che nessuno applica.
 *
 * Il cookie NON è HttpOnly di proposito: deve essere leggibile dal client,
 * perché è il client a decidere se montare l'iframe della mappa.
 */

/** Nome del cookie di consenso. Dichiarato nella cookie policy: tenerli allineati. */
export const CONSENT_COOKIE = '3no-consenso-cookie';

/** Durata del consenso: 6 mesi, in secondi. */
export const CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 182;

/** Etichetta leggibile della durata, per la cookie policy (i18n usa la propria). */
export const CONSENT_DURATION_MONTHS = 6;

/**
 * Stato del consenso.
 * - `'accepted'` → l'utente ha acconsentito ai cookie di terze parti (mappa);
 * - `'rejected'` → l'utente ha rifiutato;
 * - `null` → non ha ancora scelto. **Equivale al rifiuto nei fatti**: finché è
 *   null non viene caricato nulla di terze parti. La differenza è solo che il
 *   banner continua a chiedere.
 */
export type ConsentValue = 'accepted' | 'rejected';

export function readConsent(): ConsentValue | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${CONSENT_COOKIE}=`));
  const value = match?.slice(CONSENT_COOKIE.length + 1);
  return value === 'accepted' || value === 'rejected' ? value : null;
}

export function writeConsent(value: ConsentValue): void {
  if (typeof document === 'undefined') return;
  // `secure` solo su https: in locale (http://localhost) il browser scarterebbe
  // un cookie Secure e la scelta non verrebbe mai memorizzata.
  const secure = window.location.protocol === 'https:' ? '; secure' : '';
  document.cookie = `${CONSENT_COOKIE}=${value}; path=/; max-age=${CONSENT_MAX_AGE_SECONDS}; samesite=lax${secure}`;
}
