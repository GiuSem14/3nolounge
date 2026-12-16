import Image from 'next/image';
import {useFormatter, useLocale, useTranslations} from 'next-intl';
import {type CarouselImageRef, SplitSection, type SplitSectionImage} from '@/ui';
import {buildDirectionsUrl} from '@/ui';
import {AnimateOnScroll, ImageCarousel} from '@/ui/client';
import {EVENING_BOOKING_DEADLINE, EVENING_OPENS, restaurantConfig} from '@/lib/restaurant-config';
import {reservationConfig} from '@/lib/reservation-config';
import {COCKTAILS} from '@/lib/cocktail-menu';
import {FOOD_COURSES} from '@/lib/food-menu';
import {groupByProducer, WINE_SECTIONS} from '@/lib/wine-list';
import {summarizeOpeningHours} from '@/lib/opening-hours';
import {AboutSection} from '@/components/AboutSection';
import {ContactSection} from '@/components/ContactSection';
import {CocktailGrid, type CocktailGridPhoto} from '@/components/CocktailGrid';
import {CocktailSection} from '@/components/CocktailSection';
import {ConsentGatedMap} from '@/components/consent/ConsentGatedMap';
import {CreationsMosaic} from '@/components/CreationsMosaic';
import {type CreationPhoto, CreationsSection} from '@/components/CreationsSection';
import {HeroSplit} from '@/components/HeroSplit';
import {MenuReveal, type MenuRevealCourse} from '@/components/MenuReveal';
import {ReviewsBlock} from '@/components/ReviewsBlock';
import {SalaSection} from '@/components/SalaSection';
import {anchorOf, domIdOf} from '@/lib/sections';

/*
 * Home completa di 3No. Renderizzata quando il sito sarà live (preLaunch:
 * false); in sviluppo è visibile su /[locale]/anteprima senza toccare il flag.
 *
 * STRUTTURA:
 *   Hero (scura) → Le nostre creazioni (chiara) → PRESENTAZIONE + MENÙ (SCURA)
 *   → La terrazza (chiara) → Lo chef (SCURA) → Cocktail (chiara) →
 *   Recensioni (chiara) → Contatti (SCURA) → [onda] Footer
 *
 * Le fasce scure sono TRE e usano tutte lo stesso fondale `--color-sea`. Lo
 * chef passa da `tone="dark"` di SplitSection; le altre due da `data-band` +
 * token ridefiniti in globals.css, perché i loro componenti un `tone` non ce
 * l'hanno e aggiungerglielo avrebbe toccato @repo/ui, quindi Al Fogher.
 *
 * ── PERCHÉ DUE CHIARE DI FILA, E PERCHÉ STANNO LÌ ────────────────────────
 *
 * Cocktail e Recensioni sono entrambe chiare. Non è una svista: con sette
 * sezioni l'alternanza perfetta è IMPOSSIBILE, perché due posizioni sono
 * inchiodate. La prima deve essere chiara — l'onda che chiude l'hero è
 * dipinta in `text-background`, e sopra una fascia scura si staccherebbe. Le
 * recensioni devono essere chiare perché `ReviewsSection` si dipinge da sé il
 * fondo (`bg-background`) e cambiarlo vorrebbe dire toccare @repo/ui.
 * Chiara in 1 e chiara in 6, su sette: un'adiacenza è aritmetica.
 *
 * È stata messa fra due CHIARE di proposito. Due fasce chiare accostate non si
 * fondono — il chiaro è il fondo di default della pagina, e le due sezioni
 * sono visivamente lontanissime (foto e carosello contro card di testo). Due
 * fasce SCURE accostate invece diventano un unico blocco di teal alto due
 * sezioni: è lo stesso motivo per cui la fascia recensioni di Al Fogher è
 * chiara (vedi il commento in ReviewsSection).
 *
 * Pattern invariato: il config porta struttura e ancore (anchorOf/domIdOf),
 * l'i18n porta testi; i componenti CLIENT (AnimateOnScroll, ImageCarousel) sono
 * INIETTATI come prop così questo resta un componente server.
 *
 * "Le nostre creazioni" rende il MOSAICO statico, e da ora è l'unica resa
 * possibile. Ci sono passati sopra due prototipi — la griglia animata in GSAP,
 * poi la spirale — montati da uno slot che scavalcava il mosaico. Il cliente ha
 * scelto il mosaico il 15/09/2026: la spirale, il commutatore dell'anteprima e
 * lo slot che li reggeva sono stati cancellati insieme, e `CreationsSection`
 * riceve ora il mosaico direttamente.
 */

