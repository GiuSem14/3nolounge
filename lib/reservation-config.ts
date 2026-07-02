import type {ReservationConfig} from '@repo/ui';

/*
 * Config del modulo prenotazione di 3No — PREDISPOSTA MA NON MONTATA.
 * Il ristorante non è ancora aperto: sezione e bottone flottante NON vengono
 * renderizzati finché il cliente non dà l'ok.
 *
 * Per attivare il modulo, quando sarà il momento:
 * 1. In app/[locale]/page.tsx: importare {ReservationSection} da '@repo/ui' e
 *    questa config, e renderla in fondo al <main> (testi già pronti nel
 *    namespace "Reservation" di messages/*.json).
 * 2. In app/[locale]/layout.tsx: importare {WhatsAppFloatingButton} da
 *    '@repo/ui' e renderlo dopo {children} con
 *    location={reservationConfig.location}, message e label dal namespace
 *    "Reservation" (vedi al-fogher per l'esempio identico già cablato).
 *
 * ⚠️ TODO — DATI PLACEHOLDER, NON ATTIVARE COSÌ ⚠️
 * - Numeri finti: servono quelli reali del ristorante.
 * - 'Donnalucata'/'3No' sono provvisori: manca il nome definitivo.
 * - Da chiedere: il numero WhatsApp sarà un account WhatsApp Business?
 */
export const reservationConfig: ReservationConfig = {
  location: {
    id: 'donnalucata',
    // TODO: nome definitivo del ristorante
    name: '3No',
    // TODO: numero WhatsApp reale (solo cifre con prefisso, senza '+')
    whatsappPhone: '390000000000',
    phone: {
      // TODO: numero di telefono reale
      e164: '+390000000000',
      display: '+39 000 000 0000'
    }
  },
  channels: ['whatsapp', 'phone']
};
