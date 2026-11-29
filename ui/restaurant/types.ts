/**
 * Contratto dati per-ristorante (`RestaurantConfig`) e tipi collegati.
 *
 * Regola del confine (estende la regola d'oro del modulo prenotazione):
 * la config contiene SOLO struttura e dati non localizzati (chiavi stabili,
 * ancore, numeri, URL, orari machine-readable). I testi IT/EN (tagline,
 * label, nomi dei giorni) NON stanno qui: arrivano come props via next-intl,
 * o si derivano a runtime (`Intl.DateTimeFormat` per i nomi dei giorni).
 *
 * `RestaurantConfig` COMPONE `ReservationConfig`: il modulo prenotazione e i
 * suoi 5 componenti restano invariati (zero churn su codice già spedito).
 */

import type {ReservationConfig} from '../reservation/types';

/**
 * Sezioni di dominio di un sito ristorante. Le chiavi coincidono con il
 * namespace `Nav` dei messages (label localizzate) e con gli slug delle ancore.
 *
 * Nota su 'gallery' vs 'venue': Al Fogher dichiara "Il locale" come 'gallery'
 * (era nato come galleria fotografica generica e l'id è rimasto). 'venue' è il
 * nome corretto per quella sezione — mosaico degli SPAZI — ed è quello che usa
 * 3No. I due convivono di proposito: rinominare l'id in Al Fogher significherebbe
 * toccare config, ancora e chiave i18n di un sito già montato, senza guadagno.
 * Per le sezioni nuove usare 'venue'.
 */
export type RestaurantSectionId =
  | 'story'
  | 'chef'
  | 'kitchen'
  | 'menu'
  | 'wines'
  | 'events'
  | 'gallery'
  | 'venue'
  // Sezioni di 3No. 'sala' è distinta da 'venue': 'venue' è il mosaico degli
  // spazi in generale, 'sala' è la sala vista nell'arco della giornata (gruppo
  // giorno + gruppo sera) e ha un layout proprio.
  | 'sala'
  | 'cocktail'
  | 'reviews'
  | 'reserve'
  | 'contact';

/**
 * Una voce del sito, con la sua destinazione stabile tra le lingue.
 *
 * `href` è un'ANCORA nella home ('#storia') oppure una ROTTA dedicata
 * ('/menu'), per le sezioni che hanno una pagina propria. Il prefisso di lingua
 * NON si mette qui: lo aggiunge il Link i18n dell'app (la config resta
 * non localizzata).
 */
export interface RestaurantSection {
  id: RestaurantSectionId;
  /** Destinazione, stabile tra IT/EN — ancora ('#storia') o rotta ('/menu'). */
  href: `#${string}` | `/${string}`;
  /** In navigazione principale? Default true (assente = true). */
  inNav?: boolean;
}

/** True se la destinazione è una rotta ('/menu') e non un'ancora ('#storia'). */
export function isRouteHref(href: string): boolean {
  return href.startsWith('/');
}

/** Identità del ristorante: nomi propri e dati anagrafici, non localizzati. */
export interface RestaurantIdentity {
  /** Nome proprio del brand — es. 'Al Fogher'. Non localizzato. */
  name: string;
  /** Comune, usato nel lockup e in schema.org — es. 'Piazza Armerina'. */
  locality: string;
  /** Anno di fondazione — es. 1992. Assente se non applicabile (es. 3No). */
  foundedYear?: number;
}

export type SocialPlatform = 'instagram' | 'facebook' | 'tripadvisor' | 'google';
/** Solo URL, per piattaforma. Le voci assenti non vengono mostrate. */
export type SocialLinks = Readonly<Partial<Record<SocialPlatform, string>>>;

export type DayOfWeek =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday';
export type MealService = 'lunch' | 'dinner';
/** Orario 'HH:MM' su 24 ore — es. '12:30', '22:00'. */
export type TimeString = `${number}${number}:${number}${number}`;

/** Una fascia di servizio in un dato giorno. */
export interface ServiceHours {
  service: MealService;
  opens: TimeString;
  closes: TimeString;
}