/**
 * Foto del carosello: il config porta gli `src` per id, l'i18n gli alt.
 * Lista assente O VUOTA ⇒ `undefined`, così SplitSection non monta un carosello
 * senza immagini e lascia la cornice vuota (nessuna richiesta a file inesistenti).
 */
function toCarouselImages(
  refs: readonly CarouselImageRef[] | undefined,
  alts: Record<string, {alt: string} | undefined>
): SplitSectionImage[] | undefined {
  if (refs == null || refs.length === 0) return undefined;
  return refs.map((ref) => ({src: ref.src, alt: alts[ref.id]?.alt ?? ''}));
}

/**
 * Link "come arrivare" generico (ricerca ?q= su Google Maps) = ancora
 * placeholder: stessa euristica della guard di build. Finché è generico il
 * bottone non si mostra. Accetta anche `undefined`, perché il link ora può
 * essere derivato (vedi buildDirectionsUrl) e mancare del tutto.
 */
function isRealDirectionsUrl(url: string | undefined): url is string {
  return url != null && url !== '' && !/google\.[a-z.]+\/\?q=/i.test(url);
}

/*
 * Nessuna prop, e non è una dimenticanza: qui c'era `renderCreationsGrid`, un
 * gancio per sostituire la galleria di "Le nostre creazioni". Esisteva per un
 * solo chiamante — il commutatore mosaico/spirale della rotta di anteprima — e
 * il 15/09/2026 il cliente ha scelto il mosaico. Sparito il commutatore, il
 * gancio non aveva più nessuno che lo usasse: sarebbe rimasto un punto di
 * estensione che sembra infrastruttura e non lo è più.
 *
 * Se un domani servirà di nuovo confrontare due versioni di una sezione, il
 * pattern da rifare è quello: una FUNZIONE che riceve le foto già risolte, non
 * un nodo pronto — il join fra config (gli `src`) e i18n (gli alt) vive qui, e
 * chi passasse un nodo dovrebbe rifarlo per conto suo, cioè tenerne due copie.
 */
