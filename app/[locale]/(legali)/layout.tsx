import type {ReactNode} from 'react';
import {SiteChrome} from '@/components/SiteChrome';
import {restaurantConfig} from '@/lib/restaurant-config';

/*
 * Layout del gruppo di rotte legali — /privacy e /cookie-policy.
 *
 * ── PERCHÉ ESISTE ───────────────────────────────────────────────────────────
 *
 * Perché il layout di `[locale]` monta la cornice del sito SOLO quando
 * `preLaunch` è false, e oggi è true: senza questo file le due pagine legali
 * uscirebbero nude — nessun header, nessun footer, nessun modo di tornare al
 * sito, e per la cookie policy nemmeno il `ConsentProvider` che serve al
 * pannello "Gestisci le preferenze" in fondo.
 *
 * E le pagine legali NON possono aspettare l'apertura: il modulo di
 * prenotazione rimanda all'informativa, il banner dei cookie rimanda alla
 * cookie policy, e un rimando che non si può aprire non rende informato un
 * bel niente.
 *
 * È la stessa soluzione della rotta di anteprima, che monta `SiteChrome` dal
 * proprio layout annidato per la stessa ragione. La cornice è LA STESSA che
 * userà la home vera, non una copia.
 *
 * ── PERCHÉ UN GRUPPO E NON DUE LAYOUT ───────────────────────────────────────
 *
 * Le parentesi in `(legali)` fanno un route group: raggruppa le due pagine
 * senza comparire nell'URL, che resta `/it/privacy` e `/it/cookie-policy`. Due
 * layout identici da tre righe l'uno sarebbero stati due posti in cui
 * ricordarsi di fare la stessa cosa.
 *
 * ── PERCHÉ LA CONDIZIONE, E NON UNA NOTA "RICORDATI DI TOGLIERLO" ───────────
 *
 * All'apertura (`preLaunch: false`) la cornice arriva dal layout di `[locale]`,
 * e montarla anche qui darebbe DUE header e DUE footer annidati. La condizione
 * qui sotto lo impedisce da sé: questo file diventa un guscio vuoto il giorno
 * in cui il flag scende, senza che nessuno debba accorgersene. Un commento che
 * dice "cancellami" è una nota che qualcuno deve leggere; una condizione è una
 * cosa che succede.
 */
export default async function LegaliLayout({
  children,
  params
}: {
  children: ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;

  // A sito aperto la cornice la mette già il layout di [locale]: qui niente.
  if (restaurantConfig.preLaunch !== true) return <>{children}</>;

  return <SiteChrome locale={locale}>{children}</SiteChrome>;
}
