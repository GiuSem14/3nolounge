# Immagini — pipeline di ottimizzazione

Come trasformare i master pesanti dello shooting (JPEG 5–8 MB dal Drive) in WebP web
ottimizzati da committare. Un solo sorgente per immagine: la resa responsive e i formati
moderni li genera poi **`next/image`** a runtime.

---

## In breve

```bash
# 1. Metti i master (dal Drive) nella cartella di input, organizzati per sezione:
images-src/<sezione>/<nome-descrittivo>.jpg

# 2. Lancia la pipeline:
pnpm images:optimize

# 3. Output ottimizzati (già committabili):
public/images/<sezione>/3no-<sezione>-<nome>.webp
```

---

## Cartella di input (gitignorata)

I master vanno in `images-src/<sezione>/`, nella root del repo. Questa cartella è **ignorata da git**
(`images-src/` nel `.gitignore`): i master NON entrano mai nel repo, restano sul Drive. Nel
repo va solo l'output ottimizzato in `public/images/`.

Le sezioni sono le sottocartelle; quelle di 3No sono `chef`, `cocktail`, `menu`, `sala`,
`story` e `venue` (l'elenco completo dei preset è in `scripts/optimize-images.mjs`). Una sezione non prevista usa comunque la larghezza "contenuto" (con un
avviso a schermo).

Esempio:

```
images-src/
├── chef/
│   └── niccolo-esterno.jpg
└── sala/
    └── terrazza-tramonto.jpg
```

## Output

Nome derivato dallo **slug del master** (stabile tra i run e descrittivo, meglio per la SEO):

```
public/images/chef/3no-chef-niccolo-esterno.webp
public/images/sala/3no-sala-terrazza-tramonto.webp
```

I master con nome generico da fotocamera (`IMG_1234`, `DSC0001`, …) ricevono invece un
numero progressivo di ripiego (`3no-sala-01.webp`). **Consiglio:** dai ai master
nomi descrittivi prima di lanciare la pipeline — nomi stabili significano riferimenti stabili
nel config e nei componenti.

## Cosa fa, per ogni immagine

1. **Auto-orientamento** dall'EXIF (`.rotate()`) prima di rimuovere i metadati (niente foto
   ruotate).
2. **Resize** alla larghezza max della sezione — solo rimpicciolimento, mai ingrandimento:

   | Ruolo | Sezioni | Larghezza max | Qualità WebP |
   | --- | --- | --- | --- |
   | hero | `hero` | 1600px | 70 |
   | contenuto | `storia`, `cantina`, `eventi`, `chef`, `kitchen`, `menu`, `story`, `venue`, `sala` | 1400px | 75 |
   | gallery | `gallery`, `cocktail` | 900px | 75 |
   | fallback | qualunque sezione non elencata | 1400px | 75 (+ warning a schermo) |

3. **WebP** alla qualità del preset, con EXIF rimosso (default di sharp).

I valori (larghezze e qualità) sono in cima a `scripts/optimize-images.mjs`, facili da
ritoccare. **Questa tabella va tenuta allineata a quelle costanti**: fino a settembre 2026
dichiarava 2560/1800/1000px e qualità 80 — numeri che il codice non ha mai prodotto, e che
facevano credere di avere master molto più grandi di quelli reali.

> **Il nome del master NON deve contenere il prefisso.** Lo script antepone da sé
> `<app>-<sezione>-` allo slug del nome file: un master chiamato `3no-sala-terrazza.jpg`
> produce `3no-sala-3no-sala-terrazza.webp`. Il master si chiama `terrazza.jpg`.

## Icone e immagine per i social (script separati)

Oltre a `images:optimize` ci sono due generatori, con i percorsi scritti dentro. Si
lanciano a mano quando cambia il logo:

| Comando | Sorgente | Scrive |
| --- | --- | --- |
| `pnpm icons` | `brand/3no-logo-oro.png` | `app/favicon.ico`, `public/icon-192.png`, `public/icon-512.png`, `public/apple-touch-icon.png` |
| `pnpm og` | `brand/3no-logo-oro.png` | `public/images/og/3no-og.png` (1200×630) |

Il sorgente sta in `brand/`: **tracciata** da git, perché chi clona deve poter
rigenerare le icone, e **fuori da `public/`**, perché non sono asset del sito e lì chiunque li
scaricherebbe dall'URL. Non vanno in `images-src/`, che è ignorata: sparirebbero dal repo.

**Sovrascrivono file committati**: dopo averli lanciati controlla il diff prima di
committare. Le scelte di composizione — perché a 16px l'icona di 3No usa il solo «3»,
perché l'OG è un fondo pieno e non una foto ritagliata — sono spiegate in testa a
ciascuno script.

## Usare l'immagine nel codice

Le immagini si referenziano per **path stringa** nel config del ristorante
(`lib/restaurant-config.ts`) e arrivano a `next/image`. Esempio:

```ts
src: '/images/chef/3no-chef-niccolo-esterno.webp'
```

## Note

- Rilanciare `pnpm images:optimize` **rigenera** gli output esistenti (sovrascrive): è
  idempotente. Due master che producono lo stesso slug non si sovrascrivono a vicenda (il
  secondo prende un suffisso `-2`).
- Nessuna dipendenza a pagamento: usa **sharp** (free, già nell'ecosistema Next).
