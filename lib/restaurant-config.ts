import type {RestaurantConfig} from '@repo/ui';

/*
 * Contratto dati per-ristorante di 3No (Donnalucata) — PREDISPOSTO MA NON
 * MONTATO. Il ristorante non è ancora aperto: nessun componente consuma ancora
 * questa config, e il modulo prenotazione resta non renderizzato (vedi sotto).
 *
 * Fonte di verità unica: il blocco `reservation` è ri-esportato da
 * lib/reservation-config.ts (composizione RestaurantConfig ⊃ ReservationConfig).
 *
 * Set di sezioni diverso da Al Fogher: NIENTE `wines` (niente cantina),
 * NIENTE `foundedYear` (nuova apertura). Rispetto ad Al Fogher il profilo è
 * più marino e leggero.
 *
 * ⚠️ STATO DATI (in aggiornamento man mano che Niccolò conferma):
 *  ✓ VERIFICATI: nome visualizzato, indirizzo, telefono, Instagram.
 *  ✗ ANCORA PLACEHOLDER (vedi i TODO): orari, mappa/come-arrivare, menù,
 *    cantina, email, foto/hero.
 * Con `preLaunch: true` il sito resta in holding (solo /qr + landing "prossima
 * apertura"): i dati non pronti NON sono esposti e la guard di build sospende il
 * blocco anti-placeholder. All'apertura, completati i campi sopra: preLaunch:
 * false + isDraft: false.
 */
