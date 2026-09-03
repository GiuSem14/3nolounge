import type {ReactNode} from 'react';
import Image from 'next/image';
import {getTranslations} from 'next-intl/server';
import {getNavSections, isRouteHref, SiteFooter} from '@repo/ui';
import {restaurantConfig} from '@/lib/restaurant-config';
import {reservationConfig} from '@/lib/reservation-config';
import {isSectionLive} from '@/lib/sections';
import {Header} from '@/components/header/Header';
import {ConsentProvider} from '@/components/consent/ConsentProvider';
import {CookieBanner} from '@/components/consent/CookieBanner';
import {CookiePreferencesButton} from '@/components/consent/CookiePreferencesButton';
import {ReservationModal} from '@/components/reservation/ReservationModal';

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

  const {identity, address, social, email, legal} = restaurantConfig;

  /*
   * Numero WhatsApp: UNICA fonte è il config. Prima qui c'era una costante
   * `WHATSAPP_TEST_NUMBER` con un cellulare di PROVA cablato nel componente:
   * scavalcava il config (dove `whatsappPhone` è vuoto e `channels` è solo
   * ['phone']) e nessuna guard poteva intercettarlo, perché
   * `collectConfigIssues` ispeziona l'oggetto config, non i componenti.
   *
   * Oggi il campo è vuoto ⇒ `whatsappNumber` resta undefined ⇒ ReservationModal
   * NON rende affatto la via WhatsApp e lascia solo il "Chiama" (tel:).
   * È voluto: meglio nessun canale che un canale che scrive a un estraneo.
   */
  const whatsappNumber = reservationConfig.location.whatsappPhone.trim() || undefined;

  /*
   * Riga anagrafica legale del footer (ragione sociale · P.IVA · sede legale),
   * stessa forma di al-fogher/components/SiteShell.tsx.
   *
   * ⚠️ Si passa SOLO `legalInfo`, NON la prop `legal` di SiteFooter: quella è la
   * barra di LINK a /privacy e /cookie-policy, che in 3No non esistono ancora.
   * Passarla produrrebbe due link a pagine 404. Va aggiunta insieme alle pagine.
   */
  const legalInfo = legal
    ? `${legal.businessName} · P.IVA ${legal.vatNumber} · ${legal.registeredAddress}`
    : undefined;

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
    /*
     * ConsentProvider avvolge TUTTO il contenuto della cornice, non solo il
     * banner: i suoi consumatori sono tre e stanno in punti diversi dell'albero
     * — il banner qui sotto, il bottone "Preferenze cookie" nella barra legale
     * del footer, e `ConsentGatedMap` dentro `children` (la mappa dei Contatti
     * in HomeContent). Un provider più stretto lascerebbe fuori proprio la
     * mappa, che è l'unica cosa per cui il consenso serve davvero.
     *
     * `children` è un elemento server passato come prop dentro un componente
     * client: il context funziona lo stesso, perché a contare è dove l'albero
     * viene RESO, non dove l'elemento è stato creato. Stesso schema di
     * al-fogher/components/SiteShell.tsx.
     */
    <ConsentProvider>
      {/* Il banner è il PRIMO elemento della cornice di proposito: è `fixed`,
          quindi la posizione a schermo non dipende dall'ordine nel DOM, ma
          l'ordine di TABULAZIONE sì. Chi naviga da tastiera ci arriva al primo
          Tab, invece di doversi fare tutta la pagina. */}
      <CookieBanner />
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
        /*
         * Bottone "Preferenze cookie" nella barra legale. Va da solo, SENZA la
         * prop `legal` (vedi il commento su `legalInfo` più sopra): `SiteFooter`
         * rende la barra se c'è `legal` OPPURE `legalExtra`, quindi il bottone
         * compare anche senza i link alle pagine legali, che ancora non esistono.
         */
        legalExtra={<CookiePreferencesButton />}
        legalInfo={legalInfo}
        copyright={tFooter('copyright', {year: String(new Date().getFullYear())})}
      />
      {/* Form prenotazione (client), montato UNA sola volta: si apre da ogni
          punto di prenotazione (header, hero, Chi siamo) via l'ancora sentinella
          `#prenota` o `data-reserve`.

          `whatsappNumber` viene dal config ed è undefined finché Niccolò non dà
          il numero: in quel caso la modale mostra SOLO il "Chiama". */}
      <ReservationModal
        whatsappNumber={whatsappNumber}
        callHref={`tel:${reservationConfig.location.phone.e164}`}
        callDisplay={reservationConfig.location.phone.display}
      />
    </ConsentProvider>
  );
}
