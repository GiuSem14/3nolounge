import {use} from 'react';
import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {setRequestLocale} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {HomeContent} from '@/components/HomeContent';
import {CreationsFxGrid} from '@/components/anteprima/CreationsFxGrid';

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
 * suo layout, può essere cancellato — commutatore delle varianti incluso.
 */

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export const metadata: Metadata = {
  robots: {index: false, follow: false}
};

export default function AnteprimaPage({params}: {params: Promise<{locale: string}>}) {
  if (process.env.VERCEL_ENV === 'production') notFound();

  const {locale} = use(params);
  setRequestLocale(locale);

  // Solo in anteprima: la griglia di "Le nostre creazioni" è montata con gli
  // effetti (GSAP). Nel sito pubblico HomeContent è reso senza questo prop e la
  // griglia resta statica. Lo switcher e il provider stanno nel layout.
  return <HomeContent creationsFxGrid={CreationsFxGrid} />;
}
