/**
 * Genera il set di icone di 3No a partire dal logo in PNG.
 *
 * Sorgente: `3no-logo-oro.png` (736×1200) — un lume stilizzato a tratto sottile
 * con una pennellata d'oro dietro, e sotto il wordmark "3No".
 *
 * PERCHÉ DUE SOGGETTI DIVERSI, e non lo stesso a scale diverse. Verificato
 * renderizzando i candidati e guardandoli a grandezza reale, non a occhio:
 *
 *  - a 16px il lume NON regge. Le linee del lume si perdono nel
 *    ridimensionamento e resta la pennellata, cioè una macchia d'oro amorfa che
 *    non si riconosce come niente. Nemmeno a 32px torna leggibile.
 *  - il wordmark intero "3No" a 16px è poltiglia: tre glifi su sedici pixel.
 *  - il solo glifo «3» invece è netto già a 16px. È un carattere con grazie e
 *    massa piena: sopravvive a qualunque downsample.
 *
 * Da cui: favicon = glifo «3», icone grandi = lume + pennellata. È lo stesso
 * principio dietro le icone di Al Fogher (marchio pittorico e non lockup
 * completo), applicato a un logo che ha un problema di spessore del tratto.
 * ⚠️ Questo script NON tocca Al Fogher: quello ha il suo generate-icons.mjs.
 *
 * Fondo `#10222b` OPACO (--color-surface-dark, il blu notte marino del tema —
 * vedi ./app/globals.css) e non trasparente: iOS non gestisce l'alpha
 * nell'apple-touch-icon e ci metterebbe un nero, e l'oro a tratto sottile ha
 * bisogno di un fondo scuro per staccare. Un fondo chiaro qui è esattamente
 * l'errore che rende poco leggibile l'icona di Al Fogher.
 *
 * Output:
 *   ./app/favicon.ico              16 + 32 + 48 px (PNG dentro ICO)
 *   ./public/icon-192.png
 *   ./public/icon-512.png
 *   ./public/apple-touch-icon.png  180×180
 *
 * Uso: node scripts/generate-icons-3no.mjs
 */
import {writeFile} from 'node:fs/promises';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const APP = root;

const BLU_NOTTE = '#10222b';
const SOURCE = join(APP, 'brand/3no-logo-oro.png');

/*
 * Riquadri MISURATI sui pixel opachi del logo 736×1200, non stimati a occhio.
 * ⚠️ Se il logo viene riesportato vanno rimisurati: sono coordinate assolute.
 *
 * MARK — il marchio (lume + pennellata), che sta sopra lo stacco a y≈900.
 *        Tocca il bordo superiore del file: il paralume è tagliato in origine.
 * TRE  — il solo glifo «3», prima delle tre run di glifi del wordmark
 *        (le colonne piene sono 0-165, 216-507, 545-735).
 */
const MARK = {left: 9, top: 0, width: 718, height: 894};
const TRE = {left: 0, top: 934, width: 166, height: 266};

/** Un crop del logo, centrato in un quadrato pieno con il margine dato. */
async function renderSquare(crop, size, inset) {
  const inner = Math.max(1, Math.round(size * inset));
  const art = await sharp(SOURCE)
    .extract(crop)
    .resize({width: inner, height: inner, fit: 'contain', background: {r: 0, g: 0, b: 0, alpha: 0}})
    .toBuffer();

  return sharp({create: {width: size, height: size, channels: 4, background: BLU_NOTTE}})
    .composite([{input: art, gravity: 'center'}])
    .png()
    .toBuffer();
}

/**
 * Assembla un .ico multi-risoluzione con payload PNG (formato "Vista", capito
 * da ogni browser in circolazione). Sharp non scrive .ico, ma il contenitore
 * sono 6 byte di header + 16 per immagine.
 */
function buildIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // riservato
  header.writeUInt16LE(1, 2); // tipo: 1 = icona
  header.writeUInt16LE(images.length, 4);

  let offset = 6 + images.length * 16;
  const entries = [];
  for (const {size, data} of images) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size === 256 ? 0 : size, 0); // larghezza (0 = 256)
    entry.writeUInt8(size === 256 ? 0 : size, 1); // altezza
    entry.writeUInt8(0, 2); // palette: nessuna
    entry.writeUInt8(0, 3); // riservato
    entry.writeUInt16LE(1, 4); // piani
    entry.writeUInt16LE(32, 6); // bit per pixel
    entry.writeUInt32LE(data.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    offset += data.length;
  }

  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

/*
 * Il glifo è STRETTO (166×266, rapporto 0,62): con `fit: contain` è l'altezza a
 * comandare, quindi serve un inset alto — altrimenti resta un «3» minuscolo che
 * galleggia in mezzo al riquadro. 0,74 lascia ~2px di aria per lato a 16px.
 */
const icoSizes = [16, 32, 48];
const ico = buildIco(
  await Promise.all(icoSizes.map(async (size) => ({size, data: await renderSquare(TRE, size, 0.74)})))
);
await writeFile(join(APP, 'app/favicon.ico'), ico);

// Il marchio è quasi quadrato (718×894): riempie bene con un margine sobrio.
const files = [
  ['public/icon-192.png', 192],
  ['public/icon-512.png', 512],
  ['public/apple-touch-icon.png', 180]
];
for (const [target, size] of files) {
  await writeFile(join(APP, target), await renderSquare(MARK, size, 0.82));
}

console.log(`favicon.ico (${icoSizes.join(', ')} px, glifo «3») + ${files.map(([f]) => f).join(', ')} (marchio)`);
