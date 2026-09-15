'use client';

import Image from 'next/image';
import {useLocale, useTranslations} from 'next-intl';
import {Header as SharedHeader} from '@repo/ui/client';
import {Link} from '@/i18n/navigation';
import {useIsHome} from '@/lib/home-href';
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
 * `transparent`: SOLO sulla home, dove sotto c'è l'hero a tutto schermo. Qui
 * c'era scritto che 3No non aveva pagine interne e che il giorno in cui ne
 * fossero arrivate andava replicato il check `isHome` di Al Fogher, «perché su
 * fondo chiaro senza foto sotto un header trasparente non si legge». Quel
 * giorno è arrivato con /privacy e /cookie-policy, e il check è qui sotto: su
 * quelle pagine l'header nasce solido, e i suoi testi — che da trasparente sono
 * `text-background`, cioè chiari — non finiscono bianchi su bianco.
 *
 * Insieme al colore cambia anche DOVE PORTANO le voci: le ancore della home
 * (#menu, #chef…) da una pagina interna non puntano a niente. Le rende assolute
 * `use-nav-items.ts`; la CTA "Prenota", che non passa di lì, è gestita qui.
 *
 * ── MENU MOBILE: variante 'panel', vestita di scuro ─────────────────────────
 *
 * Il trattamento a pannello (marchio + X in cima, voci in lista con filetti,
 * CTA e riga azioni in fondo) è quello CONDIVISO, lo stesso che usa Al Fogher.
 * Qui non se ne scrive uno nuovo: si passano gli slot.
 *
 * Le tre differenze rispetto ad Al Fogher stanno TUTTE dentro l'app:
 *  1. il colore — fondale teal e testi chiari — arriva da `#mobile-menu` in
 *     globals.css, che ridefinisce i token come fanno le fasce scure. Nessuna
 *     riga di @repo/ui cambia, e la regola vive nel CSS di 3No: Al Fogher non
 *     la vede nemmeno;
 *  2. il marchio è a SINISTRA e non centrato. Il contenitore condiviso è
 *     `flex justify-center`, quindi basta passargli un figlio a `w-full`:
 *     centrare un elemento largo quanto la riga non sposta niente, e il logo
 *     dentro si allinea da sé. Il `pr-14` gli lascia il posto della X, che è
 *     in posizione assoluta sul bordo destro;
 *  3. il selettore di lingua sta nella riga in fondo. Non è una scelta
 *     estetica: nella variante 'panel' la prop `languageSwitcher` NON viene
 *     resa (vedi MobileMenu), quindi passarla sarebbe stato scriverla e non
 *     vederla mai. Va nello slot `footer`, insieme a telefono e Instagram.
 */
export function Header() {
  const t = useTranslations('Header');
  const tCta = useTranslations('Cta');
  const navItems = useNavItems();
  const locale = useLocale();
  const {identity, social} = restaurantConfig;
  const phone = restaurantConfig.reservation.location.phone;

  /*
   * `useIsHome` (lib/home-href.ts) e non un confronto scritto qui: in
   * pre-apertura la home completa vive su /anteprima, e lì l'header deve
   * restare TRASPARENTE perché sotto c'è l'hero. Quel "dove sta la home oggi"
   * è già scritto una volta in quel file, insieme al link del marchio.
   *
   * Si risolve durante il render lato server di questo componente client, non
   * dopo l'idratazione: l'header esce già solido nell'HTML delle pagine legali,
   * senza un lampo di testo chiaro su fondo chiaro a ogni apertura.
   */
  const isHome = useIsHome();

  /*
   * "Prenota" è l'ancora sentinella '#prenota', che il ReservationModal
   * intercetta. Da una pagina interna quel click non trova nessun listener
   * montato su quella pagina... anzi lo trova, perché il listener è delegato sul
   * document e SiteChrome c'è anche qui: il form si apre lo stesso. Resta però
   * l'href, che senza prefisso punterebbe a '#prenota' della pagina corrente:
   * senza JavaScript non porterebbe da nessuna parte. Con il locale davanti,
   * degrada su "torna alla home e vai al form".
   */
  const reserveHref = isHome ? anchorOf('reserve') : `/${locale}${anchorOf('reserve')}`;

  /* Instagram: reso solo se il config lo dichiara — stesso gate di prima. */
  const instagramLink = social.instagram ? (
    <a
      href={social.instagram}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={t('instagram')}
      className="font-ui text-foreground focus-visible:ring-accent inline-flex items-center gap-2 text-sm tracking-wide outline-none focus-visible:ring-2"
    >
      <svg
        width="20"
        height="20"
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
  ) : null;

  return (
    <SharedHeader
      transparent={isHome}
      link={Link}
      logo={<Logo />}
      navItems={navItems}
      reserveCta={{href: reserveHref, label: tCta('reserve')}}
      labels={{openMenu: t('openMenu'), closeMenu: t('closeMenu'), mainNav: t('mainNav')}}
      languageSwitcher={<LanguageSwitcher />}
      /* ----- Menu mobile "a pannello", scuro (vedi la nota in cima) ----- */
      mobileMenuVariant="panel"
      mobileMenuBrand={
        /* `w-full` è ciò che sposta il marchio a SINISTRA senza toccare
           @repo/ui: il contenitore condiviso è `justify-center`, e centrare un
           figlio largo quanto la riga non lo sposta di un pixel.
           `pr-14` tiene il logo fuori dalla X, che gli sta sopra in posizione
           assoluta sul bordo destro.
           Logo CHIARO: quello scuro ha fill #16282f e sul teal fa 2:1, come già
           visto sulla banda presentazione. */
        <span className="flex w-full items-center pr-14">
          <Image
            src="/logo/3no-logo-chiaro.svg"
            alt={identity.name}
            width={569}
            height={902}
            className="block h-12 w-auto"
          />
        </span>
      }
      mobileMenuPrimaryCta={
        /* Pieno larghezza, in fondo. `bg-primary` dentro il menu è la SABBIA:
           la regola su #mobile-menu rimappa primary su secondary, esattamente
           come fanno le fasce scure. Qui non si scrive un colore a mano. */
        <a
          href={reserveHref}
          className="bg-primary text-primary-foreground font-ui hover:bg-primary/90 focus-visible:ring-accent focus-visible:ring-offset-background flex min-h-[52px] w-full items-center justify-center rounded-full px-6 text-[13px] font-medium uppercase tracking-[0.12em] outline-none transition-colors focus-visible:ring-2 focus-visible:ring-offset-2"
        >
          {tCta('reserveTable')}
        </a>
      }
      mobileMenuFooter={
        /* Riga azioni: telefono a sinistra, Instagram + lingua a destra.
           `flex-wrap` perché a 320px i tre blocchi non ci stanno in riga. */
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
          <a
            href={`tel:${phone.e164}`}
            className="font-ui text-foreground focus-visible:ring-accent inline-flex items-center gap-2 text-sm font-medium outline-none focus-visible:ring-2"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.5.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.5-1 1-1h3.4c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.5.1.4 0 .8-.2 1l-2.2 2.3z" />
            </svg>
            {phone.display}
          </a>
          <div className="flex items-center gap-4">
            {instagramLink}
            <LanguageSwitcher className="text-base" />
          </div>
        </div>
      }
    />
  );
}
