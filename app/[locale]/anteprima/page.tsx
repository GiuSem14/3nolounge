import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {CreationsMosaic} from '@/components/CreationsMosaic';
import {CreationsSpiral} from '@/components/CreationsSpiral';
import {HomeContent} from '@/components/HomeContent';
import {VariantSwitcher} from '@/components/anteprima/VariantSwitcher';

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

export default async function AnteprimaPage({params}: {params: Promise<{locale: string}>}) {
  if (process.env.VERCEL_ENV === 'production') notFound();

  const {locale} = await params;
  setRequestLocale(locale);

  const t = await getTranslations({locale, namespace: 'Anteprima'});
  const tCreations = await getTranslations({locale, namespace: 'Creations'});

  /*
   * È QUESTO FILE l'unico punto del progetto che conosce entrambe le varianti di
   * "Le nostre creazioni", ed è la ragione per cui la spirale non finisce nel
   * sito pubblico: nessuna pagina pubblica importa questo modulo, quindi nessuna
   * importa `CreationsSpiral` — né, a cascata, `InfiniteSpiral`, che è codice
   * di terzi (MIT + Commons Clause, vedi THIRD-PARTY-NOTICES.md).
   *
   * Se un domani serve confrontare un'altra sezione, si aggiunge un altro
   * `VariantSwitcher` con la sua `storageKey`: il commutatore non sa niente di
   * cosa gli si passa dentro.
   *
   * Le foto NON si costruiscono qui: arrivano già risolte da HomeContent, che
   * è dove vive il join fra config e i18n. Vedi `renderCreationsGrid`.
   */
  return (
    <HomeContent
      renderCreationsGrid={(photos) => (
        <VariantSwitcher
          storageKey="anteprima:creazioni"
          title={tCreations('title')}
          question={t('switcher.question')}
          hint={t('switcher.hint')}
          variants={[
            {
              id: 'mosaico',
              label: t('creazioni.mosaico.label'),
              description: t('creazioni.mosaico.description'),
              content: <CreationsMosaic photos={photos} />
            },
            {
              id: 'spirale',
              label: t('creazioni.spirale.label'),
              description: t('creazioni.spirale.description'),
              content: (
                <CreationsSpiral photos={photos} label={t('creazioni.spiralLabel')} />
              )
            }
          ]}
        />
      )}
    />
  );
}
