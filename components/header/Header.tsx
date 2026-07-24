'use client';

import {useTranslations} from 'next-intl';
import {Header as SharedHeader} from '@repo/ui/client';
import {Link} from '@/i18n/navigation';
import {restaurantConfig} from '@/lib/restaurant-config';
import {anchorOf} from '@/lib/sections';
import {Logo} from './Logo';
import {LanguageSwitcher} from './LanguageSwitcher';
import {useNavItems} from './use-nav-items';

/**
 * Adapter app-side dell'Header: fa il join i18n + config e monta il componente
 * condiviso di `@repo/ui/client`. Restano nell'app i pezzi che dipendono dal
 * brand o dal routing — logo, voci di nav, etichette localizzate, selettori di
 * lingua, footer Instagram, ancora "Prenota" — passati come props/slot.
 *
 * `transparent`: 3No monta l'header SOLO su pagine che aprono con l'hero a
 * tutto schermo (vedi SiteChrome), quindi è sempre trasparente in cima e
 * diventa solido allo scroll. Se un giorno arriveranno pagine interne senza
 * hero (una /menu, come in Al Fogher), qui va replicato il check `isHome` di
 * Al Fogher: su fondo chiaro senza foto sotto, un header trasparente non si
 * legge.
 */
export function Header() {
  const t = useTranslations('Header');
  const tCta = useTranslations('Cta');
  const navItems = useNavItems();

  return (
    <SharedHeader
      transparent
      link={Link}
      logo={<Logo />}
      navItems={navItems}
      reserveCta={{href: anchorOf('reserve'), label: tCta('reserve')}}
      labels={{openMenu: t('openMenu'), closeMenu: t('closeMenu'), mainNav: t('mainNav')}}
      languageSwitcher={<LanguageSwitcher />}
      mobileMenuLanguageSwitcher={<LanguageSwitcher className="text-base" />}
      mobileMenuFooter={
        restaurantConfig.social.instagram ? (
          <a
            href={restaurantConfig.social.instagram}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('instagram')}
            className="font-ui text-foreground focus-visible:ring-accent inline-flex items-center gap-3 text-sm tracking-wide outline-none focus-visible:ring-2"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
            Instagram
          </a>
        ) : null
      }
    />
  );
}
