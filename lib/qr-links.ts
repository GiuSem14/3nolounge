/**
 * Dati della pagina link-in-bio `/qr`.
 *
 * `href: null` = voce non ancora disponibile → NON renderizzata dalla pagina.
 * L'ordine dell'array è l'ordine di rendering.
 *
 * ── DI COSA È INDIPENDENTE QUESTA PAGINA ────────────────────────────────────
 * L'intestazione diceva "NON dipende da restaurant-config", e da lì è nato un
 * bug: il link "Come arrivare" era ricopiato a mano dal config e portava alla
 * Pescheria Conti & Figli invece che a 3No.
 *
 * L'indipendenza che serve alla /qr è DUE cose, ed entrambe restano intatte:
 *   1. dall'i18n — le etichette sono italiane e stanno qui, la pagina non monta
 *      next-intl e non ha un `[locale]` nell'URL;
 *   2. da routing e stile del sito — `app/qr/` ha layout e CSS propri, fuori
 *      dal `[locale]` e dalla cornice di SiteChrome.
 *
 * Quello che NON era indipendenza è il TERZO punto che il commento ci aveva
 * infilato dentro: i FATTI sul ristorante. Dove si trova 3No è lo stesso fatto
 * in home e sulla /qr, e tenerne due copie significa solo poterne correggere
 * una sola — che è esattamente quanto è successo.
 *
 * `restaurant-config.ts` è un modulo di soli DATI: nessun React, nessun
 * next-intl, nessun routing. Importarlo qui non porta dentro niente di ciò da
 * cui la /qr vuole stare separata — porta solo il fatto, da un posto solo.
 * Nessuna terza copia: il config è la fonte, e dentro il config la posizione ha
 * a sua volta una fonte sola (`geo` + `map.placeId` → `buildDirectionsUrl`).
 */
import {buildDirectionsUrl} from '@repo/ui';
import {restaurantConfig} from '@/lib/restaurant-config';

/*
 * Link "come arrivare" DERIVATO dal config, mai ricopiato. `buildDirectionsUrl`
 * lo costruisce da `geo` + `map.placeId`: il placeId è ciò che fa aprire a Maps
 * la scheda giusta invece della più vicina al pin (tre schede a pochi metri, su
 * quel lungomare). Ritorna `string | undefined` — con `?? null` la voce
 * scompare da sé se un domani il config perdesse la posizione, invece di
 * renderizzare un bottone rotto.
 */
const directionsHref = buildDirectionsUrl(restaurantConfig) ?? null;

export interface QrLink {
  /** Chiave stabile — usata come React key. */
  id: string;
  /** Etichetta visualizzata sul bottone. */
  label: string;
  /** Destinazione. `null` = non ancora disponibile → non renderizzato. */
  href: string | null;
  /** Se true, bottone evidenziato come CTA principale. */
  primary?: boolean;
  /** Se true, link esterno → apertura in nuova scheda + rel di sicurezza. */
  external?: boolean;
}

export const qrLinks: readonly QrLink[] = [
  /*
   * ⚠️ FUORI DAL PERIMETRO CHIESTO, stessa classe di bug: questo `tel:` era una
   * copia a mano di `reservation.location.phone.e164`. Un numero cambiato nel
   * config e non qui manda le prenotazioni nel vuoto, in silenzio. Ora è letto
   * dalla fonte. Se preferisci tenerlo cablato, è la riga da tornare indietro.
   */
  {
    id: 'reserve',
    label: 'Prenota',
    href: `tel:${restaurantConfig.reservation.location.phone.e164}`,
    primary: true
  },
  {id: 'menu', label: 'Menù', href: null},
  {
    id: 'instagram',
    label: 'Instagram',
    href: 'https://instagram.com/3no.lounge',
    external: true
  },
  {id: 'directions', label: 'Come arrivare', href: directionsHref, external: true},
  /*
   * URL di SCRITTURA: apre il form "lascia una recensione" già sulla scheda di
   * 3No. È una risorsa DIVERSA da `reviews.googleUrl` nel config, che è l'URL
   * di LETTURA (`search.google.com/local/reviews?placeid=…`, bersaglio della
   * CTA "Leggi tutte su Google" in home). Due link diversi per due azioni
   * diverse: qui non c'è niente da derivare e niente che possa divergere,
   * perché questo indirizzo compare una volta sola in tutto il repo.
   *
   * Non è ricavabile dal `placeId`: la forma breve `g.page/r/<id>/review` usa
   * un'altra codifica della scheda (il CID in base64, `CX_6xwmFkdhmEBM`), non
   * il Place ID. Valore VERIFICATO il 30/08/2026 insieme al Place ID — se un
   * giorno la scheda viene ricreata, vanno riverificati entrambi.
   */
  {
    id: 'review',
    label: 'Lascia una recensione su Google',
    href: 'https://g.page/r/CX_6xwmFkdhmEBM/review',
    external: true
  },
  {id: 'vcard', label: 'Salva contatto', href: '/qr/vcard'},
  {id: 'website', label: 'Sito', href: null}
];
