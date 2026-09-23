/**
 * Lingue e testi della pagina `/qr`.
 *
 * ── PERCHÉ UN DIZIONARIO QUI E NON L'i18n DEL SITO ──────────────────────────
 *
 * I NOMI dei piatti, le note e le sezioni della carta continuano a venire da
 * `messages/*.json` via `getTranslations({locale})`: sono gli stessi testi della
 * home e duplicarli sarebbe il modo più rapido per farli divergere. Qui stanno
 * SOLO le stringhe che esistono unicamente nella /qr — le etichette dei bottoni,
 * le linguette del pannello, il titolo della pagina — che nell'i18n del sito non
 * hanno un posto e che non sono mai state lì (prima erano scritte a mano nei
 * componenti, in italiano).
 *
 * La /qr non monta next-intl: vive fuori dall'albero `[locale]`, ha un layout e
 * un CSS suoi, e l'URL stampato sui QR dei tavoli deve restare `/qr`. Il locale
 * quindi non si deduce dalla rotta del sito: lo dichiara questo file e lo passa
 * la pagina.
 *
 * ── AGGIUNGERE UNA LINGUA ───────────────────────────────────────────────────
 *
 *  1. una voce in `QR_LANGS` (il codice diventa il segmento di URL: `/qr/<code>`);
 *  2. una voce in `QR_UI` — TypeScript la pretende, `Record<QrLang, …>`;
 *  3. le etichette dei bottoni in `lib/qr-links.ts`, per lo stesso motivo;
 *  4. la bandiera in `components/qr/QrLangSwitcher.tsx` (`FLAGS`), unico pezzo
 *     che non è dato ma disegno;
 *  5. i testi del menù in `messages/<code>.json`, come per il resto del sito.
 * Il middleware e `generateStaticParams` leggono `QR_LANGS`: non si toccano.
 *
 * ⚠️ Modulo di soli DATI, senza React e senza import: lo legge anche il
 * middleware, che gira su runtime edge.
 */

export interface QrLangDef {
  /** Codice ISO. È anche il segmento di URL e il valore del cookie di scelta. */
  code: string;
  /** Sigla sul pulsante dello switcher ('IT', 'EN'). */
  short: string;
  /** Nome della lingua NELLA PROPRIA lingua, come si usa nei selettori. */
  name: string;
  /** Locale per `Intl.NumberFormat` dei prezzi ('12,00 €' vs '€12.00'). */
  priceLocale: string;
}

/**
 * La PRIMA voce è la lingua predefinita, quella servita su `/qr` senza segmento
 * di lingua: è l'URL stampato sui QR dei tavoli, e resta italiano.
 */
export const QR_LANGS = [
  {code: 'it', short: 'IT', name: 'Italiano', priceLocale: 'it-IT'},
  {code: 'en', short: 'EN', name: 'English', priceLocale: 'en-GB'}
] as const satisfies readonly QrLangDef[];

export type QrLang = (typeof QR_LANGS)[number]['code'];

/** Lingua servita su `/qr` senza segmento: l'URL stampato non cambia. */
export const DEFAULT_QR_LANG: QrLang = QR_LANGS[0].code;

export function isQrLang(value: string): value is QrLang {
  return QR_LANGS.some((lang) => lang.code === value);
}

/**
 * Percorso della pagina in una lingua: `/qr` per la predefinita, `/qr/<code>`
 * per le altre. Fonte unica — lo usano lo switcher, l'auto-rilevamento e il
 * middleware, così nessuno dei tre scrive l'URL a mano.
 */
export function qrPath(code: QrLang): string {
  return code === DEFAULT_QR_LANG ? '/qr' : `/qr/${code}`;
}

/**
 * Cookie in cui vive la lingua scelta.
 *
 * ⚠️ NON LO SCRIVE SOLO LO SWITCHER, e conviene saperlo prima di ragionarci
 * sopra: `NEXT_LOCALE` è il cookie di next-intl, e il middleware del SITO lo
 * scrive da sé quando qualcuno apre una pagina in una lingua diversa da quella
 * del suo browser (verificato il 23/09/2026: `GET /it` con
 * `Accept-Language: en-US` risponde con `Set-Cookie: NEXT_LOCALE=it`). Quindi
 * qui dentro non c'è «la scelta esplicita di chi legge», c'è L'ULTIMA LINGUA
 * IN CUI HA VISTO QUESTO SITO — sia che l'abbia scelta sulla /qr, sia che sia
 * arrivato su /it da un link. Per la /qr va bene: in entrambi i casi è la
 * lingua in cui sta leggendo, ed è meglio di quella del sistema operativo.
 * Se un domani dovesse valere solo la scelta ESPLICITA, serve un cookie
 * dedicato — e allora va aggiornata la cookie policy, che li elenca uno per uno.
 *
 * ⚠️ È `NEXT_LOCALE` e non un cookie nuovo. Due motivi, nell'ordine:
 *
 *  1. la cookie policy elenca i cookie uno per uno, e oggi ne dichiara due
 *     (`NEXT_LOCALE` e `3no-consenso-cookie`). Aggiungerne un terzo senza
 *     aggiornare l'informativa la renderebbe falsa;
 *  2. la scelta è la stessa cosa: chi legge la /qr in inglese vuole il sito in
 *     inglese.
 *
 * ⛔ VA SCRITTO SENZA SCADENZA (cookie di sessione). La cookie policy dice
 * testualmente che `NEXT_LOCALE` «non ha una scadenza impostata, il browser lo
 * cancella quando lo chiudi»: metterci un `max-age` renderebbe falsa quella
 * riga. Se un domani la scelta deve sopravvivere alla sessione, prima si
 * aggiorna l'informativa.
 */
export const QR_LANG_COOKIE = 'NEXT_LOCALE';

export interface QrUiTexts {
  /** `<title>` della pagina. */
  metaTitle: string;
  /** `aria-label` della pila di bottoni. */
  navLabel: string;
  /** Bottone che apre e chiude il pannello del menù. */
  menuButton: string;
  /** `aria-label` del gruppo di linguette. */
  menuTablist: string;
  /** Linguette del pannello, per id. */
  menuTabs: {cucina: string; cocktail: string; vini: string};
  /** `aria-label` del selettore di lingua. */
  langLabel: string;
}

export const QR_UI: Record<QrLang, QrUiTexts> = {
  it: {
    metaTitle: '3No · Contatti e link',
    navLabel: 'Contatti e link',
    menuButton: 'Menù',
    menuTablist: 'Sezioni del menù',
    menuTabs: {cucina: 'Cucina', cocktail: 'Cocktail', vini: 'Vini'},
    langLabel: 'Lingua'
  },
  en: {
    metaTitle: '3No · Contacts and links',
    navLabel: 'Contacts and links',
    menuButton: 'Menu',
    menuTablist: 'Menu sections',
    // 'Cucina' → 'Food': la linguetta italiana nomina il reparto, in inglese
    // 'Kitchen' direbbe il locale e non la carta.
    menuTabs: {cucina: 'Food', cocktail: 'Cocktails', vini: 'Wines'},
    langLabel: 'Language'
  }
};