/**
 * Orari settimanali. Giorno assente (o array vuoto) = chiuso.
 * Machine-readable: alimenta sia il display sia `openingHoursSpecification`
 * di schema.org. I nomi dei giorni si derivano con `Intl.DateTimeFormat`.
 */
export type WeeklyHours = Readonly<Partial<Record<DayOfWeek, readonly ServiceHours[]>>>;

export interface RestaurantAddress {
  /**
   * Indirizzo POSTALE, nella forma esatta della scheda Google Business Profile.
   * Alimenta `streetAddress` del JSON-LD, dove conta che sia identico al GBP
   * perché Google riconosca sito e attività come la stessa cosa — anche quando
   * quella forma è poco leggibile per una persona. Per il testo a schermo c'è
   * `displayLines`.
   */
  street: string;
  postalCode: string;
  locality: string;
  /** Provincia — es. 'EN' (Enna), 'RG' (Ragusa). */
  region: string;
  /** Codice paese ISO 3166-1 alpha-2 — es. 'IT'. */
  country: string;
  /**
   * Indirizzo come va MOSTRATO (footer, sezione Contatti): una riga per
   * elemento dell'array. Serve quando la forma postale è corretta ma illeggibile
   * — sigle di strade statali, incroci, troncature del GBP.
   *
   * Assente = si ricade su `street` + `locality (region)`, che è il
   * comportamento di sempre. NON tocca né il JSON-LD né i dati fiscali del
   * footer, che restano sulle rispettive fonti.
   */
  displayLines?: readonly string[];
}

export interface GeoCoordinates {
  latitude: number;
  longitude: number;
}

export interface MapConfig {
  /**
   * URL "come arrivare" ESPLICITO (Google Maps, Apple Maps, link breve
   * condiviso dal cliente…).
   *
   * ⚠️ Da usare SOLO quando `geo` non c'è. Se il config dichiara le coordinate,
   * il link va DERIVATO da quelle con `buildDirectionsUrl()` e questo campo
   * lasciato vuoto: scrivere le coordinate anche qui significa tenere lo stesso
   * dato in due posti, e prima o poi se ne corregge uno solo. È successo —
   * `geo` sbagliato di 31 km e la query string di questo campo sbagliata
   * insieme a lui, entrambe da correggere a mano.
   */
  directionsUrl?: string;
  /**
   * Place ID di Google del locale — es. 'ChIJrVoSQ90eERMRx-ADf1aDC9o'.
   * Con `geo` produce un link che apre la SCHEDA giusta invece di un puntino
   * sulla mappa. Opzionale: senza, il link porta comunque alle coordinate.
   */
  placeId?: string;
  /** URL per l'iframe della mappa incorporata. Opzionale. */
  embedUrl?: string;
}

/**
 * Riferimento a un'immagine di un carosello: chiave stabile (aggancia l'alt
 * i18n, come i piatti del menù) + sorgente. L'alt NON sta qui: vive nell'i18n,
 * agganciato tramite `id`.
 */
export interface CarouselImageRef {
  /** Chiave stabile: aggancia l'immagine al suo alt i18n. */
  id: string;
  /** Sorgente immagine (già ottimizzata). */
  src: string;
}

export interface RestaurantAssets {
  /** Immagine dell'hero della home — es. '/images/hero/al-fogher-hero-sala-mosaico.webp'. */
  heroImage: string;
  /** Immagine della sezione "La nostra storia" — es. '/images/storia/al-fogher-storia-angelo-chef.webp'. */
  storyImage: string;
  /** Immagine della sezione "La famiglia" — es. '/images/storia/al-fogher-storia-famiglia-treno.webp'. */
  familyImage: string;
  /**
   * Carosello della sezione "La nostra storia" (opzionale). Se presente ha la
   * precedenza su `storyImage`, che resta come fallback a immagine singola.
   */
  storyImages?: readonly CarouselImageRef[];
  /**
   * Carosello della sezione "La famiglia" (opzionale). Se presente ha la
   * precedenza su `familyImage`.
   */
  familyImages?: readonly CarouselImageRef[];
  /** Carosello della sezione "Sous Chef" (opzionale). */
  sousChefImages?: readonly CarouselImageRef[];
  /**
   * Carosello della sezione "Lo chef" (opzionale). Distinto da `sousChefImages`:
   * in Al Fogher lo chef è Angelo (sezione Storia) e Niccolò è il sous chef; in
   * 3No lo chef titolare è Niccolò e la sezione è la sua. Lista vuota o assente
   * = nessuna foto → la sezione resta, la cornice è vuota.
   */
  chefImages?: readonly CarouselImageRef[];
}

