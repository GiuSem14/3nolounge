import {Hanken_Grotesk} from 'next/font/google';

/**
 * Il carattere dei titoli di 3No, caricato davvero.
 *
 * ── PERCHÉ ESISTE QUESTO FILE ───────────────────────────────────────────────
 *
 * Hanken Grotesk era DICHIARATO in `--font-display` (app/globals.css e
 * app/qr/qr.css) e non caricato da nessuna parte: niente `next/font`, niente
 * `@font-face`. La catena ripiegava sul secondo nome dell'elenco, quindi i
 * titoli del sito uscivano in Segoe UI su Windows e in `system-ui` altrove.
 * Non si notava perché un ripiego non è un errore: è solo un altro carattere.
 * Misurato prima di intervenire: la stessa stringa in `"Hanken Grotesk"` e in
 * una famiglia inventata dava 482,53 px identici — cioè il browser non aveva
 * quel font e nessuno se n'era accorto.
 *
 * ── PERCHÉ IN UN MODULO E NON NEL LAYOUT ────────────────────────────────────
 *
 * 3No ha TRE alberi che emettono un `<html>` per conto proprio:
 *   app/[locale]/layout.tsx  — il sito
 *   app/not-found.tsx        — la 404 globale, fuori da [locale]
 *   app/qr/layout.tsx        — la link-in-bio del QR, con un CSS suo
 * Ognuno dei tre deve mettere la classe del font sul proprio `<html>`, e
 * `next/font` va invocato UNA volta sola: due chiamate con opzioni diverse
 * generano due famiglie diverse e due file da scaricare. Al Fogher risolve la
 * stessa cosa con `SiteShell`, che però è un guscio completo (header, footer,
 * tema): qui serviva solo il font, e un guscio per tre righe sarebbe stato un
 * rifacimento travestito da fix.
 *
 * ── PERCHÉ LA VARIABILE E NON I PESI STATICI ────────────────────────────────
 *
 * I pesi usati a schermo sono TRE — 400 (voci del menu mobile, peso ereditato),
 * 500 (`font-medium`: hero, titoli di sezione, piatti, titolo del form) e 600
 * (`font-semibold`, che `Heading` di @repo/ui mette su ogni h2/h3) — e il file
 * variabile costa MENO dei tre statici messi insieme, oltre a coprire da solo
 * qualunque peso comparisse domani. Le misure sono nel commit.
 *
 * Niente `italic`: in 3No nessun elemento con `font-display` è corsivo. Le due
 * varianti corsive di @repo/ui (`NavLinks` variante mobile, `SiteFooter`
 * condiviso) NON sono montate qui — il menu mobile usa `mobileMenuVariant
 * ="panel"`, che ha un markup proprio, e il footer è quello d'app. Aggiungere
 * lo stile corsivo raddoppierebbe i file per zero caratteri a schermo.
 *
 * `subsets: ['latin']`: italiano e inglese ci stanno dentro. `latin-ext`
 * servirebbe per polacco, ceco, turco; `cyrillic-ext` e `vietnamese` non
 * riguardano nessuna delle lingue del sito.
 *
 * `display: 'swap'`: il testo si vede subito col ripiego e viene ridisegnato
 * quando il font arriva. L'alternativa (`block`) terrebbe i titoli INVISIBILI
 * fino a 3 secondi — su una connessione lenta è esattamente ciò che non si vuole
 * sulla prima schermata.
 *
 * Lo spostamento del testo allo swap è contenuto da `adjustFontFallback`, attivo
 * di default in `next/font/google`: Next genera un `@font-face` di ripiego con
 * `size-adjust`, `ascent-override` e `descent-override` calcolati sulle metriche
 * reali di Hanken Grotesk, così il ripiego occupa quasi lo stesso spazio.
 */
export const hankenGrotesk = Hanken_Grotesk({
  subsets: ['latin'],
  // Nessun `weight`: si prende l'asse variabile (100–900) in un file solo.
  variable: '--font-hanken',
  display: 'swap'
});
