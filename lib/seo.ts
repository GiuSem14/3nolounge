import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {isProductionDeploy} from './preview';
import {absoluteUrl, SITE_URL} from './site-url';

/**
 * Metadata SEO condivisi tra le route del sito. Portato da al-fogher, ridotto
 * alle rotte che 3No ha DAVVERO oggi.
 *
 * Perché in un modulo e non dentro le pagine: in Next i `Metadata` di una pagina
 * SOSTITUISCONO quelli del layout chiave per chiave (`openGraph` di pagina
 * cancella `openGraph` di layout, non lo fonde). Se ogni pagina se li scrivesse
 * da sé, prima o poi una resterebbe senza canonical o con quello della home.
 * Qui il blocco è costruito una volta sola, per route e per lingua.
 */

/**
 * Route INDICIZZABILI del sito, senza prefisso di lingua. `''` = home.
 *
 * TRE VOCI: la home e le due pagine legali.
 *  - `/` → la landing di pre-apertura, indicizzabile di proposito
 *    (app/[locale]/page.tsx dichiara `robots: {index: true}`);
 *  - `/privacy` e `/cookie-policy` → vedi la nota qui sotto.
 *
 * `/qr` resta FUORI, e non è una dimenticanza: è la link-in-bio dei QR al
 * tavolo, vive fuori dall'albero [locale] (nessun prefisso di lingua, questo
 * tipo non saprebbe rappresentarla) e si dichiara `noindex` da sé.
 *
 * NIENTE `/menu`: in 3No non esiste. Il menù è una fascia della home e un
 * pannello nella /qr, non una pagina.
 *
 * ── PERCHÉ LE LEGALI SONO INDICIZZABILI, A DIFFERENZA DI AL FOGHER ────────
 *
 * Al Fogher tiene /privacy e /cookie-policy `noindex` e fuori dalla sitemap, in
 * un tipo `LegalPath` separato. 3No fa il contrario, ed è una scelta:
 * un'informativa serve a essere TROVATA da chi la cerca — anche da chi non
 * passa dalla home, anche mesi dopo aver mangiato qui — e una pagina noindex
 * non si trova. Non c'è nessuna ragione di legge per nasconderla, e nessun
 * danno nel mostrarla: sono due pagine di testo che non competono con niente.
 *
 * Messe qui, sono coerenti su tutti e tre i fronti insieme: entrano in sitemap
 * PERCHÉ sono `index: true`, e ricevono gli hreflang che una pagina bilingue
 * deve avere. La regola che vale sempre, e che qui non è violata, è l'altra:
 * non mettere in sitemap un URL `noindex` — chiedere e negare l'indicizzazione
 * nello stesso deploy (vedi il commento in app/sitemap.ts, che spiega perché
 * `/qr` è esclusa).
 *
 * ⚠️ Se un domani si decidesse di allinearsi ad Al Fogher e renderle noindex,
 * vanno tolte DA QUI — non basta cambiare le direttive robots, o la sitemap
 * continuerebbe a chiederne l'indicizzazione.
 */
export type RoutePath = '' | '/privacy' | '/cookie-policy';

/** Elenco delle route indicizzabili: la sitemap ci itera sopra. */
export const ROUTES: readonly RoutePath[] = ['', '/privacy', '/cookie-policy'];

/** Percorso di una route in una lingua — es. ('it', '') → '/it'. */
export function localizedPath(locale: string, path: RoutePath): string {
  return `/${locale}${path}`;
}

/**
 * Mappa hreflang di una route: una voce per lingua più `x-default`.
 *
 * `x-default` punta alla versione nella lingua predefinita (italiano): è un URL
 * reale che risponde 200, non un redirect. Questa mappa è l'UNICA fonte degli
 * hreflang del sito — il middleware di next-intl emetteva anche un header
 * `Link`, disattivato in i18n/routing.ts (`alternateLinks: false`) perché due
 * dichiarazioni concorrenti sono peggio di una sola.
 */
