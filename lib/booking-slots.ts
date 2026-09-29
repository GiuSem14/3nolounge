import type {DayOfWeek, WeeklyHours} from '@repo/ui';

/**
 * Orari prenotabili di 3No, DERIVATI da `restaurantConfig.hours`.
 *
 * ── PERCHÉ NON UNA LISTA SCRITTA A MANO ─────────────────────────────────────
 *
 * `hours` è già la fonte di `openingHoursSpecification` nel JSON-LD, della riga
 * "Tutti i giorni 17:30–01:00" nei Contatti e del footer. Una seconda lista di
 * orari dentro il form sarebbe una seconda copia dello stesso dato: il giorno
 * che il locale cambia turno, Google e la pagina Contatti direbbero una cosa e
 * il form ne proporrebbe un'altra, senza che niente si rompa in modo visibile.
 * È lo stesso motivo per cui il link "come arrivare" non è più un campo scritto
 * a mano ma si costruisce da `geo` — e là la doppia copia aveva già mandato la
 * gente alla pescheria sbagliata.
 *
 * ── PERCHÉ UNA COPIA DI QUELLO DI AL FOGHER ─────────────────────────────────
 *
 * `apps/al-fogher/lib/booking-slots.ts` fa la stessa cosa, e il suo commento
 * prevedeva questo momento: «se un domani anche 3No vorrà gli slot derivati,
 * questo file e quello si uniscono in packages/ui». Non si uniscono ORA, e non
 * per svista: `packages/ui` serve due siti in produzione, e questa modifica non
 * deve toccarlo. Restano quindi due copie, con due costanti diverse — e le
 * costanti sono il punto: i due locali hanno orari e margini diversi, e il
 * giorno in cui Niccolò dà i suoi numeri non devono cambiare anche quelli di Al
 * Fogher. Se un domani l'unificazione si fa, il posto dove metterle è per app,
 * non nel modulo condiviso.
 *
 * ⚠️ 3No SCAVALCA LA MEZZANOTTE (17:30–01:00) e Al Fogher no: qui il ramo
 * `closes <= opens` non è un caso di scuola, è l'unico caso che esiste.
 *
 * Il form riceve il risultato già pronto — sette array di stringhe — ed è
 * l'unica forma possibile: è un componente CLIENT montato da pagine SERVER, e
 * le prop devono essere serializzabili. Una funzione non attraversa quel
 * confine.
 */

/**
 * Passo fra un orario e il successivo, in minuti.
 *
 * ⚠️ VALORE DA CONFERMARE CON DAMIANO. 30 minuti, sul turno 17:30–01:00 e con
 * il margine qui sotto, dà 14 orari: su un telefono si scorrono in un elenco
 * solo. A 15 minuti diventerebbero 28. E questa non è una prenotazione
 * garantita ma una richiesta che viene confermata su WhatsApp: la differenza
 * fra le 20:30 e le 20:45 si sistema lì, parlandosi.
 */
export const SLOT_STEP_MINUTES = 30;

/**
 * Quanto prima della CHIUSURA cade l'ultimo orario prenotabile, in minuti.
 *
 * ⚠️ VALORE PROVVISORIO, DA CONFERMARE CON DAMIANO: non gliel'abbiamo ancora
 * chiesto. 60 minuti è una convenzione nostra, non un dato del locale. Con
 * l'orario di oggi (17:30–01:00) l'ultimo orario proposto è mezzanotte.
 *
 * ⚠️ E C'È UNA DOMANDA A MONTE: non sappiamo se `closes: '01:00'` voglia dire
 * "chiude la cucina" o "chiude il locale". Se è la cucina, un'ora di margine è
 * troppa; se è il locale, per una cena intera potrebbe essere poca. Quando la
 * risposta arriva si cambia QUESTO numero e basta: nessun orario è scritto
 * altrove.
 */
export const LAST_SEATING_OFFSET_MINUTES = 60;

/**
 * Indice = `Date.getDay()`: 0 è domenica. NON è l'ordine di `WeeklyHours`, che
 * parte da lunedì — ed è esattamente il tipo di sfasamento che fa comparire gli
 * orari della domenica di lunedì. Sta scritto qui una volta sola.
 */
