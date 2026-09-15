import type {ReactNode} from 'react';
import {SiteChrome} from '@/components/SiteChrome';
import {restaurantConfig} from '@/lib/restaurant-config';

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
 * ── PERCHÉ LA CONDIZIONE ────────────────────────────────────────────────────
 *
 * Perché `SiteChrome` lo monta anche il layout di [locale], ma solo quando
 * `preLaunch` è false. Senza il controllo qui sotto, il giorno in cui il flag
 * scende questa pagina esce con DUE header e DUE footer, annidati.
 *
 * Non è un'ipotesi: misurato sull'HTML costruito abbassando i flag in locale —
 * `/it` e le due pagine legali davano header:1 footer:1, `/it/anteprima` dava
 * header:2 footer:2. Il gruppo `(legali)` aveva già questa condizione e infatti
 * era l'unica delle tre a non sdoppiarsi; qui mancava.
 *
 * In produzione il danno sarebbe nullo — con `VERCEL_ENV=production` questa
 * rotta risponde 404 — ma si romperebbe in locale e in anteprima, cioè
 * ESATTAMENTE dove serve: il giorno del lancio, per confrontare prima e dopo.
 *
 * Quando la rotta di anteprima verrà rimossa (all'apertura la home mostra lo
 * stesso componente) questo file cade con lei, condizione compresa.
 */
export default async function AnteprimaLayout({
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
