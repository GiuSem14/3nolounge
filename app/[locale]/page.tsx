import {use} from 'react';
import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {restaurantConfig} from '@/lib/restaurant-config';
import {HomeContent} from '@/components/HomeContent';
import {PreLaunchLanding} from '@/components/PreLaunchLanding';

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  // Solo in pre-apertura la home ha metadata propri: title dedicato e, a
  // differenza della /qr (noindex), DEVE restare indicizzabile (è la home
  // pubblica). Fuori dalla pre-apertura eredita i metadata del layout.
  if (!restaurantConfig.preLaunch) return {};

  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'PreLaunch'});

  return {
    title: {absolute: t('metaTitle')},
    robots: {index: true, follow: true}
  };
}

export default function HomePage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = use(params);
  setRequestLocale(locale);

  // In pre-apertura il sito è in holding: unica pagina pubblica è la landing.
  // Quando preLaunch diventerà false torna la home completa (contenuti reali).
  return restaurantConfig.preLaunch ? <PreLaunchLanding /> : <HomeContent />;
}
