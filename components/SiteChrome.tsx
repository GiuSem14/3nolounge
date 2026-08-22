import type {ReactNode} from 'react';
import Image from 'next/image';
import {getTranslations} from 'next-intl/server';
import {getNavSections, isRouteHref, SiteFooter} from '@repo/ui';
import {restaurantConfig} from '@/lib/restaurant-config';
import {reservationConfig} from '@/lib/reservation-config';
import {isSectionLive} from '@/lib/sections';
import {Header} from '@/components/header/Header';
import {ReservationModal} from '@/components/reservation/ReservationModal';

/*
 * ### SEGNAPOSTO: numero WhatsApp di TEST, sostituire col numero reale di 3No ###
 * Il modulo prenotazione di config (reservationConfig) NON usa WhatsApp
 * (whatsappPhone vuoto): il form qui apre wa.me su questo numero di prova finché
 * Niccolò non fornisce il numero WhatsApp definitivo.
 */
const WHATSAPP_TEST_NUMBER = '393802644694';

/**
 * Cornice del sito completo: header fisso + contenuto + footer. Componente
 * SERVER (il footer legge i18n e config; l'Header è client e si monta da sé).
 *
 * Vive in un componente proprio e non dentro il layout perché serve a DUE
 * alberi: la home vera (quando `preLaunch` sarà false) e la rotta di anteprima
 * /[locale]/anteprima, che esiste solo in sviluppo. Il layout di [locale] resta
 * così libero di NON montare nulla in pre-apertura, dove l'unica pagina
 * pubblica è la landing di holding e non deve avere né header né footer.
 */
export async function SiteChrome({locale, children}: {locale: string; children: ReactNode}) {
  const tFooter = await getTranslations({locale, namespace: 'Footer'});
  const tNav = await getTranslations({locale, namespace: 'Nav'});

  const {identity, address, social, email} = restaurantConfig;

  // Stesso filtro della nav dell'header: niente voci verso sezioni che in
  // pagina non esistono ancora (vedi lib/sections.ts).
  // Le rotte ('/menu') andrebbero prefissate col locale — il footer usa <a>
  // puri, non il Link i18n — mentre le ancore restano com'erano. Oggi 3No ha
  // solo ancore, ma la regola è già qui per il giorno in cui avrà una pagina.
  const footerNav = getNavSections(restaurantConfig)
    .filter((section) => isSectionLive(section.id))
    .map((section) => ({
      href: isRouteHref(section.href) ? `/${locale}${section.href}` : section.href,
      label: tNav(section.id)
    }));

  const footerSocial = social.instagram
    ? [{href: social.instagram, label: 'Instagram', external: true}]
    : [];

  return (
    <>
      <Header />
      {children}
      {/* Onda di transizione dai Contatti (sabbia) al footer (scuro), speculare
          a quella in fondo all'hero. Il contenitore porta la stessa sabbia della
          fascia Contatti (`data-band="contatti"`); l'onda dipinge con
          `currentColor` lo scuro del footer (`text-surface-dark`) che risale. */}
      <div data-band="contatti" aria-hidden="true" className="text-surface-dark">
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="block h-[clamp(32px,4.5vw,60px)] w-full"
        >
          <path
            fill="currentColor"
            d="M0,44 C240,80 480,80 720,54 C960,28 1200,28 1440,50 L1440,80 L0,80 Z"
          />
        </svg>
      </div>
      <SiteFooter
        /*
         * Lockup completo, sempre nella versione CHIARA perché SiteFooter è su
         * `bg-surface-dark`. Non porta le classi `rt-logo-*`, quindi non risente
         * di `data-solid`, che vale solo dentro <header>: qui non c'è nulla da
         * commutare, il fondo è scuro e basta.
         * `identity.name` resta come alt: è il nome del brand.
         */
        brandName={
          <Image
            src="/logo/3no-logo-chiaro.svg"
            alt={identity.name}
            width={569}
            height={902}
            className="block h-20 w-auto"
          />
        }
        // `formatLockupLine` darebbe solo 'Donnalucata' (3No non ha foundedYear):
        // la riga completa con l'hotel è testo di presentazione e vive nell'i18n,
        // come già fa PreLaunch.place.
        brandLine={tFooter('brandLine')}
        tagline={tFooter('tagline')}
        contactTitle={tFooter('contactTitle')}
        addressLines={[address.street, `${address.locality} (${address.region})`]}
        phone={{
          href: `tel:${reservationConfig.location.phone.e164}`,
          label: reservationConfig.location.phone.display
        }}
        email={email ? {href: `mailto:${email}`, label: email} : undefined}
        navTitle={tFooter('navTitle')}
        nav={footerNav}
        socialTitle={tFooter('socialTitle')}
        social={footerSocial}
        copyright={tFooter('copyright', {year: String(new Date().getFullYear())})}
      />
      {/* Form prenotazione (client), montato UNA sola volta: si apre da ogni
          punto di prenotazione (header, hero, Chi siamo) via l'ancora sentinella
          `#prenota` o `data-reserve`. Numero WhatsApp di TEST; "Chiama" reale. */}
      <ReservationModal
        whatsappNumber={WHATSAPP_TEST_NUMBER}
        callHref={`tel:${reservationConfig.location.phone.e164}`}
        callDisplay={reservationConfig.location.phone.display}
      />
    </>
  );
}
