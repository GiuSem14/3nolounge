'use client';

import {useEffect, useId, useRef} from 'react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {useConsent, useConsentPanelRequestedByUser} from './ConsentProvider';

/**
 * Banner di consenso ai cookie di terze parti (oggi: solo la mappa di Google).
 *
 * Scelte fatte, e perché:
 *
 * - **"Accetta" e "Rifiuta" allo stesso livello**, stessa dimensione, stesso
 *   numero di click. Un rifiuto che costa più di un'accettazione non è un
 *   consenso libero (linee guida EDPB 03/2022 sui dark pattern).
 * - **Non modale.** `role="dialog"` senza `aria-modal`: il banner non blocca la
 *   navigazione né oscura la pagina. Chi lo ignora continua a leggere il sito;
 *   semplicemente non vede la mappa.
 * - **Non ruba il focus al caricamento.** Comparire e portarsi via il cursore è
 *   un difetto di accessibilità. È montato però come PRIMO elemento dentro
 *   SiteChrome, quindi chi naviga da tastiera ci arriva al primo Tab.
 *   Quando invece è l'utente a riaprirlo dal footer, allora sì: il focus entra
 *   nel pannello, perché è la conseguenza attesa del suo click.
 * - **Esc chiude senza decidere.** Il silenzio non è consenso: non viene scritto
 *   nessun cookie e nessuna terza parte viene caricata.
 * - **In basso, compatto, `pb-[env(safe-area-inset-bottom)]`.** Su mobile
 *   occupa una fascia, non lo schermo. Sotto non c'è nessuna CTA fissa da
 *   coprire: in 3No i "Prenota" sono link nel flusso (header, hero, Chi siamo)
 *   che aprono la modale, non un bottone flottante. Gli unici altri elementi
 *   `fixed` sono la modale di prenotazione, che sta a `z-[100]` e quindi passa
 *   SOPRA questo banner (z-90) quando è aperta — l'ordine giusto — e lo
 *   switcher effetti dell'anteprima (z-50), che il banner copre: vive solo in
 *   sviluppo e non è un problema.
 */

/*
 * ⚠️ /cookie-policy in 3No NON ESISTE ANCORA (arriva con i testi legali).
 * Finché è così il banner NON mostra il link: un "leggi la cookie policy" che
 * porta a una 404 è peggio che non averlo, e in un banner di consenso è proprio
 * il link che deve funzionare. Il testo i18n `Consent.policyLink` è già
 * tradotto e resta pronto.
 *
 * Quando la pagina esisterà: portare questa costante a `true`, e togliere sia
 * lei sia questo commento. Oggi il banner non è comunque servito (preLaunch
 * tiene spento SiteChrome), ma la costante evita che il link rotto compaia al
 * primo abbassamento del flag, che è esattamente il momento in cui nessuno lo
 * ricontrollerebbe.
 *
 * Tipizzata `boolean` e non lasciata al letterale `false` di proposito: così il
 * ramo con il <Link> resta codice vivo per TypeScript e per il linter, invece
 * di diventare un ramo morto che il prossimo passaggio è tentato di cancellare.
 */
const COOKIE_POLICY_EXISTS: boolean = false;

export function CookieBanner() {
  const t = useTranslations('Consent');
  const {ready, panelOpen, decide, dismissPanel} = useConsent();
  const requestedByUser = useConsentPanelRequestedByUser();
  const acceptRef = useRef<HTMLButtonElement>(null);
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const descId = `${baseId}-desc`;

  // Esc chiude senza registrare la scelta.
  useEffect(() => {
    if (!panelOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dismissPanel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [panelOpen, dismissPanel]);

  // Focus dentro il pannello SOLO se è l'utente ad averlo riaperto.
  useEffect(() => {
    if (panelOpen && requestedByUser) acceptRef.current?.focus();
  }, [panelOpen, requestedByUser]);

  // `ready` false = cookie non ancora letto: non renderizzare, o l'HTML del
  // server e quello del client divergerebbero.
  if (!ready || !panelOpen) return null;

  const buttonBase =
    'font-ui inline-flex min-h-[48px] flex-1 items-center justify-center rounded-full px-6 text-sm font-medium outline-none transition-opacity focus-visible:ring-2 focus-visible:ring-offset-2 sm:flex-none sm:px-7';

  return (
    <div
      role="dialog"
      aria-labelledby={titleId}
      aria-describedby={descId}
      className="bg-surface-dark/97 border-background/15 fixed inset-x-0 bottom-0 z-[90] border-t pb-[env(safe-area-inset-bottom)] shadow-2xl backdrop-blur"
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:gap-6 sm:px-6 sm:py-6">
        <div className="flex-1">
          <p id={titleId} className="font-ui text-background text-sm font-semibold">
            {t('title')}
          </p>
          <p id={descId} className="font-body text-background/75 mt-1.5 text-sm leading-relaxed">
            {t('body')}
            {COOKIE_POLICY_EXISTS ? (
              <>
                {' '}
                <Link
                  href="/cookie-policy"
                  className="text-background focus-visible:ring-accent focus-visible:ring-offset-surface-dark rounded-sm underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                >
                  {t('policyLink')}
                </Link>
              </>
            ) : null}
          </p>
        </div>

        {/* Ordine: Rifiuta prima di Accetta. Due bottoni identici per peso e
            dimensione — la differenza di colore segue il tema, non una gerarchia
            di persuasione. */}
        <div className="flex shrink-0 gap-3">
          <button
            type="button"
            onClick={() => decide('rejected')}
            className={`${buttonBase} border-background/40 text-background hover:bg-background/10 focus-visible:ring-accent focus-visible:ring-offset-surface-dark border`}
          >
            {t('reject')}
          </button>
          <button
            ref={acceptRef}
            type="button"
            onClick={() => decide('accepted')}
            className={`${buttonBase} bg-background text-surface-dark focus-visible:ring-accent focus-visible:ring-offset-surface-dark hover:opacity-90`}
          >
            {t('accept')}
          </button>
        </div>
      </div>
    </div>
  );
}
