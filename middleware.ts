import {NextResponse, type NextRequest} from 'next/server';
import createMiddleware from 'next-intl/middleware';
import {routing} from './i18n/routing';
import {restaurantConfig} from './lib/restaurant-config';

// Middleware di next-intl: rilevamento del locale e redirect con prefisso lingua.
const intlMiddleware = createMiddleware(routing);

/*
 * Rotte utility STANDALONE, fuori dall'albero i18n: hanno routing e stile propri
 * e non devono ricevere il prefisso di lingua di next-intl. Sono sempre
 * raggiungibili, anche in pre-apertura (sono l'unica vetrina attiva del sito).
 */
const STANDALONE_PATHS = new Set(['/qr', '/qr/vcard']);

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

  // 1. /qr e /qr/vcard: bypassano next-intl (nessun prefisso locale).
  if (STANDALONE_PATHS.has(pathname)) {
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
