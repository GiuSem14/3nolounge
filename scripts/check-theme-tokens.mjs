/**
 * Verifica del contratto di tema (vedi ui/README.md).
 *
 * `app/globals.css` deve definire tutti i token `--color-*` e `--font-*` che
 * i componenti di base in `ui/` si aspettano. L'elenco viene da `ui/theme`
 * (fonte unica, allineata a compile-time con ThemeColors/ThemeFonts), letto
 * con `jiti` dal sorgente TypeScript. Si usa `ui/theme` e non `ui/index.ts`:
 * quest'ultimo importa componenti con `next/image`, che fuori da Next non si
 * risolvono.
 *
 * Conta come definizione una dichiarazione `--color-<token>:` ovunque nel
 * foglio (blocco @theme, @theme inline o :root); un semplice
 * `var(--color-<token>)` non basta.
 *
 * Gli `@import` RELATIVI si seguono, ricorsivamente: 3No tiene i token del
 * modulo di prenotazione in `app/reservation-tokens.css`, importato da
 * globals.css e dal foglio della /qr. Quelli di pacchetto
 * (`@import 'tailwindcss'`) no: là i token non li dichiara il sito.
 */
import {readFileSync, existsSync} from 'node:fs';
import {join, dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createJiti} from 'jiti';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const jiti = createJiti(import.meta.url);
const {REQUIRED_COLOR_TOKENS, REQUIRED_FONT_TOKENS} = await jiti.import(
  join(root, 'ui', 'theme', 'index.ts')
);

/** Vero se il CSS contiene una DICHIARAZIONE della variabile (non un uso). */
function defines(css, variableName) {
  return new RegExp(`${variableName}\\s*:`, 'u').test(css);
}

/**
 * Il CSS di un file più quello dei suoi `@import` relativi, a qualunque
 * profondità. `visited` evita i cicli — due file che si importano a vicenda
 * sono un errore di chi scrive il CSS, non un motivo per bloccare il controllo.
 */
function readCssWithLocalImports(path, visited = new Set()) {
  const resolved = resolve(path);
  if (visited.has(resolved) || !existsSync(resolved)) return '';
  visited.add(resolved);

  const css = readFileSync(resolved, 'utf8');
  let out = css;
  for (const match of css.matchAll(/@import\s+['"](\.{1,2}\/[^'"]+)['"]/g)) {
    out += '\n' + readCssWithLocalImports(join(dirname(resolved), match[1]), visited);
  }
  return out;
}

const cssPath = join(root, 'app', 'globals.css');
const css = readCssWithLocalImports(cssPath);
const missing = [
  ...REQUIRED_COLOR_TOKENS.filter((t) => !defines(css, `--color-${t}`)).map((t) => `--color-${t}`),
  ...REQUIRED_FONT_TOKENS.filter((t) => !defines(css, `--font-${t}`)).map((t) => `--font-${t}`)
];

if (missing.length > 0) {
  console.error('✗ app/globals.css — token mancanti dal contratto di tema:');
  for (const token of missing) console.error(`    ${token}`);
  console.error('\nContratto di tema: ui/README.md, sezione "Contratto di tema".');
  process.exit(1);
}

console.log('✓ 3No — contratto di tema completo.');
