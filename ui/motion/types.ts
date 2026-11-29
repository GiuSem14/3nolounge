import type {ReactNode} from 'react';

/**
 * Direzione dell'ingresso: da dove "scivola" il contenuto mentre appare.
 * `fade` = solo dissolvenza, nessuno slittamento.
 */
export type RevealDirection = 'left' | 'right' | 'up' | 'down' | 'fade';

/**
 * Contratto minimo (server-safe) di un wrapper di animazione allo scroll.
 * È volutamente ristretto così che componenti SERVER (es. `SplitSection`)
 * possano accettarlo come prop senza dipendere dall'implementazione client
 * (`AnimateOnScroll`, esportato da `@repo/ui/client`). Vedi indirezione in
 * `SplitSection` (prop `reveal`).
 */
export interface RevealProps {
  children: ReactNode;
  /** Direzione dell'ingresso. Default a carico dell'implementazione. */
  direction?: RevealDirection;
  /** Classi applicate all'elemento contenitore (es. ordine nella griglia). */
  className?: string;
}
