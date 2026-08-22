'use client';

import {createContext, useCallback, useContext, useEffect, useState, type ReactNode} from 'react';
import {FX_DEFAULT, FX_STORAGE_KEY, isFx, type Fx} from './fx';

interface FxContextValue {
  fx: Fx;
  setFx: (fx: Fx) => void;
}

const FxContext = createContext<FxContextValue | null>(null);

/**
 * Stato dell'effetto "creazioni", condiviso tra lo switcher e la griglia
 * animata. Vive SOLO nel sottoalbero di anteprima (montato dal suo layout),
 * quindi il sito pubblico non lo trascina.
 *
 * Inizializzazione senza lampo: lo script anti-lampo del layout scrive già
 * `document.documentElement.dataset.fx` da localStorage prima del paint; qui lo
 * si rilegge come stato iniziale, così server (default) e client combaciano al
 * primo render utile. Ogni cambio aggiorna stato, localStorage e l'attributo.
 */
export function FxProvider({children}: {children: ReactNode}) {
  const [fx, setFxState] = useState<Fx>(FX_DEFAULT);

  // Allinea lo stato al valore già deciso dallo script anti-lampo (o storage).
  useEffect(() => {
    const fromDom = document.documentElement.dataset.fx;
    if (isFx(fromDom)) {
      setFxState(fromDom);
      return;
    }
    try {
      const stored = localStorage.getItem(FX_STORAGE_KEY);
      if (isFx(stored)) setFxState(stored);
    } catch {
      /* localStorage non disponibile: si resta sul default */
    }
  }, []);

  const setFx = useCallback((next: Fx) => {
    setFxState(next);
    document.documentElement.dataset.fx = next;
    try {
      localStorage.setItem(FX_STORAGE_KEY, next);
    } catch {
      /* persistenza best-effort */
    }
  }, []);

  return <FxContext.Provider value={{fx, setFx}}>{children}</FxContext.Provider>;
}

/** Legge lo stato dell'effetto. Null fuori dal provider (sito pubblico). */
export function useFx(): FxContextValue | null {
  return useContext(FxContext);
}
