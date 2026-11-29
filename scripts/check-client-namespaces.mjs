/**
 * Report dei namespace i18n che un componente client chiede senza che siano
 * dichiarati per il client.
 *
 * Il `NextIntlClientProvider` passa al browser i soli namespace elencati in
 * `lib/i18n-client-namespaces.ts`. Se un componente client ne chiede uno fuori
 * elenco, la pagina si rompe a RUNTIME: `useTranslations('Nav')` è una
 * stringa, e il compilatore non ha niente da controllare.
 *
 * È la versione a mano dello stesso controllo che gira in `next.config.ts` a
 * ogni build: utile in CI e prima di un commit, con `check-config` e
 * `check-tokens`.
 */
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createJiti} from 'jiti';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const jiti = createJiti(import.meta.url);

const {clientNamespaceIssues} = await jiti.import(join(root, 'lib', 'client-namespace-check.ts'));
const issues = clientNamespaceIssues(root);

if (issues.length > 0) {
  console.error(`✗ 3No — ${issues.length} namespace non dichiarato/i per il client:`);
  for (const issue of issues) console.error(`    • ${issue.field}: ${issue.message}`);
  console.error(
    "\nL'elenco è in lib/i18n-client-namespaces.ts: aggiungi il namespace, " +
      "oppure sposta l'uso in un componente server."
  );
  process.exit(1);
}

console.log('✓ 3No — i namespace usati dal client sono tutti dichiarati.');
