/**
 * Esistenza delle pagine legali di 3No.
 *
 * ── PERCHÉ NON STA NEL CONFIG ───────────────────────────────────────────────
 *
 * Il posto naturale sarebbe `restaurantConfig.reservation`, come flag accanto
 * agli altri. Non ci può stare: `reservation` è tipizzato `ReservationConfig`,
 * dichiarata in `packages/ui/src/reservation/types.ts`, e `restaurantConfig` è
 * annotato `RestaurantConfig` — una proprietà in più dentro quell'oggetto
 * letterale è un errore di excess property, respinto dal compilatore prima
 * ancora di essere una scelta di design. Aggiungerla al tipo vorrebbe dire
 * toccare il pacchetto condiviso con Al Fogher, che è in produzione.
 *
 * Vivendo qui, il flag è di 3No e basta: Al Fogher non lo vede e non ne è
 * toccato. Stessa via già presa per `GOOGLE_REVIEW_WRITE_URL`.
 *
 * ── COME SI USA ─────────────────────────────────────────────────────────────
 *
 * Due consumatori, e fanno cose opposte:
 *  - il FORM di prenotazione rende il link all'informativa solo se la pagina
 *    esiste (stessa tecnica di `COOKIE_POLICY_EXISTS` in CookieBanner);
 *  - la GUARD (lib/config-checks.ts) FALLISCE finché non esiste, così il form
 *    con le allergie non può andare online senza informativa.
 *
 * Quando la pagina esisterà: portare la costante a `true`. La guard smette di
 * lamentarsi e il link compare, in un colpo solo.
 *
 * Tipizzata `boolean` e non lasciata al letterale `false` di proposito: così il
 * ramo con il <Link> resta codice vivo per TypeScript e per il linter, invece
 * di diventare un ramo morto che il prossimo passaggio è tentato di cancellare.
 * È la stessa ragione — e la stessa forma — di COOKIE_POLICY_EXISTS.
 *
 * ⚠️ Quel gemello vive ancora dentro components/consent/CookieBanner.tsx.
 * Quando arriveranno le pagine legali, i due flag vanno a cadere insieme: se
 * invece uno dovesse sopravvivere all'altro, il posto giusto per entrambi è
 * questo file.
 */
export const PRIVACY_POLICY_EXISTS: boolean = false;

/** Percorso dell'informativa, quando esisterà. Locale aggiunto dal Link i18n. */
export const PRIVACY_POLICY_PATH = '/privacy';
