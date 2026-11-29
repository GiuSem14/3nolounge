'use client';

import {useLocale, useTranslations} from 'next-intl';
import {PRIVACY_POLICY_PATH} from '@/lib/legal-pages';
import {
  ReservationModal,
  type ReservationLabels,
  type ReservationModalProps
} from './ReservationModal';

/*
 * Il form di prenotazione del SITO: legge i testi dall'i18n e li passa a
 * `ReservationModal`, che di next-intl non sa niente.
 *
 * ── PERCHÉ ESISTE QUESTO FILE ───────────────────────────────────────────────
 *
 * Lo stesso form si apre anche dalla /qr, che vive fuori dall'albero `[locale]`
 * e non monta next-intl: là `useTranslations` non troverebbe nessun provider e
 * il pannello si romperebbe all'apertura. Le due strade sono quindi separate —
 * chi ha il provider legge da lì (questo file), chi non ce l'ha risolve i testi
 * sul server (app/qr/[[...lang]]/page.tsx) — e il form è uno solo.
 *
 * ⚠️ Il join sta qui e non dentro il form anche per un motivo di peso: questo è
 * un componente client, e ogni `useTranslations` che ci sta dentro obbliga il
 * namespace corrispondente a viaggiare nel payload di ogni pagina (vedi
 * lib/i18n-client-namespaces.ts). 'Reservation' ci sta già; tenerlo confinato a
 * venti righe invece che a seicento rende evidente perché.
 */
export type ReservationModalI18nProps = Omit<
  ReservationModalProps,
  'labels' | 'privacyHref'
>;

export function ReservationModalI18n(props: ReservationModalI18nProps) {
  const t = useTranslations('Reservation');
  const locale = useLocale();
  const f = (key: string) => t(`form.${key}`);

  /*
   * L'oggetto si scrive per intero, chiave per chiave, e non con un giro
   * automatico sulle chiavi del namespace: `ReservationLabels` è il contratto,
   * e volerlo completo qui significa che aggiungendo un testo al form il
   * compilatore ferma ANCHE questo file, non solo la /qr.
   */
  const labels: ReservationLabels = {
    title: f('title'),
    intro: f('intro'),
    callOnlyIntro: f('callOnlyIntro'),
    name: f('name'),
    guests: f('guests'),
    date: f('date'),
    time: f('time'),
    timePlaceholder: f('timePlaceholder'),
    timeNeedsDate: f('timeNeedsDate'),
    closedDay: f('closedDay'),
    dayPassed: f('dayPassed'),
    openingLine: f('openingLine'),
    phone: f('phone'),
    notes: f('notes'),
    notesPlaceholder: f('notesPlaceholder'),
    submit: f('submit'),
    call: f('call'),
    close: f('close'),
    greeting: f('greeting'),
    required: f('required'),
    consentBefore: f('consentBefore'),
    consentLink: f('consentLink'),
    consentAfter: f('consentAfter'),
    consentNoPolicy: f('consentNoPolicy'),
    consentRequired: f('consentRequired'),
    dataNote: f('dataNote')
  };

  return (
    <ReservationModal
      {...props}
      labels={labels}
      // Il prefisso di lingua lo aggiungeva il `Link` di next-intl dentro il
      // form; ora che il form non ha più next-intl, lo compone chi sa in che
      // lingua sta la pagina.
      privacyHref={`/${locale}${PRIVACY_POLICY_PATH}`}
    />
  );
}
