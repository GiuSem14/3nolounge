import Image from 'next/image';
import {useLocale, useTranslations} from 'next-intl';
import {
  type CarouselImageRef,
  ContactSection,
  formatWeekHours,
  Hero,
  MenuList,
  type MenuListCourse,
  SplitSection,
  type SplitSectionImage
} from '@repo/ui';
import {AnimateOnScroll, ImageCarousel} from '@repo/ui/client';
import {restaurantConfig} from '@/lib/restaurant-config';
import {reservationConfig} from '@/lib/reservation-config';
import {AboutSection} from '@/components/AboutSection';
import {PlaceholderReviews} from '@/components/PlaceholderReviews';
import {anchorOf, domIdOf} from '@/lib/sections';

/*
 * Home completa di 3No. Renderizzata quando il sito sarà live (preLaunch:
 * false); in sviluppo è visibile su /[locale]/anteprima senza toccare il flag.
 *
 * STRUTTURA (dopo la ristrutturazione):
 *   Hero(+onda) → Chi siamo → Lo chef (teal-mare) → Menù (carta segnaposto)
 *   → Recensioni (segnaposto) → Contatti → [onda] Footer
 * Rimosse dalla home: la vetrina fotografica dei piatti, "La cucina" (mosaico),
 * la striscia Prenotazioni e "Il locale". Le foto restano nel repo per riuso.
 *
 * Pattern invariato: il config porta struttura e ancore (anchorOf/domIdOf),
 * l'i18n porta testi; i componenti CLIENT (AnimateOnScroll, ImageCarousel) sono
 * INIETTATI come prop così questo resta un componente server.
 *
 * RITMO CROMATICO ("onda"): la pagina apre e chiude scura, con un affondo
 * marino al centro (lo chef su `bg-sea`). Chi siamo e Menù stanno sul bianco del
 * body; Recensioni e Contatti sulle sabbie (`data-band` 03 e 'contatti', vedi
 * globals.css). L'onda in fondo all'hero è dello stesso bianco di Chi siamo, così
 * la giunzione è continua.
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
 * bottone non si mostra.
 */
function isRealDirectionsUrl(url: string): boolean {
  return !/google\.[a-z.]+\/\?q=/i.test(url);
}

export function HomeContent() {
  const locale = useLocale();
  const tHero = useTranslations('Hero');
  const tAbout = useTranslations('About');
  const tMenuFood = useTranslations('MenuFood');
  const tChef = useTranslations('Chef');
  const tReviewsPh = useTranslations('ReviewsPlaceholder');
  const tContact = useTranslations('Contact');
  const tCarousel = useTranslations('Carousel');

  const {assets, identity, address, map, hours} = restaurantConfig;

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

  // Menù: carta SEGNAPOSTO costruita da i18n (niente prezzi inventati — tutti
  // resi come '—'). La struttura vive nell'i18n (MenuFood.courses), non nel
  // config: sono dati provvisori da confermare con Nicolò, non il menù reale.
  const foodCoursesRaw = tMenuFood.raw('courses') as Record<
    string,
    {label: string; dishes: Record<string, string>}
  >;
  const pricePlaceholder = tMenuFood('pricePlaceholder');
  const foodCourses: MenuListCourse[] = Object.entries(foodCoursesRaw).map(([courseId, course]) => ({
    id: courseId,
    label: course.label,
    dishes: Object.entries(course.dishes).map(([dishId, name]) => ({
      id: dishId,
      name,
      price: pricePlaceholder
    }))
  }));

  // Recensioni SEGNAPOSTO (nomi generici + testi neutri, nessuna stella/Google).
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
  const contactDirections = isRealDirectionsUrl(map.directionsUrl)
    ? {href: map.directionsUrl, label: tContact('directions')}
    : undefined;
  const contactEmail = restaurantConfig.email
    ? {href: `mailto:${restaurantConfig.email}`, label: tContact('email')}
    : undefined;
  // Mappa resa solo con un embed reale (https): finché il campo è assente non
  // si renderizza nulla.
  const contactMapEmbedUrl = map.embedUrl?.startsWith('https://') ? map.embedUrl : undefined;

  return (
    <main>
      {/* Hero. Wrapper scuro come rete sotto la foto. `overlay="strong"`: la foto
          è un piatto sul mare, luminosissima. `wave`: onda bianca in fondo, dello
          stesso colore di Chi siamo, per saldare l'hero alla sezione sotto.
          Slot media pronto a diventare `<video>` (basta passare `videoSrc`). */}
      <div className="bg-surface-dark">
        <Hero
          imageSrc={assets.heroImage}
          imageAlt={tHero('imageAlt')}
          title={identity.name}
          titleImage={{src: '/logo/3no-wordmark-chiaro.svg', width: 550, height: 209}}
          overlay="strong"
          wave={{colorClassName: 'text-background'}}
          locationLine={tHero('locationLine')}
          tagline={tHero('tagline')}
          primaryCta={{href: anchorOf('reserve'), label: tHero('ctaPrimary')}}
          secondaryCta={{href: anchorOf('menu'), label: tHero('ctaSecondary')}}
        />
      </div>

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

      {/* Lo chef: Nicolò Treno, sul teal-mare (`bg-sea`) con testo chiaro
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

      {/* Menù: carta segnaposto in colonna centrale (MenuList). La nota del
          pescato è l'intro in evidenza; il rimando "bozza provvisoria" chiude. */}
      <MenuList
        id={domIdOf('menu')}
        eyebrow={tMenuFood('eyebrow')}
        title={tMenuFood('title')}
        intro={tMenuFood('note')}
        courses={foodCourses}
        cta={
          <p className="font-body text-muted max-w-md text-center text-sm italic leading-relaxed">
            {tMenuFood('provisional')}
          </p>
        }
      />

      {/* Recensioni segnaposto, su sabbia tenue. */}
      <div data-band="03">
        <PlaceholderReviews
          id={domIdOf('reviews')}
          eyebrow={tReviewsPh('eyebrow')}
          title={tReviewsPh('title')}
          note={tReviewsPh('note')}
          items={reviewPlaceholders}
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
