import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {hasLocale, NextIntlClientProvider} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {restaurantConfig} from '@/lib/restaurant-config';
import {SiteChrome} from '@/components/SiteChrome';
import '../globals.css';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'Metadata'});

  return {
    title: {
      default: t('title'),
      template: `%s · ${t('title')}`
    },
    description: t('description')
  };
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  /*
   * Header e footer si montano SOLO a sito aperto. In pre-apertura l'unica
   * pagina pubblica è la landing di holding, che è a tutto schermo e non deve
   * avere né una nav verso sezioni inesistenti né un footer con orari che non
   * ci sono: resta esattamente com'è oggi.
   *
   * La rotta di anteprima /[locale]/anteprima (solo sviluppo) monta la stessa
   * cornice dal proprio layout annidato — vedi components/SiteChrome.tsx.
   */
  const isLive = restaurantConfig.preLaunch !== true;

  return (
    /*
     * TRATTAMENTI SCELTI, fissati qui e validi ovunque (anteprima e produzione).
     *
     * Erano tre assi commutabili da un pannello in anteprima; scelto un ramo per
     * ciascuno, gli altri sono stati rimossi insieme al provider, allo switcher
     * e allo script anti-lampo — non c'è più nulla che scriva su <html> a
     * runtime, quindi è caduto anche `suppressHydrationWarning`.
     *
     * Gli attributi restano nel markup come REGISTRO della decisione: le regole
     * in globals.css non ci si appendono più (il ramo scelto è l'unico rimasto,
     * quindi vale senza condizioni). Cambiarne il valore qui non cambia più
     * nulla a schermo — per tornare indietro va ripristinato anche il CSS.
     */
    <html
      lang={locale}
      data-variant="onda"
      data-logo="lockup"
      data-hero="attuale"
      /*
       * L'anteprima scrive `data-fx` su <html> con uno script anti-lampo prima
       * dell'hydration (switcher effetti "creazioni", solo in anteprima): senza
       * questo, React segnala un mismatch perché il server non rende quell'attr.
       * Vale solo per gli attributi di <html> (un livello); il sito pubblico non
       * ha lo script, quindi lì non cambia nulla.
       */
      suppressHydrationWarning
    >
      <body className="bg-background text-foreground font-body antialiased">
        <NextIntlClientProvider>
          {isLive ? <SiteChrome locale={locale}>{children}</SiteChrome> : children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
