import {existsSync, readdirSync, readFileSync, statSync} from 'node:fs';
import {dirname, join, relative, resolve} from 'node:path';
import {CLIENT_NAMESPACES} from './i18n-client-namespaces';

/**
 * Il controllo che tiene onesto `CLIENT_NAMESPACES`.
 *
 * I provider passano al browser SOLO i namespace di quell'elenco. Se un
 * componente client ne chiede uno che non c'è, la pagina si rompe a runtime —
 * e il compilatore non può vederlo, perché `useTranslations('Nav')` è una
 * stringa. Questo file legge i sorgenti e confronta: è l'unico modo per
 * accorgersene prima di pubblicare.
 *
 * ── COSA CONTA COME "CLIENT" ────────────────────────────────────────────────
 *
 * Non basta cercare i file con `'use client'`: `components/header/use-nav-items.ts`
 * non ce l'ha scritto sopra, chiede `Nav`, e gira nel browser perché lo importa
 * `Header`, che è client. Cercando solo la direttiva, quel namespace sarebbe
 * sfuggito al controllo — cioè proprio il caso che il controllo esiste per
 * prendere.
 *
 * Quindi il perimetro è la CHIUSURA TRANSITIVA degli import a partire dai file
 * con la direttiva, che è anche la regola di React: tutto ciò che un componente
 * client importa è a sua volta codice client. Si seguono i soli import interni
 * (`./…` e `@/…`); un pacchetto in node_modules non può chiedere traduzioni al
 * nostro provider senza passare da un nostro file. (@repo/ui non chiama MAI
 * `useTranslations`: i testi li riceve come props — verificato.)
 *
 * ── IL LIMITE, E DOVE PASSA ─────────────────────────────────────────────────
 *
 * Questo controllo LEGGE IL TESTO dei sorgenti, non compila e non esegue: cerca
 * le scritte `useTranslations(` e `useMessages(`. Quindi NON vede una chiamata
 * che non si chiama così:
 *
 *  - IMPORT RINOMINATI — `import {useTranslations as t} from 'next-intl'`, e poi
 *    `t('Privacy')`: qui non c'è nessuna scritta da riconoscere, e il namespace
 *    passa senza essere controllato;
 *  - WRAPPER CHE RIESPORTANO L'HOOK — `export {useTranslations} from 'next-intl'`
 *    o `export const useT = useTranslations` in un modulo nostro: chi lo importa
 *    e chiama `useT('Privacy')` non viene visto. (Un wrapper che invece CHIAMA
 *    l'hook al suo interno è coperto: quel file entra nella chiusura degli
 *    import e la sua chiamata si legge come le altre. Se poi il namespace gli
 *    arriva come parametro, la chiamata risulta non letterale e il controllo si
 *    ferma lì, che è il comportamento voluto.);
 *  - ACCESSI INDIRETTI in generale — `intl['useTranslations']('Privacy')` e
 *    simili.
 *
 * Oggi nel repo non c'è nessuno dei tre (verificato), e il motivo per cui il
 * limite è accettabile è che sono tutte scritture che si fanno APPOSTA: nessuna
 * capita per distrazione mentre si aggiunge un componente, che è invece il caso
 * per cui questo controllo esiste. Chi le scrive deve sapere che qui non
 * arrivano — per questo la nota sta in cima al file e non in fondo.
 *
 * Fuori portata per costruzione, e da ricordare se cambia: i file fuori da
 * `SCANNED_DIRS` e i componenti di `packages/ui` (che oggi non chiamano MAI
 * `useTranslations`: i testi li ricevono come props). Rendere il controllo
 * cieco a questi casi non è un buco da tappare con altre espressioni regolari:
 * se un domani servisse davvero, la strada è leggere l'albero sintattico invece
 * del testo.
 *
 * ── DOVE GIRA ───────────────────────────────────────────────────────────────
 *
 * In `next.config.ts`, quindi a ogni build e a ogni `next dev`, e in
 * `scripts/check-client-namespaces.mjs` per averlo a mano e in CI. Fallisce
 * SEMPRE, non solo in produzione: non è un dato che può arrivare più tardi
 * (come la carta dei vini), è un'incoerenza del codice, e va vista subito.
 */
