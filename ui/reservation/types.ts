/**
 * Tipi del modulo prenotazione condiviso (WhatsApp + telefono).
 *
 * La config contiene SOLO dati per-ristorante (numeri, id sede, canali):
 * i testi localizzati (titoli, etichette, messaggio precompilato) arrivano
 * come props dall'app, che li risolve col proprio sistema i18n.
 */

/** Numero per il canale telefonico. */
export interface ReservationPhone {
  /** E.164 con '+', usato in `href="tel:"` — es. '+390935684123'. */
  e164: string;
  /** Formato leggibile mostrato all'utente — es. '+39 0935 684 123'. */
  display: string;
}

/** Una sede del ristorante. Oggi una sola: tutta l'API a valle resta per-sede. */
export interface ReservationLocation {
  /** Identificatore stabile kebab-case — es. 'piazza-armerina'. */
  id: string;
  /** Nome usato per accessibilità/analytics — es. 'Al Fogher'. */
  name: string;
  /**
   * Numero WhatsApp per wa.me: SOLO cifre, prefisso internazionale incluso,
   * senza '+' — es. '390935123456'. Input sporchi vengono comunque
   * normalizzati da `normalizeWhatsAppPhone`.
   */
  whatsappPhone: string;
  phone: ReservationPhone;
}

/** Canali di prenotazione attivabili. */
export type ReservationChannel = 'whatsapp' | 'phone';

/** Config per-ristorante del modulo prenotazione. */
export interface ReservationConfig {
  /**
   * Sede unica. Multi-sede futuro: questo campo diventa
   * `locations: readonly ReservationLocation[]` e si aggiunge un picker;
   * componenti e helper restano per-sede e non cambiano.
   */
  location: ReservationLocation;
  /**
   * Canali abilitati in ordine di presentazione (il primo è il primario).
   *
   * Oggi lo legge UN posto solo: `buildRestaurantJsonLd`, che dichiara
   * `acceptsReservations: true` se la lista non è vuota — quindi svuotarlo
   * cambia i dati strutturati per Google. Il form (`ReservationFormModal`) non
   * lo legge: offre sempre WhatsApp e telefono.
   *
   * Fino a settembre 2026 lo leggeva anche `ReservationChannels`, col default
   * ['whatsapp', 'phone'], per decidere ordine e presenza dei bottoni: rimosso
   * insieme a `ReservationSection`, perché nessuna app li montava.
   */
  channels?: readonly ReservationChannel[];
}
