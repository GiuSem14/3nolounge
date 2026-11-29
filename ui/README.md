# ui/ — componenti di base del sito

Header, hero, sezioni, caroselli, recensioni, modulo di prenotazione di base,
tipi del config del ristorante (`RestaurantConfig`), dati strutturati
(`buildRestaurantJsonLd`) e guard pre-deploy.

**Da dove viene.** Fino al 29 novembre 2026 questo codice era il pacchetto
`@repo/ui` del monorepo `ristoranti-treno`, condiviso con il sito di Al Fogher.
Quel giorno i due siti sono stati separati in due repository: questa è la copia
di 3No, e da qui in avanti è solo sua. Cambiarla **non** tocca più Al Fogher.

Molti commenti, qui e nel resto del sito, parlano ancora di "pacchetto
condiviso", di `packages/ui`, di `@repo/ui` o di Al Fogher: descrivono perché il
codice è fatto così quando era condiviso, non come funziona oggi. Quando tocchi
un file, aggiorna i commenti che descrivono il codice che cambi.

**Come si usa.** Si importa dal sorgente, senza compilazione a parte:

- `@/ui` — API server-safe (`ui/index.ts`)
- `@/ui/client` — componenti client (`ui/client.ts`, con `'use client'`)
- `./ui/guard` — guard pre-deploy, importata da `next.config.ts` con un
  percorso relativo (il config di Next non risolve l'alias `@/`)
- `ui/theme` — contratto di tema, letto da `scripts/check-theme-tokens.mjs`

Tailwind ne scansiona le classi con `@source '../ui'` in `app/globals.css`.
La `/qr` invece lo esclude (`@source not '../../ui'` in `app/qr/qr.css`):
non usa questi componenti.

## Regola d'oro: config = dati, testi = props

I componenti condivisi sono guidati da due canali distinti:

- **Config** (`apps/*/lib/*-config.ts`, tipata dai tipi di questo pacchetto):
  solo dati NON localizzati — numeri di telefono, id, URL, orari, path di asset.
- **Testi**: sempre localizzati (IT/EN) e passati come **props** dall'app, che
  li risolve da `messages/*.json` via next-intl. Nessuna stringa visibile
  all'utente vive nella config o nel pacchetto.

## Contratto di tema

I componenti usano utility Tailwind semantiche (`bg-primary`, `border-border`,
`text-foreground`, `font-display`…). Perché risolvano, **il sito deve definire
in `app/globals.css` tutti i token seguenti** (in un blocco `@theme`,
`@theme inline` o nel fallback `:root`). La fonte di verità in codice è
`ui/theme/` (`ThemeColors`, `ThemeFonts`, `REQUIRED_*_TOKENS`); la completezza
è verificata da `scripts/check-theme-tokens.mjs` (incluso in `pnpm lint`).

### Colori (10)

| Token                          | Semantica                                                  |
| ------------------------------ | ---------------------------------------------------------- |
| `--color-background`           | Sfondo principale della pagina                             |
| `--color-foreground`           | Testo principale                                           |
| `--color-primary`              | Colore identitario primario (titoli, CTA principali)       |
| `--color-primary-foreground`   | Testo leggibile sopra `primary` (contrasto AA)             |
| `--color-secondary`            | Colore di supporto secondario                              |
| `--color-secondary-foreground` | Testo leggibile sopra `secondary` (contrasto AA)           |
| `--color-accent`               | Accento per dettagli e stati di focus                      |
| `--color-muted`                | Desaturato per testi secondari, bordi, sfondi tenui        |
| `--color-border`               | Bordi e separatori sottili                                 |
| `--color-surface-dark`         | Superficie scura (sezioni "notturne", overlay, footer)     |

### Font (3)

| Token            | Semantica                                      |
| ---------------- | ---------------------------------------------- |
| `--font-display` | Titoli / display                               |
| `--font-body`    | Corpo del testo                                |
| `--font-ui`      | Interfaccia (bottoni, etichette, micro-testo)  |

`--color-whatsapp` / `--color-whatsapp-foreground` stanno in
`app/tailwind-shared.css` (ex `@repo/config-tailwind/shared.css`).

### Come il sito soddisfa il contratto

Token dichiarati staticamente nel blocco `@theme` di `app/globals.css`; quelli
del modulo di prenotazione in `app/reservation-tokens.css`, importato anche dal
foglio della `/qr`. `pnpm check-tokens` è la garanzia.

Aggiungere un token al contratto = aggiornare `ThemeColors`/`ThemeFonts` +
`COLOR_TOKEN_BY_FIELD`/`FONT_TOKEN_BY_FIELD` in `ui/theme/tokens.ts` (il
compilatore forza l'allineamento), poi definirlo in `app/globals.css`: il
controllo segnala se manca.
