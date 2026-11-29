// Barrel del modulo prenotazione: componenti, helper puri e tipi pubblici.
// Le icone restano interne (il nome accessibile vive sempre sui link).
export {
  type ReservationChannel,
  type ReservationConfig,
  type ReservationLocation,
  type ReservationPhone
} from './types';
export {buildWhatsAppUrl, normalizeWhatsAppPhone} from './whatsapp';
export {PhoneLink, type PhoneLinkProps} from './PhoneLink';
export {ReservationCallout, type ReservationCalloutProps} from './ReservationCallout';
