/**
 * Contratto di tema del template ristoranti.
 *
 * Questi tipi definiscono l'insieme di design token che OGNI app del monorepo
 * deve fornire perché i componenti condivisi di @repo/ui funzionino: i
 * componenti usano utility Tailwind semantiche (bg-primary, border-border,
 * text-foreground…) che risolvono sui token `--color-*` / `--font-*` definiti
 * nel globals.css di ciascuna app.
 *
 * Come ogni app soddisfa il contratto è una scelta locale: Al Fogher dichiara
 * variabili `--af-*` in `:root` e le mappa con `@theme inline`, 3No dichiara i
 * token direttamente nel blocco @theme. Entrambe nel proprio globals.css.
 * L'elenco completo e la semantica sono documentati nel README del pacchetto.
 */

export interface ThemeColors {
  /** Sfondo principale della pagina. */
  background: string;
  /** Colore del testo principale. */
  foreground: string;
  /** Colore identitario primario (titoli, CTA principali). */
  primary: string;
  /** Testo/contenuto leggibile sopra il colore primario. */
  primaryForeground: string;
  /** Colore di supporto secondario. */
  secondary: string;
  /** Testo/contenuto leggibile sopra il colore secondario. */
  secondaryForeground: string;
  /** Colore d'accento per dettagli e stati di focus. */
  accent: string;
  /** Colore desaturato per testi secondari, bordi, sfondi tenui. */
  muted: string;
  /** Colore dei bordi e dei separatori sottili. */
  border: string;
  /** Superficie scura (sezioni "notturne", overlay, footer). */
  surfaceDark: string;
}

export interface ThemeFonts {
  /** Font dei titoli / display. */
  display: string;
  /** Font del corpo del testo. */
  body: string;
  /** Font di interfaccia (bottoni, etichette, micro-testo). */
  ui: string;
}

export interface Theme {
  /** Identificatore tecnico del tema. */
  name: string;
  /** Etichetta leggibile (usata dallo switcher in sviluppo). */
  label: string;
  colors: ThemeColors;
  fonts: ThemeFonts;
}
