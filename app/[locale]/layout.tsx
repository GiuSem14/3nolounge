import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {hasLocale, NextIntlClientProvider} from 'next-intl';
import {getMessages, getTranslations, setRequestLocale} from 'next-intl/server';
import {buildRestaurantJsonLd} from '@repo/ui';
import {SiteAnalytics} from '@repo/ui/client';
import {routing} from '@/i18n/routing';
import {hankenGrotesk} from '@/lib/fonts';
import {pickClientMessages} from '@/lib/i18n-client-namespaces';
import {restaurantConfig} from '@/lib/restaurant-config';
import {buildRouteMetadata, OG_IMAGE_PATH} from '@/lib/seo';
import {absoluteUrl} from '@/lib/site-url';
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
    },
    icons: {
      // `app/favicon.ico` è servito da Next su /favicon.ico e si dichiara da sé;
      // qui aggiungiamo le varianti PNG per i browser moderni e per la schermata
      // Home di iOS. Le due dichiarazioni CONVIVONO — verificato nell'HTML
      // costruito, l'oggetto `icons` non sopprime il file-based favicon.
      //
      // NB: favicon e icone grandi mostrano soggetti DIVERSI (glifo «3» sotto i
      // 48px, lume + pennellata sopra). Non è una svista: vedi il perché in
      // scripts/generate-icons-3no.mjs.
      icon: [
        {url: '/icon-192.png', sizes: '192x192', type: 'image/png'},
        {url: '/icon-512.png', sizes: '512x512', type: 'image/png'}
      ],
      apple: [{url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png'}]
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

  const t = await getTranslations({locale, namespace: 'Metadata'});
  const clientMessages = pickClientMessages(await getMessages({locale}));

  /*
   * Dati strutturati schema.org `Restaurant`. Montati QUI, nel layout: esce
   * esattamente un blocco per pagina, e continuerà a valere per le pagine che
   * verranno (/menu, legali) senza doverlo ripetere.
   *
   * ⚠️ SÌ, anche in pre-apertura. Non è una svista: tutto ciò che finisce nel
   * blocco è già VERIFICATO in config (nome, indirizzo, telefono, orari, geo,
   * fascia di prezzo, Instagram) e la landing di holding è indicizzabile di
   * proposito. Sono esattamente i dati che servono a Google per collegare il
   * sito alla scheda dell'attività PRIMA dell'apertura, non dopo.
   *
   * DIFFERENZE rispetto ad Al Fogher, tutte dovute a ciò che 3No non ha ancora:
   *  - `menuUrl`: assente. Non c'è una /menu — passare un URL che risponde 404
   *    sarebbe peggio che non dichiarare `hasMenu`.
   *  - niente `foundingDate`: `identity.foundedYear` non è valorizzato (nuova
   *    apertura), e il builder lo omette da sé.
   *
   * `servesCuisine` è TESTO, quindi arriva dall'i18n (Metadata.cuisine) e non
   * dalla config — stessa scelta di Al Fogher.
   *
   * Niente `aggregateRating`: il voto medio non è mostrato a schermo, e Google
   * richiede che i dati strutturati corrispondano a contenuto visibile.
   */
  const jsonLd = buildRestaurantJsonLd(restaurantConfig, {
    url: absoluteUrl(`/${locale}`),
    description: t('home.description'),
    // URL ASSOLUTI: nel JSON-LD un percorso relativo non è risolvibile.
    // Ordine voluto: PRIMA l'immagine di condivisione dedicata (composito 1,9:1,
    // l'unica pensata per essere mostrata da sola), poi la foto dell'hero. Google
    // preferisce la prima quando ne deve scegliere una — stesso ordine di Al Fogher.
    image: [absoluteUrl(OG_IMAGE_PATH), absoluteUrl(restaurantConfig.assets.heroImage)],
    servesCuisine: t('cuisine')
  });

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
     *
     * `className` invece porta qualcosa che CONTA: `hankenGrotesk.variable`
     * definisce `--font-hanken`, da cui globals.css ricava `--font-display`.
     * Sta sull'elemento radice e non sul <body> perché la 404 e la /qr hanno un
     * <html> proprio e devono fare la stessa cosa nello stesso posto. Toglierla
     * non rompe niente e non si vede: fa ripiegare i titoli sul font di
     * sistema, che è esattamente com'erano prima. Vedi lib/fonts.ts.
     */
    <html
      lang={locale}
      className={hankenGrotesk.variable}
      data-variant="onda"
      data-logo="lockup"
      data-hero="attuale"
    >
      <body className="bg-background text-foreground font-body antialiased">
        {/* Al browser vanno i SOLI namespace che un componente client chiede —
            header, nav, banner dei cookie, modulo di prenotazione — e non
            l'intero dizionario, che il provider serializzerebbe nel payload di
            ogni pagina: 29,5 KB, dentro cui anche i testi integrali delle due
            informative, resi da componenti server. L'elenco e il controllo che
            lo tiene onesto stanno in lib/i18n-client-namespaces.ts. */}
        <NextIntlClientProvider locale={locale} messages={clientMessages}>
          {isLive ? <SiteChrome locale={locale}>{children}</SiteChrome> : children}
        </NextIntlClientProvider>
        <script
          type="application/ld+json"
          // JSON.stringify di un oggetto costruito da noi: nessun input utente,
          // nessuna interpolazione di stringhe.
          dangerouslySetInnerHTML={{__html: JSON.stringify(jsonLd)}}
        />
        {/* Statistiche (visite + click su chiama/prenota/WhatsApp). Senza
            cookie: non dipende dal consenso. Vedi packages/ui/src/analytics. */}
        <SiteAnalytics />
      </body>
    </html>
  );
}