export function HomeContent() {
  const locale = useLocale();
  const format = useFormatter();
  const tHero = useTranslations('Hero');
  const tAbout = useTranslations('About');
  const tMenu = useTranslations('Menu');
  const tCreations = useTranslations('Creations');
  const tMenuFood = useTranslations('MenuFood');
  const tChef = useTranslations('Chef');
  const tContact = useTranslations('Contact');
  const tCarousel = useTranslations('Carousel');
  const tSala = useTranslations('Sala');
  const tCocktail = useTranslations('Cocktail');
  const tWine = useTranslations('Wine');

  const {assets, identity, address, map, hours, menu} = restaurantConfig;

  // Etichette accessibili del carosello (i18n), condivise dalle sezioni.
  // `goToImage` letto grezzo: contiene il token {n} che sostituisce il
  // componente (t() lo interpreterebbe come argomento ICU mancante).
  const carouselLabels = {
    region: tCarousel('region'),
    previous: tCarousel('previous'),
    next: tCarousel('next'),
    goToImage: tCarousel.raw('goToImage') as string
  };

  // ——— Join config + i18n ———————————————————————————————————————————————

  const chefImages = toCarouselImages(
    assets.chefImages,
    tChef.raw('images') as Record<string, {alt: string} | undefined>
  );

  // "Le nostre creazioni": le stesse foto piatti del config (menu.gallery), con
  // gli alt dal namespace Menu (Menu.gallery.<id>.alt).
  const menuAlts = tMenu.raw('gallery') as Record<string, {alt: string} | undefined>;
  const creationPhotos: CreationPhoto[] = (menu.gallery ?? []).map((photo) => ({
    src: photo.image,
    alt: menuAlts[photo.id]?.alt ?? ''
  }));

  /*
   * CARTA CIBO REALE — struttura, prezzi e allergeni da lib/food-menu.ts, NOMI
   * dall'i18n agganciati per id. Prima era tutta nell'i18n con i prezzi a '—',
   * perché i piatti erano inventati; ora i piatti sono quelli del ristorante e
   * i prezzi sono numeri veri, formattati dalla lingua come cocktail e vini.
   *
   * Gli ALLERGENI non entrano qui: il join mappa id, nome e prezzo e basta, e
   * i codici restano nel dato finché non arriva la mappa numero → allergene.
   */
  const foodNames = tMenuFood.raw('courses') as Record<
    string,
    {label: string; dishes: Record<string, string>}
  >;
  const foodCourses: MenuRevealCourse[] = FOOD_COURSES.map((course) => ({
    id: course.id,
    label: foodNames[course.id]?.label ?? course.id,
    dishes: course.dishes.map((dish) => ({
      id: dish.id,
      name: foodNames[course.id]?.dishes[dish.id] ?? '',
      price: format.number(dish.price, {style: 'currency', currency: 'EUR'})
    }))
  }));

  // ——— Contatti: solo i dati reali, il resto resta spento ————————————————

  /*
   * INDIRIZZO E STRUTTURA, da un campo solo. `address.street` ricopia il Google
   * Business Profile alla lettera — 'Via Luigi Pirandello 47 — Zafran Boutique
   * Hotel' — perché è la forma che vuole il JSON-LD, dove `streetAddress` è una
   * stringa sola. Nella scheda DOVE le due cose stanno su righe diverse, e la
   * seconda prende la preposizione dall'i18n ("dentro lo …" / "inside the …").
   *
   * Lo SPACCHETTAMENTO si fa qui, sul trattone, e non duplicando l'indirizzo in
   * un secondo campo: due copie dello stesso dato divergono, e su questo config
   * è già successo col link "come arrivare" (vedi il commento di `map`).
   * Se il trattone non c'è, la riga resta intera e la struttura non si nomina —
   * mai inventata.
   */
  const [streetLine, venueName] = address.street.split(' — ');
  const contactAddressLines = [streetLine, `${address.locality} (${address.region})`];
  const contactVenue = venueName ? tContact('venue', {venue: venueName}) : undefined;

  /*
   * Orari riassunti quando la settimana è uniforme (vedi lib/opening-hours.ts).
   * Oggi 3No è aperto tutti i giorni con lo stesso turno ⇒ una riga sola.
   */
  const hoursSummary = summarizeOpeningHours(hours, locale);
  const contactWhen =
    hoursSummary == null
      ? undefined
      : {
          label: tContact('hoursTitle'),
          days:
            hoursSummary.kind === 'everyDay'
              ? [{label: tContact('everyDay'), hours: hoursSummary.hours}]
              : hoursSummary.days.map((day) => ({
                  label: day.label,
                  hours: day.hours ?? tContact('closed')
                })),
          note: tContact('hoursNote', {deadline: EVENING_BOOKING_DEADLINE, from: EVENING_OPENS})
        };
  // Derivato: 3No non ha ancora `geo`, quindi ricade sul link esplicito del
  // config. Quando le coordinate arriveranno, il link si aggiornerà da sé —
  // senza la doppia copia che ha già fatto danni su Al Fogher.
  const directionsUrl = buildDirectionsUrl(restaurantConfig);
  const contactDirections = isRealDirectionsUrl(directionsUrl)
    ? {href: directionsUrl, label: tContact('directions')}
    : undefined;
  const contactEmail = restaurantConfig.email
    ? {href: `mailto:${restaurantConfig.email}`, label: tContact('email')}
    : undefined;
  /*
   * Instagram nella scheda COME. L'handle è DERIVATO dall'URL del config, non
   * riscritto accanto: '@3no.lounge' e il link non possono puntare a due
   * profili diversi. Reso solo se il profilo c'è.
   */
  const instagramUrl = restaurantConfig.social?.instagram;
  const instagramHandle = instagramUrl?.replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/$/, '');
  const contactInstagram =
    instagramUrl && instagramHandle
      ? {href: instagramUrl, label: `Instagram @${instagramHandle}`}
      : undefined;
  /*
   * "La sala": il config porta src + `moment`, l'i18n gli alt. Il RAGGRUPPAMENTO
   * si fa qui e non nella sezione, che riceve due liste già pronte: così
   * SalaSection resta presentazionale e non deve sapere cosa sia un `moment`.
   */
  const salaAlts = tSala.raw('gallery') as Record<string, {alt: string} | undefined>;
  const salaPhotos = (restaurantConfig.sala?.gallery ?? []).map((photo) => ({
    src: photo.image,
    alt: salaAlts[photo.id]?.alt ?? '',
    moment: photo.moment
  }));
  const salaDay = salaPhotos.filter((photo) => photo.moment === 'day');
  const salaEvening = salaPhotos.filter((photo) => photo.moment === 'evening');

  /*
   * "Cocktail": due liste distinte, ritratti (carosello) e drink (griglia).
   * `cocktailDrinks` ha il tipo della GRIGLIA (CocktailGridPhoto) e non della
   * sezione: è la griglia il consumatore, e sostituendola basta che il rimpiazzo
   * accetti la stessa forma.
   */
  const cocktailPortraitAlts = tCocktail.raw('portraits') as Record<
    string,
    {alt: string} | undefined
  >;
  const cocktailDrinkAlts = tCocktail.raw('drinks') as Record<string, {alt: string} | undefined>;
  const cocktailPortraits = (restaurantConfig.cocktail?.portraits ?? []).map((photo) => ({
    src: photo.src,
    alt: cocktailPortraitAlts[photo.id]?.alt ?? ''
  }));
  const cocktailDrinks: CocktailGridPhoto[] = (restaurantConfig.cocktail?.drinks ?? []).map(
    (photo) => ({src: photo.image, alt: cocktailDrinkAlts[photo.id]?.alt ?? ''})
  );

  /*
   * CARTA COCKTAIL — nomi e prezzi REALI da lib/cocktail-menu.ts, prezzi
   * formattati secondo la lingua ('10,00 €' / '€10.00') come fa /menu di
   * Al Fogher. Niente i18n per i nomi: sono nomi propri.
   *
   * UN GRUPPO SOLO, senza intestazione. `MenuReveal` prende un elenco di
   * GRUPPI, ma i gruppi veri della carta cocktail non li abbiamo — vanno
   * chiesti al cliente — e l'ordine di oggi è per prezzo crescente, cioè
   * provvisorio. Il dettaglio, e cosa fare quando arrivano, stanno nel commento
   * in cima a lib/cocktail-menu.ts.
   */
  const cocktailCourses: MenuRevealCourse[] = [
    {
      id: 'cocktails',
      dishes: COCKTAILS.map((item) => ({
        id: item.id,
        name: item.name,
        price: format.number(item.price, {style: 'currency', currency: 'EUR'})
      }))
    }
  ];

  /*
   * CARTA DEI VINI — tre sezioni dal dato d'app, i vini raggruppati per
   * PRODUTTORE dentro ciascuna. Il raggruppamento arriva già calcolato da
   * `groupByProducer`: qui si appiattisce, marcando la PRIMA voce di ogni
   * gruppo con `groupLabel`. È il componente a rendere l'intestazione quando
   * cambia, così l'elenco resta piatto e l'ordine resta quello del dato.
   *
   * Due prezzi per riga: bottiglia e calice. Il calice può mancare — il Pinot
   * Nero non si serve così — e in quel caso la riga non lo rende affatto.
   * Il prefisso 'cal.' viene dall'i18n: due numeri nudi accanto non direbbero
   * quale sia quale.
   */
  const wineCourses: MenuRevealCourse[] = WINE_SECTIONS.map((section) => ({
    id: section.id,
    label: tWine(`sections.${section.id}`),
    dishes: groupByProducer(section.wines).flatMap((group) =>
      group.wines.map((wine, index) => ({
        id: wine.id,
        name: wine.label ?? wine.producer,
        groupLabel: index === 0 ? group.producer : undefined,
        price: format.number(wine.bottle, {style: 'currency', currency: 'EUR'}),
        secondaryPrice:
          wine.glass == null
            ? undefined
            : `${tWine('glassPrefix')} ${format.number(wine.glass, {style: 'currency', currency: 'EUR'})}`
      }))
    )
  }));

  // Mappa resa solo con un embed reale (https): finché il campo è assente non
  // si renderizza nulla.
  //
  // NON va allo slot `mapEmbedUrl` di ContactSection, che monterebbe l'iframe
  // subito: l'embed di Google carica risorse e scrive cookie di terze parti
  // appena entra nel DOM, e senza consenso preventivo è una violazione. Passa
  // invece per `ConsentGatedMap`, che rende un segnaposto finché l'utente non
  // acconsente — vedi components/consent/.
  const contactMapEmbedUrl = map.embedUrl?.startsWith('https://') ? map.embedUrl : undefined;

  return (
    <main>
      {/* Hero SPLIT: fascia teal (primary) coi testi a sinistra, video verticale
          a destra. Su mobile: video sopra, testi sulla fascia teal sotto.

          Qui c'era scritto "blur-hero (video verticale intero + fondo sfocato)":
          quel fondo sfocato NON È MAI ESISTITO nel codice. Sotto il video c'è
          solo il poster, e ci sono voluti due passaggi per accorgersene, perché
          questa riga diceva il contrario. Se un domani il fondo sfocato si fa
          davvero, si aggiorna qui; finché non c'è, non si nomina. */}
      <HeroSplit
        logo={
          <Image
            src="/logo/3no-logo-chiaro.svg"
            alt={identity.name}
            width={569}
            height={902}
            priority
            className="block h-24 w-auto lg:h-28"
          />
        }
        claim={tHero('claim')}
        locationLine={tHero('locationLine')}
        reserveCta={{href: anchorOf('reserve'), label: tHero('ctaPrimary')}}
        menuCta={{href: anchorOf('menu'), label: tHero('ctaSecondary')}}
        poster={assets.heroImage}
        alt={tHero('imageAlt')}
        /*
         * Lo stesso video in tre compressioni: il browser prende la PRIMA che sa
         * leggere, quindi ne scarica una sola. Il `codecs` nel `type` serve a
         * questo: senza, dovrebbe scaricare per scoprirlo.
         *   AV1   2,0 MB  Chrome, Edge, Firefox, Android, iPhone recenti
         *   HEVC  2,3 MB  gli altri iPhone e Mac
         *   H.264 3,0 MB  tutto il resto
         * Stessa risoluzione (720×1280) e stessi fotogrammi. Fino al 16/12/2026 il
         * primo era un WebM VP9 da 3,8 MB, meno fedele all'originale (SSIM 0,983
         * contro 0,986 dell'AV1, 0,984 dell'HEVC e 0,985 dell'H.264).
         * `public/video/hero.mp4` (5,0 MB) è il file di partenza da cui si ricavano
         * gli altri: il sito non lo carica, ma non va cancellato.
         * ⚠️ I file stanno in cache 30 giorni (next.config.ts): se il video
         * cambia, cambia anche il NOME del file.
         */
        sources={[
          {src: '/video/hero-av1.mp4', type: 'video/mp4; codecs="av01.0.05M.08"'},
          {src: '/video/hero-hevc.mp4', type: 'video/mp4; codecs="hvc1.1.6.L93.90"'},
          {src: '/video/hero-h264.mp4', type: 'video/mp4'}
        ]}
        wave={{colorClassName: 'text-background'}}
      />

      {/* Le nostre creazioni: galleria dei piatti su fondo chiaro. */}
      <CreationsSection
        id="creazioni"
        eyebrow={tCreations('eyebrow')}
        title={tCreations('title')}
        intro={tCreations('intro')}
        grid={<CreationsMosaic photos={creationPhotos} />}
      />

      {/* PRESENTAZIONE + MENÙ, una fascia sola. Fascia SCURA sul teal-mare: il
          fondale e l'inversione dei testi arrivano da `[data-band]` in
          globals.css, non da una prop — `AboutSection` non ha un `tone`, e
          dargliene uno avrebbe voluto dire toccare un componente condiviso.

          ⚠️ L'ANCORA È '#menu', non più '#chisiamo'. È questa sezione a
          contenere la carta, quindi è lei il bersaglio della voce di nav
          "Menù", del link nel footer e del CTA secondario dell'hero. Il vecchio
          '#chisiamo' non era puntato da nessuno (verificato) ed è sparito con
          la sezione separata. */}
      <div data-band="presentazione">
        <AboutSection
          id={domIdOf('menu')}
          logo={
            <Image
              /* Logo CHIARO: questa fascia è scura. Lo scuro ha
                 fill="#16282f" — lo stesso valore di --color-foreground — e sul
                 teal faceva 2,00:1, cioè spariva. È un ASSET, non un token: la
                 mappatura di [data-band] non poteva raggiungerlo.
                 Lo scuro non serve più da nessuna parte: era l'unico uso in
                 tutta l'app (verificato). Se un giorno torna una sezione chiara
                 con il marchio, la scelta va legata alla banda, non riportata
                 globalmente allo scuro. */
              src="/logo/3no-logo-chiaro.svg"
              alt={identity.name}
              width={569}
              height={902}
              className="block h-16 w-auto"
            />
          }
          eyebrow={tAbout('eyebrow')}
          title={tAbout('title')}
          paragraphs={tAbout.raw('body') as string[]}
          /* DUE CARTE, due pulsanti affiancati, due pannelli indipendenti: il
             cibo e i vini. Restano gli unici inviti all'azione della fascia —
             prima qui c'era un CTA "Prenota un tavolo" verso '#prenota',
             tolto perché "Prenota" sta già nell'header e nell'hero.
             Il vino sta qui e non nella sezione Cocktail: si sceglie insieme
             a cosa si mangia, non al bancone. */
          disclosure={
            <MenuReveal
              panels={[
                {
                  id: 'cibo',
                  panelLabel: tMenuFood('eyebrow'),
                  /*
                   * QUATTRO NOTE, nell'ordine in cui servono a chi legge: lo
                   * sconto è un'informazione utile subito, la variabilità
                   * spiega perché un piatto può non esserci, e le ultime due
                   * sono fine-stampa di legge. Le prime due e la quarta stanno
                   * sul menù stampato del locale; la terza è il rinvio agli
                   * allergeni, che serve finché i codici non vanno a schermo
                   * — e qui rimanda alla SALA, non al barman: un piatto lo
                   * prepara la cucina e lo serve la sala.
                   */
                  footnotes: [
                    tMenuFood('notes.hotel'),
                    tMenuFood('notes.availability'),
                    tMenuFood('notes.allergens'),
                    tMenuFood('notes.freezing')
                  ],
                  courses: foodCourses,
                  openLabel: tMenuFood('openLabel'),
                  closeLabel: tMenuFood('closeLabel')
                },
                {
                  id: 'vini',
                  panelLabel: tWine('panelLabel'),
                  footnotes: [tWine('footnote')],
                  courses: wineCourses,
                  openLabel: tWine('openLabel'),
                  closeLabel: tWine('closeLabel')
                }
              ]}
            />
          }
        />
      </div>

      {/* La sala: mosaico a quattro colonne, giorno a sinistra e sera a destra,
          colonne interne alzate a fare da cerniera fra le due luci. */}
      {salaDay.length > 0 && salaEvening.length > 0 ? (
        <SalaSection
          id={domIdOf('sala')}
          eyebrow={tSala('eyebrow')}
          title={tSala('title')}
          intro={tSala('intro')}
          day={salaDay}
          evening={salaEvening}
          dayLabel={tSala('dayGroup')}
          eveningLabel={tSala('eveningGroup')}
          /* Sotto sm il mosaico lascia il posto a questo carosello: dieci foto
             in colonna singola erano cinque schermate di scorrimento.
             `sizes="92vw"` perché sotto sm il riquadro è largo quanto la gabbia
             (viewport meno i px-4), non una frazione di griglia — lo stesso
             valore che le celle del mosaico già usano a quella larghezza.
             L'ordine è giorno POI sera: il passaggio di luce resta leggibile. */
          carousel={
            <ImageCarousel
              images={[...salaDay, ...salaEvening]}
              sizes="92vw"
              labels={{...carouselLabels, region: tSala('carouselRegion')}}
              className="absolute inset-0"
            />
          }
        />
      ) : null}

      {/* Lo chef: Niccolò Treno, sul teal-mare (`bg-sea`) con testo chiaro
          (tone="dark"). L'affondo scuro al centro della pagina. */}
      <div className="bg-sea">
        <SplitSection
          id={domIdOf('chef')}
          eyebrow={tChef('eyebrow')}
          title={tChef('title')}
          paragraphs={tChef.raw('body') as string[]}
          images={chefImages}
          carousel={ImageCarousel}
          carouselLabels={carouselLabels}
          imageSide="start"
          tone="dark"
          reveal={AnimateOnScroll}
        />
      </div>

      {/* Cocktail: fascia CHIARA. Era scura, ed è tornata chiara con l'unione di
          presentazione e menù: una fascia in meno ha spostato tutta l'alternanza
          di un posto (vedi lo schema in cima a questo file).
          ⚠️ La GRIGLIA è passata come slot, non importata dalla sezione: è il
          punto d'innesto previsto per sostituirla (vedi CocktailGrid.tsx). Per
          cambiarla si tocca solo la riga `grid={...}` qui sotto. */}
      {cocktailPortraits.length > 0 && cocktailDrinks.length > 0 ? (
        <CocktailSection
          id={domIdOf('cocktail')}
          eyebrow={tCocktail('eyebrow')}
          title={tCocktail('title')}
          intro={tCocktail('intro')}
          carousel={
            <ImageCarousel
              images={cocktailPortraits}
              sizes="(min-width: 1024px) 35vw, 92vw"
              labels={{...carouselLabels, region: tCocktail('carouselRegion')}}
              className="absolute inset-0"
            />
          }
          grid={<CocktailGrid photos={cocktailDrinks} />}
          /*
           * Stesso schema del menù cibo, e lo stesso componente: un pulsante
           * che apre la carta lì sotto, non una pagina a parte. La nota sugli
           * allergeni è in fondo al pannello ed è un RINVIO al personale, non
           * un elenco: gli allergeni per bevanda non li abbiamo (vedi il
           * commento in lib/cocktail-menu.ts).
           */
          disclosure={
            <MenuReveal
              panels={[
                {
                  id: 'cocktail',
                  /*
                   * Fondo SCURO come le altre due carte, che stanno già sul
                   * teal della fascia di presentazione. Qui la sezione è
                   * chiara, quindi il fondo se lo porta il pannello: lo scope
                   * è suo e non della sezione, così pulsante e carosello dei
                   * ritratti restano fuori (vedi la prop `surface`).
                   */
                  surface: 'dark',
                  panelLabel: tCocktail('panelLabel'),
                  /*
                   * L'analcolico PRIMA degli allergeni: è un'offerta, l'altra
                   * è fine-stampa. Stesso ordine della carta cibo, dove lo
                   * sconto viene prima del rinvio alla sala. E non è una voce
                   * della carta: un analcolico senza nome né prezzo in mezzo ai
                   * trenta cocktail sarebbe una riga che promette un drink che
                   * non c'è.
                   */
                  footnotes: [tCocktail('alcoholFree'), tCocktail('allergens')],
                  courses: cocktailCourses,
                  openLabel: tCocktail('openLabel'),
                  closeLabel: tCocktail('closeLabel')
                }
              ]}
            />
          }
        />
      ) : null}

      {/* Recensioni REALI dalla scheda Google (join config + i18n in
          ReviewsBlock, come Al Fogher). Sostituiscono le tre segnaposto
          inventate, rimosse insieme a PlaceholderReviews.tsx.

          ⚠️ La fascia NON è più teal: `ReviewsSection` dipinge da sé il proprio
          fondo chiaro (`bg-background`), quindi il vecchio wrapper `bg-primary`
          e gli override di colore non avrebbero avuto effetto e sono stati
          tolti invece di lasciarli lì a mentire. Per riavere il teal va reso
          parametrico il fondo in ReviewsSection (tocca anche Al Fogher). */}
      <ReviewsBlock id={domIdOf('reviews')} />

      {/* Contatti: indirizzo, orari e telefono reali, in tre schede sulla fascia
          teal. Chiude la pagina; sotto, l'onda porta al footer scuro (vedi
          SiteChrome). La sezione è d'app (components/ContactSection.tsx): la
          fascia e i suoi colori arrivano da questo wrapper, non da lei. */}
      <div data-band="contatti">
        <ContactSection
          id={domIdOf('contact')}
          eyebrow={tContact('eyebrow')}
          title={tContact('title')}
          where={{
            label: tContact('addressTitle'),
            lines: contactAddressLines,
            venue: contactVenue,
            directions: contactDirections
          }}
          when={contactWhen}
          how={{
            label: tContact('contactTitle'),
            phoneLocation: reservationConfig.location,
            callLabel: tContact('call', {phone: reservationConfig.location.phone.display}),
            email: contactEmail,
            instagram: contactInstagram
          }}
          map={
            contactMapEmbedUrl ? (
              <ConsentGatedMap embedUrl={contactMapEmbedUrl} title={tContact('mapTitle')} />
            ) : undefined
          }
        />
      </div>
    </main>
  );
}
