import type {RestaurantConfig, WeeklyHours} from '@/ui';

/*
 * Contratto dati per-ristorante di 3No (Donnalucata), e IN USO DA TUTTO IL
 * SITO: la home ci legge sezioni, ancore, orari, foto e recensioni, l'header e
 * il footer la navigazione e l'anagrafica, il modulo di prenotazione i numeri,
 * la /qr i link e la vCard i recapiti. Cambiare un campo qui si vede in tutti
 * quei posti insieme — che è il motivo per cui questo file esiste.
 *
 * (Qui c'era scritto «PREDISPOSTO MA NON MONTATO: nessun componente consuma
 * ancora questa config, e il modulo prenotazione resta non renderizzato». Era
 * vero quando il file è nato ed è diventato falso su ogni clausola, una alla
 * volta, senza che nessuno se ne accorgesse.)
 *
 * Fonte di verità unica: il blocco `reservation` è ri-esportato da
 * lib/reservation-config.ts (composizione RestaurantConfig ⊃ ReservationConfig).
 *
 * Set di sezioni diverso da Al Fogher: NIENTE `wines` (niente cantina),
 * NIENTE `foundedYear` (nuova apertura). Rispetto ad Al Fogher il profilo è
 * più marino e leggero.
 *
 * ⚠️ STATO DATI (in aggiornamento man mano che Niccolò conferma):
 *  ✓ VERIFICATI: nome visualizzato, indirizzo, telefono, EMAIL, WHATSAPP,
 *    Instagram, ORARI, POSIZIONE (`geo` + `map.placeId` + embed), FOTO dello
 *    shooting di luglio 2026, RECENSIONI reali dalla scheda Google (testi +
 *    `reviews.googleUrl`), DATI LEGALI, fascia di prezzo, CARTA CIBO (piatti e
 *    allergeni dall'11/09, prezzi dal 15/09 — vedi lib/food-menu.ts).
 *    Dal commit dell'informativa: anche le PAGINE LEGALI, /privacy e
 *    /cookie-policy, in italiano e in inglese (lib/legal-pages.ts).
 *    Dal commit della carta vini: anche la CARTA DEI VINI, fornita dal
 *    cliente e autorizzata (`WINE_LIST_VERIFIED` a true in lib/wine-list.ts).
 *    Restano due DOMANDE aperte su di essa — due rosati sotto bianchi e rossi,
 *    e il produttore scritto 'Muruassicu' e 'Muruasiccu' — annotate in testa a
 *    quel file. Non bloccano niente: vanno solo chieste, non indovinate.
 *  Nessun blocco aperto: `isDraft` e `preLaunch` sono false dal lancio del
 *  16/09/2026. Se un dato torna incerto, si rialza il flag che lo copre (vedi
 *  la tabella dei flag in CLAUDE.md) e la guard di build si riarma da sola.
 *
 * (Questo elenco elencava fra i mancanti anche l'INFORMATIVA PRIVACY, dandola
 * per «l'ultimo blocco vero». Lo era fino al commit 4bea210, che l'ha scritta:
 * ora i blocchi sono `isDraft` e la carta vini, e l'ultimo vero è la seconda.
 * Prima ancora diceva che mancavano email e WhatsApp e che «la home mostra una
 * bozza inventata» del menù — tre affermazioni diventate false una alla volta.
 * Questo elenco invecchia più in fretta del codice che descrive: se lo leggi e
 * non torna, credi al codice.)
 *
 * Con `preLaunch: true` il sito resta in holding (solo /qr, landing e pagine
 * legali): i dati non pronti NON sono esposti e la guard di build sospende il
 * blocco anti-placeholder. All'apertura, sbloccata la carta vini:
 * preLaunch: false + isDraft: false.
 */