export function languageAlternates(path: RoutePath): Record<string, string> {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    languages[locale] = localizedPath(locale, path);
  }
  languages['x-default'] = localizedPath(routing.defaultLocale, path);
  return languages;
}

/**
 * Immagine di condivisione (Open Graph / Twitter), 1200×630.
 *
 * Composito dedicato — lockup oro su fondo blu notte — e non un ritaglio di una
 * foto: le venti immagini in `public/images` sono TUTTE verticali 2:3 e nessuna
 * regge un 1,9:1 senza perdere il soggetto. Stessa conclusione di Al Fogher,
 * misurata sugli scatti di 3No.
 *
 * Il logo è centrato OTTICAMENTE, non geometricamente: il suo centroide
 * alpha-pesato sta al 58,9% dell'altezza (il wordmark è il 36% dell'inchiostro
 * concentrato nel quarto inferiore), quindi centrarlo sul frame lo fa leggere
 * spostato in basso. NB: centrarlo sul bounding box dei pixel opachi non
 * servirebbe — quel bbox è l'intero file, il logo tocca tutti e quattro i bordi.
 *
 * PNG e non WebP: diversi crawler social non leggono WebP e mostrerebbero
 * l'anteprima senza immagine.
 */
export const OG_IMAGE_PATH = '/images/og/3no-og.png';
const OG_IMAGE_WIDTH = 1200;
const OG_IMAGE_HEIGHT = 630;

/**
 * Direttive per i crawler. In produzione: indicizza e segui, con le estensioni
 * `googleBot` che alzano i limiti su snippet e anteprime. Ovunque altro
 * (anteprime Vercel, build locali): `noindex, nofollow`, così il dominio di
 * anteprima non finisce mai in concorrenza col sito vero.
 */
const ROBOTS: Metadata['robots'] = isProductionDeploy
  ? {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
        'max-video-preview': -1
      }
    }
  : {index: false, follow: false, nocache: true};

/**
 * Blocco `Metadata` completo di una route: title, description, canonical,
 * hreflang, Open Graph, Twitter e direttive robots.
 *
 * @param locale  lingua della pagina (già validata dal chiamante)
 * @param path    route senza prefisso di lingua
 * @param key     chiave dei testi nel namespace `Metadata`
 * @param titleIsAbsolute se true il titolo NON riceve il suffisso `· 3No`
 *                        (serve alla home, il cui titolo contiene già il brand)
 */
export async function buildRouteMetadata({
  locale,
  path,
  key,
  titleIsAbsolute = false
}: {
  locale: string;
  path: RoutePath;
  key: 'home' | 'privacy' | 'cookiePolicy';
  titleIsAbsolute?: boolean;
}): Promise<Metadata> {
  const t = await getTranslations({locale, namespace: 'Metadata'});
  const siteName = t('siteName');
  const title = t(`${key}.title`);
  const description = t(`${key}.description`);
  const canonical = localizedPath(locale, path);

  return {
    metadataBase: new URL(SITE_URL),
    title: titleIsAbsolute ? {absolute: title} : title,
    description,
    applicationName: siteName,
    alternates: {
      canonical,
      languages: languageAlternates(path)
    },
    openGraph: {
      type: 'website',
      siteName,
      locale: locale === 'it' ? 'it_IT' : 'en_GB',
      // Le altre lingue disponibili, come vuole il protocollo OG.
      alternateLocale: routing.locales
        .filter((other) => other !== locale)
        .map((other) => (other === 'it' ? 'it_IT' : 'en_GB')),
      url: absoluteUrl(canonical),
      title,
      description,
      images: [
        {
          url: OG_IMAGE_PATH,
          width: OG_IMAGE_WIDTH,
          height: OG_IMAGE_HEIGHT,
          type: 'image/png',
          alt: t('imageAlt')
        }
      ]
    },
    twitter: {
      // `summary_large_image`: l'immagine 1200×630 va mostrata grande, non come
      // miniatura quadrata accanto al testo.
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE_PATH]
    },
    robots: ROBOTS
  };
}
