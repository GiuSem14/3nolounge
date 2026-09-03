import {defineRouting} from 'next-intl/routing';

/**
 * Routing internazionalizzato: italiano predefinito, inglese secondario.
 */
export const routing = defineRouting({
  locales: ['it', 'en'],
  defaultLocale: 'it',
  // Niente header `Link` con gli hreflang dal middleware: le versioni
  // alternative sono dichiarate nel <head> da `alternates.languages`
  // (lib/seo.ts), che è l'unica fonte. Due dichiarazioni concorrenti — una
  // negli header, una nell'HTML — è la ricetta per farle divergere in silenzio.
  alternateLinks: false
});

export type Locale = (typeof routing.locales)[number];
