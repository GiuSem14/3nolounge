import type {ReactNode} from 'react';
import {SiteChrome} from '@/components/SiteChrome';

/*
 * Layout annidato della rotta di anteprima: monta header e footer che il layout
 * di [locale] tiene spenti finché il sito è in pre-apertura. La cornice è la
 * STESSA che userà la home vera (SiteChrome), non una copia.
 *
 * Qui viveva anche il prototipo degli effetti sulle foto di "Le nostre
 * creazioni" — provider dello stato, script anti-lampo e pannello per
 * commutare fra reveal/zoom/parallax. È stato rimosso per intero: la sezione
 * ha preso un'altra strada e quel commutatore era l'unica cosa che teneva GSAP
 * nel progetto.
 *
 * Quando la rotta di anteprima verrà rimossa (all'apertura, con preLaunch a
 * false, la home mostra lo stesso componente) questo file cade con lei.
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
