import {formatWeekHours} from '@repo/ui';
import type {RestaurantConfig} from '@repo/ui';

/**
 * Orari della settimana, riassunti quando si possono riassumere.
 *
 * ── PERCHÉ ESISTE ───────────────────────────────────────────────────────────
 *
 * Fino a novembre 2026 3No era aperto tutti i giorni con lo stesso turno
 * (17:30–01:00). Scritto riga per riga come fa il footer condiviso, diventava
 * sette righe identiche: molto spazio per dire una cosa sola. Nella scheda
 * QUANDO dei Contatti e nella riga del footer serviva invece la forma corta,
 * "tutti i giorni 17:30–01:00". Con gli orari di oggi (pranzo solo venerdì,
 * sabato e domenica) la settimana non è uniforme e scatta il ramo per giorno:
 * è il caso descritto qui sotto, e nessuno ha dovuto cambiare una frase.
 *
 * ── PERCHÉ CALCOLATA E NON SCRITTA A MANO ───────────────────────────────────
 *
 * La forma corta si poteva mettere nell'i18n come frase fatta. Sarebbe stata
 * una SECONDA copia degli orari, accanto a `restaurantConfig.hours` — che è
 * anche la fonte del JSON-LD. Il giorno in cui il ristorante chiudesse il
 * lunedì, chi aggiorna il config vedrebbe cambiare i dati strutturati e non la
 * pagina, che continuerebbe a dire "tutti i giorni". Sarebbe un orario FALSO
 * scritto sul sito di un ristorante: la gente ci si presenta davanti.
 *
 * Perciò: se la settimana è uniforme si riassume, altrimenti tornano da sole le
 * righe per giorno. Nessuno deve ricordarsi di cambiare la frase.
 *
 * ── DUE LETTORI ─────────────────────────────────────────────────────────────
 *
 * La scheda QUANDO (HomeContent) e la riga del footer (SiteChrome). Il footer
 * usa SOLO il ramo uniforme: sette righe in una riga sola non ci stanno, e in
 * quel caso l'orario lì semplicemente non compare — sta nei Contatti, che è il
 * posto dove uno lo cerca.
 */
export type OpeningHoursSummary =
  /** Stessa fascia per tutti e sette i giorni. */
  | {kind: 'everyDay'; hours: string}
  /** Settimana non uniforme: una riga per giorno, `hours: null` = chiuso. */
  | {kind: 'perDay'; days: readonly {label: string; hours: string | null}[]}
  /** Nessun orario dichiarato in config: non si scrive niente. Vedi sotto. */
  | null;

export function summarizeOpeningHours(
  hours: RestaurantConfig['hours'],
  locale: string
): OpeningHoursSummary {
  const week = formatWeekHours(hours, locale);
  const days = week.map((day) => ({
    label: day.label,
    hours: day.ranges.length > 0 ? day.ranges.join(', ') : null
  }));

  /*
   * Nessun orario in config ⇒ `null`, non sette "Chiuso". Un ristorante che non
   * ha ancora dichiarato gli orari non è un ristorante chiuso sette giorni su
   * sette: è un dato mancante, e sono due affermazioni diverse. Stessa regola
   * della sezione condivisa, che in quel caso salta l'intera colonna.
   */
  if (days.every((day) => day.hours == null)) return null;

  const distinct = new Set(days.map((day) => day.hours));
  const [only] = [...distinct];
  if (distinct.size === 1 && only != null) return {kind: 'everyDay', hours: only};

  return {kind: 'perDay', days};
}
