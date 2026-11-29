/**
 * Helper puri sopra `RestaurantConfig`. Nessuna dipendenza runtime, nessun
 * DOM: usabili sia da server component sia da client component.
 */

import type {
  DayOfWeek,
  RestaurantConfig,
  RestaurantIdentity,
  RestaurantSection,
  WeeklyHours
} from './types';

/**
 * Sezioni da mostrare nella navigazione principale (`inNav !== false`),
 * nell'ordine dichiarato in config.
 */
export function getNavSections(config: RestaurantConfig): readonly RestaurantSection[] {
  return config.sections.filter((section) => section.inNav !== false);
}

/**
 * Riga del lockup sotto il nome — es. 'Piazza Armerina · 1992'.
 * Se manca `foundedYear`, resta solo il comune ('Donnalucata').
 */
export function formatLockupLine(identity: RestaurantIdentity): string {
  return identity.foundedYear
    ? `${identity.locality} · ${identity.foundedYear}`
    : identity.locality;
}

/** Una riga di orario giornaliero pronta per il display. */
export interface DayHours {
  day: DayOfWeek;
  /** Nome del giorno localizzato (minuscolo da Intl; usare `capitalize` in UI). */
  label: string;
  /** Fasce del giorno già formattate — es. ['12:30–14:30', '19:30–22:30']. Vuoto = chiuso. */
  ranges: readonly string[];
}

// Date di riferimento (una per giorno) per derivare i nomi localizzati con Intl,
// senza dipendere dal "giorno corrente". 2024-01-01 è un lunedì.
const HOURS_REFERENCE_DATE: Record<DayOfWeek, string> = {
  monday: '2024-01-01',
  tuesday: '2024-01-02',
  wednesday: '2024-01-03',
  thursday: '2024-01-04',
  friday: '2024-01-05',
  saturday: '2024-01-06',
  sunday: '2024-01-07'
};

/**
 * Trasforma gli orari settimanali (machine-readable) in 7 righe pronte al
 * display, con il nome del giorno localizzato via `Intl` e le fasce già
 * formattate. Giorno assente/vuoto → `ranges: []` (l'UI mostrerà "Chiuso").
 * Puro e server-safe.
 */
export function formatWeekHours(hours: WeeklyHours, locale: string): readonly DayHours[] {
  const dayNameFormatter = new Intl.DateTimeFormat(locale, {weekday: 'long'});
  const days = Object.keys(HOURS_REFERENCE_DATE) as DayOfWeek[];
  return days.map((day) => ({
    day,
    label: dayNameFormatter.format(new Date(`${HOURS_REFERENCE_DATE[day]}T12:00:00`)),
    ranges: (hours[day] ?? []).map((slot) => `${slot.opens}–${slot.closes}`)
  }));
}

/**
 * Indirizzo in UNA riga, per il parametro `destination` del link indicazioni.
 *
 * Preferisce `displayLines` quando c'è: è la forma scritta per essere LETTA da
 * una persona, e quindi anche l'unica che regge come ricerca testuale. `street`
 * ricopia il Google Business Profile alla lettera — giusto per il JSON-LD, ma
 * può essere troncato a metà: su Al Fogher finisce con un "per" penzolante
 * ("…Contrada Bellia incrocio SS 288 per"), inservibile come query.
 *
 * `displayLines` porta già con sé comune, CAP e provincia, quindi in quel ramo
 * NON si aggiunge altro: appenderli produrrebbe "…Aidone (EN), Aidone EN".
 */
function formatAddressLine(address: RestaurantConfig['address']): string {
  if (address.displayLines && address.displayLines.length > 0) {
    return address.displayLines.join(', ');
  }
  return `${address.street}, ${address.locality} ${address.region}`;
}

/**
 * URL "come arrivare", costruito UNA volta dalla fonte giusta.
 *
 * Tre rami, in ordine di precedenza:
 *
 *  1. `map.placeId` — destinazione = NOME + INDIRIZZO come testo, più il
 *     place_id che lo disambigua. È l'abbinamento documentato da Google per
 *     `api=1`. Il place_id ha la precedenza sulle coordinate perché con
 *     `destination=<lat>,<lng>` Maps instrada al PUNTO e nomina la destinazione
 *     per prossimità inversa: 3No, pur avendo il place_id corretto in query
 *     string, veniva etichettato "Cooperativa San Giuseppe" (su quel lungomare
 *     Google ha tre schede a pochi metri l'una dall'altra).
 *
 *     Il testo NON è decorativo, è il FALLBACK. Se il place_id diventasse
 *     stantio — succede quando una scheda viene unita, spostata o ricreata, ed
 *     è la ragione della nota di riverifica a 12 mesi nei config — Maps ricade
 *     sulla stringa, e "3No, Via Luigi Pirandello 47 — Zafran Boutique Hotel,
 *     Donnalucata RG" porta comunque a destinazione. Col solo nome no.
 *
 *  2. Solo `geo` — destinazione = coordinate. Punto giusto, etichetta
 *     approssimativa. Mai il solo nome senza place_id: sarebbe una ricerca
 *     testuale, cioè il placeholder che la sentinella 2c della guard rifiuta.
 *
 *  3. Né l'uno né l'altro — il link esplicito di `map.directionsUrl`, per chi
 *     ha solo uno short link condiviso dal cliente. Assente anche quello, la
 *     funzione torna `undefined` e la guard segnala.
 *
 * Perché derivarlo invece di scriverlo: le coordinate comparivano sia in `geo`
 * sia dentro la query string del link. Sono state corrette in un posto solo, e
 * per un po' il sito ha dichiarato a Google una posizione e mandato i clienti
 * in un'altra. Con questa funzione quel disallineamento non è più esprimibile.
 */
export function buildDirectionsUrl(config: RestaurantConfig): string | undefined {
  const {address, geo, identity, map} = config;
  const base = 'https://www.google.com/maps/dir/?api=1&destination=';

  if (map.placeId) {
    const destination = `${identity.name}, ${formatAddressLine(address)}`;
    return `${base}${encodeURIComponent(destination)}&destination_place_id=${map.placeId}`;
  }
  if (geo) {
    return `${base}${geo.latitude},${geo.longitude}`;
  }
  return map.directionsUrl;
}
