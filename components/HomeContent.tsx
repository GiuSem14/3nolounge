import type {ComponentType} from 'react';
import Image from 'next/image';
import {useLocale, useTranslations} from 'next-intl';
import {
  type CarouselImageRef,
  ContactSection,
  formatWeekHours,
  SplitSection,
  type SplitSectionImage
} from '@repo/ui';
import {buildDirectionsUrl} from '@repo/ui';
import {AnimateOnScroll, ImageCarousel} from '@repo/ui/client';
import {restaurantConfig} from '@/lib/restaurant-config';
import {reservationConfig} from '@/lib/reservation-config';
import {AboutSection} from '@/components/AboutSection';
import {CocktailGrid, type CocktailGridPhoto} from '@/components/CocktailGrid';
import {CocktailSection} from '@/components/CocktailSection';
import {CreationsSpiral} from '@/components/CreationsSpiral';
import {ConsentGatedMap} from '@/components/consent/ConsentGatedMap';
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
 *   Hero (azzurra) → Le nostre creazioni (bianca) → Chi siamo (SCURA) →
 *   La terrazza (bianca) → Lo chef (scura) → La carta (bianca) →
 *   Cocktail (SCURA) → Recensioni (bianca) → Contatti (scura) →
 *   [onda] Footer
 *
 * Le fasce scure si alternano a quelle chiare: sono QUATTRO e usano tutte lo
 * stesso fondale `--color-sea`. Lo chef passa da `tone="dark"` di
 * SplitSection; le altre tre da `data-band` + token ridefiniti in
 * globals.css, perché i loro componenti un `tone` non ce l'hanno e
 * aggiungerglielo avrebbe toccato @repo/ui, quindi Al Fogher.
 *
 * Pattern invariato: il config porta struttura e ancore (anchorOf/domIdOf),
 * l'i18n porta testi; i componenti CLIENT (AnimateOnScroll, ImageCarousel) sono
 * INIETTATI come prop così questo resta un componente server.
 *
 * EFFETTI FOTO (prototipo): la griglia animata di "Le nostre creazioni" arriva
 * via `creationsFxGrid` iniettato SOLO dall'anteprima; il sito pubblico monta la
 * griglia statica (nessun GSAP nel bundle pubblico).
 */

/** Props della griglia animata iniettata (client, solo anteprima). */
export interface HomeContentProps {
  creationsFxGrid?: ComponentType<{photos: readonly CreationPhoto[]}>;
}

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

