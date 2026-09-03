import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {hasLocale, NextIntlClientProvider} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {restaurantConfig} from '@/lib/restaurant-config';
import {buildRouteMetadata} from '@/lib/seo';
import {SiteChrome} from '@/components/SiteChrome';
import '../globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

/*
 * Nessun locale fuori da quelli generati sopra.
 *
 * È QUESTA la riga che chiude i 500 di massa: con `dynamicParams` a false un
 * segmento diverso da 'it' o 'en' non arriva nemmeno al layout — Next risponde
 * 404 al livello del routing e serve la pagina prerenderizzata
 * `app/not-found.tsx`. Senza, /favicon.ico, /robots.txt e /wp-login.php
 * entrano qui con locale = "favicon.ico" e la pagina esplode su
 * `new Intl.DateTimeFormat("favicon.ico")` → HTTP 500 a ogni bot di passaggio.
 *
 * ⚠️ È la PRECONDIZIONE di app/not-found.tsx: senza, un `notFound()` parte da
 * quello che è il root layout e Next non può più renderizzare la 404 dentro di
 * esso — risponde col proprio guscio d'errore, senza `lang` e senza <h1>. Vedi
 * il commento esteso in app/not-found.tsx.
 *
 * Il controllo `hasLocale` qui sotto resta come seconda rete: questo flag vale
 * a runtime, quello vale anche se un domani si aggiunge una route dinamica
 * senza `generateStaticParams`.
 */
export const dynamicParams = false;

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  // Locale non valido: niente metadata, niente `getTranslations`. Il layout qui
  // sotto risponde 404 — e questa funzione gira PRIMA di lui.
  if (!hasLocale(routing.locales, locale)) return {};

  const t = await getTranslations({locale, namespace: 'Metadata'});
  const base = await buildRouteMetadata({
    locale,
    path: '',
    key: 'home',
    // Il titolo della home contiene già il brand: il template `%s · 3No` lo
    // raddoppierebbe.
    titleIsAbsolute: true
  });

  return {
    ...base,
    // Il template vale per le pagine figlie che passano un titolo semplice.
    // Oggi non ce ne sono (la home è l'unica route di [locale]); resta pronto
    // per /menu e per le pagine legali.
    title: {
      absolute: t('home.title'),
      template: `%s · ${t('siteName')}`
    }
  };
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  /*
   * Header e footer si montano SOLO a sito aperto. In pre-apertura l'unica
   * pagina pubblica è la landing di holding, che è a tutto schermo e non deve
   * avere né una nav verso sezioni inesistenti né un footer con orari che non
   * ci sono: resta esattamente com'è oggi.
   *
   * La rotta di anteprima /[locale]/anteprima (solo sviluppo) monta la stessa
   * cornice dal proprio layout annidato — vedi components/SiteChrome.tsx.
   */
  const isLive = restaurantConfig.preLaunch !== true;

  return (
    /*
     * TRATTAMENTI SCELTI, fissati qui e validi ovunque (anteprima e produzione).
     *
     * Erano tre assi commutabili da un pannello in anteprima; scelto un ramo per
     * ciascuno, gli altri sono stati rimossi insieme al provider, allo switcher
     * e allo script anti-lampo — non c'è più nulla che scriva su <html> a
     * runtime, quindi è caduto anche `suppressHydrationWarning`.
     *
     * Gli attributi restano nel markup come REGISTRO della decisione: le regole
     * in globals.css non ci si appendono più (il ramo scelto è l'unico rimasto,
     * quindi vale senza condizioni). Cambiarne il valore qui non cambia più
     * nulla a schermo — per tornare indietro va ripristinato anche il CSS.
     */
    <html
      lang={locale}
      data-variant="onda"
      data-logo="lockup"
      data-hero="attuale"
      /*
       * L'anteprima scrive `data-fx` su <html> con uno script anti-lampo prima
       * dell'hydration (switcher effetti "creazioni", solo in anteprima): senza
       * questo, React segnala un mismatch perché il server non rende quell'attr.
       * Vale solo per gli attributi di <html> (un livello); il sito pubblico non
       * ha lo script, quindi lì non cambia nulla.
       */
      suppressHydrationWarning
    >
      <body className="bg-background text-foreground font-body antialiased">
        <NextIntlClientProvider>
          {isLive ? <SiteChrome locale={locale}>{children}</SiteChrome> : children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
