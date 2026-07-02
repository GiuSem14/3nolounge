import {restaurantConfig} from './restaurant-config';

/*
 * Il modulo prenotazione è composto dentro RestaurantConfig: questo file è un
 * semplice re-export del sotto-oggetto, così gli import esistenti non cambiano.
 * La fonte di verità dei dati vive in lib/restaurant-config.ts.
 *
 * Ricorda: in 3No il modulo prenotazione è predisposto ma NON montato finché
 * il ristorante non apre (istruzioni di attivazione in restaurant-config.ts).
 */
export const reservationConfig = restaurantConfig.reservation;
