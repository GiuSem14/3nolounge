import Link from 'next/link';
import {useTranslations} from 'next-intl';

/*
 * Landing di holding "prossima apertura": unica pagina pubblica del sito finché
 * restaurantConfig.preLaunch è true. Stile marino scuro coerente con la /qr,
 * riusando i token del sito (surface-dark + primary teal): l'accento teal è
 * espresso dalla CTA (teal con testo chiaro, contrasto AA), mentre i testi
 * restano chiari (il teal come testo sul fondo scuro non passerebbe AA).
 *
 * L'unico sbocco è /qr: link CROSS-TREE (fuori dall'albero [locale]). Si usa il
 * Link di "next/link" PURO — NON il wrapper localizzato di next-intl, che
 * aggiungerebbe il prefisso locale trasformando /qr in /it/qr (inesistente).
 * Il next/link puro non localizza l'href: /qr resta /qr.
 */
export function PreLaunchLanding() {
  const t = useTranslations('PreLaunch');

  return (
    <main className="bg-surface-dark text-primary-foreground flex min-h-dvh flex-col items-center justify-center px-6 py-16 text-center">
      <div className="flex w-full max-w-lg flex-col items-center gap-6">
        {/* Wordmark del brand (nessun asset logo ancora disponibile — vedi CLAUDE.md). */}
        <span className="font-display text-6xl font-semibold tracking-tight">3No</span>

        {/* Nessun occhiello "Prossima apertura": rimosso su richiesta. La
            chiave `PreLaunch.title` è stata tolta dai messages, non lasciata
            orfana. `metaTitle` resta e vale solo per il <title> del browser. */}
        <h1 className="font-display text-4xl font-medium sm:text-5xl">{t('hero')}</h1>

        <p className="font-ui text-primary-foreground/70 text-base">{t('place')}</p>

        <Link
          href="/qr"
          className={
            'bg-primary text-primary-foreground hover:bg-primary/90 mt-2 inline-flex h-12 ' +
            'items-center justify-center rounded-xl px-6 font-ui text-base font-medium ' +
            'transition-colors focus-visible:outline-none focus-visible:ring-2 ' +
            'focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface-dark'
          }
        >
          {t('cta')}
        </Link>
      </div>
    </main>
  );
}
