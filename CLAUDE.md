# 3No — contesto per chi lavora sul codice

Se qualcosa qui non torna col codice, **credi al codice** e correggi questo file.

## Il sito

|               | 3No                                                                         |
| ------------- | --------------------------------------------------------------------------- |
| Dominio       | https://3nolounge.it (primario) · 3nolounge.com → redirect                  |
| In produzione | dal 16 settembre 2026 (`3e863c6` nel monorepo, «il sito apre»)              |
| Dove          | Donnalucata (RG), Via Luigi Pirandello 47, dentro lo Zafran Boutique Hotel  |
| Cucina        | Niccolò Treno                                                               |
| Rotte         | `/it` `/en`, `/privacy`, `/cookie-policy`, `/qr`, `/qr/en`, `/qr/vcard`     |
| Tema          | uno solo, in `app/globals.css`                                              |
| Font          | Hanken Grotesk                                                              |
| Prenotazione  | `components/reservation/ReservationModal.tsx` → WhatsApp, più telefono; si apre anche dalla `/qr` |

Il nome si scrive **Niccolò**, con due c: è la grafia di tutto ciò che va a schermo.

Le persone di riferimento lato cliente **non sono verificabili nel codice**: **Damiano**
segue le decisioni operative ed è lui che conferma orari, prezzi e dati; **Niccolò** è in
cucina. I commenti ⚠️ nel codice che aspettano una conferma nominano quindi Damiano.

Nel sito **non** esistono: sezione Cantina con flag «acquistabile», sezione Eventi,
newsletter, e-commerce. Non sono installati Framer Motion, GSAP, Lenis, Sanity, Payload né
Resend.

## Da dove viene questo repo

Fino al 29 novembre 2026 il sito era `apps/3no` del monorepo `ristoranti-treno`, insieme ad
Al Fogher, con componenti in comune nel pacchetto `packages/ui`. Quel giorno i due siti sono
stati separati: ognuno ha il suo repo e **non condividono più niente**.

- La storia dei commit del sito è stata portata qui con `git filter-repo`, compresi i commit
  di quando la cartella si chiamava `apps/donnalucata`. Gli hash sono diversi da quelli del
  monorepo; i messaggi sono gli stessi. Il monorepo resta su GitHub, archiviato.
- `packages/ui` è diventato `ui/` (vedi `ui/README.md`); i CSS di `packages/config-tailwind`
  sono `app/tailwind-shared.css` e `app/animations.css`; le configurazioni TypeScript
  condivise sono confluite in `tsconfig.json`.
- **Molti commenti parlano ancora di `@repo/ui`, `packages/ui`, "componente condiviso" o di
  Al Fogher.** Raccontano perché il codice è fatto così quando era condiviso; non descrivono
  vincoli di oggi. Quando tocchi un file, aggiorna i commenti del codice che cambi.

## Cose specifiche

- `/qr` è la pagina dei codici QR sui tavoli: sta **fuori** da `[locale]` (ha un suo root
  layout, `app/qr/[[...lang]]/layout.tsx`), è in italiano su `/qr` e in inglese su `/qr/en`
  (dizionario in `lib/qr-lang.ts`, etichette dei bottoni in `lib/qr-links.ts`), e si
  dichiara `noindex`. Il selettore di lingua scrive `NEXT_LOCALE` (cookie di sessione, già
  dichiarato nella cookie policy). Il suo URL è stampato su carta: **non va spostato**.
- La `/qr` ha un suo foglio di stile, `app/qr/qr.css`, che **esclude** `ui/` dalla
  scansione di Tailwind (`@source not '../../ui'`): la pagina non usa quei componenti.
- **Il "Prenota" della `/qr` apre lo stesso modulo del sito**: `ReservationModal.tsx` è
  montato anche lì. Il componente NON legge l'i18n: riceve i testi in `labels` — sul sito
  glieli passa `ReservationModalI18n`, sulla `/qr` la pagina server con `getTranslations`,
  quindi i testi restano una copia sola in `messages/*.json`. Il bottone resta un `tel:` con
  `data-reserve`: con JavaScript apre il modulo, senza JavaScript chiama.
- **Orari** (Damiano): pranzo venerdì, sabato e domenica 10:00–17:30, da lunedì a giovedì
  chiuso; **la sera solo su prenotazione**, negli stessi tre giorni, dalle 19:30
  (`EVENING_OPENS`) con la cucina che chiude alle 22:00 (`EVENING_KITCHEN_CLOSES`, dal 4
  dicembre 2026), da prenotare entro le 17:30 dello stesso giorno
  (`EVENING_BOOKING_DEADLINE`). `hours` del config contiene SOLO il pranzo, perché è la
  fonte del JSON-LD e deve combaciare con la scheda Google, dove la sera non è fra gli
  orari. La sera sta in `eveningByReservation` (stesso file), che leggono solo il modulo di
  prenotazione e la nota della scheda QUANDO. Il modulo applica la scadenza
  (`sameDayCutoff`, ora di Europe/Rome): per oggi non propone gli orari già passati né, dopo
  le 17:30, quelli della sera; per una data passata nessuno.
