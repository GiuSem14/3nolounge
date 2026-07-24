import type {ReactNode} from 'react';
import {SiteChrome} from '@/components/SiteChrome';

/*
 * Layout annidato della rotta di anteprima: monta header e footer che il layout
 * di [locale] tiene spenti finché il sito è in pre-apertura. La cornice è la
 * STESSA che userà la home vera (SiteChrome), non una copia: quello che si vede
 * qui è quello che andrà online.
 *
 * Qui viveva il commutatore delle varianti (luce, marchio, apertura). Le scelte
 * sono state fatte — onda / lockup / attuale — e sono ora fissate nel layout di
 * [locale]; provider, switcher e parallasse sono stati rimossi con i rami non
 * scelti. L'anteprima resta solo come modo di vedere la home completa senza
 * abbassare `preLaunch`.
 */
export default async function AnteprimaLayout({
  children,
  params
}: {
  children: ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;

  return <SiteChrome locale={locale}>{children}</SiteChrome>;
}
