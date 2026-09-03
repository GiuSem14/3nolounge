'use client';

import {useTranslations} from 'next-intl';
import {useConsent} from './ConsentProvider';

/**
 * "Preferenze cookie" nel footer: riapre il pannello di scelta.
 *
 * È un <button> e non un <a>: non porta da nessuna parte, esegue un'azione
 * nella pagina. Un link finto (`href="#"`) mentirebbe agli screen reader e
 * sporcherebbe la cronologia.
 *
 * Le classi replicano quelle dei link del footer (`SiteFooter` → FooterAnchor),
 * perché nella barra legale deve sembrare uno di loro: la differenza è
 * semantica, non visiva.
 */
export function CookiePreferencesButton() {
  const t = useTranslations('Consent');
  const {openPanel} = useConsent();

  return (
    <button
      type="button"
      onClick={openPanel}
      className="font-body text-background/80 hover:text-background focus-visible:ring-accent focus-visible:ring-offset-surface-dark rounded-sm text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
    >
      {t('preferences')}
    </button>
  );
}
