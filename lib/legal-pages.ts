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
 * Tre consumatori, e non fanno la stessa cosa:
 *  - il FORM di prenotazione rende il link all'informativa solo se la pagina
 *    esiste;
 *  - il FOOTER rende i due link legali, ognuno col proprio flag: possono
 *    arrivare in momenti diversi, e chi arriva per primo compare da solo;
 *  - la GUARD (lib/config-checks.ts) FALLISCE finché l'informativa non esiste,
 *    così il form con le allergie non può andare online senza.
 *
 * Quando le pagine esisteranno: portare le costanti a `true`. La guard smette
 * di lamentarsi e i link compaiono, in un colpo solo.
 *
 * Tipizzate `boolean` e non lasciate ai letterali `false` di proposito: così i
 * rami con il <Link> restano codice vivo per TypeScript e per il linter, invece
 * di diventare rami morti che il prossimo passaggio è tentato di cancellare.
 *
 * ⚠️ `COOKIE_POLICY_EXISTS` VIVE QUI DA ORA. Stava dentro
 * components/consent/CookieBanner.tsx, che era il suo unico lettore; da quando
 * lo legge anche il footer, due copie della stessa verità avrebbero potuto
 * divergere — ed è il caso previsto dal commento che stava proprio lì. Il
 * banner ora la importa da questo file.
 */
export const PRIVACY_POLICY_EXISTS: boolean = false;

/** Percorso dell'informativa, quando esisterà. Locale aggiunto dal Link i18n. */
export const PRIVACY_POLICY_PATH = '/privacy';

export const COOKIE_POLICY_EXISTS: boolean = false;

/** Percorso della cookie policy, quando esisterà. Locale dal Link i18n. */
export const COOKIE_POLICY_PATH = '/cookie-policy';
