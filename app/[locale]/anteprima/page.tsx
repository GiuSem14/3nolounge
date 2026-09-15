import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {setRequestLocale} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {HomeContent} from '@/components/HomeContent';

/*
 * Anteprima della home completa: locale e deploy di PREVIEW, mai in produzione.
 *
 * Serve a guardare HomeContent mentre il sito è ancora in pre-apertura, senza
 * abbassare `preLaunch` in config — un flag alzato "per un attimo" è
 * esattamente il genere di cosa che poi si dimentica abbassata, e in quel caso
 * il sito andrebbe online con dati non reali.
 *
 * Il gate è VERCEL_ENV, non NODE_ENV: un deploy di preview è compilato con
 * NODE_ENV='production' come quello vero, quindi con NODE_ENV la pagina
 * spariva proprio dal link di anteprima da mandare al cliente. VERCEL_ENV
 * distingue 'production' da 'preview' ed è assente in locale.
 *
 * In produzione vera risponde 404 e non è indicizzabile (vedi anche il redirect
 * del middleware, che è la seconda rete). Quando il ristorante aprirà
 * (preLaunch: false) la home mostra lo stesso componente e questo file, con il
 * suo layout, può essere cancellato.
 *
 * ── LA SCELTA È STATA FATTA: MOSAICO ────────────────────────────────────────
 *
 * Questa pagina montava un commutatore fra due versioni di "Le nostre
 * creazioni" — mosaico e spirale — per far scegliere il cliente. Ha scelto il
 * mosaico il 15/09/2026, e con la scelta se ne sono andati il commutatore
 * (`VariantSwitcher`), la spirale (`CreationsSpiral` + `InfiniteSpiral`), le
 * chiavi i18n del namespace `Anteprima` e la prop `renderCreationsGrid` di
 * HomeContent, che esisteva solo per essere usata da qui.
 *
 * Se ne è andato anche THIRD-PARTY-NOTICES.md: l'unico codice di terzi nel
 * repository era `InfiniteSpiral`, adattato da React Bits (MIT + Commons
 * Clause). Senza quel file non c'è più niente da attribuire — e se un domani
 * si vendorizza altro codice di terzi, quel documento va ricreato, perché
 * l'avviso di licenza è un obbligo, non una cortesia.
 *
 * Ora la pagina rende `HomeContent` e basta: è esattamente ciò che vedrà il
 * sito pubblico, che è il senso di un'anteprima.
 */

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export const metadata: Metadata = {
  robots: {index: false, follow: false}
};

export default async function AnteprimaPage({params}: {params: Promise<{locale: string}>}) {
  if (process.env.VERCEL_ENV === 'production') notFound();

  const {locale} = await params;
  setRequestLocale(locale);

  return <HomeContent />;
}