/**
 * Un piatto del menù. Qui stanno SOLO i dati non localizzati (chiave, prezzo,
 * immagine); i testi — nome, descrizione, alt — vivono nell'i18n, agganciati a
 * questo piatto tramite `id`.
 */
export interface MenuDish {
  /** Chiave stabile: aggancia il piatto ai testi i18n (nome, descrizione, alt). */
  id: string;
  /**
   * Prezzo in EURO (unità intera o decimale — es. 18, 12.5). Numero, non
   * stringa: la formattazione per lingua (€18,00 / €18.00) la fa l'app.
   */
  price: number;
  /**
   * Immagine del piatto — es. '/images/menu/al-fogher-menu-pasta.webp'.
   * OPZIONALE.
   *
   * ⚠️ Oggi NON è renderizzata: la pagina /menu è volutamente testuale (colonna
   * centrale, nessuna foto), e la vetrina in home ha una lista propria
   * (`menu.gallery`). Il campo resta perché l'abbinamento piatto→foto è dato
   * curato, utile a un eventuale menù al tavolo via QR. Se decidete che le foto
   * nel menù non torneranno, va rimosso: un campo che nessuno legge fa credere
   * che una foto comparirà, e non comparirà.
   */
  image?: string;
}

/**
 * Una portata del menù (antipasti, primi, secondi, dolci). Il NOME della
 * portata non sta qui: è una parola da tradurre e vive nell'i18n, agganciata
 * tramite `id`.
 */
export interface MenuCourse {
  /** Chiave stabile: aggancia la portata al suo nome i18n — es. 'antipasti'. */
  id: string;
  /** Piatti della portata, in ordine di rendering. */
  dishes: readonly MenuDish[];
}

/**
 * Posizione di una foto in un mosaico (`PhotoMosaic`):
 * - 'large'  → cella protagonista (2 colonne × 2 righe);
 * - 'wide'   → cella larga (2 colonne × 1 riga);
 * - 'tall'   → cella verticale (1 colonna × 2 righe);
 * - 'normal' → cella singola.
 */
export type MosaicSlot = 'large' | 'wide' | 'tall' | 'normal';

/** Presenza e ruolo di una foto in un mosaico. */
export interface MosaicPlacement {
  slot: MosaicSlot;
  /**
   * `object-position` della foto dentro la cella — es. 'center', '50% 30%'.
   * Default 'center'. Serve quando il soggetto non è al centro dello scatto:
   * la cella ritaglia (object-cover), e senza questo il piatto può finire
   * tagliato fuori. Da regolare guardando la foto nella sua cella.
   */
  focus?: string;
}

/**
 * Alias storici: il mosaico è nato in /menu, ora lo usa anche "Il locale".
 * Mantenuti per non rompere chi li importa già.
 * @deprecated Usare `MosaicSlot` / `MosaicPlacement`.
 */
export type MenuMosaicSlot = MosaicSlot;
/** @deprecated Usare `MosaicPlacement`. */
export type MenuMosaicPlacement = MosaicPlacement;

/**
 * Una foto della vetrina Menù. Solo chiave + immagine: l'alt vive nell'i18n
 * (Menu.gallery.<id>.alt), come per i caroselli.
 *
 * È una lista SEPARATA dalle portate: la vetrina è un assaggio visivo, il menù
 * è il documento in /menu. Tenerle distinte permette di mostrare anche piatti
 * fuori carta, e di cambiare il menù senza toccare le foto.
 */
