/**
 * Costruzione del JSON-LD schema.org `Restaurant` da una `RestaurantConfig`.
 *
 * Funzione PURA e server-safe: nessun DOM, nessun import client, nessun
 * `<script>`. Ritorna un oggetto JSON-serializzabile; è l'app a montarlo in un
 * `<script type="application/ld+json">` (al-fogher lo fa nel layout di locale,
 * così esce UN solo blocco per pagina).
 *
 * ⚠️ NIENTE `aggregateRating` / `reviewCount`, di proposito. Google richiede che
 * i dati strutturati corrispondano a contenuto VISIBILE in pagina: da quando la
 * sezione recensioni non mostra più voto medio e conteggio (invecchiavano da
 * soli), dichiararli qui esporrebbe a un'azione manuale. Se un giorno il dato
 * aggregato torna a schermo, torna anche qui — non prima.
 */

import type {DayOfWeek, RestaurantConfig} from './types';

/** Nomi dei giorni schema.org, nell'ordine settimanale canonico. */
const SCHEMA_DAY_BY_KEY = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday'
} as const satisfies Record<DayOfWeek, string>;

const DAY_ORDER: readonly DayOfWeek[] = Object.keys(SCHEMA_DAY_BY_KEY) as DayOfWeek[];

interface PostalAddressJsonLd {
  '@type': 'PostalAddress';
  streetAddress: string;
  postalCode: string;
  addressLocality: string;
  addressRegion: string;
  addressCountry: string;
}

interface GeoCoordinatesJsonLd {
  '@type': 'GeoCoordinates';
  latitude: number;
  longitude: number;
}

interface OpeningHoursSpecificationJsonLd {
  '@type': 'OpeningHoursSpecification';
  dayOfWeek: string;
  opens: string;
  closes: string;
}

export interface RestaurantJsonLd {
  '@context': 'https://schema.org';
  '@type': 'Restaurant';
  name: string;
  address: PostalAddressJsonLd;
  url?: string;
  description?: string;
  image?: string | readonly string[];
  telephone?: string;
  foundingDate?: string;
  sameAs?: readonly string[];
  geo?: GeoCoordinatesJsonLd;
  openingHoursSpecification?: readonly OpeningHoursSpecificationJsonLd[];
  /** Tipo di cucina — es. 'Sicilian'. Testo, quindi localizzato: dalle options. */
  servesCuisine?: string | readonly string[];
  /** Fascia di prezzo — es. '€40–80'. Dato non localizzato: dalla config. */
  priceRange?: string;
  /** URL della pagina del menù (la /menu del locale corrente). */
  hasMenu?: string;
  /** Il ristorante accetta prenotazioni: derivato dai canali in config. */
  acceptsReservations?: boolean;
}

/** Contesto passato dall'app: dati di pagina non presenti nella config. */
export interface BuildRestaurantJsonLdOptions {
  /** URL canonico della pagina/sito. */
  url: string;
  /** Descrizione (dai messages localizzati dell'app). */
  description: string;
  /** Una o più immagini rappresentative (URL assoluti). */
  image?: string | readonly string[];
  /**
   * Tipo di cucina — es. 'Cucina siciliana' / 'Sicilian cuisine'. È TESTO, e
   * come tutti i testi arriva dall'i18n dell'app, non dalla config.
   */
  servesCuisine?: string | readonly string[];
  /** URL ASSOLUTO della pagina del menù del locale corrente — es. '…/it/menu'. */
  menuUrl?: string;
}

function toOpeningHoursSpecification(
  hours: RestaurantConfig['hours']
): OpeningHoursSpecificationJsonLd[] {
  const spec: OpeningHoursSpecificationJsonLd[] = [];
  for (const day of DAY_ORDER) {
    for (const {opens, closes} of hours[day] ?? []) {
      spec.push({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: SCHEMA_DAY_BY_KEY[day],
        opens,
        closes
      });
    }
  }
  return spec;
}

/**
 * Traduce la config in un oggetto JSON-LD `Restaurant`. I campi opzionali
 * (geo, social, orari, immagine) vengono inclusi solo se valorizzati.
 */
export function buildRestaurantJsonLd(
  config: RestaurantConfig,
  options: BuildRestaurantJsonLdOptions
): RestaurantJsonLd {
  const {identity, address, geo, social, hours, reservation, priceRange} = config;

  const jsonLd: RestaurantJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: identity.name,
    url: options.url,
    description: options.description,
    telephone: reservation.location.phone.e164,
    address: {
      '@type': 'PostalAddress',
      streetAddress: address.street,
      postalCode: address.postalCode,
      addressLocality: address.locality,
      addressRegion: address.region,
      addressCountry: address.country
    }
  };

  if (options.image !== undefined) {
    jsonLd.image = options.image;
  }
  if (options.servesCuisine !== undefined) {
    jsonLd.servesCuisine = options.servesCuisine;
  }
  if (options.menuUrl !== undefined) {
    jsonLd.hasMenu = options.menuUrl;
  }
  if (priceRange !== undefined) {
    jsonLd.priceRange = priceRange;
  }
  // Il sito è costruito attorno alla prenotazione: dichiararlo è vero finché
  // esiste almeno un canale (telefono, WhatsApp) nella config.
  if ((reservation.channels?.length ?? 0) > 0) {
    jsonLd.acceptsReservations = true;
  }
  if (identity.foundedYear !== undefined) {
    jsonLd.foundingDate = String(identity.foundedYear);
  }
  if (geo) {
    jsonLd.geo = {'@type': 'GeoCoordinates', latitude: geo.latitude, longitude: geo.longitude};
  }

  const sameAs = Object.values(social).filter((url): url is string => Boolean(url));
  if (sameAs.length > 0) {
    jsonLd.sameAs = sameAs;
  }

  const openingHoursSpecification = toOpeningHoursSpecification(hours);
  if (openingHoursSpecification.length > 0) {
    jsonLd.openingHoursSpecification = openingHoursSpecification;
  }

  return jsonLd;
}
