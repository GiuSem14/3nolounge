'use client';

import {useTranslations} from 'next-intl';
import {useConsent} from './ConsentProvider';

/**
 * Blocco "Le tue preferenze" in fondo alla cookie policy: mostra la scelta
 * attuale e permette di cambiarla.
 *
 * Serve a chiudere un cerchio che troppe cookie policy lasciano aperto: dire
 * "puoi revocare il consenso in qualsiasi momento" e non offrire il pulsante
 * per farlo. Qui lo stato corrente è scritto a lettere — accettato, rifiutato,
 * o nessuna scelta — e il bottone riapre il pannello.
 */
export function CookiePreferencesInline() {
  const t = useTranslations('Consent.current');
  const {consent, ready, openPanel} = useConsent();

  // Prima di aver letto il cookie non si dichiara nulla: scrivere "nessuna
  // scelta" e poi correggersi dopo l'idratazione sarebbe peggio del silenzio.
  const status = !ready
    ? null
    : consent === 'accepted'
      ? t('accepted')
      : consent === 'rejected'
        ? t('rejected')
        : t('undecided');

  return (
    <div className="border-border/60 rounded-lg border p-6">
      <p className="font-ui text-foreground text-sm font-semibold">{t('title')}</p>
      <p className="font-body text-foreground/85 mt-2 min-h-[1.5rem] text-base leading-relaxed">
        {status}
      </p>
      <button
        type="button"
        onClick={openPanel}
        className="font-ui border-primary text-primary hover:bg-primary hover:text-primary-foreground focus-visible:ring-accent focus-visible:ring-offset-background mt-4 inline-flex min-h-[48px] items-center justify-center rounded-full border px-6 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-offset-2"
      >
        {t('manage')}
      </button>
    </div>
  );
}
