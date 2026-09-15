import type {Metadata} from 'next';
import {use} from 'react';
import {notFound} from 'next/navigation';
import {hasLocale, useTranslations} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {LegalPage, type LegalSection} from '@/components/LegalPage';
import {CookiePreferencesInline} from '@/components/consent/CookiePreferencesInline';
import {buildRouteMetadata} from '@/lib/seo';

/*
 * Cookie policy. Stesso stampo dell'informativa privacy: testi nell'i18n
 * (namespace `CookiePolicy`), qui solo il montaggio.
 *
 * L'unica aggiunta è il pannello "Gestisci le preferenze" in fondo, che riapre
 * la scelta: una cookie policy deve dire come si revoca il consenso, e la
 * risposta più onesta è darne il modo lì, non descriverlo a parole.
 *
 * ⛔ L'ELENCO DEI COOKIE DEVE CORRISPONDERE A QUELLI SCRITTI DAVVERO. Oggi sono
 * due — `NEXT_LOCALE` (di sessione, lo mette il middleware di next-intl) e
 * `3no-consenso-cookie` (6 mesi, lib/../consent-cookie.ts) — più quelli che
 * Google può scrivere se l'utente carica la mappa. Sono stati verificati
 * leggendo gli header `Set-Cookie` del server, non dedotti dal codice.
 *
 * Se si aggiunge un servizio che scrive cookie, o se cambia la durata in
 * `CONSENT_MAX_AGE_SECONDS`, questa pagina va aggiornata in ENTRAMBE le lingue.
 */

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  return buildRouteMetadata({locale, path: '/cookie-policy', key: 'cookiePolicy'});
}

export default function CookiePolicyPage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = use(params);
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const t = useTranslations('CookiePolicy');

  return (
    <LegalPage
      title={t('title')}
      updated={t('updated')}
      intro={t('intro')}
      sections={t.raw('sections') as LegalSection[]}
      afterSections={<CookiePreferencesInline />}
    />
  );
}