const WEEKDAY_BY_GETDAY: readonly DayOfWeek[] = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday'
];

const MINUTES_IN_DAY = 24 * 60;

/**
 * 'HH:MM' → minuti dalla mezzanotte. Una stringa che non ha quella forma dà
 * `NaN`, che si propaga e non produce slot: meglio nessun orario che un orario
 * inventato da una stringa malformata.
 */
function toMinutes(time: string): number {
  const [h, m] = time.split(':');
  return Number(h) * 60 + Number(m);
}

/** Minuti dalla mezzanotte → 'HH:MM', rientrando nel giorno se si sfora. */
function toTime(minutes: number): string {
  const wrapped = ((minutes % MINUTES_IN_DAY) + MINUTES_IN_DAY) % MINUTES_IN_DAY;
  const h = Math.floor(wrapped / 60);
  const m = wrapped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/**
 * Orari prenotabili di un giorno, in ordine, senza duplicati.
 * Giorno assente o senza fasce ⇒ array vuoto = CHIUSO.
 */
function slotsForDay(services: readonly {opens: string; closes: string}[]): readonly string[] {
  const slots: string[] = [];

  for (const service of services) {
    const opens = toMinutes(service.opens);
    let closes = toMinutes(service.closes);

    /*
     * IL TURNO CHE SCAVALCA LA MEZZANOTTE, che per 3No è la normalità: con
     * `closes` (01:00 = 60) minore di `opens` (17:30 = 1050), la chiusura sta
     * nel giorno dopo e va sommato un giro di orologio. Senza questa riga la
     * sottrazione darebbe un intervallo negativo, cioè zero slot: un giorno di
     * apertura mostrato come "chiuso".
     *
     * Il commento in cima a `hours` (lib/restaurant-config.ts) avvisava che
     * `opens`/`closes` non venivano mai confrontati né sommati da nessuna
     * parte, e che il giorno in cui fosse successo il caso andava gestito.
     * Succede qui, ed è gestito qui.
     */
    if (closes <= opens) closes += MINUTES_IN_DAY;

    /*
     * L'ultimo orario prenotabile NON è la chiusura. Se il margine si mangiasse
     * l'intero servizio (una fascia più corta del margine) resta comunque
     * l'orario di apertura: un servizio che esiste dev'essere prenotabile, e
     * una lista vuota qui verrebbe letta come "chiuso", che sarebbe falso.
     */
    const lastSeating = Math.max(opens, closes - LAST_SEATING_OFFSET_MINUTES);

    for (let t = opens; t <= lastSeating; t += SLOT_STEP_MINUTES) {
      const label = toTime(t);
      if (!slots.includes(label)) slots.push(label);
    }
  }

  return slots;
}

/**
 * Orari prenotabili per giorno della settimana, indicizzati come
 * `Date.getDay()` (0 = domenica). Array vuoto = giorno di chiusura.
 */
export function buildSlotsByWeekday(hours: WeeklyHours): readonly (readonly string[])[] {
  return WEEKDAY_BY_GETDAY.map((day) => slotsForDay(hours[day] ?? []));
}

/**
 * L'orario di APERTURA di ogni giorno, già formattato ('17:30–01:00'), per la
 * riga sotto il campo Ora. Stringa vuota = giorno di chiusura.
 *
 * Stessa fonte degli slot, e per la stessa ragione: la riga dice a chi prenota
 * perché gli orari finiscono a mezzanotte e non alle 01:00, e se la prendesse
 * da un'altra parte potrebbe dire una cosa mentre l'elenco ne propone un'altra.
 *
 * Il trattino è una lineetta (–) come in `formatWeekHours` di @repo/ui, che
 * scrive la stessa fascia nei Contatti e nel footer: la stessa cosa, sulla
 * stessa pagina, non può essere scritta in due modi.
 */
export function buildOpeningByWeekday(hours: WeeklyHours): readonly string[] {
  return WEEKDAY_BY_GETDAY.map((day) =>
    (hours[day] ?? []).map((service) => `${service.opens}–${service.closes}`).join(' · ')
  );
}
