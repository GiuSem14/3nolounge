import type {ThemeColors, ThemeFonts} from './types';

/**
 * Mappa campo TypeScript → nome del token Tailwind (senza prefisso).
 * Es. `primaryForeground` → `primary-foreground` → utility `text-primary-foreground`.
 *
 * Il `satisfies` garantisce a compile-time che ogni campo di ThemeColors abbia
 * il suo token: aggiungere un colore all'interfaccia senza aggiornare questa
 * mappa (e viceversa) è un errore di tipo. Da qui deriva l'elenco usato dallo
 * script check-theme-tokens.
 */
export const COLOR_TOKEN_BY_FIELD = {
  background: 'background',
  foreground: 'foreground',
  primary: 'primary',
  primaryForeground: 'primary-foreground',
  secondary: 'secondary',
  secondaryForeground: 'secondary-foreground',
  accent: 'accent',
  muted: 'muted',
  border: 'border',
  surfaceDark: 'surface-dark'
} as const satisfies Record<keyof ThemeColors, string>;

export const FONT_TOKEN_BY_FIELD = {
  display: 'display',
  body: 'body',
  ui: 'ui'
} as const satisfies Record<keyof ThemeFonts, string>;

/**
 * Token colore che ogni app DEVE definire nel proprio globals.css come
 * `--color-<token>` (in un blocco @theme/@theme inline o nel fallback :root).
 */
export const REQUIRED_COLOR_TOKENS: readonly string[] = Object.values(COLOR_TOKEN_BY_FIELD);

/** Token tipografici che ogni app DEVE definire come `--font-<token>`. */
export const REQUIRED_FONT_TOKENS: readonly string[] = Object.values(FONT_TOKEN_BY_FIELD);
