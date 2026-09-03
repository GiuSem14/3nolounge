import type {MetadataRoute} from 'next';
import {routing} from '@/i18n/routing';
import {languageAlternates, localizedPath, ROUTES} from '@/lib/seo';
import {absoluteUrl} from '@/lib/site-url';

/*
 * /sitemap.xml — tutte le route indicizzabili del sito, in tutte le lingue.
 *
 * Ogni voce porta il proprio blocco `alternates.languages` (xhtml:link
 * hreflang), che è la forma che Google preferisce per i siti multilingua: la
 * mappa arriva da `languageAlternates()`, la stessa che alimenta gli hreflang
 * nel <head>. Una sola fonte, così sitemap e pagine non possono divergere.
 *
 * ── OGGI: 2 URL (1 route × 2 lingue) ────────────────────────────────────────
 * Solo `/it` e `/en`. È QUI che si vede lo stato di pre-apertura: finché il
 * sito è in holding l'unica pagina con contenuto è la landing.
 *
 * `/qr` resta FUORI, di proposito. Non è una dimenticanza:
 *  - la pagina si dichiara `noindex` da sé (app/qr/page.tsx), e una sitemap è
 *    una richiesta di indicizzazione: metterci un URL noindex significa
 *    chiedere e negare la stessa cosa nello stesso deploy — Search Console lo
 *    segnala come "URL inviato con tag noindex";
 *  - è una link-in-bio pensata per essere raggiunta dal QR sul tavolo, non da
 *    una ricerca. Chi cerca "3No" deve trovare il sito, non l'elenco di
 *    bottoni;
 *  - vive fuori dall'albero [locale], quindi non ha né varianti di lingua né
 *    hreflang: non entrerebbe comunque in questa struttura.
 *
 * Aggiungendo una route basta aggiungerla a `ROUTES` in lib/seo.ts: qui non si
 * tocca niente.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.flatMap((path) =>
    routing.locales.map((locale) => ({
      url: absoluteUrl(localizedPath(locale, path)),
      // Le pagine sono statiche: la data di ultima modifica coincide con il
      // build. Non è un dato inventato — è esattamente quando il contenuto
      // pubblicato è cambiato.
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      // Una sola route: la home vale 1. Le due lingue sono pari fra loro.
      priority: path === '' ? 1 : 0.8,
      alternates: {
        languages: Object.fromEntries(
          Object.entries(languageAlternates(path)).map(([hreflang, href]) => [
            hreflang,
            absoluteUrl(href)
          ])
        )
      }
    }))
  );
}
