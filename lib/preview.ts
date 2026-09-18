/**
 * `true` solo nei deploy di PRODUZIONE su Vercel.
 *
 * Legge `VERCEL_ENV`, che Vercel valorizza da sé: 'production' | 'preview' |
 * 'development'. Un `next build` in locale non ha la variabile, quindi è false
 * come un'anteprima: la produzione è l'UNICA indicizzabile.
 *
 * Discrimina l'indicizzazione (vedi lib/seo.ts e app/robots.ts). Il middleware
 * legge lo stesso `VERCEL_ENV` per conto suo, su runtime edge.
 *
 * ⚠️ Toccare questa riga significa toccare l'indicizzazione del sito in
 * produzione, e un errore qui NON rompe il build: il sito si dichiarerebbe
 * noindex e sparirebbe da Google in silenzio. Dopo ogni modifica va controllato
 * robots.txt sul dominio vero.
 *
 * ⚠️ Variabile SERVER-ONLY: non è `NEXT_PUBLIC_*`, quindi non esiste nel bundle
 * client. Va letta in un componente server, o nel middleware. Il valore è
 * calcolato al BUILD: ogni deploy ha il suo, coerente per tutte le pagine
 * statiche.
 *
 * Qui accanto stava `isPreview`, per la barra «Anteprima» dei deploy di
 * preview. La barra è stata rimossa a settembre 2026 — era smontata da tempo, e
 * avvisava di un menù di esempio che non esiste più — e con lei il flag, che non
 * aveva altri consumatori.
 */
export const isProductionDeploy = process.env.VERCEL_ENV === 'production';