export interface ClientNamespaceIssue {
  field: string;
  message: string;
}

/** Cartelle scandagliate: tutto il codice dell'app che può finire nel browser. */
const SCANNED_DIRS = ['app', 'components', 'lib', 'i18n'];

const SOURCE_EXTENSIONS = ['.ts', '.tsx'];

/** `'use client'` come prima istruzione del file (con apici singoli o doppi). */
const USE_CLIENT = /^\s*['"]use client['"]/m;

/** Ogni chiamata a `useTranslations(`, qualunque sia l'argomento. */
const USE_TRANSLATIONS_CALL = /useTranslations\s*\(/g;

/** Argomento che è una stringa letterale: `'Nav'` o `"Nav"`. */
const QUOTED_ARGUMENT = /^['"]([^'"]*)['"]$/;

/**
 * `useMessages()`: restituisce le traduzioni del provider, che da quando è
 * filtrato NON sono più tutte.
 */
const USE_MESSAGES_CALL = /useMessages\s*\(/;

/**
 * Il testo fra le parentesi di una chiamata, contando le parentesi annidate.
 * `openParen` è l'indice della '(' di apertura.
 */
function argumentOf(code: string, openParen: number): string {
  let depth = 0;
  for (let i = openParen; i < code.length; i += 1) {
    const char = code[i];
    if (char === '(') depth += 1;
    else if (char === ')') {
      depth -= 1;
      if (depth === 0) return code.slice(openParen + 1, i).trim();
    }
  }
  return '';
}

/** Import interni: `from './x'`, `from '@/lib/y'`, `import('./z')`. */
const INTERNAL_IMPORT = /(?:from\s*|import\s*\(\s*)['"](\.{1,2}\/[^'"]+|@\/[^'"]+)['"]/g;

function walk(dir: string, found: string[] = []): string[] {
  if (!existsSync(dir)) return found;
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry.startsWith('.')) continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, found);
    else if (SOURCE_EXTENSIONS.some((ext) => entry.endsWith(ext))) found.push(full);
  }
  return found;
}

/**
 * Da specificatore a file vero. `@/` è l'alias dell'app (vedi tsconfig), `./` e
 * `../` sono relativi al file che importa. Si provano le estensioni e l'index,
 * come fa il risolutore di TypeScript; se non si arriva a un file esistente lo
 * specificatore si ignora — il compilatore, sullo stesso import, avrebbe già
 * fallito prima di noi.
 */
function resolveImport(specifier: string, fromFile: string, appRoot: string): string | null {
  const base = specifier.startsWith('@/')
    ? join(appRoot, specifier.slice(2))
    : resolve(dirname(fromFile), specifier);

  const candidates = [
    base,
    ...SOURCE_EXTENSIONS.map((ext) => `${base}${ext}`),
    ...SOURCE_EXTENSIONS.map((ext) => join(base, `index${ext}`))
  ];
  return candidates.find((path) => existsSync(path) && statSync(path).isFile()) ?? null;
}

/** Numero di riga (1-based) di una posizione nel sorgente. */
function lineAt(source: string, index: number): number {
  return source.slice(0, Math.max(index, 0)).split('\n').length;
}

/**
 * Le incoerenze fra i namespace chiesti dal codice client e `CLIENT_NAMESPACES`.
 *
 * @param appRoot cartella dell'app (dove stanno `app/` e `components/`).
 *                La passa il chiamante: `next.config.ts` gira con quella come
 *                cwd, lo script di root itera su `apps/*`.
 */
export function clientNamespaceIssues(appRoot: string): ClientNamespaceIssue[] {
  const sources = new Map<string, string>();
  for (const dir of SCANNED_DIRS) {
    for (const file of walk(join(appRoot, dir))) {
      sources.set(file, readFileSync(file, 'utf8'));
    }
  }

  // Semi: i file con la direttiva. Poi la chiusura transitiva dei loro import.
  const clientFiles = new Set<string>();
  const queue = [...sources.entries()].filter(([, code]) => USE_CLIENT.test(code)).map(([f]) => f);

  while (queue.length > 0) {
    const file = queue.pop();
    if (file == null || clientFiles.has(file)) continue;
    clientFiles.add(file);

    const code = sources.get(file) ?? '';
    for (const match of code.matchAll(INTERNAL_IMPORT)) {
      const specifier = match[1];
      if (specifier == null) continue;
      const target = resolveImport(specifier, file, appRoot);
      if (target != null && sources.has(target) && !clientFiles.has(target)) queue.push(target);
    }
  }

  const known = new Set<string>(CLIENT_NAMESPACES);
  const issues: ClientNamespaceIssue[] = [];

  for (const file of [...clientFiles].sort()) {
    const code = sources.get(file) ?? '';
    const where = relative(appRoot, file).replace(/\\/g, '/');

    /*
     * `useMessages()` prende TUTTE le traduzioni del provider — che da quando è
     * filtrato sono cinque namespace, non il dizionario. Chi la chiama crede di
     * avere tutto e a runtime trova dei buchi, senza che niente si lamenti:
     * è il modo più silenzioso di aggirare questo controllo, quindi lo si ferma
     * qui.
     */
    const messagesCall = USE_MESSAGES_CALL.exec(code);
    if (messagesCall != null) {
      issues.push({
        // La CHIAMATA, non l'import: `useMessages` compare prima in cima al
        // file, e mandare chi legge sulla riga dell'import è mandarlo altrove.
        field: `${where}:${lineAt(code, messagesCall.index)}`,
        message:
          "chiama useMessages(), che restituisce le sole traduzioni passate al provider (CLIENT_NAMESPACES) e non il dizionario intero: le chiavi fuori elenco risulterebbero mancanti a runtime. Usa useTranslations('<namespace>'), oppure fai arrivare i testi come props da un componente server."
      });
    }

    for (const match of code.matchAll(USE_TRANSLATIONS_CALL)) {
      const openParen = code.indexOf('(', match.index);
      const argument = argumentOf(code, openParen);
      const line = `${where}:${lineAt(code, match.index)}`;

      /*
       * Nessun argomento: il componente chiede la RADICE del dizionario, cioè
       * si aspetta tutte le chiavi. Con un provider filtrato ne ha cinque.
       */
      if (argument === '') {
        issues.push({
          field: line,
          message:
            'chiama useTranslations() senza namespace: dal provider filtrato riceverebbe solo i namespace di CLIENT_NAMESPACES, quindi quasi tutte le chiavi risulterebbero mancanti. Passa il namespace.'
        });
        continue;
      }

      /*
       * Argomento non costante — una variabile, un template, una funzione.
       * Il controllo legge il testo del sorgente, non esegue il codice: non
       * può sapere quale namespace uscirà, e SUPPORRE che sia dichiarato
       * sarebbe esattamente il buco che questo file esiste per chiudere. Si
       * ferma, e chiede una stringa letterale: costa una riga e rende il
       * fabbisogno leggibile anche a chi legge il componente.
       */
      const quoted = QUOTED_ARGUMENT.exec(argument);
      if (quoted == null) {
        issues.push({
          field: line,
          message: `chiama useTranslations(${argument.slice(0, 40)}) con un argomento che non è una stringa letterale: il controllo non può stabilire quale namespace serva, e il provider ne passa solo alcuni. Scrivi il namespace come stringa.`
        });
        continue;
      }

      const namespace = quoted[1];
      if (namespace == null) continue;
      /*
       * Conta la RADICE, non la stringa intera: `useTranslations('Consent.current')`
       * chiede un sotto-albero di `Consent`, e passando `Consent` intero al
       * provider quel componente ha ciò che gli serve. Senza questa riga il
       * controllo segnalava CookiePreferencesInline come rotto mentre
       * funzionava — un falso allarme che avrebbe portato a gonfiare l'elenco
       * con voci che non esistono in messages/*.json.
       */
      const root = namespace.split('.')[0];
      if (root == null || known.has(root)) continue;
      issues.push({
        field: line,
        message: `usa il namespace '${namespace}', che NON è in CLIENT_NAMESPACES (lib/i18n-client-namespaces.ts): nel browser quelle traduzioni non arrivano e il componente fallisce a runtime. Aggiungilo all'elenco, oppure sposta l'uso in un componente server.`
      });
    }
  }

  return issues;
}