export const restaurantConfig: RestaurantConfig = {
  // false dal lancio (16/09/2026): nessun segnaposto nel config. Tornare a true
  // riarma il blocco anti-placeholder di @repo/ui/guard sul build di produzione.
  isDraft: false,
  // false dal lancio (16/09/2026): sito completo. Con true il sito torna in
  // holding (solo /qr, landing "prossima apertura" e pagine legali).
  preLaunch: false,
  identity: {
    // Nome visualizzato confermato: '3No' (mai '3No Lounge' — 'lounge' vive
    // solo in dominio e handle Instagram, non nel brand a schermo).
    name: '3No',
    locality: 'Donnalucata'
    // Nessun foundedYear: nuova apertura.
  },
  // Fascia di prezzo per schema.org (`priceRange`): è il valore che Google
  // espone già sulla scheda di 3No. Dichiararlo qui allinea il JSON-LD a ciò
  // che il motore mostra, invece di lasciarlo dedurre.
  priceRange: '€40–50',
  /*
   * Ordine di rendering E di navigazione: HomeContent legge le ancore da qui
   * (anchorOf), non le scrive a mano. Niente `wines` (nessuna cantina) e niente
   * `events` (rimossa prima dell'apertura perché non c'era un calendario eventi
   * da mostrare — si rimette quando ci sarà davvero).
   *
   * `reserve` è fuori dalla nav: ha la sua CTA dedicata nell'header.
   * `reviews` è dichiarata qui pur essendo partita vuota — l'ancora ha così una
   * fonte unica come tutte le altre. Finché una sezione non ha contenuti né la
   * sezione né la voce di nav vengono rese: il filtro sta in lib/sections.ts.
   * (Il commento nominava anche `venue`: non è mai stata in questo elenco.)
   *
   * ANCORE IN ITALIANO, come in Al Fogher: sono lo slug che finisce negli URL
   * condivisi, e un sito italiano con '#story' accanto a '#contatti' si legge
   * come una svista. L'`id` inglese resta la chiave tecnica (coincide con il
   * namespace "Nav" dell'i18n e con RestaurantSectionId); l'`href` è la faccia
   * pubblica. Cambiarli qui li cambia ovunque: nav, footer, id in pagina e CTA
   * dell'hero passano tutti da anchorOf/domIdOf.
   */
  sections: [
    /*
     * ORDINE DELLA HOME, ed è questo l'elenco che lo decide: HomeContent rende
     * le sezioni in quest'ordine e la nav le elenca uguale.
     *
     * Le nostre creazioni → Presentazione + menù → La terrazza → Lo chef →
     * Cocktail → Recensioni → Contatti.
     *
     * "Le nostre creazioni" NON compare qui: è una vetrina ancorata a
     * '#creazioni' che HomeContent rende da sé, senza voce di nav. Qui vivono
     * solo le sezioni NAVIGABILI, nello stesso ordine in cui compaiono in
     * pagina — l'ordine di rendering completo (fasce chiare e scure incluse)
     * sta nel commento in cima a HomeContent.
     *
     * ⚠️ 'menu' È IN TESTA, e non è un refuso. La presentazione ("Il mare, in
     * tavola") e la carta erano due sezioni distinte e lontane; ora sono una
     * sola fascia, ancorata a '#menu' perché è lei a contenere il menù. La
     * vecchia ancora '#chisiamo' non era puntata da nessuno ed è sparita con
     * la separazione. Nessuna voce è stata rimossa da questo elenco: "Chi
     * siamo" non ne ha mai avuta una.
     *
     * Rimosse dalla home nella ristrutturazione: 'story' (mosaico "La cucina") e
     * 'venue' ("Il locale") — i loro dati/foto restano più sotto per riuso, e
     * 'sala' oggi racconta gli spazi meglio di 'venue'.
     */
    {id: 'menu', href: '#menu'},
    {id: 'sala', href: '#sala'},
    // 'chef' è identico nelle due lingue: nessuna traduzione da fare.
    {id: 'chef', href: '#chef'},
    {id: 'cocktail', href: '#cocktail'},
    {id: 'reviews', href: '#recensioni'},
    {id: 'contact', href: '#contatti'},
    // La striscia Prenotazioni è stata rimossa. L'ancora "Prenota" (header, hero,
    // Chi siamo) è un SENTINELLA '#prenota': non punta a una sezione in pagina,
    // ma il ReservationModalProvider (SiteChrome) intercetta i click sui link
    // `a[href="#prenota"]` e apre il form WhatsApp. Senza JS il click non fa nulla.
    {id: 'reserve', href: '#prenota', inNav: false}
  ],
  social: {
    // Handle Instagram reale ('lounge' vive qui e nel dominio, non nel brand a schermo).
    instagram: 'https://instagram.com/3no.lounge'
    // Niente Facebook: 3No non ha una pagina (confermato dal cliente il 29/09/2026).
  },
  /*
   * Orari REALI, comunicati da Damiano a novembre 2026 al posto del vecchio
   * turno serale tutti i giorni (17:30–01:00): PRANZO venerdì, sabato e
   * domenica 10:00–17:30; da lunedì a giovedì chiuso.
   *
   * Qui stanno SOLO le fasce in cui si entra senza prenotare, perché questo
   * campo è la fonte di `openingHoursSpecification` nel JSON-LD e deve dire la
   * stessa cosa della scheda Google, dove la sera NON è fra gli orari (Google
   * la mostrerebbe "Aperto" e la gente arriverebbe senza prenotazione). La
   * sera solo su prenotazione sta in `eveningByReservation`, qui sotto.
   *
   * Giorno assente = chiuso: i Contatti scrivono "Chiuso", il modulo dice
   * `closedDay`.
   */
  hours: {
    friday: [{service: 'lunch', opens: '10:00', closes: '17:30'}],
    saturday: [{service: 'lunch', opens: '10:00', closes: '17:30'}],
    sunday: [{service: 'lunch', opens: '10:00', closes: '17:30'}]
  },
  address: {
    // Indirizzo reale: dentro lo Zafran Boutique Hotel a Donnalucata (RG).
    street: 'Via Luigi Pirandello 47 — Zafran Boutique Hotel',
    postalCode: '97018',
    locality: 'Donnalucata',
    region: 'RG',
    country: 'IT'
  },
  /*
   * Coordinate REALI di 3No. FONTE UNICA della posizione: da qui derivano sia
   * `geo` nel JSON-LD sia il link "come arrivare" (`buildDirectionsUrl`).
   * Stessa forma di Al Fogher dopo il fix 6239020 — vedi il commento di `map`.
   */
  geo: {latitude: 36.762989, longitude: 14.634855},
  map: {
    /*
     * Place ID della scheda Google di 3No. QUI STA IL FIX: senza di esso il
     * link "come arrivare" apriva la PESCHERIA CONTI & FIGLI invece del
     * ristorante. In quel punto del lungomare Google ha tre schede a pochi
     * metri l'una dall'altra — 3No, Zafran Boutique Hotel e la pescheria — e
     * le sole coordinate non bastano a scegliere: Maps aggancia la scheda più
     * vicina al pin, che non era la nostra. Solo il placeId disambigua.
     *
     * Il link precedente era uno share `maps.app.goo.gl/A9RQob6hk484S1oWA`
     * scritto a mano nel config e RICOPIATO in lib/qr-links.ts: due copie di
     * un dato già sbagliato in partenza. Ora non c'è più `directionsUrl`
     * esplicito — `buildDirectionsUrl(config)` costruisce il link da `geo` +
     * `placeId`, e chi lo vuole (HomeContent, /qr) chiama quella funzione.
     *
     * ⚠️ VERIFICATO IL 30/08/2026. Google raccomanda di RIVERIFICARE i Place ID
     * almeno una volta ogni 12 mesi: possono cambiare se la scheda viene
     * unita, spostata o ricreata. Prossimo controllo: entro il 30/08/2027.
     */
    placeId: 'ChIJcWEH4MK_ERMRf_rHCYWR2GY',
    // Embed reale della mappa: pin corretto su "3No" a Donnalucata. Reso solo
    // se inizia per https:// (controllo in HomeContent), così un placeholder
    // non produce mai un iframe rotto.
    embedUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3196.3201670648054!2d14.632307475643431!3d36.76288607225787!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1311bfc2e0076171%3A0x66d8918509c7fa7f!2s3No!5e0!3m2!1sit!2sit!4v1784883698563!5m2!1sit!2sit'
  },
  /*
   * Foto REALI dello shooting di luglio 2026, già ottimizzate. I master vivono
   * in images-src/<sezione>/ (gitignorati) e `pnpm images:optimize` li scrive
   * qui sotto come `/images/<sezione>/3no-<sezione>-<slug>.webp`: il prefisso
   * lo aggiunge la pipeline, non si scrive a mano.
   *
   * La cartella dei master DEVE chiamarsi come la sezione, perché il nome
   * finisce nel filename: rinominarla e rilanciare la pipeline produce file
   * nuovi, e i vecchi vanno cancellati (non si rinominano da soli).
   *
   * Gli alt NON stanno qui: vivono nell'i18n, agganciati per `id`
   * (Chef.images.<id>.alt, Story.gallery.<id>.alt, ecc.).
   */
  assets: {
    /*
     * Hero: crudo di salmone con caviale, sul ghiaccio.
     *
     * ⚠️ È UNA FOTO DELLA CARTELLA `menu`, ed è la stessa che sta nel mosaico
     * "Le nostre creazioni" (`menu.gallery` → `crudo-salmone-caviale`). Non è
     * una svista: la cartella `public/images/hero` è stata cancellata insieme
     * al suo unico file, e questa è la sostituta scelta.
     *
     * DOVE FINISCE, e perché la doppia comparsa non si vede:
     *  - `image` del JSON-LD (app/[locale]/layout.tsx), che non è visuale;
     *  - RIPIEGO dell'hero (HeroVideoMedia → `poster`), che compare SOLO nei
     *    due casi in cui il video non arriva mai: `prefers-reduced-motion` e
     *    video fallito. Nel caso normale l'hero non mostra nessuna immagine.
     * Quindi la stessa foto due volte nella stessa pagina capita solo in quei
     * due casi — non nella visita ordinaria.
     *
     * NB: `openGraph.images` NON passa di qui (usa /images/og/3no-og.png).
     */
    heroImage: '/images/menu/3no-menu-crudo-salmone-caviale.webp',
    // Richiesta dal tipo RestaurantAssets ma NON letta da 3No: la sezione
    // "La cucina" prende le sue foto da `story.feature`/`story.strip`. Puntata
    // alla verticale della sezione per non lasciare un percorso inesistente.
    storyImage: '/images/story/3no-story-piatto-salmone-cucina.webp',
    // Non usata da 3No (nessuna sezione "famiglia"), ma richiesta dal tipo
    // RestaurantAssets. Nessun componente la legge: puntata alla stessa foto
    // della storia per non lasciare un percorso inesistente nel config.
    familyImage: '/images/story/3no-story-piatto-salmone-cucina.webp',
    /*
     * Carosello "Lo chef" — 12 scatti dello shooting del 7 agosto 2026, in
     * ordine di racconto: la cucina prima, il servizio serale in fondo.
     *
     * (Qui sopra stava un secondo commento che descriveva un carosello di TRE
     * scatti di luglio, coi codici di scatto _C6A8141/_C6A7649/_C6A8016. Era
     * rimasto da una versione precedente e descriveva un elenco che non esiste
     * più: due commenti sullo stesso array che dicevano cose diverse.)
     *
     * ⚠️ NON ci sono più i tre scatti di luglio (mani-lime-prezzemolo,
     * niccolo-impiatta-salmone, niccolo-pomodorini). NESSUNO DEI TRE è usato
     * da qualche altra parte: "La cucina" (`story.gallery`) prende le sue foto
     * da public/images/story, non da qui. Due dei .webp restano in
     * public/images/chef come riserva — `niccolo-pomodorini` e
     * `niccolo-impiatta-salmone` — mentre di `mani-lime-prezzemolo` il file
     * non c'è più.
     *
     * (Il vecchio testo diceva che due li usava ancora "La cucina" e rimandava
     * a "la nota in fondo al file": entrambe false, e la nota non è mai
     * esistita. Verificato scandagliando tutti i riferimenti.)
     */
    chefImages: [
      // In cucina: preparazione e impiattamento.
      // `niccolo` apre il carosello: è la prima che si vede, e il carosello
      // parte sempre dall'indice 0.
      {id: 'niccolo', src: '/images/chef/3no-chef-niccolo.webp'},
      {id: 'pentola-acciaio', src: '/images/chef/3no-chef-pentola-acciaio.webp'},
      {id: 'niccolo-dettagli', src: '/images/chef/3no-chef-niccolo-dettagli.webp'},
      {id: 'impiatta-salmone-alto', src: '/images/chef/3no-chef-impiatta-salmone-alto.webp'},
      {id: 'impiatta-salsa', src: '/images/chef/3no-chef-impiatta-salsa.webp'},
      {id: 'impiatta-bottiglie', src: '/images/chef/3no-chef-impiatta-bottiglie.webp'},
      {id: 'impiatta-bottiglie-2', src: '/images/chef/3no-chef-impiatta-bottiglie-2.webp'},
      {id: 'niccolo-impiattamento', src: '/images/chef/3no-chef-niccolo-impiattamento.webp'},
      // Fuori dalla cucina e in sala, di sera.
      {id: 'controluce', src: '/images/chef/3no-chef-controluce.webp'},
      {id: 'niccolo-esterno', src: '/images/chef/3no-chef-niccolo-esterno.webp'},
      {id: 'servizio-sera-tavolo', src: '/images/chef/3no-chef-servizio-sera-tavolo.webp'},
      {id: 'servizio-sera-finitura', src: '/images/chef/3no-chef-servizio-sera-finitura.webp'}
    ]
    /*
     * NIENTE `storyImages`: la sezione "La cucina" è un mosaico, e le sue foto
     * vivono in `story.gallery` qui sotto (dove ognuna dichiara la propria
     * cella). Tenere anche la lista del carosello significherebbe due elenchi
     * della stessa cosa, destinati a divergere.
     */
  },
  /*
   * Menù. `gallery` = vetrina fotografica della home, ora POPOLATA: i quattro
   * piatti fotografati sugli scogli. La sezione si accende da sola (il gate è
   * in lib/sections.ts). Gli alt vivono nell'i18n → Menu.gallery.<id>.alt.
   *
   * ⚠️ `courses` resta VUOTO, ma NON perché la carta non esista: da settembre
   * 2026 c'è, ed è reale. Vive in lib/food-menu.ts e non qui perché `MenuDish`
   * di @repo/ui è `{id, price, image?}` e non ha un campo ALLERGENI: metterla
   * in questo campo vorrebbe dire buttarli via o tenere lo stesso piatto in due
   * file. Il perché per esteso sta in cima a quel file.
   *
   * Di conseguenza `isSample` qui non serve e non servirebbe: il flag che
   * blocca il go-live è `FOOD_MENU_PRICES_VERIFIED`, in food-menu.ts, e guarda
   * la cosa giusta — i PREZZI, che vengono da una foto del 27/08 e non sono
   * confermati. Piatti e allergeni invece lo sono, dall'11/09.
   *
   * `gallery` e la carta restano due liste distinte di proposito: la vetrina è
   * un assaggio visivo, il menù è il documento.
   *
   * Quando ci sarà un menù vero, 3No può seguire Al Fogher: pagina dedicata con
   * `sections: [{id: 'menu', href: '/menu'}]` invece dell'ancora '#menu'.
   */
  menu: {
    courses: [],
    /*
     * Vetrina "Le nostre creazioni": DODICI piatti a mosaico. Gli alt vivono
     * nell'i18n → Menu.gallery.<id>.alt.
     *
     * Da nove a dodici: aggiunti quattro scatti dello shooting di agosto
     * (crudo-salmone-caviale, crudo-agrumi, spaghetti-pomodoro, tiramisu) e
     * TOLTO `gamberi-rossi-acqua`, che era lo stesso scatto dell'hero di
     * allora: la stessa foto due volte nella stessa pagina si legge come una
     * svista, non come un richiamo. Il .webp resta in public/images/menu come
     * riserva, non è più referenziato da qui.
     *
     * ⚠️ QUELL'HERO NON C'È PIÙ. La foto dei gamberi è stata cancellata con
     * tutta la cartella public/images/hero, e `assets.heroImage` punta ora a
     * `crudo-salmone-caviale`, cioè a una foto DI QUESTO ELENCO. La regola di
     * sopra non è stata abbandonata: quella foto nell'hero compare solo nei due
     * casi di ripiego (movimento ridotto, video fallito), mai nella visita
     * ordinaria — vedi il commento su `heroImage`.
     *
     * Dodici e non tredici perché il mosaico è a 2 colonne su mobile e 3 da sm:
     * dodici chiude entrambe le griglie senza lasciare una colonna corta.
     */
    gallery: [
      {id: 'alici-limone', image: '/images/menu/3no-menu-alici-limone.webp'},
      {id: 'zuppa-legumi', image: '/images/menu/3no-menu-zuppa-legumi.webp'},
      {id: 'nigiri-gambero', image: '/images/menu/3no-menu-nigiri-gambero.webp'},
      {id: 'primo-pomodoro', image: '/images/menu/3no-menu-primo-pomodoro.webp'},
      {id: 'salmone-marinato', image: '/images/menu/3no-menu-salmone-marinato.webp'},
      {id: 'crudo-salmone-caviale', image: '/images/menu/3no-menu-crudo-salmone-caviale.webp'},
      {id: 'pesce-pomodorini-padella', image: '/images/menu/3no-menu-pesce-pomodorini-padella.webp'},
      {id: 'nigiri-gambero-tramonto', image: '/images/menu/3no-menu-nigiri-gambero-tramonto.webp'},
      {id: 'crudo-agrumi', image: '/images/menu/3no-menu-crudo-agrumi.webp'},
      {id: 'primo-pomodoro-forchetta', image: '/images/menu/3no-menu-primo-pomodoro-forchetta.webp'},
      {id: 'spaghetti-pomodoro', image: '/images/menu/3no-menu-spaghetti-pomodoro.webp'},
      {id: 'tiramisu', image: '/images/menu/3no-menu-tiramisu.webp'}
    ]
  },
  /*
   * ⚠️ 3No UNA CARTA DEI VINI CE L'HA — da settembre 2026, in lib/wine-list.ts:
   * tre sezioni e sedici etichette. Qui sopra c'era scritto "3No NON ha
   * cantina", e non è più vero.
   *
   * `labelCount` resta però 0, e NON è una svista né un placeholder da
   * riempire. `CellarStat` è il numero dello STATEMENT BLOCK della cantina di
   * Al Fogher ("450 etichette"), cioè un vanto sulla dimensione della cantina.
   * Metterci 16 direbbe due cose false in una: che 3No fa quel vanto (lo
   * statement block non è reso da nessuna parte, in 3No) e che la cantina è di
   * sedici etichette — mentre la carta stessa dice che in sala ce ne sono
   * altre. Un numero che non possiamo sostenere è peggio di nessun numero.
   *
   * Il campo esiste solo perché `CellarStat` è richiesto da `RestaurantConfig`.
   * Se un giorno servirà il conteggio vero, lo dà il cliente: non si conta la
   * lista qui accanto, che è parziale per sua ammissione.
   *
   * NB: la sezione `wines` continua a non stare in `sections` — la carta vini
   * non è una sezione navigabile della home, è un pannello dentro un'altra
   * sezione. Vedi il commento in cima a wine-list.ts.
   */
  cellar: {labelCount: 0},
  /*
   * ⚠️ DATI CHE NESSUNO LEGGE. La sezione è stata tolta dalla home il 25 luglio
   * (09ba0ec) e `MosaicSplitSection`, l'unico componente che leggeva `story`, è
   * stato rimosso a settembre 2026. Il blocco resta per riuso, come deciso allora.
   *
   * Sezione "La cucina" (#storia) — MOSAICO affiancato a una colonna breve
   * (era MosaicSplitSection). È la scelta che distingue 3No da Al Fogher: là le due
   * sezioni narrative sono entrambe testo-a-un-lato / foto-all'altro e in fila
   * si somigliano. Qui la seconda ribalta la proporzione — comandano le
   * immagini, il testo è una didascalia stretta.
   *
   * I CONTI DELLA GRIGLIA (3 colonne, dentro 3/5 di gabbia):
   * tall (1 col × 2 righe = 2 unità) + wide (2 × 1 = 2) + 2 normal (1+1)
   * = 6 = 3×2 esatto, nessuna cella vuota. Disposizione risultante: la verticale
   * a sinistra occupa entrambe le righe, la larga in alto a destra, le due
   * piccole sotto. Cambiando numero di foto vanno rifatti i conti (multipli di 3).
   *
   * ASSEGNAZIONI (verificate simulando i ritagli, non a occhio):
   *  - 'tall' → piatto-salmone-cucina: è più stretta che alta, quindi taglia in
   *    orizzontale e conserva TUTTA l'altezza (100%). Ci va la foto verticale
   *    nativa, il piatto finito come eroe.
   *  - 'wide' (2,2:1, la cella delicata: ne resta il 39%) → pesce-lime-mortaio:
   *    ha due poli distesi in fascia — il mortaio con le mani a destra, la teglia
   *    col pesce a sinistra — e il taglio panoramico lavora a favore. Un soggetto
   *    verticale lì si perderebbe.
   *  - le due 'normal' (quasi quadrate, tengono l'81%) → formaggio-tagliere e
   *    triglie-tagliere: comode, il soggetto resta al centro.
   * Al 50% nessuna cella taglia il soggetto, quindi nessun `focus`.
   *
   * Alt in messages/*.json → Story.gallery.<id>.alt.
   */
  story: {
    gallery: [
      {
        id: 'piatto-salmone-cucina',
        image: '/images/story/3no-story-piatto-salmone-cucina.webp',
        mosaic: {slot: 'tall'}
      },
      {
        id: 'pesce-lime-mortaio',
        image: '/images/story/3no-story-pesce-lime-mortaio.webp',
        mosaic: {slot: 'wide'}
      },
      {
        id: 'formaggio-tagliere',
        image: '/images/story/3no-story-formaggio-tagliere.webp',
        mosaic: {slot: 'normal'}
      },
      {
        id: 'triglie-tagliere',
        image: '/images/story/3no-story-triglie-tagliere.webp',
        mosaic: {slot: 'normal'}
      }
    ]
  },
  /*
   * Sezione "La sala" (#sala) — la stessa sala di giorno e di sera.
   *
   * `moment` NON è una didascalia: è il dato che decide la COMPOSIZIONE.
   * SalaSection raggruppa 'day' nelle due colonne di sinistra e 'evening' in
   * quelle di destra, con le colonne interne alzate a fare da cerniera fra le
   * due luci. Cambiare `moment` su una foto la sposta di lato.
   *
   * CINQUE E CINQUE, ed è un vincolo del layout: la sezione spezza ogni gruppo
   * in 2 + 3 foto. Con un gruppo di quattro o di sei le colonne si sbilanciano
   * e la cerniera non torna. Aggiungendo foto vanno aggiunte a coppie, una per
   * gruppo.
   *
   * ⚠️ Le cinque foto della SERA non vengono tutte dalla cartella Sala/ della
   * consegna: quella cartella è quasi interamente diurna. Quattro arrivano da
   * Esterno/ e una (interno-menu) è l'unico scatto d'interni dell'intero
   * shooting. Non è un errore di catalogazione: è l'unico modo di avere un
   * gruppo sera vero.
   *
   * Alt nell'i18n → Sala.gallery.<id>.alt.
   */
  sala: {
    gallery: [
      // GIORNO — dall'apparecchiatura alla vista.
      {id: 'esterno-vista-mare', image: '/images/sala/3no-sala-esterno-vista-mare.webp', moment: 'day'},
      {id: 'esterno-cameriere', image: '/images/sala/3no-sala-esterno-cameriere.webp', moment: 'day'},
      {id: 'esterno-tavoli', image: '/images/sala/3no-sala-esterno-tavoli.webp', moment: 'day'},
      {id: 'esterno-divani', image: '/images/sala/3no-sala-esterno-divani.webp', moment: 'day'},
      {id: 'esterno', image: '/images/sala/3no-sala-esterno.webp', moment: 'day'},
      // SERA — dai tavoli illuminati alla facciata.
      {id: 'esterno-notte-ingresso', image: '/images/sala/3no-sala-esterno-notte-ingresso.webp', moment: 'evening'},
      {id: 'interno-menu', image: '/images/sala/3no-sala-interno-menu.webp', moment: 'evening'},
      {id: 'esterno-notte-1', image: '/images/sala/3no-sala-esterno-notte-1.webp', moment: 'evening'},
      {id: 'sera-tavoli-turchese', image: '/images/sala/3no-sala-sera-tavoli-turchese.webp', moment: 'evening'},
      {id: 'esterno-notte', image: '/images/sala/3no-sala-esterno-notte.webp', moment: 'evening'}
    ]
  },
  /*
   * Sezione "Cocktail" (#cocktail) — ritratti del barman a sinistra, drink a
   * destra.
   *
   * Due elenchi separati perché sono due forme diverse: i `portraits` scorrono
   * nel tempo (carosello), i `drinks` stanno insieme nello spazio (griglia).
   *
   * ⚠️ I drink sono NOVE perché la griglia è 3×3. Se un domani la griglia viene
   * sostituita — è pensata per esserlo, vive in un componente a sé
   * (components/CocktailGrid.tsx) iniettato come slot — questo vincolo cade e
   * il numero lo detta la resa nuova.
   *
   * I .webp di questa sezione sono a 900px (preset `cocktail` in
   * scripts/optimize-images.mjs), non 1400: in una griglia a tre colonne non se
   * ne vedono di più.
   *
   * Alt nell'i18n → Cocktail.portraits.<id>.alt e Cocktail.drinks.<id>.alt.
   */
  cocktail: {
    portraits: [
      {id: 'barman-ritratto', src: '/images/cocktail/3no-cocktail-barman-ritratto.webp'},
      {id: 'barman-shaker', src: '/images/cocktail/3no-cocktail-barman-shaker.webp'},
      {id: 'barman-versa-mojito', src: '/images/cocktail/3no-cocktail-barman-versa-mojito.webp'},
      {id: 'barman-guarnisce-mojito', src: '/images/cocktail/3no-cocktail-barman-guarnisce-mojito.webp'},
      {id: 'barman-guarnisce-tumbler', src: '/images/cocktail/3no-cocktail-barman-guarnisce-tumbler.webp'},
      {id: 'barman-bancone', src: '/images/cocktail/3no-cocktail-barman-bancone.webp'}
    ],
    drinks: [
      {id: 'guarnizione-menta', image: '/images/cocktail/3no-cocktail-guarnizione-menta.webp'},
      {id: 'coppa-menta-ghiaccio', image: '/images/cocktail/3no-cocktail-coppa-menta-ghiaccio.webp'},
      {id: 'spritz-e-analcolico', image: '/images/cocktail/3no-cocktail-spritz-e-analcolico.webp'},
      {id: 'cola-versata', image: '/images/cocktail/3no-cocktail-cola-versata.webp'},
      {id: 'cola-versata-chiaro', image: '/images/cocktail/3no-cocktail-cola-versata-chiaro.webp'},
      {id: 'due-calici-in-mano', image: '/images/cocktail/3no-cocktail-due-calici-in-mano.webp'},
      {id: 'martini-crema-versata', image: '/images/cocktail/3no-cocktail-martini-crema-versata.webp'},
      {id: 'espresso-martini-scuro', image: '/images/cocktail/3no-cocktail-espresso-martini-scuro.webp'},
      {id: 'espresso-martini-chiaro', image: '/images/cocktail/3no-cocktail-espresso-martini-chiaro.webp'}
    ]
  },
  /*
   * Sezione "Il locale" (#locale) — mosaico degli spazi. Ora POPOLATA: la
   * sezione e la sua voce di nav si accendono da sole (gate in lib/sections.ts).
   * Alt nell'i18n → Venue.gallery.<id>.alt.
   *
   * I CONTI DELLA GRIGLIA, che è ciò che decide la composizione: 3 colonne da
   * sm in su, large = 2 col × 2 righe = 4 unità, wide = 2, normal = 1.
   * Qui: large (4) + normal (1) + normal (1) = 6 = 3×2 esatto, nessuna cella
   * vuota. Con tre foto è l'unico assetto che chiude: tre normal darebbero una
   * fila piatta, e un wide porterebbe a 7 unità aprendo la griglia.
   * Aggiungendo foto vanno rifatti i conti (servono multipli di 3).
   *
   * Assegnazione: la cella grande va allo scatto del lungomare, l'unico dei tre
   * che mostri davvero LO SPAZIO — cancello, passeggiata, mare. Gli altri due
   * sono ravvicinati su persone a tavola e stanno meglio nelle celle piccole.
   *
   * Sui RITAGLI: tutte verticali 2:3, e nessuna cella qui è critica (large e
   * normal sono quasi quadrate e ne tengono il 67%; la 'wide', che ne terrebbe
   * il 33%, in questo mosaico non c'è).
   * `focus` sul brindisi perché è l'unico caso in cui il taglio centrato passa
   * sopra la testa della persona: verificato simulando la cella, al 35% il
   * volto rientra per intero.
   */
  venue: {
    gallery: [
      {
        id: 'terrazza-lungomare',
        image: '/images/venue/3no-venue-terrazza-lungomare.webp',
        mosaic: {slot: 'large'}
      },
      {
        id: 'tavolo-coppia-mare',
        image: '/images/venue/3no-venue-tavolo-coppia-mare.webp',
        mosaic: {slot: 'normal'}
      },
      {
        id: 'brindisi-terrazza',
        image: '/images/venue/3no-venue-brindisi-terrazza.webp',
        mosaic: {slot: 'normal', focus: '50% 35%'}
      }
    ]
  },
  /*
   * Recensioni REALI dalla scheda Google. Qui chiave + autore (nome proprio) +
   * voto REALE; i testi stanno in messages/*.json → Reviews.items.<id>.text.
   *
   * `rating: 5` è il voto REALE lasciato da ognuno dei tre autori — copiato
   * dalla scheda, mai dedotto dal tono del testo: finisce nelle stelle della
   * card, quindi un voto inventato sarebbe una dichiarazione falsa attribuita a
   * una persona vera.
   *
   * I TESTI NON SI TRADUCONO: sono dichiarazioni di persone reali, e in en.json
   * stanno in italiano identici a it.json. Tradurli significherebbe mettere in
   * bocca a qualcuno parole che non ha scritto.
   *
   * `googleUrl` è l'URL di LETTURA delle recensioni, nella forma per place_id
   * che porta DIRETTAMENTE alle recensioni e non alla scheda intera — stessa
   * forma di Al Fogher. Contiene lo stesso `map.placeId` qui sopra: se un
   * giorno il Place ID cambia (vedi la nota di riverifica), vanno aggiornati
   * ENTRAMBI.
   *
   * ⚠️ OGGI NESSUNA PAGINA LO MOSTRA: la sezione recensioni ha un solo link a
   * Google ed è quello di SCRITTURA. Il campo resta perché è obbligatorio nel
   * contratto condiviso `ReviewsConfig` e perché è il posto dove sta scritto
   * qual è la scheda — non perché ci sia un bottone che ci porta.
   *
   * NB: questo è l'URL per LEGGERE. Quello per SCRIVERE una recensione è un
   * altro (`https://g.page/r/.../review`) e vive in lib/qr-links.ts, dove è
   * l'unico posto che lo usa: sono due risorse diverse, non due copie.
   *
   * NIENTE voto medio né conteggio: il contratto non li prevede più. Erano un
   * dato congelato che invecchiava da solo a ogni nuova recensione — Al Fogher
   * li ha tolti dalla pagina per questo, e il tipo condiviso li ha seguiti.
   */
  reviews: {
    googleUrl: 'https://search.google.com/local/reviews?placeid=ChIJcWEH4MK_ERMRf_rHCYWR2GY',
    items: [
      {id: 'robert-appleton-sas', author: 'Robert Appleton-Sas', rating: 5},
      {id: 'el-jo', author: 'el jo', rating: 5},
      {id: 'alessandro-sofia', author: 'Alessandro Sofia', rating: 5}
    ]
  },
  /*
   * Email di contatto reale, creata dal cliente il 15/09/2026. Tutta minuscola
   * come ce l'ha passata: la parte locale di un indirizzo è formalmente
   * case-sensitive, e non è compito nostro "abbellirla" con una maiuscola.
   *
   * Il campo è OPZIONALE nel tipo condiviso, e i due punti in cui si vede la
   * rendono solo se c'è: la scheda COME dei Contatti (HomeContent → la prop
   * `how.email` di ContactSection) e la riga contatti del footer (SiteChrome →
   * SiteFooter). Nessuno dei due è stato toccato: compare da sé, come mailto:.
   */
  email: '3nolounge@gmail.com',
  /*
   * Dati legali dell'impresa, mostrati in piccolo nel footer (obbligo di legge:
   * ragione sociale e P.IVA quando l'attività è a schermo).
   *
   * ⚠️ La SEDE LEGALE è a Piazza Armerina ed è DIVERSA dall'indirizzo del
   * ristorante (Donnalucata, `address` qui sopra): sono due dati distinti e non
   * vanno allineati "per coerenza". `address` alimenta il JSON-LD e il blocco
   * "Dove siamo"; questo alimenta solo la riga anagrafica del footer.
   */
  legal: {
    businessName: 'TRENO NICCOLÒ MARIA LORENZO',
    vatNumber: '01342030861',
    registeredAddress: 'Via Federico De Roberto 36, 94015 Piazza Armerina (EN)'
  },
  /*
   * Modulo prenotazione — GIÀ MONTATO. (Questo commento diceva il contrario:
   * "predisposto ma NON montato", con due righe di istruzioni per attivarlo.
   * Era falso e induceva a credere che non ci fosse nulla in pagina.)
   *
   * COM'È FATTO OGGI: `SiteChrome` monta `components/reservation/ReservationModal`
   * — un fork LOCALE di ~246 righe, NON il `ReservationFormModal` condiviso di
   * @repo/ui che usa Al Fogher. Il fork si apre da ogni "Prenota" via l'ancora
   * sentinella '#prenota' (o `data-reserve`) intercettata da un listener
   * delegato. Campi: nome, persone, data, ORA LIBERA, telefono, note.
   *
   * Perché il fork e non il condiviso: `ReservationFormModal` ha un selettore di
   * turno Pranzo/Cena cablato (`Shift = 'lunch' | 'dinner'`, i due bottoni sono
   * hardcoded e non si possono escludere da config). 3No fa SOLO SERA, quindi
   * "Pranzo" sarebbe una scelta falsa: il campo ora libero è corretto qui.
   *
   * CONSENSO: FATTO. Il form ha la checkbox non pre-spuntata e il testo che
   * cita le allergie per nome, sul modello del `consentAfter` di Al Fogher —
   * quelle sono dati sulla salute, art. 9 GDPR, e il consenso dev'essere
   * esplicito e informato.
   *
   * INFORMATIVA: pubblicata dal 16/09/2026 (commit 4bea210), e il consenso ora
   * rimanda a una pagina che esiste. La rete resta: il flag
   * `PRIVACY_POLICY_EXISTS` in lib/legal-pages.ts tiene acceso il link e, se
   * tornasse false, farebbe fallire sia `check-config` sia il build di
   * produzione (lib/config-checks.ts + next.config.ts).
   *
   * Il flag NON sta qui dentro, e non per scelta: `reservation` è tipizzata
   * `ReservationConfig` da @repo/ui e un campo in più sarebbe un errore di
   * excess property — aggiungerlo al tipo vorrebbe dire toccare il pacchetto
   * condiviso con Al Fogher, che è in produzione.
   *
   * Il canale WhatsApp dipende da `location.whatsappPhone` qui sotto: vuoto ⇒
   * SiteChrome non passa alcun numero e la via WhatsApp non viene resa affatto.
   * Dal 15/09/2026 il numero c'è, quindi il form si rende: sei campi, checkbox
   * di consenso, messaggio precompilato su wa.me. Fino a quel giorno la modale
   * mostrava il solo bottone "Chiama", e quel ramo di codice non era mai andato
   * in pagina su `main`.
   */
  reservation: {
    location: {
      id: 'donnalucata',
      name: '3No',
      /*
       * WhatsApp Business ATTIVO dal 15/09/2026, sullo STESSO numero del
       * telefono. Non è un secondo recapito: è la stessa utenza raggiunta in
       * due modi, ed è il motivo per cui le cifre qui sotto e in `phone.e164`
       * coincidono — se un giorno divergono, uno dei due è sbagliato.
       *
       * Formato: solo cifre, prefisso internazionale, senza '+' (lo vuole
       * wa.me). Il '+39...' con gli spazi sta in `phone`, che è quello che si
       * legge a schermo.
       *
       * (Qui prima c'era scritto "3No NON usa WhatsApp Business: numero vuoto
       * e canale disattivato". Era vero fino a ieri e contraddiceva già la nota
       * in cima al file, che lo elencava fra i dati MANCANTI: due affermazioni
       * diverse sullo stesso campo, e nessuna delle due più vera.)
       */
      whatsappPhone: '393773790834',
      phone: {
        // Numero di telefono reale.
        e164: '+393773790834',
        display: '377 379 0834'
      }
    },
    // WhatsApp PRIMO: è il canale che apre il form (nome, persone, data, ora,
    // telefono, note). Il telefono resta il ripiego, ed è l'ordine di Al Fogher.
    channels: ['whatsapp', 'phone']
  }
};

