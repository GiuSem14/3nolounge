'use client';

import {useTranslations} from 'next-intl';
import {getNavSections, type NavItem} from '@repo/ui';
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
  return getNavSections(restaurantConfig)
    .filter((section) => isSectionLive(section.id))
    .map((section) => ({
      id: section.id,
      href: section.href,
      label: t(section.id)
    }));
}
