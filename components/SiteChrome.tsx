import type {ReactNode} from 'react';
import Image from 'next/image';
import {getTranslations} from 'next-intl/server';
import {getNavSections, isRouteHref} from '@/ui';
import {Link} from '@/i18n/navigation';
import {
  EVENING_BOOKING_DEADLINE,
  EVENING_OPENS,
  eveningByReservation,
  restaurantConfig,
  specialDays
} from '@/lib/restaurant-config';
import {reservationConfig} from '@/lib/reservation-config';
import {
  COOKIE_POLICY_EXISTS,
  COOKIE_POLICY_PATH,
  PRIVACY_POLICY_EXISTS,
  PRIVACY_POLICY_PATH
} from '@/lib/legal-pages';
import {buildBookingByDate, buildOpeningByWeekday, buildSlotsByWeekday} from '@/lib/booking-slots';
import {summarizeOpeningHours} from '@/lib/opening-hours';
import {isSectionLive} from '@/lib/sections';
import {FOOTER_LINK_CLASS, SiteFooter} from '@/components/SiteFooter';
import {Header} from '@/components/header/Header';
import {ConsentProvider} from '@/components/consent/ConsentProvider';
import {CookieBanner} from '@/components/consent/CookieBanner';
import {CookiePreferencesButton} from '@/components/consent/CookiePreferencesButton';
import {ReservationModalI18n} from '@/components/reservation/ReservationModalI18n';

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
  const tLegal = await getTranslations({locale, namespace: 'Legal'});
  const tReservation = await getTranslations({locale, namespace: 'Reservation'});

  const {identity, address, email, legal, hours} = restaurantConfig;

  /*
   * Numero WhatsApp: UNICA fonte è il config. Prima qui c'era una costante
   * `WHATSAPP_TEST_NUMBER` con un cellulare di PROVA cablato nel componente:
   * scavalcava il config (dove `whatsappPhone` è vuoto e `channels` è solo
   * ['phone']) e nessuna guard poteva intercettarlo, perché
   * `collectConfigIssues` ispeziona l'oggetto config, non i componenti.
   *
   * Dal 15/09/2026 il campo è VALORIZZATO (WhatsApp Business attivo sullo
   * stesso numero del telefono), quindi `whatsappNumber` c'è e ReservationModal
   * rende il form completo. Prima era vuoto e restava il solo "Chiama" (tel:) —
   * questo commento diceva ancora così, ed è stato corretto insieme
   * all'informativa privacy, che quel flusso ora lo descrive per intero.
   */
  const whatsappNumber = reservationConfig.location.whatsappPhone.trim() || undefined;

  /*
   * Riga anagrafica legale del footer (ragione sociale · P.IVA · sede legale),
   * stessa forma di al-fogher/components/SiteShell.tsx.
   */
  const legalInfo = legal
    ? `${legal.businessName} · P.IVA ${legal.vatNumber} · ${legal.registeredAddress}`
    : undefined;

  /*
   * LINK LEGALI: ognuno compare quando la SUA pagina esiste, non quando
   * esistono entrambe. I due flag stanno in lib/legal-pages.ts e oggi sono
   * `false` tutti e due, quindi l'elenco è vuoto e nella riga restano
   * l'anagrafica e le preferenze cookie. Un link a una 404, in una barra
   * legale, è peggio del link mancante: chi ci clicca sta cercando proprio
   * quello.
   *
   * `Link` di next-intl e non un <a> con `/${locale}/…` scritto a mano: il
   * prefisso lo mette lui, ed è l'unico modo perché resti giusto anche quando
   * la strategia dei locale cambia. (Il footer condiviso usa <a> puri, ed è il
   * motivo per cui Al Fogher se lo cuce a mano.)
   */
  const footerLegal = [
    ...(PRIVACY_POLICY_EXISTS
      ? [
          <Link key="privacy" href={PRIVACY_POLICY_PATH} className={FOOTER_LINK_CLASS}>
            {tLegal('privacy')}
          </Link>
        ]
      : []),
    ...(COOKIE_POLICY_EXISTS
      ? [
          <Link key="cookie" href={COOKIE_POLICY_PATH} className={FOOTER_LINK_CLASS}>
            {tLegal('cookiePolicy')}
          </Link>
        ]
      : [])
  ];

  /*
   * Orario nella riga del footer: SOLO se la settimana è uniforme. Sette fasce
   * diverse in una riga sola non ci stanno, e in quel caso l'orario resta nella
   * scheda QUANDO dei Contatti, che è dove uno lo cerca.
   */
  const hoursSummary = summarizeOpeningHours(hours, locale);
  const footerHours =
    hoursSummary?.kind === 'everyDay'
      ? tFooter('hoursLine', {hours: hoursSummary.hours})
      : undefined;

  // Stesso filtro della nav dell'header: niente voci verso sezioni che in
  // pagina non esistono ancora (vedi lib/sections.ts).
  // Le rotte ('/menu') vanno prefissate col locale a mano — le voci di nav del
  // footer sono <a> puri, perché per le ancore ('#menu') il Link i18n non
  // servirebbe a niente — mentre le ancore restano com'erano. Oggi 3No ha solo
  // ancore, ma la regola è già qui per il giorno in cui avrà una pagina.
  const footerNav = getNavSections(restaurantConfig)
    .filter((section) => isSectionLive(section.id))
    .map((section) => ({
      href: isRouteHref(section.href) ? `/${locale}${section.href}` : section.href,
      label: tNav(section.id)
    }));

  /*
   * Instagram NON è più nel footer: sta nella scheda COME dei Contatti, accanto
   * al telefono. Un solo canale social, in fondo alla pagina e da solo, era una
   * colonna intera per una riga.
   */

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
        brand={
          <Image
            src="/logo/3no-logo-chiaro.svg"
            alt={identity.name}
            width={569}
            height={902}
            className="block h-20 w-auto"
          />
        }
        nav={footerNav}
        navLabel={tFooter('navTitle')}
        /*
         * Indirizzo su UNA riga, col trattone del config sostituito da una
         * virgola: 'Via … 47 — Zafran Boutique Hotel' più 'Donnalucata (RG)'
         * incollati porterebbero due trattoni nella stessa riga.
         */
        addressLine={`${address.street.replace(' — ', ', ')}, ${address.locality} (${address.region})`}
        phone={{
          href: `tel:${reservationConfig.location.phone.e164}`,
          label: reservationConfig.location.phone.display
        }}
        email={email ? {href: `mailto:${email}`, label: email} : undefined}
        hoursLine={footerHours}
        /*
         * Riga legale: i link alle pagine (oggi nessuno: vedi `footerLegal`) più
         * il bottone "Preferenze cookie", che è uno slot e non un link perché
         * esegue un'azione nella pagina invece di portare altrove.
         */
        legal={footerLegal}
        legalExtra={<CookiePreferencesButton />}
        legalInfo={legalInfo}
        copyright={tFooter('copyright', {year: String(new Date().getFullYear())})}
      />
      {/* Form prenotazione (client), montato UNA sola volta: si apre da ogni
          punto di prenotazione (header, hero, Chi siamo) via l'ancora sentinella
          `#prenota` o `data-reserve`.

          `whatsappNumber` viene dal config ed è undefined finché Niccolò non dà
          il numero: in quel caso la modale mostra SOLO il "Chiama". */}
      {/* Il form legge i testi dall'i18n tramite il suo adattatore: la /qr, che
          next-intl non lo monta, passa dalla stessa componente con le etichette
          risolte sul server. Gli orari prenotabili sono derivati da
          `restaurantConfig.hours` più `eveningByReservation` (la sera, solo su
          prenotazione) — vedi lib/booking-slots.ts — e arrivano già
          calcolati perché il form è client e le prop devono essere
          serializzabili. */}
      <ReservationModalI18n
        whatsappNumber={whatsappNumber}
        callHref={`tel:${reservationConfig.location.phone.e164}`}
        callDisplay={reservationConfig.location.phone.display}
        slotsByWeekday={buildSlotsByWeekday(restaurantConfig.hours, eveningByReservation)}
        openingByWeekday={buildOpeningByWeekday(
          restaurantConfig.hours,
          eveningByReservation,
          tReservation('form.eveningByReservation', {
            deadline: EVENING_BOOKING_DEADLINE,
            from: EVENING_OPENS
          })
        )}
        sameDayCutoff={{
          deadline: EVENING_BOOKING_DEADLINE,
          slotsByWeekday: buildSlotsByWeekday(eveningByReservation)
        }}
        bookingByDate={buildBookingByDate(
          specialDays,
          tReservation('form.eveningByReservation', {
            deadline: EVENING_BOOKING_DEADLINE,
            from: EVENING_OPENS
          })
        )}
      />
    </ConsentProvider>
  );
}
