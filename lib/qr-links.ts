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
 *   1. dall'i18n — le etichette stanno qui, una per lingua, e la pagina non
 *      monta next-intl né ha un `[locale]` nell'URL. (Erano solo italiane
 *      finché la /qr era monolingua; il dizionario delle lingue è in
 *      lib/qr-lang.ts, che è anche il posto dove sta scritto come aggiungerne
 *      una.);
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
import {GOOGLE_REVIEW_WRITE_URL} from '@/lib/google-review-url';
import {type QrLang} from '@/lib/qr-lang';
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
  /**
   * Etichetta del bottone, una per lingua. `Record<QrLang, string>` e non una
   * stringa: il compilatore pretende ogni lingua dichiarata in `QR_LANGS`,
   * quindi aggiungerne una senza tradurre i bottoni non compila — invece di
   * lasciare in pagina un bottone in italiano dentro un menù inglese.
   */
  label: Record<QrLang, string>;
  /** Destinazione. `null` = non ancora disponibile → non renderizzato. */
  href: string | null;
  /** Se true, bottone evidenziato come CTA principale. */
  primary?: boolean;
  /** Se true, link esterno → apertura in nuova scheda + rel di sicurezza. */
  external?: boolean;
  /**
   * Se true, la pagina aggiunge `data-reserve` al bottone e il form di
   * prenotazione lo intercetta: toccandolo si apre il modulo, non parte la
   * telefonata.
   *
   * ⚠️ L'`href` RESTA UN `tel:`, e non è un residuo. È il comportamento senza
   * JavaScript: il form è un componente client, e se non arriva — rete del
   * lungomare, browser vecchio — il bottone deve comunque fare qualcosa di
   * utile per chi è seduto al tavolo. Con JS apre il modulo (il listener fa
   * `preventDefault`), senza JS chiama. Il comportamento peggiore è quello di
   * prima: un bottone che non fa niente.
   */
  reserve?: boolean;
}

/*
 * ORDINE DEI BOTTONI = ordine di questo elenco, e non è estetica: è la sequenza
 * in cui servono a chi ha appena inquadrato il QR **stando seduto al tavolo**.
 *
 *   [Menù]      ← NON è qui dentro: non è un link, è un pannello che si apre
 *   Prenota        nella pagina stessa. Lo rende `QrMenu`, prima di questa lista.
 *   Visita il nostro sito
 *   Instagram
 *   Come arrivare
 *   Lascia una recensione su Google
 *   Salva contatto
 *
 * `primary` resta solo su "Prenota": insieme al pannello Menù sono le due cose
 * per cui uno scansiona il codice, e sono le sole due piene. Le altre cinque
 * hanno bordo sottile e fondo attenuato — vedi BUTTON_SECONDARY in page.tsx.
 */
export const qrLinks: readonly QrLink[] = [
  /*
   * PRENOTA — dal 29/09/2026 apre lo STESSO modulo del sito (nome, persone,
   * data, ora, telefono, note, consenso, invio su WhatsApp), non più una
   * telefonata secca.
   *
   * (Qui c'era scritto che il bottone era un `tel:` e basta, e il form lo
   * diceva a sua volta nel commento sul listener. Era vero fino a quel giorno:
   * chi voleva prenotare dal tavolo poteva solo chiamare, anche mentre il sito
   * offriva il modulo a chiunque altro.)
   *
   * Il numero resta letto dalla FONTE, non ricopiato: prima era una copia a
   * mano di `reservation.location.phone.e164`, e un numero cambiato nel config
   * e non qui manda le prenotazioni nel vuoto, in silenzio. Ora quel `tel:` ha
   * due mestieri: è il ripiego senza JavaScript (vedi `reserve` nel tipo) ed è
   * il bersaglio del "Chiama" dentro il modulo.
   */
  {
    id: 'reserve',
    label: {it: 'Prenota', en: 'Book a table'},
    href: `tel:${restaurantConfig.reservation.location.phone.e164}`,
    primary: true,
    reserve: true
  },
  /*
   * "Visita il nostro sito" — compare SOLO a sito aperto.
   *
   * ⛔ IN PRE-APERTURA NON SI RENDE, ed è il motivo del ternario. Con
   * `preLaunch: true` la home è la landing di holding "Prossima apertura":
   * mandarci chi ha appena inquadrato il QR **stando seduto a un tavolo del
   * ristorante** è dirgli che il posto dove sta mangiando aprirà prossimamente.
   * Il bottone non è rotto, è la destinazione a non essere quella promessa —
   * e un bottone che mantiene male la sua promessa è peggio di un bottone che
   * non c'è.
   *
   * `null` e non un flag nuovo: la pagina filtra già `href !== null`, ed è lo
   * stesso meccanismo con cui questa voce è stata spenta finché il sito non
   * esisteva. Al lancio (`preLaunch: false`) il bottone compare da sé, senza
   * che nessuno debba ricordarsene.
   *
   * ⚠️ RELATIVO E NON 'https://3nolounge.it', di proposito. Sul deploy di
   * produzione questa pagina È SERVITA DA 3nolounge.it, quindi '/' porta
   * esattamente lì: stessa destinazione, scritta in un modo che non può puntare
   * all'host sbagliato. Un URL assoluto scritto a mano sarebbe una TERZA copia
   * del dominio (le altre due: `NEXT_PUBLIC_SITE_URL` su Vercel e il commento
   * in lib/site-url.ts) e, in un deploy di anteprima, manderebbe chi prova la
   * pagina sul sito vero invece che sull'anteprima che sta provando.
   *
   * Nemmeno `SITE_URL` di lib/site-url.ts: risolve all'origine del deploy
   * corrente ed è giusto, ma è un URL assoluto calcolato per una cosa che qui
   * assoluta non deve essere. '/' è la stessa verità, più corta. (Nella vCard
   * invece serve assoluto, e infatti lì `SITE_URL` si usa: vedi
   * app/qr/vcard/route.ts.)
   *
   * NB: '/' passa dal middleware i18n e atterra su '/it'. Non `external`: è il
   * nostro sito, non si apre in una scheda nuova.
   */
  {
    id: 'website',
    label: {it: 'Visita il nostro sito', en: 'Visit our website'},
    href: restaurantConfig.preLaunch === true ? null : '/'
  },
  {
    id: 'instagram',
    label: {it: 'Instagram', en: 'Instagram'},
    href: 'https://instagram.com/3no.lounge',
    external: true
  },
  {
    id: 'directions',
    label: {it: 'Come arrivare', en: 'How to get here'},
    href: directionsHref,
    external: true
  },
  /*
   * URL di SCRITTURA: apre il form "lascia una recensione" già sulla scheda di
   * 3No. È una risorsa DIVERSA da `reviews.googleUrl` nel config, che è l'URL
   * di LETTURA (`search.google.com/local/reviews?placeid=…`, bersaglio della
   * CTA "Leggi tutte su Google" in home). Due link diversi per due azioni
   * diverse.
   *
   * NON è più scritto qui: da quando anche la sezione recensioni della home
   * invita a lasciarne una, questo indirizzo aveva due usi e stava per avere
   * due copie. Vive in `lib/google-review-url.ts`, che è anche il posto dove
   * sta scritto perché non è nel config e perché non si ricava dal placeId.
   */
  {
    id: 'review',
    label: {it: 'Lascia una recensione su Google', en: 'Leave a Google review'},
    href: GOOGLE_REVIEW_WRITE_URL,
    external: true
  },
  {id: 'vcard', label: {it: 'Salva contatto', en: 'Save contact'}, href: '/qr/vcard'}
];
