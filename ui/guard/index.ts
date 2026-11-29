/**
 * Guard anti-placeholder pre-deploy.
 *
 * Impedisce che un sito vada in PRODUZIONE con dati ancora finti. Modulo PURO
 * (solo tipi, zero React/Next): esposto dal subpath `@repo/ui/guard`, così è
 * importabile sia da `next.config.ts` (hook di build di ogni app) sia da
 * tooling plain-Node (`scripts/check-config.mjs`).
 *
 * Due livelli di riconoscimento (vedi brief):
 *  1. Flag esplicito `isDraft`: `true` finché i dati non sono reali. È l'unica
 *     protezione che intercetta gli ORARI plausibili (indistinguibili da veri).
 *  2. Sentinelle sui VALORI del config — rete di sicurezza attiva anche se il
 *     flag viene dimenticato: marcatori testuali, telefoni con sequenze di
 *     zeri, link mappa generico, orari vuoti. Conservative per non generare
 *     falsi positivi su dati reali.
 */
import {buildDirectionsUrl} from '../restaurant/helpers';
import type {RestaurantConfig} from '../restaurant/types';

export interface ConfigIssue {
  /** Percorso dot del campo — es. 'reservation.location.whatsappPhone'. */
  field: string;
  /** Spiegazione azionabile del perché è considerato placeholder. */
  message: string;
}

/**
 * Marcatori testuali cercati (case-insensitive) dentro i VALORI stringa del
 * config. Allineati ai segnaposto realmente usati nei config ('TODO — …',
 * 'da confermare'). NB: intercettano i valori, non i commenti del sorgente.
 */
const PLACEHOLDER_MARKERS = ['todo', 'da confermare', 'placeholder'];

/** Raccoglie ricorsivamente coppie (path, valore) di ogni stringa nell'oggetto. */
function collectStrings(value: unknown, path: string, out: Array<[string, string]>): void {
  if (typeof value === 'string') {
    out.push([path, value]);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, i) => collectStrings(item, `${path}[${i}]`, out));
    return;
  }
  if (value && typeof value === 'object') {
    for (const [key, val] of Object.entries(value)) {
      collectStrings(val, path ? `${path}.${key}` : key, out);
    }
  }
}

/**
 * Rileva placeholder/sentinelle nel config. Puro, senza side-effect: ritorna la
 * lista dei problemi (vuota = pronto per la produzione).
 */
export function collectConfigIssues(config: RestaurantConfig): ConfigIssue[] {
  const issues: ConfigIssue[] = [];

  // 1. Flag esplicito — protezione primaria (copre anche gli orari plausibili).
  if (config.isDraft) {
    issues.push({
      field: 'isDraft',
      message:
        'è ancora true — abbassalo a false solo quando TUTTI i dati (numeri, orari, indirizzo, mappa) sono reali e verificati.'
    });
  }

  // 1b. Menù di esempio: piatti e prezzi inventati per lo sviluppo. Flag
  // esplicito come `isDraft` — nessuna sentinella potrebbe distinguere un
  // "Cannolo di ricotta, 9 €" inventato da uno vero.
  if (config.menu.isSample) {
    issues.push({
      field: 'menu.isSample',
      message:
        'è ancora true — il menù è di ESEMPIO (piatti e prezzi inventati). Sostituiscilo con i piatti reali del ristorante e abbassa il flag prima di andare online.'
    });
  }

  // 2a. Marcatori testuali dentro i valori stringa.
  const strings: Array<[string, string]> = [];
  collectStrings(config, '', strings);
  for (const [path, value] of strings) {
    const lower = value.toLowerCase();
    const marker = PLACEHOLDER_MARKERS.find((m) => lower.includes(m));
    if (marker) {
      issues.push({
        field: path,
        message: `"${value}" contiene un marcatore di placeholder ("${marker}").`
      });
    }
  }

  // 2b. Telefoni con sequenza di zeri (>= 6) = placeholder.
  const phones: Array<[string, string]> = [
    ['reservation.location.whatsappPhone', config.reservation.location.whatsappPhone],
    ['reservation.location.phone.e164', config.reservation.location.phone.e164],
    ['reservation.location.phone.display', config.reservation.location.phone.display]
  ];
  for (const [field, value] of phones) {
    if (/0{6,}/.test(value.replace(/\D/g, ''))) {
      issues.push({field, message: `"${value}" sembra un placeholder (sequenza di zeri).`});
    }
  }

  // 2c. "Come arrivare": il controllo gira sul link EFFETTIVO, quello che
  // finisce in pagina — derivato dalle coordinate se ci sono, altrimenti
  // `map.directionsUrl`. Controllare il campo grezzo lascerebbe passare un
  // config che non sa dire dove si trova il ristorante.
  const directionsUrl = buildDirectionsUrl(config);
  if (directionsUrl == null || directionsUrl === '') {
    issues.push({
      field: 'map',
      message:
        'nessun modo di dire come arrivare: serve `geo` (consigliato) oppure `map.directionsUrl`.'
    });
  } else if (/google\.[a-z.]+\/\?q=/i.test(directionsUrl)) {
    issues.push({
      field: 'map.directionsUrl',
      message: `"${directionsUrl}" è un link Google Maps generico (?q=…): serve il link reale "come arrivare".`
    });
  }

  // 2d. Orari non dichiarati (oggetto vuoto).
  if (Object.keys(config.hours).length === 0) {
    issues.push({
      field: 'hours',
      message:
        'nessun orario dichiarato (oggetto vuoto): un ristorante in produzione deve avere gli orari.'
    });
  }

  return issues;
}