/*
 * LA SERA, SOLO SU PRENOTAZIONE — venerdì, sabato e domenica (Damiano, nov
 * 2026). Fuori da `restaurantConfig.hours` di proposito: quel campo finisce
 * nel JSON-LD come orario di apertura, e la sera per chi passa senza aver
 * prenotato è chiusa. Sta qui, accanto, perché è un dato del locale come gli
 * orari, e lo leggono solo il modulo di prenotazione (`lib/booking-slots.ts`,
 * che ne ricava gli orari prenotabili) e la nota della scheda QUANDO.
 *
 * Fuori da `RestaurantConfig` anche per un'altra ragione: quel tipo sta in
 * `packages/ui` e serve Al Fogher in produzione, e questa è una cosa solo di
 * 3No.
 *
 * `opens` e `closes` dal 4 dicembre 2026 (Damiano): la sera si apre alle
 * 19:30 (`EVENING_OPENS`) e la cucina chiude alle 22:00
 * (`EVENING_KITCHEN_CLOSES`). Prima la cucina chiudeva alle 22:30 e l'apertura
 * della sera non era stata detta (si usava 17:30, il vecchio turno serale).
 * `closes` è la CUCINA: è il dato che conta per il modulo, che da lì toglie il
 * margine `LAST_SEATING_OFFSET_MINUTES` — ultimo tavolo alle 21:00. A che ora
 * chiuda il locale non lo sappiamo e non serve: non compare da nessuna parte.
 */