export function HomeContent({creationsFxGrid: CreationsFxGrid}: HomeContentProps = {}) {
  const locale = useLocale();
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

  // Menù: carta SEGNAPOSTO costruita da i18n (prezzi tutti '—', mai inventati).
  // La struttura vive nell'i18n (MenuFood.courses), non nel config: sono dati
  // provvisori da confermare con Niccolò, non il menù reale.
  const foodCoursesRaw = tMenuFood.raw('courses') as Record<
    string,
    {label: string; dishes: Record<string, string>}
  >;
  const pricePlaceholder = tMenuFood('pricePlaceholder');
  const foodCourses: MenuRevealCourse[] = Object.entries(foodCoursesRaw).map(([courseId, course]) => ({
    id: courseId,
    label: course.label,
    dishes: Object.entries(course.dishes).map(([dishId, name]) => ({
      id: dishId,
      name,
      price: pricePlaceholder
    }))
  }));

  // ——— Contatti: solo i dati reali, il resto resta spento ————————————————

  const contactAddressLines = [address.street, `${address.locality} (${address.region})`];
  // Orari non ancora dichiarati (config.hours vuoto) ⇒ lista vuota, e
  // ContactSection salta l'intera colonna: sette righe "Chiuso" sarebbero
  // un'informazione falsa, non un dato mancante.
  const contactHoursRows =
    Object.keys(hours).length > 0
      ? formatWeekHours(hours, locale).map((row) => ({
          label: row.label,
          value: row.ranges.length > 0 ? row.ranges.join(', ') : undefined
        }))
      : [];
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
      {/* Hero SPLIT: fascia teal (primary) coi testi a sinistra, blur-hero
          (video verticale intero + fondo sfocato) a destra. Su mobile: video
          sopra, testi sulla fascia teal sotto. */}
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
        sources={[
          {src: '/video/hero.webm', type: 'video/webm'},
          {src: '/video/hero.mp4', type: 'video/mp4'}
        ]}
        wave={{colorClassName: 'text-background'}}
      />



      {/* Le nostre creazioni: galleria dei piatti su fondo chiaro. In anteprima
          la griglia arriva animata (CreationsFxGrid iniettato); nel sito pubblico
          resta statica. */}
      <CreationsSection
        id="creazioni"
        eyebrow={tCreations('eyebrow')}
        title={tCreations('title')}
        intro={tCreations('intro')}
        photos={creationPhotos}
        /* PROVA (branch prova/spirale-creazioni): la spirale prende lo slot
           `fxGrid`, che era già il punto d'innesto per la griglia animata
           dell'anteprima. Il mosaico statico e `CreationsFxGrid` restano nel
           codice, solo scavalcati: per tornare indietro basta rimettere la riga
           precedente. `CreationsFxGrid` resta importato ma non reso — sul
           branch è voluto. */
        fxGrid={<CreationsSpiral photos={creationPhotos} label={tCreations('spiralLabel')} />}
      />

      {/* Chi siamo: fascia SCURA sul teal-mare. Il fondale e l'inversione dei
          testi arrivano da `[data-band='chisiamo']` in globals.css, non da una
          prop: `AboutSection` non ha un `tone`, e dargliene uno avrebbe voluto
          dire toccare un componente condiviso. Vedi il commento sulla banda. */}
      <div data-band="chisiamo">
        <AboutSection
          id="chisiamo"
          logo={
            <Image
              /* Logo CHIARO: "Chi siamo" è ora sulla banda scura. Lo scuro ha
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
          cta={{href: anchorOf('reserve'), label: tAbout('cta')}}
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

      {/* Menù dietro pulsante: fascia con titolo + "Vedi il menu"; al click la
          carta segnaposto si espande nella stessa pagina. */}
      <MenuReveal
        id={domIdOf('menu')}
        eyebrow={tMenuFood('eyebrow')}
        title={tMenuFood('title')}
        note={tMenuFood('note')}
        provisional={tMenuFood('provisional')}
        courses={foodCourses}
        openLabel={tMenuFood('openLabel')}
        closeLabel={tMenuFood('closeLabel')}
      />

      {/* Cocktail: fascia SCURA sul teal-mare, come Chi siamo e Contatti.
          ⚠️ La GRIGLIA è passata come slot, non importata dalla sezione: è il
          punto d'innesto previsto per sostituirla (vedi CocktailGrid.tsx). Per
          cambiarla si tocca solo la riga `grid={...}` qui sotto. */}
      <div data-band="cocktail">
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
          />
        ) : null}
      </div>







      {/* Recensioni REALI dalla scheda Google (join config + i18n in
          ReviewsBlock, come Al Fogher). Sostituiscono le tre segnaposto
          inventate, rimosse insieme a PlaceholderReviews.tsx.

          ⚠️ La fascia NON è più teal: `ReviewsSection` dipinge da sé il proprio
          fondo chiaro (`bg-background`), quindi il vecchio wrapper `bg-primary`
          e gli override di colore non avrebbero avuto effetto e sono stati
          tolti invece di lasciarli lì a mentire. Per riavere il teal va reso
          parametrico il fondo in ReviewsSection (tocca anche Al Fogher). */}
      <ReviewsBlock id={domIdOf('reviews')} />

      {/* Contatti: indirizzo e telefono reali. Chiude la pagina sulla sabbia più
          calda; sotto, l'onda porta al footer scuro (vedi SiteChrome). */}
      <div data-band="contatti">
        <ContactSection
          id={domIdOf('contact')}
          eyebrow={tContact('eyebrow')}
          title={tContact('title')}
          intro={tContact('intro')}
          align="center"
          addressTitle={tContact('addressTitle')}
          addressLines={contactAddressLines}
          directions={contactDirections}
          hoursTitle={tContact('hoursTitle')}
          hoursRows={contactHoursRows}
          closedLabel={tContact('closed')}
          contactTitle={tContact('contactTitle')}
          phoneLocation={reservationConfig.location}
          callLabel={tContact('call', {phone: reservationConfig.location.phone.display})}
          email={contactEmail}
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
