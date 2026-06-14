import {defineRouting} from 'next-intl/routing';

/**
 * Routing internazionalizzato: italiano predefinito, inglese secondario.
 */
export const routing = defineRouting({
  locales: ['it', 'en'],
  defaultLocale: 'it'
});

export type Locale = (typeof routing.locales)[number];