export interface MenuGalleryRef {
  id: string;
  image: string;
  /**
   * Se presente, la foto compare ANCHE nel mosaico di /menu, nella posizione
   * indicata. Assente = solo vetrina in home. È qui che si sceglie quale scatto
   * merita la cella grande: l'ordine del mosaico segue quello di questa lista.
   */
  mosaic?: MosaicPlacement;
}

/**
 * Una foto destinata a un MOSAICO. Stesso confine delle altre liste: qui
 * chiave + sorgente + cella, l'alt vive nell'i18n (<Sezione>.gallery.<id>.alt).
 *
 * A differenza della vetrina Menù la cella NON è opzionale: queste foto
 * esistono solo per il mosaico, quindi ognuna deve dichiarare dove va. È la
 * manopola che serve per scegliere quale scatto va in evidenza.
 */
export interface MosaicPhotoRef {
  id: string;
  image: string;
  mosaic: MosaicPlacement;
}

/**
 * Nome storico: il tipo è nato per "Il locale", ora lo usano più sezioni.
 * Mantenuto perché è già importato altrove.
 */
export type VenuePhotoRef = MosaicPhotoRef;

/**
 * Sezione "Il locale" (#locale): mosaico degli spazi — sala, dehors, cantina.
 * Opzionale: assente o con `gallery` vuota, la sezione non viene resa.
 */
export interface VenueConfig {
  /** Foto degli spazi, in ordine di rendering nel mosaico. */
  gallery: readonly MosaicPhotoRef[];
}

/**
 * Sezione narrativa con MOSAICO invece dell'immagine singola: griglia di foto
 * affiancata a una colonna breve.
 *
 * ⚠️ Oggi NESSUN componente la rende. La rendeva `MosaicSplitSection`, rimosso
 * a settembre 2026 perché nessuna app lo montava più: 3No l'ha tolto dalla home
 * il 25 luglio (09ba0ec), ma il suo config valorizza ancora `story`.
 *
 * Esiste separata da `RestaurantAssets.storyImages` perché è un'altra forma:
 * `storyImages` è un CAROSELLO (foto che si alternano nello stesso riquadro, e
 * l'ordine è solo temporale), qui invece ogni foto occupa una cella dichiarata
 * e l'ordine determina la composizione. Un ristorante usa l'una o l'altra, non
 * entrambe: 3No ha scelto il mosaico, Al Fogher resta sul carosello.
 */
export interface StoryConfig {
  /** Foto del mosaico, in ordine di rendering. Vuota = sezione non resa. */
  gallery: readonly MosaicPhotoRef[];
}

/**
 * Momento della giornata di uno scatto della sala. È il dato che DECIDE la
 * composizione — non una didascalia: il mosaico raggruppa il giorno a sinistra
 * e la sera a destra, quindi cambiare questo valore sposta la foto di lato.
 */
export type SalaMoment = 'day' | 'evening';

/** Una foto della sala: sorgente + momento. Gli alt vivono nell'i18n, per `id`. */
export interface SalaPhotoRef {
  /** Chiave stabile: aggancia la foto al suo alt (Sala.gallery.<id>.alt). */
  id: string;
  image: string;
  moment: SalaMoment;
}

/**
 * Sezione "La sala" (#sala): la stessa sala di giorno e di sera, affiancate.
 * L'ordine dell'array NON conta per il raggruppamento (lo decide `moment`), ma
 * conta DENTRO ciascun gruppo: è l'ordine in cui le foto riempiono le colonne.
 * Opzionale: assente o con `gallery` vuota, la sezione non viene resa.
 */
export interface SalaConfig {
  gallery: readonly SalaPhotoRef[];
}

/** Un drink della griglia cocktail. Alt nell'i18n, per `id`. */
export interface CocktailDrinkRef {
  id: string;
  image: string;
}

