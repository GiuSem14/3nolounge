/**
 * Pipeline immagini: master pesante → WebP web ottimizzato da committare.
 *
 * Trasforma i master (JPEG dal Drive, gitignorati) in un unico sorgente WebP
 * ben dimensionato per immagine; la resa responsive e i formati moderni li
 * genera poi `next/image` a runtime.
 *
 *  Input  (gitignorato):  images-src/<sezione>/<master>.jpg
 *  Output (committato):   public/images/<sezione>/3no-<sezione>-<slug>.webp
 *
 * Per ogni master: auto-orienta dall'EXIF (`.rotate()`) PRIMA di rimuovere i
 * metadati, ridimensiona alla larghezza max della sezione (solo downscale) e
 * scrive WebP alla qualità del preset di sezione (sharp strippa l'EXIF di default).
 *
 * Uso: `pnpm images:optimize`   (doc: docs/immagini.md)
 */
import {existsSync, mkdirSync, readdirSync, statSync} from 'node:fs';
import {basename, dirname, extname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
/** Prefisso dei nomi file in uscita: è quello delle foto già nel sito. */
const app = '3no';

/**
 * Preset per sezione: larghezza max (px, solo downscale) + qualità WebP.
 * Sezione non elencata → CONTENT_PRESET + warning.
 */
const PRESET_BY_SECTION = {
  hero: {width: 1600, quality: 70},
  storia: {width: 1400, quality: 75},
  cantina: {width: 1400, quality: 75},
  eventi: {width: 1400, quality: 75},
  chef: {width: 1400, quality: 75},
  kitchen: {width: 1400, quality: 75},
  menu: {width: 1400, quality: 75},
  // Sezioni di 3No. `story` e `venue` NON sono un doppione di `storia`: sono le
  // cartelle che 3No usa davvero (la `storia` all'italiana è di Al Fogher), e
  // finora cadevano sul fallback stampando un warning a ogni run.
  story: {width: 1400, quality: 75},
  venue: {width: 1400, quality: 75},
  sala: {width: 1400, quality: 75},
  /*
   * `cocktail` sta con `gallery` a 900px, non a 1400: le sue foto vivono in una
   * griglia 3×3, quindi ogni cella occupa al massimo un terzo della gabbia —
   * oltre i 900px si servirebbero pixel che nessuno vede. Se un giorno un
   * cocktail finisse a tutta larghezza, va rialzato.
   */
  cocktail: {width: 900, quality: 75},
  gallery: {width: 900, quality: 75}
};
const CONTENT_PRESET = {width: 1400, quality: 75};

/** Formati master accettati in input. */
const INPUT_EXTS = new Set(['.jpg', '.jpeg', '.png', '.tif', '.tiff', '.webp']);

/** Nomi "generici" da fotocamera/OS → si usa il fallback numerico. */
const GENERIC_NAME = /^(img|dsc|dscf|photo|image|foto|untitled|senza[-_ ]?titolo)[-_ ]?\d*$/i;

/** Combining diacritics (U+0300–U+036F), rimossi dopo la normalizzazione NFD. */
const DIACRITICS = new RegExp('[\\u0300-\\u036f]', 'g');

/** Slug filesystem/URL-safe da un nome file: minuscole, senza accenti, trattini. */
function slugify(value) {
  return value
    .normalize('NFD')
    .replace(DIACRITICS, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '');
}

let processed = 0;
let foundInput = false;

const srcRoot = join(root, 'images-src');
if (existsSync(srcRoot)) {
  foundInput = true;

  for (const section of readdirSync(srcRoot)) {
    const sectionDir = join(srcRoot, section);
    if (!statSync(sectionDir).isDirectory()) continue;

    const {width, quality} = PRESET_BY_SECTION[section] ?? CONTENT_PRESET;
    if (!(section in PRESET_BY_SECTION)) {
      console.warn(
        `⚠️  sezione "${section}" non mappata: uso il preset "contenuto" (${CONTENT_PRESET.width}px, q${CONTENT_PRESET.quality}).`
      );
    }

    const outDir = join(root, 'public', 'images', section);
    mkdirSync(outDir, {recursive: true});

    const masters = readdirSync(sectionDir)
      .filter((file) => INPUT_EXTS.has(extname(file).toLowerCase()))
      .sort();

    let genericCounter = 0;
    const usedNames = new Set();

    for (const file of masters) {
      const base = basename(file, extname(file));
      const slug = slugify(base);

      // Nome stabile derivato dallo slug del master; NN solo per nomi generici/vuoti.
      let stem;
      if (!slug || GENERIC_NAME.test(base)) {
        genericCounter += 1;
        stem = `${app}-${section}-${String(genericCounter).padStart(2, '0')}`;
      } else {
        stem = `${app}-${section}-${slug}`;
      }

      // Evita di sovrascrivere in silenzio due master con lo stesso slug.
      let outName = `${stem}.webp`;
      let dedupe = 2;
      while (usedNames.has(outName)) {
        outName = `${stem}-${dedupe}.webp`;
        dedupe += 1;
      }
      usedNames.add(outName);

      const info = await sharp(join(sectionDir, file))
        .rotate()
        .resize({width, withoutEnlargement: true})
        .webp({quality})
        .toFile(join(outDir, outName));

      console.log(
        `✓ ${app}/images/${section}/${outName} — ${info.width}px, ${Math.round(info.size / 1024)} KB`
      );
      processed += 1;
    }
  }
}

if (!foundInput) {
  console.log(
    'Nessuna cartella images-src/ trovata.\n' +
      'Crea images-src/<sezione>/ e mettici i master (vedi docs/immagini.md).'
  );
} else {
  console.log(`\nFatto: ${processed} immagine/i ottimizzate.`);
}
