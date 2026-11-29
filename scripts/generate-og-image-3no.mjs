/**
 * Genera l'immagine Open Graph 1200×630 di 3No.
 *
 * Composito deliberato (non un ritaglio): lockup oro centrato su fondo blu
 * notte pieno — `--color-surface-dark` del tema, vedi ./app/globals.css.
 * Le venti foto in `public/images` sono TUTTE verticali 2:3 (1400×2100 o
 * 1600×2400) e nessuna regge un ritaglio 1,9:1 senza perdere il soggetto: è
 * stato verificato anche sul caso migliore, `venue/3no-venue-terrazza-lungomare`
 * (l'unica con un soggetto orizzontale, l'orizzonte), dove il taglio a 1,9:1
 * tiene ma tronca la persona e lascia entrare un pilastro scuro sul bordo.
 *
 * ⚠️ Questo script NON tocca Al Fogher: quello ha il suo generate-og-image.mjs,
 * con una composizione diversa (logo scalato in LARGHEZZA su fondo bordeaux).
 *
 * ── IL CENTRAGGIO, che è la parte non ovvia ────────────────────────────────
 *
 * Il logo è centrato OTTICAMENTE, non geometricamente, e nemmeno sul bounding
 * box dei pixel opachi. Perché:
 *
 *  - il BBOX NON SERVE: è stato misurato, ed è l'intero file (736×1200, margini
 *    zero su tutti e quattro i lati — il logo tocca i bordi, e il paralume è
 *    anzi tagliato dal bordo superiore). Centrare sul bbox darebbe esattamente
 *    lo stesso risultato del centrare sul frame.
 *  - il CENTROIDE alpha-pesato sta invece al 58,9% dell'altezza, 107px sotto il
 *    centro geometrico: il wordmark "3No" è il 36% dell'inchiostro concentrato
 *    nel 25% inferiore, mentre il lume sopra è tratto sottile e aria. Centrato
 *    sul frame, il logo LEGGE spostato in basso pur avendo margini identici.
 *  - la correzione applicata è a METÀ STRADA fra centro geometrico e centroide.
 *    Il centroide pieno alzerebbe il logo di 44px lasciando 21px sopra: troppo
 *    poco per un paralume che nel sorgente è già tagliato, si schiaccerebbe sul
 *    bordo. La mediana alza di 22px su 630, cioè il 3,5% dell'altezza — che è
 *    anche la correzione ottica classica.
 *
 * Risultato: 43px di aria sopra, 87px sotto. Verificato a schermo prima di
 * installare, non calcolato e basta.
 *
 * Vincoli:
 *  - il logo è 736×1200 (0,61:1), quindi in un 1200×630 comanda l'ALTEZZA (in
 *    Al Fogher comanda la larghezza: lì il lockup è orizzontale). A 500px di
 *    altezza viene 307px di larghezza;
 *  - molti client mostrano una miniatura QUADRATA, cioè il ritaglio centrale
 *    630×630 che tiene le x da 285 a 915: con 447px di margine laterale il logo
 *    ci sta dentro con 162px di aria per lato;
 *  - output PNG, non WebP (diversi crawler social non leggono WebP e
 *    mostrerebbero l'anteprima senza immagine).
 *
 * Uso: node scripts/generate-og-image-3no.mjs
 */
import {mkdir} from 'node:fs/promises';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const APP = root;

// --color-surface-dark del tema 3No (./app/globals.css): blu notte marino.
const BLU_NOTTE = '#10222b';

const W = 1200;
const H = 630;
const LOGO_H = 500;

const SOURCE = join(APP, 'brand/3no-logo-oro.png');

/**
 * Centroide verticale dei pixel del logo, pesato sull'alpha — cioè dove sta
 * davvero la massa visiva. Calcolato e non cablato: se il logo viene
 * riesportato con proporzioni diverse, il centraggio si adatta da solo.
 */
async function inkCentroidY(file) {
  const {data, info} = await sharp(file).ensureAlpha().raw().toBuffer({resolveWithObject: true});
  const {width, height, channels} = info;
  let mass = 0;
  let weighted = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const alpha = data[(y * width + x) * channels + 3] / 255;
      if (alpha > 0) {
        mass += alpha;
        weighted += alpha * y;
      }
    }
  }
  return {centroid: weighted / mass, height};
}

const {centroid, height: srcH} = await inkCentroidY(SOURCE);

const logo = await sharp(SOURCE).resize({height: LOGO_H}).toBuffer();
const {width: logoW} = await sharp(logo).metadata();

// Il centroide, riportato alla scala del logo composto.
const centroidScaled = centroid * (LOGO_H / srcH);
// Centro geometrico e centro sul centroide, poi la mediana fra i due (vedi sopra).
const topGeometric = (H - LOGO_H) / 2;
const topCentroid = H / 2 - centroidScaled;
const top = Math.round((topGeometric + topCentroid) / 2);
const left = Math.round((W - logoW) / 2);

const out = join(APP, 'public/images/og/3no-og.png');
await mkdir(dirname(out), {recursive: true});

await sharp({create: {width: W, height: H, channels: 4, background: BLU_NOTTE}})
  .composite([{input: logo, top, left}])
  .png()
  .toFile(out);

console.log(`og:image → ${out}`);
console.log(`logo ${logoW}×${LOGO_H} — centroide del sorgente al ${((100 * centroid) / srcH).toFixed(1)}% dell'altezza`);
console.log(`  aria: ${top}px sopra, ${H - top - LOGO_H}px sotto, ${left}px per lato`);
console.log(`  correzione ottica applicata: ${Math.round(topGeometric - top)}px verso l'alto (${(((topGeometric - top) / H) * 100).toFixed(1)}% dell'altezza)`);
console.log(`  margine nel ritaglio quadrato centrale (630×630): ${Math.round(left - (W - H) / 2)}px per lato`);
