/**
 * Contratto (server-safe) delle recensioni. Qui stavano anche i tipi del
 * carosello di recensioni client, rimosso a settembre 2026 perché nessuna app
 * lo montava: entrambe mostrano le recensioni in griglia.
 */

/**
 * Una recensione già pronta al rendering: l'app fa il join tra il riferimento
 * in config (chiave + autore + voto) e il testo i18n, e passa qui il risultato.
 */
export interface Review {
  /** Chiave stabile: aggancia la recensione al suo testo i18n. */
  id: string;
  /** Nome dell'autore, come appare su Google. Nome proprio → non localizzato. */
  author: string;
  /** Testo della recensione (dall'i18n). */
  text: string;
  /**
   * Voto REALE lasciato dall'autore su Google (1–5), OPZIONALE. Va riportato,
   * mai dedotto: le stelle della card mostrano questo valore, quindi un voto
   * inventato diventerebbe una dichiarazione falsa attribuita a una persona
   * reale. Se il voto del singolo non è noto va OMESSO: la card non mostra
   * stelle. È distinto dal voto medio della scheda (`ReviewsConfig.rating`).
   */
  rating?: number;
}
