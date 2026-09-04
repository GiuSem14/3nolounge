import type {NextConfig} from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import {assertConfigReadyForProduction} from '@repo/ui/guard';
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

const nextConfig: NextConfig = {
  reactStrictMode: true
};

export default withNextIntl(nextConfig);