export const EVENING_OPENS = '19:30';
export const EVENING_KITCHEN_CLOSES = '22:00';

export const eveningByReservation: WeeklyHours = {
  friday: [{service: 'dinner', opens: EVENING_OPENS, closes: EVENING_KITCHEN_CLOSES}],
  saturday: [{service: 'dinner', opens: EVENING_OPENS, closes: EVENING_KITCHEN_CLOSES}],
  sunday: [{service: 'dinner', opens: EVENING_OPENS, closes: EVENING_KITCHEN_CLOSES}]
};

/*
 * Entro che ora si prenota la sera dello STESSO giorno: «prenotazioni per la
 * sera facciamo fino alla chiusura sopra indicata (17:30)» (Damiano,
 * 23/11/2026) — cioè fino alla chiusura del pranzo.
 *
 * Una costante e non un valore ricavato da `hours`: Damiano l'ha detta come
 * orario, 17:30, e non sappiamo se seguirebbe la chiusura del pranzo il giorno
 * che questa cambiasse. Se cambia `hours`, chiedere anche questo.
 *
 * La leggono la nota della scheda QUANDO, la riga sotto il campo Ora e il
 * modulo stesso (`sameDayCutoff`): dopo le 17:30, ora di Donnalucata, gli
 * orari della sera di OGGI non si propongono più. Gli orari di
 * `eveningByReservation` sono esattamente quelli soggetti alla scadenza.
 */
