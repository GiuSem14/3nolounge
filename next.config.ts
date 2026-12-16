import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import {assertConfigReadyForProduction} from './ui/guard';
import {clientNamespaceIssues} from './lib/client-namespace-check';
import {extraConfigIssues} from './lib/config-checks';
import {restaurantConfig} from './lib/restaurant-config';

// Il plugin di next-intl collega ./i18n/request.ts al runtime di Next.
const withNextIntl = createNextIntlPlugin();

// Guard anti-placeholder: in un build di PRODUZIONE su Vercel (VERCEL_ENV=production)
// fallisce se restaurant-config contiene ancora dati finti. In `next dev` è un
// no-op; in preview/build locale logga solo un warning. Vedi @repo/ui/guard.
assertConfigReadyForProduction(restaurantConfig, {
  appName: '3no',
  nodeEnv: process.env.NODE_ENV,
  vercelEnv: process.env.VERCEL_ENV
});

/*
 * Guard SPECIFICA di 3No, accanto a quella condivisa qui sopra.
 *
 * Vive qui e non in @repo/ui perché controlla cose che al-fogher non ha — oggi
 * l'esistenza della pagina /privacy, senza la quale il form di prenotazione,
 * che chiede le allergie, non può andare online (vedi lib/config-checks.ts).
 *
 * Stesse due condizioni della guard condivisa, di proposito:
 *  - solo in un build di PRODUZIONE su Vercel. In locale e in preview si
 *    lavora, e un blocco là impedirebbe di provare proprio ciò che va provato;
 *  - sospesa finché `preLaunch` è true. In pre-apertura SiteChrome non è
 *    montato, quindi il form non è nemmeno servito: non c'è niente da
 *    proteggere. Il blocco si arma da sé nel momento esatto in cui `preLaunch`
 *    scende — cioè quando il form diventa pubblico.
 */
if (process.env.VERCEL_ENV === 'production' && restaurantConfig.preLaunch !== true) {
  const issues = extraConfigIssues();
  if (issues.length > 0) {
    const lines = issues.map((issue) => `  • ${issue.field}: ${issue.message}`);
    throw new Error(['[3no] Config non pronta per la produzione:', ...lines].join('\n'));
  }
}

/*
 * Controllo dei namespace i18n che arrivano al browser.
 *
 * I due provider passano al client solo `CLIENT_NAMESPACES`
 * (lib/i18n-client-namespaces.ts). Se un componente client ne chiede uno fuori
 * elenco, la pagina si rompe a RUNTIME e il compilatore non può vederlo: è una
 * stringa. Questo lo legge dai sorgenti e lo dice adesso.
 *
 * ⚠️ NON è condizionato all'ambiente, a differenza delle guard qui sopra: non
 * aspetta un dato dal cliente, guarda un'incoerenza del codice, e va vista al
 * primo `next dev` invece che al deploy di produzione.
 */
const namespaceIssues = clientNamespaceIssues(process.cwd());
if (namespaceIssues.length > 0) {
  const lines = namespaceIssues.map((issue) => `  • ${issue.field}: ${issue.message}`);
  throw new Error(['[3no] Namespace i18n non dichiarati per il client:', ...lines].join('\n'));
}

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // I video dell'hero restano 30 giorni nella memoria del browser: chi torna sul
  // sito non li riscarica. Di base i file di public/ vanno ricontrollati a ogni
  // visita. ⚠️ Per questo un video nuovo va caricato con un NOME nuovo.
  headers: async () => [
    {
      source: '/video/:path*',
      headers: [{key: 'Cache-Control', value: 'public, max-age=2592000'}]
    }
  ]
};

export default withNextIntl(nextConfig);