- **Festivi e giorni speciali**: «venerdì, sabato, domenica e tutti i festivi». I giorni
  fuori dalla settimana tipo stanno in `specialDays` (`lib/restaurant-config.ts`): 8
  dicembre e 6 gennaio come un giorno del fine settimana, 31 dicembre solo la sera (cena di
  Capodanno). Li legge solo il modulo (`bookingByDate`, da `buildBookingByDate`), dove
  vincono sul giorno della settimana; sulla scheda Google vanno messi come orari speciali.
- **`/#prenota` apre il modulo** anche arrivando da fuori (bio Instagram, WhatsApp):
  `ReservationModal` legge l'ancora al caricamento e su `hashchange`, poi la toglie dall'URL
  con `replaceState`.
- **Gli orari del modulo sono derivati da `hours` + `eveningByReservation`**, non scritti a
  mano: `lib/booking-slots.ts`. Due valori ⚠️ **da confermare con Damiano**: il passo di 30
  minuti e l'ultima prenotazione 60 minuti prima della chiusura (la sera la chiusura è la
  cucina, 22:00). Con gli orari di oggi: 18 orari nei giorni di apertura, 10:00–16:30 e
  19:30–21:00.
- `/anteprima` risponde 404 in produzione (`notFound()` quando
  `VERCEL_ENV === 'production'`) e funziona nei deploy di anteprima.
- Le carte — cibo (`lib/food-menu.ts`), cocktail (`lib/cocktail-menu.ts`), vini
  (`lib/wine-list.ts`) — sono moduli di dati senza import. La carta cibo di oggi è quella
  d'inverno (lavagna, dicembre 2026), senza dolci e senza allergeni; in testa c'è il
  **menù delle feste** (Natale, pranzo del 25/12; Capodanno, cena del 31/12), ⚠️ da togliere
  dopo il 1° gennaio 2027 insieme al 31/12 di `specialDays`.
- **Due domande aperte al cliente sulla carta dei vini**, scritte in testa a
  `lib/wine-list.ts`: due rosati fuori sezione, e il produttore scritto «Muruassicu» e
  «Muruasiccu». Non si risolvono indovinando.
- Il blocco `story` del config è una riserva: la sezione è stata tolta dalla home il 25
  luglio 2026 e oggi nessun codice lo legge. Resta per riuso, per scelta.

## Come si pubblica

- Progetto Vercel: `ristoranti-treno-3no` (team `giusem14s-projects`). **Push su `main` =
  produzione.**
- **Anteprima**: `git push origin main:anteprima --force-with-lease`. Il ramo `anteprima`
  produce un deploy di preview.
- Il build lo descrive `vercel.json`: install `pnpm install --frozen-lockfile`, build
  `pnpm build`, output `.next`, framework `nextjs`. Root Directory del progetto: la radice
  del repo.
- `NEXT_PUBLIC_SITE_URL` è obbligatoria in produzione: senza, `lib/site-url.ts` fa fallire
  il build. `VERCEL_ENV` decide indicizzazione, guard e `/anteprima`.
- **Dopo ogni push verifica sul dominio vero.** Per sapere se il deploy è pronto usa l'API
  di Vercel; per provare il sito, poche richieste o una navigazione.

## Le reti di sicurezza

**Guard di build.** `assertConfigReadyForProduction` (`ui/guard`) blocca il build di
produzione se il config del ristorante contiene ancora dei segnaposto. In più
`lib/config-checks.ts`, chiamato da `next.config.ts` solo quando
`VERCEL_ENV === 'production'` e `preLaunch` non è `true`: informativa privacy esistente,
carta vini verificata, prezzi della carta cibo verificati. `pnpm check-config` elenca le
stesse cose a mano.

**Flag di verifica**, tutti a posto oggi:

| Flag                                            | Dove                     | Valore  |
| ----------------------------------------------- | ------------------------ | ------- |
| `isDraft`, `preLaunch`                          | `lib/restaurant-config.ts` | `false` |
| `WINE_LIST_VERIFIED`                            | `lib/wine-list.ts`       | `true`  |
| `FOOD_MENU_PRICES_VERIFIED`                     | `lib/food-menu.ts`       | `true`  |
| `PRIVACY_POLICY_EXISTS`, `COOKIE_POLICY_EXISTS` | `lib/legal-pages.ts`     | `true`  |

Sono tipati `boolean` e non come letterali, di proposito. **Non si cambia un flag per far
passare un build**: sono la rete. Se un dato torna incerto, il flag torna `false`.

## Cosa non si tocca senza pensarci due volte

Queste cose, se sbagliate, **non rompono il build**: rompono il sito in produzione in
silenzio.

- **`isProductionDeploy`** in `lib/preview.ts`. Decide robots.txt e il meta robots: un
  errore mette il sito in `noindex` e Google lo toglie dall'indice. Dopo ogni modifica,
  controlla robots.txt sul dominio vero.
- **`/_next/` in `app/robots.ts`**: non va bloccato. Lì stanno CSS, JS e foto: bloccati (fino
  al 16 dicembre 2026), Google riceveva la pagina senza grafica e senza immagini.
