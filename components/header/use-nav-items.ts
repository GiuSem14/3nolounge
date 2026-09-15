'use client';

import {useLocale, useTranslations} from 'next-intl';
import {getNavSections, isRouteHref, type NavItem} from '@repo/ui';
import {restaurantConfig} from '@/lib/restaurant-config';
import {isSectionLive} from '@/lib/sections';

/**
 * Voci di navigazione per `NavLinks` (join config + i18n, lato app): le sezioni
 * con `inNav !== false`, con la label localizzata dal namespace "Nav" (le chiavi
 * `Nav` coincidono con i `section.id`).
 *
 * In più rispetto ad Al Fogher: il filtro `isSectionLive`. 3No dichiara in
 * config sezioni che non hanno ancora contenuti (venue, reviews, la vetrina
 * Menù); offrirne la voce porterebbe a un'ancora che in pagina non esiste, e
 * il click non farebbe nulla. Le voci ricompaiono da sole quando il config si
 * popola — stessa regola usata dalla home, per non poter divergere.
 */
export function useNavItems(): readonly NavItem[] {
  const t = useTranslations('Nav');
  const locale = useLocale();
  return getNavSections(restaurantConfig)
    .filter((section) => isSectionLive(section.id))
    .map((section) => ({
      id: section.id,
      /*
       * ANCORE ASSOLUTE E CON IL LOCALE: '#menu' diventa '/it#menu'.
       *
       * Finché l'header viveva solo sulla home, '#menu' bastava: era uno scroll
       * nella pagina che si stava già leggendo. Dalle pagine legali no —
       * '#menu' su /it/privacy cerca una sezione che lì non esiste, e il click
       * non fa niente. Con il prefisso torna alla home e scrolla, che è quello
       * che la voce promette.
       *
       * Sulla home il comportamento non cambia: il browser riconosce che
       * l'indirizzo è la pagina corrente e fa lo stesso scroll di prima.
       * `isRouteHref` lascia stare le voci che sono già rotte (oggi nessuna):
       * a quelle il prefisso di lingua lo mette il Link i18n dentro NavLinks,
       * e metterlo due volte darebbe '/it/it/...'.
       */
      href: isRouteHref(section.href) ? section.href : `/${locale}${section.href}`,
      label: t(section.id)
    }));
}