export const EVENING_BOOKING_DEADLINE = '17:30';


/*
 * GIORNI CON ORARI DIVERSI DALLA SETTIMANA TIPO, 'yyyy-mm-dd' nel fuso del
 * locale. «Venerdì, sabato, domenica e tutti i festivi» (Damiano, 2/12/2026):
 * un festivo che non cade nel fine settimana si apre come un giorno del fine
 * settimana, pranzo per tutti e sera su prenotazione. Il 31 dicembre (giovedì,
 * non festivo) si apre SOLO la sera, per il menù di Capodanno (Damiano,
 * 4/12/2026). Il 24 dicembre è chiuso: è giovedì, e la settimana tipo lo dice
 * già. Natale (venerdì), Santo Stefano (sabato) e Capodanno (venerdì) cadono in
 * giorni di apertura e non serve scriverli.
 *
 * Li legge solo il modulo di prenotazione (`buildBookingByDate` in
 * lib/booking-slots.ts): vince sul giorno della settimana. Il JSON-LD e la
 * scheda QUANDO restano sulla settimana tipo; sulla scheda Google questi giorni
 * vanno messi come orari speciali. Le date passate si possono togliere con
 * calma: non fanno niente.
 */
const WEEKEND_LUNCH = restaurantConfig.hours.friday ?? [];
const WEEKEND_EVENING = eveningByReservation.friday ?? [];

export const specialDays: Readonly<
  Record<string, {hours: NonNullable<WeeklyHours['friday']>; byReservation: NonNullable<WeeklyHours['friday']>}>
> = {
  // Immacolata, martedì.
  '2026-12-08': {hours: WEEKEND_LUNCH, byReservation: WEEKEND_EVENING},
  // 31 dicembre, giovedì: solo la cena di Capodanno.
  '2026-12-31': {hours: [], byReservation: WEEKEND_EVENING},
  // Epifania, mercoledì.
  '2027-01-06': {hours: WEEKEND_LUNCH, byReservation: WEEKEND_EVENING}
};
