import {useLocale, useTranslations} from 'next-intl';
import {
  type CarouselImageRef,
  ContactSection,
  formatWeekHours,
  Hero,
  MenuGallery,
  MosaicSection,
  MosaicSplitSection,
  type PhotoMosaicPhoto,
  ReservationCallout,
  type Review,
  ReviewsSection,
  SplitSection,
  type SplitSectionImage
} from '@repo/ui';
import {AnimateOnScroll, ImageCarousel} from '@repo/ui/client';
import {restaurantConfig} from '@/lib/restaurant-config';
import {reservationConfig} from '@/lib/reservation-config';
import {anchorOf, domIdOf, isSectionLive} from '@/lib/sections';

/*
 * Home completa di 3No. Renderizzata quando il sito sarà live, cioè quando
 * restaurantConfig.preLaunch === false; in sviluppo è visibile su
 * /[locale]/anteprima senza toccare il flag.
 *
 * Costruita sui componenti condivisi di @repo/ui con lo stesso pattern di
 * apps/al-fogher/app/[locale]/page.tsx:
 *  - il config porta struttura, sorgenti e ancore; l'i18n porta testi e alt,
 *    agganciati per `id` (join lato app, i componenti restano presentazionali);
 *  - i componenti CLIENT (AnimateOnScroll, ImageCarousel) sono INIETTATI come
 *    prop, così questo resta un componente server che non trascina il bundle
 *    client dentro le sezioni;
 *  - le ancore si leggono dal config (anchorOf/domIdOf), mai scritte a mano.
 *
 * DEGRADAZIONE GRAZIOSA — è la regola che tiene in piedi il file. 3No si
 * costruisce a config vuota: ogni sezione che dipende da dati non ancora
 * forniti (vetrina piatti, spazi, recensioni, orari, mappa) semplicemente NON
 * viene resa, e ricompare da sola quando il config si popola. Le sezioni fatte
 * di solo testo (chef, storia) restano invece sempre visibili, con la cornice
 * dell'immagine vuota finché non arrivano le foto.
 *
 * RITMO CROMATICO: i fondali NON sono classi Tailwind fisse ma `data-band` sui
 * wrapper, e il colore lo decide globals.css (trattamento "onda": i fondali
 * scendono dal chiaro al caldo lungo la pagina). Qui si dichiara solo la
 * POSIZIONE di ogni sezione nella progressione:
 *   01 menù → 02 chef → 03 storia → [prenota] → 04 locale → contatti
 * Cambiare l'ordine delle sezioni significa rinumerare le fasce, altrimenti la
 * progressione cromatica non segue più la pagina.
 *
 * La striscia Prenota resta fuori dal sistema: è `bg-primary` dentro
 * ReservationCallout, l'unica fascia satura, uguale in entrambe le varianti.
 * Mai due fasce sature adiacenti — e la sezione che la segue è sempre chiara,
 * così resta uno stacco e non l'inizio di un blocco colorato.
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
  const tMenu = useTranslations('Menu');
  const tChef = useTranslations('Chef');
  const tStory = useTranslations('Story');
  const tVenue = useTranslations('Venue');
  const tReviews = useTranslations('Reviews');
  const tContact = useTranslations('Contact');
  const tReservation = useTranslations('Reservation');
  const tCarousel = useTranslations('Carousel');

  const {assets, address, map, hours, menu, story, venue, reviews} = restaurantConfig;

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

  // Storia: mosaico, non carosello — quindi ogni foto porta anche la sua cella.
  const storyAlts = tStory.raw('gallery') as Record<string, {alt: string} | undefined>;
  const storyPhotos: PhotoMosaicPhoto[] = (story?.gallery ?? []).map((photo) => ({
    id: photo.id,
    src: photo.image,
    alt: storyAlts[photo.id]?.alt ?? '',
    slot: photo.mosaic.slot,
    focus: photo.mosaic.focus
  }));

  const menuAlts = tMenu.raw('gallery') as Record<string, {alt: string} | undefined>;
  const menuDishes = (menu.gallery ?? []).map((photo) => ({
    src: photo.image,
    alt: menuAlts[photo.id]?.alt ?? ''
  }));

  const venueAlts = tVenue.raw('gallery') as Record<string, {alt: string} | undefined>;
  const venuePhotos: PhotoMosaicPhoto[] = (venue?.gallery ?? []).map((photo) => ({
    id: photo.id,
    src: photo.image,
    alt: venueAlts[photo.id]?.alt ?? '',
    slot: photo.mosaic.slot,
    focus: photo.mosaic.focus
  }));

  const reviewTexts = tReviews.raw('items') as Record<string, {text: string} | undefined>;
  const reviewItems: Review[] = (reviews?.items ?? []).map((ref) => ({
    id: ref.id,
    author: ref.author,
    rating: ref.rating,
    text: reviewTexts[ref.id]?.text ?? ''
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
      {/* Hero. Il wrapper scuro NON è decorativo: la foto non esiste ancora
          (public/images è vuoto) e il testo dell'hero è chiaro — senza un fondo
          scuro sotto, resterebbe bianco su bianco. Quando arriverà lo scatto lo
          coprirà per intero (object-cover) e il wrapper diventerà invisibile. */}
      <div className="bg-surface-dark">
        <Hero
          imageSrc={assets.heroImage}
          imageAlt={tHero('imageAlt')}
          title={restaurantConfig.identity.name}
          locationLine={tHero('locationLine')}
          tagline={tHero('tagline')}
          primaryCta={{href: anchorOf('reserve'), label: tHero('ctaPrimary')}}
          secondaryCta={{href: anchorOf('story'), label: tHero('ctaSecondary')}}
        />
      </div>

      {/* Vetrina fotografica dei piatti: assaggio visivo, non la carta.
          Nessuna foto in config ⇒ sezione assente (e voce di nav via). */}
      {isSectionLive('menu') ? (
        <div data-band="01">
          <MenuGallery
            id={domIdOf('menu')}
            eyebrow={tMenu('eyebrow')}
            title={tMenu('title')}
            intro={tMenu('intro')}
            align="center"
            dishes={menuDishes}
          />
        </div>
      ) : null}

      {/* "Lo chef": Nicolò Treno. Immagine a sinistra; la Storia qui sotto la
          mette a destra, così le due sezioni narrative non si somigliano. */}
      <div data-band="02">
        <SplitSection
          id={domIdOf('chef')}
          eyebrow={tChef('eyebrow')}
          title={tChef('title')}
          paragraphs={tChef.raw('body') as string[]}
          images={chefImages}
          carousel={ImageCarousel}
          carouselLabels={carouselLabels}
          imageSide="start"
          reveal={AnimateOnScroll}
        />
      </div>

      {/* "La cucina": mosaico + colonna breve. Impianto DIVERSO dallo chef qui
          sopra — non testo-a-sinistra / foto-a-destra, ma una griglia di quattro
          tessere con a fianco una didascalia stretta. È la sezione che evita
          che 3No sembri Al Fogher con altre foto.
          In "onda" è qui che compare il primo accenno di sabbia. */}
      {story != null ? (
        <div data-band="03">
          <MosaicSplitSection
            id={domIdOf('story')}
            eyebrow={tStory('eyebrow')}
            title={tStory('title')}
            statement={tStory.raw('statement') as string[]}
            lines={tStory.raw('lines') as string[]}
            photos={storyPhotos}
            textSide="end"
            reveal={AnimateOnScroll}
          />
        </div>
      ) : null}

      {/* Prenotazione: striscia full-bleed su `primary`, l'UNICA fascia satura
          della pagina. Canale solo telefono (3No non usa WhatsApp Business:
          `whatsappPhone` è vuoto e `channels` è ['phone']). */}
      <ReservationCallout
        id={domIdOf('reserve')}
        eyebrow={tReservation('eyebrow')}
        title={tReservation('title')}
        location={reservationConfig.location}
      />

      {/* "Il locale": mosaico degli spazi, chiaro di proposito subito dopo la
          striscia satura. MosaicSection ha già la sua guardia sulle foto: il
          controllo qui evita anche il wrapper colorato vuoto. */}
      {isSectionLive('venue') ? (
        <div data-band="04">
          <MosaicSection
            id={domIdOf('venue')}
            eyebrow={tVenue('eyebrow')}
            title={tVenue('title')}
            intro={tVenue('intro')}
            photos={venuePhotos}
            reveal={AnimateOnScroll}
          />
        </div>
      ) : null}

      {/* Recensioni. ReviewsSection non ha guardia propria (renderebbe
          un'intestazione sopra una griglia vuota): il gate sta qui.
          `cta` verso la scheda Google solo con un URL reale — e il bottone
          mancante non deve MAI portarsi via le card, che dipendono da `items`. */}
      {isSectionLive('reviews') && reviews != null ? (
        <ReviewsSection
          id={domIdOf('reviews')}
          eyebrow={tReviews('eyebrow')}
          title={tReviews('title')}
          aggregateLabel={tReviews('aggregate', {
            rating: reviews.rating,
            count: reviews.count
          })}
          reviews={reviewItems}
          cardRatingLabel={tReviews.raw('cardRatingLabel') as string}
          cta={
            reviews.googleUrl.startsWith('https://')
              ? {href: reviews.googleUrl, label: tReviews('cta')}
              : undefined
          }
        />
      ) : null}

      {/* Contatti: indirizzo e telefono sono reali. "Come arrivare", email,
          orari e mappa compaiono solo quando valorizzati. Chiude la pagina: in
          "onda" è la fascia più calda, in "sereno" torna azzurra. */}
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
