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
 * ✓ LE DUE PAGINE ESISTONO, e le costanti sono a `true` dal commit 4bea210.
 * Questo blocco è scritto al presente perché descriveva un futuro che è già
 * arrivato: «quando le pagine esisteranno, portare le costanti a true».
 *
 * Tre consumatori, e non fanno la stessa cosa:
 *  - il FORM di prenotazione rende il link all'informativa — e lo rende perché
 *    il flag è true: se tornasse false il link sparirebbe da sé, invece di
 *    puntare a un 404;
 *  - il FOOTER rende i due link legali, ognuno col proprio flag: sono separati
 *    perché le due pagine potevano arrivare in momenti diversi;
 *  - la GUARD (lib/config-checks.ts) fallirebbe se l'informativa sparisse,
 *    così il form con le allergie non può restare online senza. Oggi quel check
 *    passa, ed è il solo motivo per cui `check-config` è sceso a due voci.
 *
 * ⛔ NON PORTARE QUESTE COSTANTI A `false` PER NASCONDERE I LINK. Sono la
 * dichiarazione che le pagine ESISTONO, non un interruttore di visibilità:
 * abbassarle mentre il form raccoglie le allergie rimette online un consenso
 * senza informativa raggiungibile. Se una pagina va tolta, va tolto anche il
 * trattamento che la richiede.
 *
 * Tipizzate `boolean` e non lasciate ai letterali di proposito: così ENTRAMBI i
 * rami — quello con il <Link> e quello senza — restano codice vivo per
 * TypeScript e per il linter, invece di diventare rami morti che il prossimo
 * passaggio è tentato di cancellare. Oggi è il ramo SENZA link a non girare
 * mai, ed è quello che serve tenere compilato.
 *
 * ⚠️ `COOKIE_POLICY_EXISTS` VIVE QUI DA ORA. Stava dentro
 * components/consent/CookieBanner.tsx, che era il suo unico lettore; da quando
 * lo legge anche il footer, due copie della stessa verità avrebbero potuto
 * divergere — ed è il caso previsto dal commento che stava proprio lì. Il
 * banner ora la importa da questo file.
 */
export const PRIVACY_POLICY_EXISTS: boolean = true;

/** Percorso dell'informativa. Il prefisso di lingua lo aggiunge il Link i18n. */
export const PRIVACY_POLICY_PATH = '/privacy';

export const COOKIE_POLICY_EXISTS: boolean = true;

/** Percorso della cookie policy. Il prefisso di lingua lo aggiunge il Link i18n. */
export const COOKIE_POLICY_PATH = '/cookie-policy';