export const restaurantConfig: RestaurantConfig = {
  // 3No non è ancora aperto: diversi dati sono ancora placeholder. Vedi @repo/ui/guard.
  isDraft: true,
  // Pre-apertura: sito in holding (solo /qr + landing "prossima apertura").
  // La guard sospende il blocco anti-placeholder; check-config continua a
  // elencare i todo. All'apertura: preLaunch: false + isDraft: false.
  preLaunch: true,
  identity: {
    // Nome visualizzato confermato: '3No' (mai '3No Lounge' — 'lounge' vive
    // solo in dominio e handle Instagram, non nel brand a schermo).
    name: '3No',
    locality: 'Donnalucata'
    // Nessun foundedYear: nuova apertura.
  },
  /*
   * Ordine di rendering E di navigazione: HomeContent legge le ancore da qui
   * (anchorOf), non le scrive a mano. Niente `wines` (nessuna cantina) e niente
   * `events` (rimossa: un ristorante che non ha ancora aperto non ha un
   * calendario eventi da mostrare — si rimette quando ci sarà davvero).
   *
   * `reserve` è fuori dalla nav: ha la sua CTA dedicata nell'header.
   * `venue` e `reviews` sono dichiarate qui pur essendo ancora vuote — l'ancora
   * ha così una fonte unica come tutte le altre. Finché non hanno contenuti né
   * la sezione né la voce di nav vengono rese: il filtro sta in lib/sections.ts.
   *
   * ANCORE IN ITALIANO, come in Al Fogher: sono lo slug che finisce negli URL
   * condivisi, e un sito italiano con '#story' accanto a '#contatti' si legge
   * come una svista. L'`id` inglese resta la chiave tecnica (coincide con il
   * namespace "Nav" dell'i18n e con RestaurantSectionId); l'`href` è la faccia
   * pubblica. Cambiarli qui li cambia ovunque: nav, footer, id in pagina e CTA
   * dell'hero passano tutti da anchorOf/domIdOf.
   */
  sections: [
    // Menù (carta segnaposto), poi lo chef, recensioni segnaposto, contatti.
    // Rimosse dalla home nella ristrutturazione: 'story' (mosaico "La cucina") e
    // 'venue' ("Il locale") — i loro dati/foto restano più sotto per riuso.
    {id: 'menu', href: '#menu'},
    // 'chef' è identico nelle due lingue: nessuna traduzione da fare.
    {id: 'chef', href: '#chef'},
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
    // TODO: eventuale profilo Facebook, se disponibile.
  },
  hours: {
    // TODO: ORARI REALI — vuoto = nessun servizio dichiarato (ristorante non ancora aperto).
  },
  address: {
    // Indirizzo reale: dentro lo Zafran Boutique Hotel a Donnalucata (RG).
    street: 'Via Luigi Pirandello 47 — Zafran Boutique Hotel',
    postalCode: '97018',
    locality: 'Donnalucata',
    region: 'RG',
    country: 'IT'
  },
  // TODO: coordinate reali (geo opzionale: omesso finché ignote).
  map: {
    /*
     * Link "come arrivare" REALE (share di Google Maps sulla scheda 3No), non
     * più la ricerca generica '?q=Donnalucata'. La differenza non è estetica:
     * la sentinella 2c della guard intercetta proprio le ricerche testuali di
     * Google Maps (quelle con `?q=`) come placeholder, e con un link reale
     * smette di segnalarle. È anche il
     * gate di `isRealDirectionsUrl` in HomeContent — finché era generico il
     * bottone "Come arrivare" non veniva reso.
     */
    directionsUrl: 'https://maps.app.goo.gl/A9RQob6hk484S1oWA',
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
    // Hero: piatto di gamberi rossi controluce sul pelo dell'acqua.
    heroImage: '/images/hero/3no-hero-piatto-gamberi-sul-mare.webp',
    // Richiesta dal tipo RestaurantAssets ma NON letta da 3No: la sezione
    // "La cucina" prende le sue foto da `story.feature`/`story.strip`. Puntata
    // alla verticale della sezione per non lasciare un percorso inesistente.
    storyImage: '/images/story/3no-story-piatto-salmone-cucina.webp',
    // Non usata da 3No (nessuna sezione "famiglia"), ma richiesta dal tipo
    // RestaurantAssets. Nessun componente la legge: puntata alla stessa foto
    // della storia per non lasciare un percorso inesistente nel config.
    familyImage: '/images/story/3no-story-piatto-salmone-cucina.webp',
    /*
     * Carosello "Lo chef" (Niccolò Treno). Tre scatti, in ordine di visione:
     * prima Niccolò al banco coi pomodorini (_C6A8141), poi mentre impiatta il
     * salmone (_C6A7649), infine le mani che puliscono il pesce col lime e il
     * prezzemolo sul tagliere blu (_C6A8016). ImageCarousel mostra i controlli.
     */
    chefImages: [
      {id: 'niccolo-pomodorini', src: '/images/chef/3no-chef-niccolo-pomodorini.webp'},
      {id: 'niccolo-impiatta-salmone', src: '/images/chef/3no-chef-niccolo-impiatta-salmone.webp'},
      {id: 'mani-lime-prezzemolo', src: '/images/chef/3no-chef-mani-lime-prezzemolo.webp'}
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
   * `courses` resta VUOTO: la carta vera non esiste ancora (il ristorante non
   * ha aperto). Sono due liste distinte di proposito — la vetrina è un assaggio
   * visivo, il menù è il documento: si possono mostrare foto senza avere prezzi.
   * NB: niente `isSample` da abbassare, perché nessun piatto è inventato.
   *
   * Quando ci sarà un menù vero, 3No può seguire Al Fogher: pagina dedicata con
   * `sections: [{id: 'menu', href: '/menu'}]` invece dell'ancora '#menu'.
   */
  menu: {
    courses: [],
    // Vetrina "Le nostre creazioni": nove piatti, disposti a MOSAICO (prova). Gli
    // alt vivono nell'i18n → Menu.gallery.<id>.alt.
    gallery: [
      {id: 'alici-limone', image: '/images/menu/3no-menu-alici-limone.webp'},
      {id: 'zuppa-legumi', image: '/images/menu/3no-menu-zuppa-legumi.webp'},
      {id: 'nigiri-gambero', image: '/images/menu/3no-menu-nigiri-gambero.webp'},
      {id: 'primo-pomodoro', image: '/images/menu/3no-menu-primo-pomodoro.webp'},
      {id: 'salmone-marinato', image: '/images/menu/3no-menu-salmone-marinato.webp'},
      {id: 'gamberi-rossi-acqua', image: '/images/menu/3no-menu-gamberi-rossi-acqua.webp'},
      {id: 'pesce-pomodorini-padella', image: '/images/menu/3no-menu-pesce-pomodorini-padella.webp'},
      {id: 'nigiri-gambero-tramonto', image: '/images/menu/3no-menu-nigiri-gambero-tramonto.webp'},
      {id: 'primo-pomodoro-forchetta', image: '/images/menu/3no-menu-primo-pomodoro-forchetta.webp'}
    ]
  },
  // TODO: CANTINA — numero etichette reale da definire.
  cellar: {labelCount: 0},
  /*
   * Sezione "La cucina" (#storia) — MOSAICO affiancato a una colonna breve
   * (MosaicSplitSection). È la scelta che distingue 3No da Al Fogher: là le due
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
   * Recensioni. Struttura predisposta e VUOTA: il ristorante non ha ancora una
   * scheda Google, quindi non esistono recensioni da mostrare.
   * `items: []` ⇒ sezione e voce di nav non rese (vedi lib/sections.ts).
   *
   * Quando ci sarà la scheda: `googleUrl` è il link alle recensioni (bersaglio
   * della CTA) e ogni `items[].rating` è il voto REALE lasciato da quell'autore
   * — mai dedotto dal tono del testo, perché finisce nelle stelle della card e
   * sarebbe una dichiarazione falsa attribuita a una persona vera. I testi
   * stanno in messages/*.json → Reviews.items.<id>.text.
   *
   * NIENTE voto medio né conteggio: il contratto non li prevede più. Erano un
   * dato congelato che invecchiava da solo a ogni nuova recensione — Al Fogher
   * li ha tolti dalla pagina per questo, e il tipo condiviso li ha seguiti.
   */
  reviews: {googleUrl: '', items: []},
  /*
   * Modulo prenotazione predisposto ma NON montato (ristorante non aperto).
   * Per attivarlo, quando sarà il momento:
   * 1. In app/[locale]/page.tsx: importare {ReservationSection} da '@repo/ui' e
   *    {reservationConfig} da '@/lib/reservation-config', renderlo in fondo al
   *    <main> (testi pronti nel namespace "Reservation" di messages/*.json).
   * 2. In app/[locale]/layout.tsx: importare {WhatsAppFloatingButton} da
   *    '@repo/ui' e renderlo dopo {children} con location, message e label dal
   *    namespace "Reservation" (vedi al-fogher per l'esempio già cablato).
   */
  reservation: {
    location: {
      id: 'donnalucata',
      name: '3No',
      // 3No NON usa WhatsApp Business: numero vuoto e canale disattivato (channels).
      whatsappPhone: '',
      phone: {
        // Numero di telefono reale.
        e164: '+393773790834',
        display: '377 379 0834'
      }
    },
    // Solo telefono: WhatsApp non offerto (vedi whatsappPhone vuoto sopra).
    channels: ['phone']
  }
};