/**
 * Sezione "Cocktail" (#cocktail): ritratti del barman a sinistra (carosello),
 * drink a destra (griglia).
 *
 * I due elenchi sono SEPARATI di proposito e non un'unica lista con un flag: i
 * ritratti scorrono nel tempo (carosello), i drink stanno tutti insieme nello
 * spazio (griglia). Sono due forme diverse, e tenerli distinti significa che
 * sostituire la resa di uno non tocca l'altro.
 */
export interface CocktailConfig {
  /** Ritratti del barman: carosello a tutta altezza nella colonna sinistra. */
  portraits: readonly CarouselImageRef[];
  /** I drink: griglia (oggi 3×3). */
  drinks: readonly CocktailDrinkRef[];
}

/** Menù: portate in ordine di servizio + vetrina fotografica per la home. */
/**
 * Un menù degustazione (proposta dello chef). Qui SOLO il dato non localizzato:
 * chiave + prezzo. I testi — titolo, portate, nota, eventuali varianti — vivono
 * nell'i18n, agganciati per `id`.
 */
export interface TastingMenu {
  /** Chiave stabile: aggancia il menù ai suoi testi i18n. */
  id: string;
  /** Prezzo per persona (o del menù) in EURO. Numero: la formattazione la fa l'app. */
  price: number;
}

export interface MenuConfig {
  /** Foto della vetrina in home. Assente/vuota = nessuna vetrina. */
  gallery?: readonly MenuGalleryRef[];
  /**
   * `true` quando i piatti sono un ESEMPIO, non il menù reale del ristorante.
   * La guard lo intercetta e fa fallire il build di produzione: un menù
   * inventato online significa prezzi e piatti che il cliente non serve.
   * Va abbassato a false solo con i piatti veri forniti dal ristorante.
   */
  isSample?: boolean;
  /** Menù degustazione (proposte dello chef), mostrati sopra la carta. Opzionale. */
  tastingMenus?: readonly TastingMenu[];
  courses: readonly MenuCourse[];
}

/**
 * Dato della cantina per lo "statement block". Qui sta solo il NUMERO (dato
 * per-ristorante, non localizzato); l'unità ('etichette'/'labels') è una parola
 * da tradurre e vive nell'i18n. Così 3No mette il suo numero qui e la sua unità
 * (tradotta) nei propri messaggi.
 */
export interface CellarStat {
  /** Numero di etichette in cantina — es. 450. */
  labelCount: number;
}

/**
 * Riferimento a una recensione: chiave stabile (aggancia il testo i18n, come i
 * piatti del menù) + autore + voto. Il TESTO non sta qui: vive nell'i18n,
 * agganciato tramite `id`.
 */
export interface ReviewRef {
  /** Chiave stabile: aggancia la recensione al suo testo i18n. */
  id: string;
  /** Nome dell'autore come appare su Google. Nome proprio → non localizzato. */
  author: string;
  /**
   * Voto REALE lasciato dall'autore su Google (1–5), OPZIONALE. Va COPIATO
   * dalla scheda, mai dedotto dal tono del testo: finisce nelle stelle della
   * card, quindi un voto inventato sarebbe una dichiarazione falsa attribuita a
   * una persona. Se il voto del singolo non è noto va OMESSO: la card non mostra
   * stelle (vedi ReviewGrid) invece di inventarne uno. Diverso da
   * `ReviewsConfig.rating` (media della scheda).
   */
  rating?: number;
}

/**
 * Sezione recensioni: link alla scheda Google + recensioni selezionate.
 *
 * NB: qui NON stanno più voto medio e conteggio. Erano un dato reale ma
 * congelato — invecchiava da solo a ogni nuova recensione, e nessuna guard può
 * accorgersene. Il dato aggiornato vive dove è sempre aggiornato: sulla scheda
 * Google, a un click da `googleUrl`.
 */
