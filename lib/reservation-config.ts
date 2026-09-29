import {restaurantConfig} from './restaurant-config';

/*
 * Il modulo prenotazione è composto dentro RestaurantConfig: questo file è un
 * semplice re-export del sotto-oggetto, così gli import esistenti non cambiano.
 * La fonte di verità dei dati vive in lib/restaurant-config.ts.
 *
 * Il modulo è montato e in produzione dal lancio: lo apre ogni "Prenota" del
 * sito (vedi il commento su `reservation` in restaurant-config.ts).
 */
export const reservationConfig = restaurantConfig.reservation;
