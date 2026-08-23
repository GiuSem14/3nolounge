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
import {type CreationPhoto, CreationsSection} from '@/components/CreationsSection';
import {HeroSplit} from '@/components/HeroSplit';
import {MenuReveal, type MenuRevealCourse} from '@/components/MenuReveal';
import {PlaceholderReviews} from '@/components/PlaceholderReviews';
import {anchorOf, domIdOf} from '@/lib/sections';

/*
 * Home completa di 3No. Renderizzata quando il sito sarà live (preLaunch:
 * false); in sviluppo è visibile su /[locale]/anteprima senza toccare il flag.
 *
 * STRUTTURA:
 *   Hero(+onda) → Chi siamo (bassa) → Lo chef (teal-mare) → Le nostre creazioni
 *   → Menù (dietro pulsante) → Recensioni (segnaposto) → Contatti → [onda] Footer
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
  const tReviewsPh = useTranslations('ReviewsPlaceholder');
  const tContact = useTranslations('Contact');
  const tCarousel = useTranslations('Carousel');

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

  // Recensioni SEGNAPOSTO (nomi/testi finti, 5 stelle azzurre, nessun Google).
  const reviewPlaceholders = tReviewsPh.raw('items') as Array<{name: string; text: string}>;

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
  // Mappa resa solo con un embed reale (https): finché il campo è assente non
  // si renderizza nulla.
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

      {/* Chi siamo: presentazione centrata sul bianco, subito sotto l'onda. */}
      <AboutSection
        id="chisiamo"
        logo={
          <Image
            src="/logo/3no-logo-scuro.svg"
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

      {/* Le nostre creazioni: galleria dei piatti su fondo chiaro. In anteprima
          la griglia arriva animata (CreationsFxGrid iniettato); nel sito pubblico
          resta statica. */}
      <CreationsSection
        id="creazioni"
        eyebrow={tCreations('eyebrow')}
        title={tCreations('title')}
        intro={tCreations('intro')}
        photos={creationPhotos}
        fxGrid={CreationsFxGrid != null ? <CreationsFxGrid photos={creationPhotos} /> : undefined}
      />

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

      {/* Recensioni segnaposto. Fondo PRIMARY (#1b6e86, lo stesso del bottone
          Prenota nell'header). Sul teal scuro tutto il testo diretto (occhiello,
          titolo, nota) va CHIARO per l'AA, le card diventano CHIARE opache
          (`bg-background`) col testo scuro dentro, le stelle restano gialle oro.
          Reversibile: basta rimettere `bg-turquoise` e gli override precedenti. */}
      <div className="bg-primary">
        <PlaceholderReviews
          id={domIdOf('reviews')}
          eyebrow={tReviewsPh('eyebrow')}
          title={tReviewsPh('title')}
          note={tReviewsPh('note')}
          ratingLabel={tReviewsPh('ratingLabel')}
          items={reviewPlaceholders}
          /* Sul primary: occhiello/titolo/nota CHIARI (primary-foreground = #f7f9fa:
             5,49:1 sul teal, la nota a /90 ≈ 4,8:1, entrambe AA), card chiare opache
             (testo scuro leggibile dentro), stelle GIALLE oro. */
          eyebrowClassName="text-primary-foreground"
          titleClassName="text-primary-foreground"
          noteClassName="text-primary-foreground/90"
          starClassName="text-[#F4B400]"
          cardClassName="border-transparent bg-background"
        />
      </div>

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
          mapEmbedUrl={contactMapEmbedUrl}
          mapTitle={tContact('mapTitle')}
        />
      </div>
    </main>
  );
}
