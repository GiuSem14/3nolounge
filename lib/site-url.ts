/**
 * Origine canonica del sito — l'unica fonte di verità per `metadataBase`,
 * `alternates.canonical`, gli hreflang, la sitemap, `robots.txt` e il `url`
 * del JSON-LD. Se questi quattro non concordano, Google vede quattro siti.
 *
 * GERARCHIA (in quest'ordine, il primo che si applica vince):
 *
 *  1. `NEXT_PUBLIC_SITE_URL` — vince SEMPRE, in ogni ambiente. È il dominio
 *     definitivo, e va impostata su Vercel (Production) prima del primo deploy
 *     di produzione.
 *  2. Deploy di PREVIEW su Vercel → `https://$VERCEL_URL`. L'URL è effimero, ma
 *     va benissimo: le preview sono `noindex` (vedi app/robots.ts), quindi
 *     nessuno di questi URL finisce in un indice.
 *  3. Sviluppo locale (`next dev`, `next build` senza Vercel) →
 *     `http://localhost:3001`.
 *  4. Deploy di PRODUZIONE senza `NEXT_PUBLIC_SITE_URL` → **throw**, build
 *     fallita di proposito.
 *
 * Perché il punto 4 e non un fallback su `VERCEL_URL`: in produzione
 * `VERCEL_URL` è l'hostname del singolo deploy (cambia a ogni build). Usarlo
 * produrrebbe canonical, hreflang e sitemap che puntano a un URL effimero —
 * cioè un sito indicizzato male, in silenzio, per settimane. Una build che
 * fallisce si nota in trenta secondi; un canonical sbagliato no.
 *
 * ⚠️ La porta locale è 3001, non 3000: è quella dello script `dev` di questa
 * app (al-fogher tiene la 3000). Sbagliarla non rompe niente in produzione, ma
 * in locale produce URL assoluti che non rispondono.
 *
 * Modulo SERVER-ONLY per uso (non per costruzione): `NEXT_PUBLIC_SITE_URL` è
 * inlinata anche nel bundle client, ma qui la leggono solo layout, sitemap,
 * robots e JSON-LD, che sono tutti server.
 */

/** Locale in cui l'URL non deve essere forzato a https. */
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * Normalizza un'origine: verifica che sia un URL valido, forza https (tranne in
 * locale, dove non c'è certificato), tiene solo lo schema + host + porta e
 * toglie lo slash finale. Lancia con un messaggio azionabile se il valore non
 * è utilizzabile: meglio una build rotta che un canonical sbagliato.
 */
function normalizeOrigin(value: string, source: string): string {
  const trimmed = value.trim();
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  let url: URL;
  try {
    url = new URL(withProtocol);
  } catch {
    throw new Error(
      `[3no] ${source} non è un URL valido: "${value}". ` +
        'Attesa un\'origine completa: per 3No è "https://3nolounge.it".'
    );
  }

  if (!LOCAL_HOSTS.has(url.hostname)) {
    url.protocol = 'https:';
  }

  // Solo l'origine: un path o una query in metadataBase si propagherebbero a
  // ogni canonical e a ogni voce della sitemap.
  return `${url.protocol}//${url.host}`;
}

function resolveSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured != null && configured.trim() !== '') {
    return normalizeOrigin(configured, 'NEXT_PUBLIC_SITE_URL');
  }

  const vercelEnv = process.env.VERCEL_ENV;

  if (vercelEnv === 'preview') {
    const deploymentUrl = process.env.VERCEL_URL;
    if (deploymentUrl != null && deploymentUrl.trim() !== '') {
      return normalizeOrigin(deploymentUrl, 'VERCEL_URL');
    }
  }

  if (vercelEnv === 'production') {
    throw new Error(
      '\n[3no] NEXT_PUBLIC_SITE_URL non è impostata in un deploy di PRODUZIONE.\n' +
        'Serve il dominio definitivo — per 3No è https://3nolounge.it — ' +
        'per canonical, hreflang, sitemap e JSON-LD.\n' +
        'Impostala nelle Environment Variables del progetto su Vercel (scope: Production) ' +
        'e rilancia il deploy.\n' +
        'Nessun fallback su VERCEL_URL: in produzione è l\'hostname effimero del singolo ' +
        'deploy, e produrrebbe un sito indicizzato male.\n'
    );
  }

  return 'http://localhost:3001';
}

/**
 * Origine canonica del sito, senza slash finale.
 *
 * In produzione vale 'https://3nolounge.it', il dominio REALE di 3No.
 * ⚠️ Da non confondere con '3no.lounge', che NON è un dominio: è l'handle
 * Instagram (@3no.lounge, vedi `social.instagram` in lib/restaurant-config.ts).
 */
export const SITE_URL = resolveSiteUrl();

/** `true` quando il sito gira sull'origine canonica configurata a mano. */
export const HAS_CANONICAL_DOMAIN =
  process.env.NEXT_PUBLIC_SITE_URL != null && process.env.NEXT_PUBLIC_SITE_URL.trim() !== '';

/**
 * URL assoluto di un percorso interno — es. `absoluteUrl('/it')`.
 * Da usare ovunque serva un URL completo (Open Graph, sitemap, JSON-LD).
 */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}
