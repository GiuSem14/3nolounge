import {NextResponse, type NextRequest} from 'next/server';
import createMiddleware from 'next-intl/middleware';
import {routing} from './i18n/routing';
import {DEFAULT_QR_LANG} from './lib/qr-lang';
import {restaurantConfig} from './lib/restaurant-config';

// Middleware di next-intl: rilevamento del locale e redirect con prefisso lingua.
const intlMiddleware = createMiddleware(routing);

/**
 * Il ramo STANDALONE `/qr`: la pagina link-in-bio nelle sue lingue (`/qr` e
 * `/qr/en`) e la vCard. Vive fuori dall'albero i18n — routing e stile propri,
 * nessun prefisso di lingua — ed è sempre raggiungibile, anche in pre-apertura
 * (è l'unica vetrina attiva del sito).
 *
 * ⚠️ `/qr/en` HA UN SEGMENTO CHE ASSOMIGLIA A UN PREFISSO DI LINGUA, ma non lo
 * è: è una rotta di un albero che next-intl non governa. Senza questo controllo
 * il middleware la tratterebbe come una pagina del sito e la redirigerebbe a
 * `/it/qr/en`.
 *
 * Passa TUTTO il ramo, anche ciò che non esiste: `/qr/fr` deve dare 404 sulla
 * /qr — dove le rotte valide sono fissate da `generateStaticParams` +
 * `dynamicParams = false` — e non essere prima rediretto a `/it/qr/fr`, cioè a
 * un URL del sito che non è mai esistito, per dare 404 lì.
 *
 * (Era un insieme di percorsi esatti. Un prefisso dice la stessa cosa e in più
 * non lascia scoperto ciò che sotto /qr non c'è.)
 */
function isQrPath(pathname: string): boolean {
  return pathname === '/qr' || pathname.startsWith('/qr/');
}

/**
 * `/qr/it` → `/qr`, 308.
 *
 * La lingua predefinita NON ha un segmento: il suo URL è `/qr`, quello stampato
 * sui QR dei tavoli. `/qr/it` però è la cosa che si scrive per simmetria con
 * `/qr/en` — e un 404 su un indirizzo del genere sembra un sito rotto, non un
 * indirizzo sbagliato. Permanente perché è una regola, non una scelta del
 * momento: l'italiano sta su /qr e ci resta.
 */
function redirectToDefaultQr(pathname: string): boolean {
  return pathname === `/qr/${DEFAULT_QR_LANG}`;
}

/*
 * Rotta di anteprima della home completa (app/[locale]/anteprima), per guardare
 * HomeContent senza abbassare `preLaunch` in config. Con o senza prefisso di
 * lingua: il middleware gira prima che next-intl lo aggiunga.
 */
const PREVIEW_PATH = '/anteprima';

function isPreviewPath(pathname: string): boolean {
  return (
    pathname === PREVIEW_PATH ||
    routing.locales.some((locale) => pathname === `/${locale}${PREVIEW_PATH}`)
  );
}

/*
 * Pagine LEGALI, raggiungibili anche in pre-apertura.
 *
 * ⛔ NON È UN'ECCEZIONE DI COMODO. In pre-apertura l'holding redirige alla home
 * tutto ciò che non è la landing, e per queste due pagine sarebbe un errore: il
 * modulo di prenotazione rimanda all'informativa privacy e il banner dei cookie
 * rimanda alla cookie policy. Un rimando che viene rediretto altrove non rende
 * informato nessuno — e un consenso raccolto rimandando a una pagina che non si
 * apre non è un consenso informato, è una casella spuntata.
 *
 * Restano dentro l'albero [locale] (a differenza di /qr, che vive fuori), quindi
 * qui si controllano con il prefisso di lingua. Il nome senza prefisso è
 * compreso perché il middleware gira PRIMA che next-intl lo aggiunga.
 */
const LEGAL_PATHS = ['/privacy', '/cookie-policy'];

function isLegalPath(pathname: string): boolean {
  return LEGAL_PATHS.some(
    (path) =>
      pathname === path || routing.locales.some((locale) => pathname === `/${locale}${path}`)
  );
}

export default function middleware(request: NextRequest): NextResponse {
  const {pathname} = request.nextUrl;

  // 1. Il ramo /qr — pagina, lingue e vCard: bypassa next-intl (nessun prefisso
  //    di lingua), compreso ciò che non esiste, che deve dare 404 lì e non qui.
  if (isQrPath(pathname)) {
    if (redirectToDefaultQr(pathname)) {
      return NextResponse.redirect(new URL('/qr', request.url), 308);
    }
    return NextResponse.next();
  }

  /*
   * 2. Holding pre-apertura. Con preLaunch attivo il sito espone SOLO la landing
   *    (home, con o senza prefisso di lingua) e le utility /qr qui sopra: ogni
   *    altra rotta viene rediretta 307 alla home.
   *
   *    NB sull'edge: importare restaurantConfig nel middleware è sicuro. Il file
   *    lib/restaurant-config.ts è un semplice oggetto e importa da @repo/ui SOLO
   *    tipi (`import type`, cancellati in build) → zero dipendenze runtime, nessun
   *    problema di edge runtime. Non è servita alcuna costante di build.
   */
  if (restaurantConfig.preLaunch === true) {
    const isHome = pathname === '/' || routing.locales.some((locale) => pathname === `/${locale}`);
    /*
     * Eccezione per l'anteprima: passa OVUNQUE tranne che in produzione vera.
     *
     * Il discriminante è VERCEL_ENV, non NODE_ENV. Un deploy di preview su
     * Vercel è compilato con NODE_ENV='production' esattamente come quello di
     * produzione: con NODE_ENV la rotta spariva proprio dove serve mostrarla,
     * cioè nel link da mandare a Damiano. VERCEL_ENV invece distingue
     * 'production' da 'preview', ed è assente in locale (→ anteprima attiva).
     *
     * In produzione la condizione è falsa e la rotta viene rediretta come ogni
     * altra. La pagina ha comunque un notFound() proprio sullo stesso
     * discriminante: due reti indipendenti, nessuna delle due indispensabile
     * all'altra.
     */
    const isPreviewRoute =
      process.env.VERCEL_ENV !== 'production' && isPreviewPath(pathname);
    if (!isHome && !isPreviewRoute && !isLegalPath(pathname)) {
      return NextResponse.redirect(new URL('/', request.url), 307);
    }
  }

  // 3. Comportamento normale: routing internazionalizzato di next-intl.
  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
