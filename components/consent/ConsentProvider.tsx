'use client';

import {createContext, useCallback, useContext, useEffect, useMemo, useState} from 'react';
import {type ConsentValue, readConsent, writeConsent} from './consent-cookie';

/**
 * Stato del consenso cookie, condiviso da banner, mappa e link nel footer.
 *
 * Un context e non un event bus globale: i tre consumatori stanno tutti dentro
 * lo stesso albero (SiteChrome), e con il context React li tiene in sincrono da
 * sé — niente listener da registrare e da ricordarsi di rimuovere.
 *
 * ⚠️ Il punto delicato è l'IDRATAZIONE. Il cookie si legge solo nel browser,
 * quindi il primo render (server e client) deve valere "non lo so ancora",
 * altrimenti l'HTML del server e quello del client divergono. Da qui `ready`:
 * finché è false nessuno mostra niente che dipenda dalla scelta. La
 * conseguenza voluta è che l'iframe della mappa non può essere nell'HTML
 * iniziale nemmeno per errore — al primo render non esiste il concetto di
 * "consenso dato".
 */

interface ConsentContextValue {
  /** Scelta dell'utente. `null` = non ha ancora scelto → niente terze parti. */
  consent: ConsentValue | null;
  /** `true` dopo che il cookie è stato letto nel browser. Prima: non decidere nulla. */
  ready: boolean;
  /** Il pannello di scelta è visibile? */
  panelOpen: boolean;
  /** Registra la scelta (cookie + stato) e chiude il pannello. */
  decide: (value: ConsentValue) => void;
  /** Riapre il pannello — dal footer ("Preferenze cookie") o dal segnaposto mappa. */
  openPanel: () => void;
  /** Chiude il pannello SENZA registrare nulla (Esc): il silenzio non è consenso. */
  dismissPanel: () => void;
}

const ConsentContext = createContext<ConsentContextValue | null>(null);

export function ConsentProvider({children}: {children: React.ReactNode}) {
  const [consent, setConsent] = useState<ConsentValue | null>(null);
  const [ready, setReady] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  // Distingue "riaperto da un click dell'utente" da "comparso da solo al primo
  // ingresso": nel primo caso il focus va spostato dentro il pannello, nel
  // secondo no — rubare il focus al caricamento della pagina è un difetto di
  // accessibilità, non una cortesia.
  const [requestedByUser, setRequestedByUser] = useState(false);

  useEffect(() => {
    const stored = readConsent();
    setConsent(stored);
    setReady(true);
    // Nessuna scelta memorizzata → il pannello si presenta da sé.
    if (stored == null) setPanelOpen(true);
  }, []);

  const decide = useCallback((value: ConsentValue) => {
    writeConsent(value);
    setConsent(value);
    setPanelOpen(false);
    setRequestedByUser(false);
  }, []);

  const openPanel = useCallback(() => {
    setRequestedByUser(true);
    setPanelOpen(true);
  }, []);

  const dismissPanel = useCallback(() => {
    // Non scrive niente: alla prossima visita il banner richiede, e intanto
    // nessuna terza parte viene caricata.
    setPanelOpen(false);
    setRequestedByUser(false);
  }, []);

  const value = useMemo<ConsentContextValue>(
    () => ({consent, ready, panelOpen, decide, openPanel, dismissPanel}),
    [consent, ready, panelOpen, decide, openPanel, dismissPanel]
  );

  return (
    <ConsentContext.Provider value={value}>
      <RequestedByUserContext.Provider value={requestedByUser}>
        {children}
      </RequestedByUserContext.Provider>
    </ConsentContext.Provider>
  );
}

/** Solo il banner ha bisogno di sapere se è stato riaperto a mano (per il focus). */
const RequestedByUserContext = createContext(false);

export function useConsent(): ConsentContextValue {
  const context = useContext(ConsentContext);
  if (!context) {
    throw new Error('useConsent deve essere usato dentro <ConsentProvider>.');
  }
  return context;
}

export function useConsentPanelRequestedByUser(): boolean {
  return useContext(RequestedByUserContext);
}
