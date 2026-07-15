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
    const isHome =
      pathname === '/' || routing.locales.some((locale) => pathname === `/${locale}`);
    if (!isHome) {
      return NextResponse.redirect(new URL('/', request.url), 307);
    }
  }

  // 3. Comportamento normale: routing internazionalizzato di next-intl.
  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)']
};