export interface ReviewsConfig {
  /**
   * URL delle recensioni sulla scheda Google Business Profile — bersaglio della
   * CTA "Leggi tutte le recensioni su Google".
   */
  googleUrl: string;
  /**
   * URL del form di SCRITTURA di una recensione (`https://g.page/r/…/review`).
   * È una RISORSA DIVERSA da `googleUrl`, non una variante: quello porta a
   * leggere l'elenco, questo apre la finestra per scriverne una.
   *
   * OPZIONALE, e resta tale: un ristorante che non l'ha ancora non deve avere
   * un bottone che porta da nessuna parte, e 3No — che oggi tiene il proprio
   * in `apps/3no/lib/google-review-url.ts` — non si rompe perché il campo
   * esiste. Quando 3No lo porterà qui, quel file sparisce.
   */
  writeUrl?: string;
  /** Recensioni selezionate, in ordine di rendering. */
  items: readonly ReviewRef[];
}

/**
 * Dati legali dell'impresa, mostrati in piccolo nel footer. Ragione sociale e
 * P.IVA sono OBBLIGATORIE per legge quando l'attività è a schermo. Non
 * localizzati (sono dati anagrafici, uguali in ogni lingua).
 */
export interface LegalEntity {
  /** Ragione sociale completa — es. 'RISTORANTE «AL FOGHER» DI TRENO ANGELO & C. S.a.s.'. */
  businessName: string;
  /** Partita IVA (11 cifre, senza prefisso IT). */
  vatNumber: string;
  /**
   * Sede legale (indirizzo registrato). Può differire dall'indirizzo di
   * contatto (`address`), che è quello mostrato ai clienti.
   */
  registeredAddress: string;
}

/** Config per-ristorante completa: struttura + dati non localizzati. */
export interface RestaurantConfig {
  /**
   * `true` finché i dati non sono reali e verificati. La guard pre-deploy
   * (`@repo/ui/guard`) fallisce il build di PRODUZIONE finché resta `true`.
   * È la protezione primaria: intercetta anche gli orari "plausibili", che
   * nessuna sentinella potrebbe distinguere da orari veri.
   */
  isDraft: boolean;
  /**
   * Modalità pre-apertura. Quando true, il sito espone SOLO /qr e la landing
   * 'prossima apertura'; le pagine con dati non ancora reali NON sono
   * raggiungibili, e la guard di build sospende il blocco anti-placeholder
   * (i dati finti non vengono esposti). All'apertura: preLaunch: false +
   * isDraft: false.
   */
  preLaunch?: boolean;
  identity: RestaurantIdentity;
  /**
   * Fascia di prezzo per i dati strutturati schema.org (`priceRange`) — es.
   * '€40–80'. Dato non localizzato (cifre e valuta), quindi sta qui. Il TIPO di
   * cucina (`servesCuisine`) invece è testo e vive nell'i18n dell'app.
   */
  priceRange?: string;
  /** Sezioni attive, in ordine di rendering/navigazione. */
  sections: readonly RestaurantSection[];
  social: SocialLinks;
  hours: WeeklyHours;
  address: RestaurantAddress;
  geo?: GeoCoordinates;
  map: MapConfig;
  assets: RestaurantAssets;
  /** Vetrina Menù (griglia fotografica dei piatti). */
  menu: MenuConfig;
  /** Sezione "Il locale" — mosaico degli spazi (opzionale). */
  venue?: VenueConfig;
  /** Sezione "La sala" — mosaico giorno/sera (opzionale). */
  sala?: SalaConfig;
  /** Sezione "Cocktail" — ritratti barman + griglia drink (opzionale). */
  cocktail?: CocktailConfig;
  /**
   * Sezione narrativa a mosaico (opzionale). ⚠️ Oggi non la legge nessun
   * componente: vedi `StoryConfig`.
   */
  story?: StoryConfig;
  /** Dato della cantina per lo statement block (numero etichette). */
  cellar: CellarStat;
  /** Sezione recensioni (opzionale: 3No non ne ha ancora). */
  reviews?: ReviewsConfig;
  email?: string;
  /** Dati legali dell'impresa per il footer (ragione sociale, P.IVA, sede legale). */
  legal?: LegalEntity;
  /** Modulo prenotazione — composizione, tipo invariato. */
  reservation: ReservationConfig;
}
