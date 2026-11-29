/**
 * Report di prontezza del config del ristorante (readiness pre-deploy).
 *
 * A differenza della guard in next.config.ts (blocca solo il build di
 * PRODUZIONE su Vercel), questo è un controllo a mano e in CI: elenca i dati
 * ancora segnaposto ed esce con codice != 0 se ne trova, in qualunque ambiente.
 *
 * Legge i sorgenti TypeScript con `jiti`: `lib/restaurant-config.ts`, la logica
 * di rilevamento in `ui/guard` e i controlli specifici di 3No in
 * `lib/config-checks.ts`. Nel monorepo la guard arrivava da un pacchetto da
 * compilare prima; ora è codice del sito e non serve nessun passaggio prima.
 */
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createJiti} from 'jiti';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const jiti = createJiti(import.meta.url);

const {collectConfigIssues} = await jiti.import(join(root, 'ui', 'guard', 'index.ts'));
const {restaurantConfig} = await jiti.import(join(root, 'lib', 'restaurant-config.ts'));
const {extraConfigIssues} = await jiti.import(join(root, 'lib', 'config-checks.ts'));

const issues = [...collectConfigIssues(restaurantConfig), ...extraConfigIssues()];

if (issues.length > 0) {
  console.error(`✗ 3No — ${issues.length} campo/i da sistemare prima del deploy di produzione:`);
  for (const issue of issues) console.error(`    • ${issue.field}: ${issue.message}`);
  process.exit(1);
}

console.log('✓ 3No — config pronta per la produzione.');
