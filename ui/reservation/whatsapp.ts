import type {ReservationLocation} from './types';

/**
 * Riduce un numero di telefono alle sole cifre, come richiesto da wa.me:
 * tollera formati incollati dal cliente tipo '+39 0935 12 34 56'.
 */
export function normalizeWhatsAppPhone(raw: string): string {
  return raw.replace(/\D/g, '');
}

/**
 * URL wa.me con eventuale testo precompilato.
 * `encodeURIComponent` gestisce correttamente newline (%0A) e accenti
 * ('è' → %C3%A8), quindi il messaggio può essere multilinea.
 */
export function buildWhatsAppUrl(location: ReservationLocation, message?: string): string {
  const digits = normalizeWhatsAppPhone(location.whatsappPhone);
  const query = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${query}`;
}
