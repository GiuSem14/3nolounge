import type {DayOfWeek, WeeklyHours} from '@/ui';

/**
 * Orari prenotabili di 3No, DERIVATI da `restaurantConfig.hours` (il pranzo,
 * aperto a tutti) più `eveningByReservation` (la sera, solo su prenotazione),
 * entrambi in lib/restaurant-config.ts.
 *
 * ── PERCHÉ NON UNA LISTA SCRITTA A MANO ─────────────────────────────────────
 *
 * `hours` è già la fonte di `openingHoursSpecification` nel JSON-LD e della
 * scheda QUANDO nei Contatti. Una seconda lista di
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
 * Il ramo `closes <= opens` (turno oltre la mezzanotte) è nato per 3No, che
 * fino a novembre 2026 faceva 17:30–01:00. Con gli orari di oggi (pranzo fino
 * alle 17:30, cucina della sera fino alle 22:00) nessuna fascia lo usa più:
 * resta perché il giorno che un turno torna a scavalcare la mezzanotte, senza
 * di lui quel giorno risulterebbe chiuso.
 *
 * Il form riceve il risultato già pronto — sette array di stringhe — ed è
 * l'unica forma possibile: è un componente CLIENT montato da pagine SERVER, e
 * le prop devono essere serializzabili. Una funzione non attraversa quel
 * confine.
 */

/**
 * Passo fra un orario e il successivo, in minuti.
 *
 * ⚠️ VALORE DA CONFERMARE CON DAMIANO. 30 minuti, con il margine qui sotto,
 * danno 14 orari a pranzo (10:00–16:30) e 4 la sera (19:30–21:00): 18 in un
 * giorno di apertura. A 15 minuti diventerebbero 45. E questa non è una prenotazione
 * garantita ma una richiesta che viene confermata su WhatsApp: la differenza
 * fra le 20:30 e le 20:45 si sistema lì, parlandosi.
 */
export const SLOT_STEP_MINUTES = 30;

/**
 * Quanto prima della CHIUSURA cade l'ultimo orario prenotabile, in minuti.
 *
 * ⚠️ VALORE PROVVISORIO, DA CONFERMARE CON DAMIANO: non gliel'abbiamo ancora
 * chiesto. 60 minuti è una convenzione nostra, non un dato del locale. Con
 * gli orari di oggi l'ultimo orario proposto è 16:30 a pranzo (chiusura 17:30)
 * e 21:00 la sera (cucina fino alle 22:00, dal 4/12/2026).
 *
 * La domanda che stava qui — la chiusura della sera è quella della cucina o
 * del locale? — ha una risposta dal 23/11/2026: `closes` della sera
 * (`eveningByReservation`) è la cucina, oggi 22:00. Resta da sapere solo se un
 * tavolo alle 21:30, mezz'ora prima che la cucina chiuda, va bene: se sì, qui
 * si scrive 30. Per il pranzo non sappiamo se 17:30 sia cucina o locale.
 * Quando la risposta arriva si cambia QUESTO numero e basta: nessun orario è
 * scritto altrove.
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
     * IL TURNO CHE SCAVALCA LA MEZZANOTTE (3No l'ha fatto fino a novembre
     * 2026, 17:30–01:00; oggi nessuna fascia): con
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
 *
 * `byReservation` sono le fasce aperte SOLO a chi prenota (per 3No, la sera):
 * fuori dagli orari di apertura del JSON-LD, ma prenotabili dal modulo — che è
 * proprio il canale con cui si prenotano. Prima le fasce di `hours`, poi
 * queste: l'elenco esce in ordine di giornata.
 */
export function buildSlotsByWeekday(
  hours: WeeklyHours,
  byReservation: WeeklyHours = {}
): readonly (readonly string[])[] {
  return WEEKDAY_BY_GETDAY.map((day) =>
    slotsForDay([...(hours[day] ?? []), ...(byReservation[day] ?? [])])
  );
}

/**
 * Gli orari di ogni giorno, già formattati ('10:00–17:30 · sera su
 * prenotazione'), per la riga sotto il campo Ora. Stringa vuota = giorno di
 * chiusura.
 *
 * Stessa fonte degli slot, e per la stessa ragione: la riga dice a chi prenota
 * perché gli orari finiscono prima della chiusura, e se la prendesse da
 * un'altra parte potrebbe dire una cosa mentre l'elenco ne propone un'altra.
 *
 * Le fasce di `byReservation` NON vanno con i loro orari ma con
 * `byReservationLabel` (testo dall'i18n, perché questo modulo non ne legge):
 * la riga deve dire che la sera si viene solo prenotando, non presentarla come
 * un orario di apertura. Gli orari veri della sera stanno comunque
 * nell'elenco, che è dove servono.
 *
 * Il trattino è una lineetta (–) come in `formatWeekHours` di @repo/ui, che
 * scrive la stessa fascia nei Contatti e nel footer: la stessa cosa, sulla
 * stessa pagina, non può essere scritta in due modi.
 */
export function buildOpeningByWeekday(
  hours: WeeklyHours,
  byReservation: WeeklyHours = {},
  byReservationLabel = ''
): readonly string[] {
  return WEEKDAY_BY_GETDAY.map((day) => {
    const open = (hours[day] ?? []).map((service) => `${service.opens}–${service.closes}`);
    const reservationOnly = (byReservation[day] ?? []).length > 0 ? [byReservationLabel] : [];
    return [...open, ...reservationOnly].filter((part) => part !== '').join(' · ');
  });
}

/** Un giorno con orari diversi dalla settimana tipo (vedi `specialDays`). */
export interface BookingDay {
  /** Tutti gli orari prenotabili del giorno, in ordine. Vuoto = chiuso. */
  slots: readonly string[];
  /** Gli orari soggetti alla scadenza dello stesso giorno (la sera). */
  lateSlots: readonly string[];
  /** La riga sotto il campo Ora, come `buildOpeningByWeekday`. */
  opening: string;
}

/**
 * Orari prenotabili per DATA, per i giorni di `specialDays` in
 * lib/restaurant-config.ts (festività e aperture fuori settimana). Nel
 * modulo vincono sul giorno della settimana. Stesse regole di
 * `buildSlotsByWeekday` e `buildOpeningByWeekday`, applicate a un giorno solo:
 * un orario non può essere calcolato in due modi.
 */
export function buildBookingByDate(
  specialDays: Readonly<
    Record<string, {hours: NonNullable<WeeklyHours['friday']>; byReservation: NonNullable<WeeklyHours['friday']>}>
  >,
  byReservationLabel = ''
): Readonly<Record<string, BookingDay>> {
  return Object.fromEntries(
    Object.entries(specialDays).map(([date, day]) => {
      const open = day.hours.map((service) => `${service.opens}–${service.closes}`);
      const reservationOnly = day.byReservation.length > 0 ? [byReservationLabel] : [];
      return [
        date,
        {
          slots: slotsForDay([...day.hours, ...day.byReservation]),
          lateSlots: slotsForDay(day.byReservation),
          opening: [...open, ...reservationOnly].filter((part) => part !== '').join(' · ')
        }
      ];
    })
  );
}
