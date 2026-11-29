import {clsx, type ClassValue} from 'clsx';
import {twMerge} from 'tailwind-merge';

/**
 * Unisce class name condizionali (clsx) risolvendo i conflitti tra utility
 * Tailwind (tailwind-merge). È l'helper usato da tutti i componenti per
 * accettare una prop `className` senza che le classi passate vengano
 * sovrascritte in modo imprevedibile.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