export interface GuardOptions {
  /** Nome dell'app, per i messaggi — es. 'al-fogher'. */
  appName: string;
  /** `process.env.NODE_ENV`: la guard agisce solo se 'production' (esclude `next dev`). */
  nodeEnv?: string;
  /** `process.env.VERCEL_ENV`: 'production' | 'preview' | 'development' | undefined. */
  vercelEnv?: string;
  /** Se true blocca anche i deploy di preview. Default false (preview mostrabile). */
  blockPreview?: boolean;
}

/**
 * Da chiamare in `next.config.ts`. In un build di PRODUZIONE con placeholder
 * lancia (fa fallire `next build`); in preview/locale logga un warning ma
 * lascia passare; in `next dev` è un no-op.
 */
export function assertConfigReadyForProduction(
  config: RestaurantConfig,
  opts: GuardOptions
): void {
  // Pre-apertura: sito in holding (solo /qr + landing "prossima apertura"). I
  // dati finti non sono esposti, quindi il blocco anti-placeholder è sospeso.
  // collectConfigIssues resta invariato: `pnpm check-config` continua a
  // elencare i placeholder come todo-list utile anche in questa fase.
  if (config.preLaunch === true) {
    console.warn(
      `\n[${opts.appName}] Modalità pre-apertura: sito in holding, blocco anti-placeholder sospeso (dati non esposti).\n`
    );
    return;
  }

  // No-op fuori dal build di produzione (es. `next dev` → NODE_ENV='development').
  if (opts.nodeEnv !== 'production') return;

  const issues = collectConfigIssues(config);
  if (issues.length === 0) return;

  const shouldBlock =
    opts.vercelEnv === 'production' ||
    (opts.blockPreview === true && opts.vercelEnv === 'preview');

  const plural = issues.length === 1 ? 'problema' : 'problemi';
  const lines = issues.map((i) => `  • ${i.field}: ${i.message}`).join('\n');
  const report = `[${opts.appName}] Config non pronta per la produzione (${issues.length} ${plural}):\n${lines}`;

  if (shouldBlock) {
    throw new Error(
      `\n${report}\n\nDeploy di produzione bloccato: sistema i campi sopra e imposta isDraft: false solo con dati reali.\n`
    );
  }

  console.warn(
    `\n⚠️  ${report}\n(ambiente non di produzione: build non bloccato, ma questi dati NON possono andare live.)\n`
  );
}