- **I file in `public/video/`** restano 30 giorni in cache (`next.config.ts`): un video nuovo
  va caricato con un nome nuovo, o chi è già passato vede quello vecchio. Le tre compressioni
  e l'ordine sono spiegati dove si dichiarano (`components/HomeContent.tsx`, `sources`).
- **Il nome del cookie di consenso**: `3no-consenso-cookie`. Cambiarlo azzera la scelta di
  tutti i visitatori; e se il banner e il gate di Google Maps leggessero nomi diversi, la
  mappa non si caricherebbe più.
- **Gli asset in `public/`.** Alcuni percorsi si costruiscono a runtime
  (`components/header/Logo.tsx`): un file che sembra orfano può essere in uso. Prima di
  cancellare, cerca anche i frammenti del nome e i template `` `…${…}` ``.
- **I testi legali.** Privacy e cookie policy descrivono ciò che il sito fa davvero, e il
  committente li approva prima che vadano online. Qualunque modifica a cosa il sito
  raccoglie o carica va riportata nell'informativa. Date attuali: privacy 16 settembre
  2026, cookie policy 29 settembre 2026 (paragrafo sulla pagina QR corretto: ⚠️ **da far
  approvare al committente**).
- **Il campo `channels`** della config di prenotazione: lo legge `buildRestaurantJsonLd`
  per dichiarare `acceptsReservations` nei dati strutturati.

## Convenzioni che ci sono costate

**I colori li decidono i token** (`--color-*` e `--font-*` in `app/globals.css`). Per una
variante si ridefinisce il token su un contenitore (`data-band`), oppure si passa una
classe (`cn` usa tailwind-merge, quindi la classe passata vince su quella del componente).

**Gli allergeni non si deducono mai.** Si scrivono solo quelli dichiarati dal cliente, e un
campo vuoto significa «il cliente non ce l'ha detto», non «nessun allergene».

**I contrasti si misurano, non si stimano.** Sul browser, sull'elemento renderizzato, con
l'alpha composto sullo sfondo vero. Soglie: 4,5:1 per il testo, 3:1 per testo grande e per
il contorno dei controlli (WCAG 1.4.11).

**Un commento falso costa più di un commento assente.** Quando cambi il codice, cambia i
commenti che lo descrivono. Se non puoi verificare una cosa, scrivi che non è verificata.

**Non inventare le ragioni del cliente.** Se un dato o una scelta non ha una motivazione
scritta, si chiede: non se ne scrive una plausibile.

**Verifica prima di affermare, anche nei commenti.**

### Codice

- TypeScript strict, niente `any`. Import con l'alias `@/` (i componenti di base:
  `@/ui` e `@/ui/client`).
- Tutti i testi visibili stanno in `messages/it.json` ed `en.json`, con le chiavi allineate
  fra le due lingue. Unica eccezione: la `/qr`, che tiene le sue etichette in
  `lib/qr-links.ts` e `lib/qr-lang.ts`.
- **Non lanciare `pnpm format`**: il codice non è formattato con Prettier, e formattarlo
  tutto produrrebbe un diff non revisionabile. Formatta solo i file che tocchi, e controlla
  il diff.
- Prima di un commit: `pnpm check-config`, `pnpm check-tokens`, `pnpm typecheck`,
  `pnpm lint`, `pnpm build`. Gli stessi comandi girano su GitHub a ogni push
  (`.github/workflows/check.yml`): un ramo rosso non va su `main`.
- Il messaggio di commit si prepara in un file e si committa con `git commit -F
  commitfile.txt` (`commitfile.txt` è nel `.gitignore`).

## Lezioni pratiche sull'ambiente di sviluppo

- **pnpm gira tramite Corepack**: Smart App Control, attivo sulla macchina di sviluppo,
  blocca il pnpm standalone. Gli shim stanno in `%LOCALAPPDATA%\corepack-shims` (in Git
  Bash: `/c/Users/semin/AppData/Local/corepack-shims`). Se `pnpm` non si trova, la cartella
  è sparita: si ricrea con `mkdir -p` più `corepack enable --install-directory <cartella>
  pnpm` (successo il 29 novembre 2026).
- Nel Bash di Windows gli heredoc perdono i backslash: gli script con `\n` o `\\` vanno
  scritti su file.
- Non lanciare `next build` mentre `next dev` è acceso: condividono `.next` e il server di
  sviluppo si rompe.
- Per le rotte statiche misura il build, non il dev server, che può servire una versione
  vecchia.
- Non interrogare il dominio in produzione con cicli di curl: fa scattare la protezione bot
  di Vercel.
- In un ambiente senza accesso a Google Fonts il build fallisce su `next/font`: per provarlo
  lo stesso si può usare `NEXT_FONT_GOOGLE_MOCKED_RESPONSES` con un modulo che restituisce
  un CSS finto (solo per verifiche locali, mai in CI o su Vercel).

## Documenti

- `README.md` — avvio, comandi, mappa delle cartelle.
- `ui/README.md` — i componenti di base e il contratto di tema.
- `docs/immagini.md` — pipeline delle foto, icone, immagini per i social.
