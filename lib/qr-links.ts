/**
 * Dati della pagina link-in-bio `/qr`. Sorgente DEDICATA: NON dipende da
 * restaurant-config (la /qr è una utility standalone, con routing e stile propri).
 *
 * `href: null` = voce non ancora disponibile → NON renderizzata dalla pagina.
 * L'ordine dell'array è l'ordine di rendering.
 *
 * Le etichette sono in italiano e restano qui (non i18n): la /qr è una pagina
 * utility mono-lingua, indipendente dal sistema di traduzioni del sito.
 */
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
  {id: 'reserve', label: 'Prenota', href: 'tel:+393773790834', primary: true},
  {id: 'menu', label: 'Menù', href: null},
  {
    id: 'instagram',
    label: 'Instagram',
    href: 'https://instagram.com/3no.lounge',
    external: true
  },
  /*
   * "Come arrivare": stesso link reale già in restaurant-config (`map.directionsUrl`).
   * Va RICOPIATO a mano — questo file è mono-lingua e volutamente indipendente
   * dal config (vedi intestazione), quindi non si aggiorna da solo: se un
   * giorno cambia il link nel config, va cambiato anche qui.
   */
  {
    id: 'directions',
    label: 'Come arrivare',
    href: 'https://maps.app.goo.gl/A9RQob6hk484S1oWA',
    external: true
  },
  // TODO: URL delle recensioni della scheda Google di 3No — manca (lo stesso che
  // serve a `reviews.googleUrl` in restaurant-config). Finché è null la voce non
  // viene resa.
  {id: 'review', label: 'Lascia una recensione su Google', href: null, external: true},
  {id: 'vcard', label: 'Salva contatto', href: '/qr/vcard'},
  {id: 'website', label: 'Sito', href: null}
];
