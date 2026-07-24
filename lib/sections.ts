import {type RestaurantSectionId} from '@repo/ui';
import {restaurantConfig} from './restaurant-config';

/*
 * Quali sezioni hanno davvero contenuto, e dove puntano.
 *
 * 3No si costruisce a config vuota: le sezioni sono dichiarate in
 * restaurant-config.ts prima di avere foto, orari e recensioni. Questo file è
 * la regola unica che decide cosa si vede — la usano SIA la home (per non
 * rendere una sezione vuota) SIA la navigazione (per non offrire una voce che
 * porta a un'ancora inesistente). Tenerle allineate a mano sarebbe il modo più
 * facile per ritrovarsi con un link rotto nell'header.
 *
 * Le sezioni non elencate in `SECTION_HAS_CONTENT` sono sempre attive: il loro
 * contenuto è testo (i18n), non dati che possono mancare.
 */

/** Sezioni la cui presenza dipende dai dati in config. */
const SECTION_HAS_CONTENT: Partial<Record<RestaurantSectionId, () => boolean>> = {
  // Vetrina fotografica dei piatti: senza foto non c'è vetrina.
  menu: () => (restaurantConfig.menu.gallery?.length ?? 0) > 0,
  // Mosaico degli spazi: MosaicSection ha già la sua guardia interna, ma la
  // voce di nav va tolta comunque (altrimenti punta al vuoto).
  venue: () => (restaurantConfig.venue?.gallery.length ?? 0) > 0,
  // Recensioni: nessuna scheda Google ancora, nessuna card da mostrare.
  reviews: () => (restaurantConfig.reviews?.items.length ?? 0) > 0
};

/** True se la sezione ha contenuto e va renderizzata (e messa in nav). */
export function isSectionLive(id: RestaurantSectionId): boolean {
  return SECTION_HAS_CONTENT[id]?.() ?? true;
}

/**
 * Ancora/rotta della sezione, letta dal config — es. '#prenota'.
 * Fonte unica: nessuna ancora scritta a mano nelle pagine.
 */
export function anchorOf(id: RestaurantSectionId): string {
  return restaurantConfig.sections.find((section) => section.id === id)?.href ?? '#';
}

/**
 * `id` DOM della sezione, derivato dalla stessa ancora ('#prenota' → 'prenota').
 * Così il bersaglio del link e l'elemento in pagina non possono divergere.
 */
export function domIdOf(id: RestaurantSectionId): string {
  return anchorOf(id).replace(/^#/, '');
}
