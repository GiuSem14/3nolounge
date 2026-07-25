/*
 * Effetti sulle foto di "Le nostre creazioni" — SOLO in anteprima (prototipo).
 * Costanti condivise fra lo switcher, il provider e la griglia animata.
 *
 * Assi in un unico posto perché tre file devono restare d'accordo su valori
 * ammessi, default e chiave di storage; lo script anti-lampo (inline nel layout
 * di anteprima) li ripete a mano perché gira prima del bundle.
 */

export const FX_VALUES = ['reveal', 'zoom', 'parallax'] as const;
export type Fx = (typeof FX_VALUES)[number];

export const FX_DEFAULT: Fx = 'reveal';
export const FX_STORAGE_KEY = '3no-fx-creazioni';

export function isFx(value: unknown): value is Fx {
  return typeof value === 'string' && (FX_VALUES as readonly string[]).includes(value);
}
