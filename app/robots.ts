import type {MetadataRoute} from 'next';
import {isProductionDeploy} from '@/lib/preview';
import {absoluteUrl} from '@/lib/site-url';

/*
 * /robots.txt
 *
 * Prima non esisteva, e l'URL finiva sulla route dinamica [locale] con
 * locale = "robots.txt". Googlebot chiede robots.txt PRIMA di qualunque
 * scansione: una risposta d'errore lì sospende la scansione dell'intero sito.
 *
 * Due comportamenti, discriminati su `VERCEL_ENV`:
 *  - produzione → scansione consentita + riga `Sitemap`;
 *  - tutto il resto (anteprime Vercel, build locali) → `Disallow: /`, così un
 *    dominio di anteprima non finisce indicizzato in concorrenza col sito vero.
 *
 * ── E la PRE-APERTURA? ──────────────────────────────────────────────────────
 * Non cambia questo file, e la cosa è voluta. In pre-apertura le uniche rotte
 * raggiungibili in produzione sono `/` e `/qr` (il middleware redirige 307 alla
 * home tutto il resto), ma NON serve dirlo qui:
 *
 *  - la home DEVE essere indicizzata: è la landing di holding, e
 *    app/[locale]/page.tsx lo dichiara esplicitamente (`index: true`);
 *  - `/qr` è già `noindex` per conto proprio (app/qr/page.tsx). Metterla in
 *    `Disallow` sarebbe anzi un ERRORE: impedirebbe al crawler di leggere
 *    proprio quel `noindex`, e una pagina bloccata ma linkata può finire
 *    nell'indice lo stesso, senza descrizione. Bloccare la scansione e chiedere
 *    la deindicizzazione sono due richieste incompatibili;
 *  - le rotte che ancora non esistono (/menu, /privacy, /cookie-policy) non
 *    vanno elencate: una regola su un path inesistente non protegge nulla, e
 *    resterebbe lì da ricordarsi di togliere il giorno dell'apertura;
 *  - /anteprima non è elencata di proposito. In produzione è già irraggiungibile
 *    (307 dal middleware + notFound() nella pagina) e nominarla in un file
 *    pubblico servirebbe solo a farla scoprire.
 *
 * Ciò che riflette lo stato di pre-apertura è la SITEMAP, che oggi contiene la
 * sola home: vedi app/sitemap.ts.
 *
 * `robots.txt` è un'indicazione a livello di sito e non basta da solo: le pagine
 * portano anche `<meta name="robots">` (lib/seo.ts).
 */
export default function robots(): MetadataRoute.Robots {
  if (!isProductionDeploy) {
    return {
      rules: [{userAgent: '*', disallow: '/'}]
    };
  }

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // Solo `/api/`. `/_next/` NON va bloccato: lì stanno i CSS, i JS e le foto
        // ottimizzate (`/_next/image`), e Google scarica quei file per vedere la
        // pagina come la vede un cliente. Bloccati fino al 16/12/2026: Google
        // riceveva il testo senza grafica e senza foto.
        disallow: ['/api/']
      }
    ],
    sitemap: absoluteUrl('/sitemap.xml')
  };
}
