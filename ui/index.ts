// Punto di ingresso pubblico del pacchetto UI condiviso.
export {cn} from './cn';

// Contratto di tema: tipi dei design token + elenchi dei token richiesti
// (vedi README, "Contratto di tema").
export {
  COLOR_TOKEN_BY_FIELD,
  FONT_TOKEN_BY_FIELD,
  REQUIRED_COLOR_TOKENS,
  REQUIRED_FONT_TOKENS,
  type Theme,
  type ThemeColors,
  type ThemeFonts
} from './theme';
export {Container, type ContainerProps} from './Container';
export {Section, type SectionProps} from './Section';
export {Heading, type HeadingProps} from './Heading';

// Contratto dati per-ristorante: RestaurantConfig, helper puri e JSON-LD
// schema.org (vedi README, "RestaurantConfig"). Server-safe.
export {
  type BuildRestaurantJsonLdOptions,
  buildDirectionsUrl,
  buildRestaurantJsonLd,
  type CarouselImageRef,
  type CellarStat,
  type DayHours,
  type DayOfWeek,
  formatLockupLine,
  formatWeekHours,
  type GeoCoordinates,
  getNavSections,
  isRouteHref,
  type MapConfig,
  type MealService,
  type MenuConfig,
  type MenuCourse,
  type MenuDish,
  type MenuGalleryRef,
  type MenuMosaicPlacement,
  type MenuMosaicSlot,
  type MosaicPhotoRef,
  type MosaicPlacement,
  type MosaicSlot,
  type RestaurantAddress,
  type RestaurantAssets,
  type RestaurantConfig,
  type RestaurantIdentity,
  type RestaurantJsonLd,
  type RestaurantSection,
  type RestaurantSectionId,
  type ReviewRef,
  type ReviewsConfig,
  type ServiceHours,
  type SocialLinks,
  type SocialPlatform,
  type StoryConfig,
  type TimeString,
  type VenueConfig,
  type VenuePhotoRef,
  type WeeklyHours
} from './restaurant';

// Contratto (server-safe) del wrapper di animazione allo scroll. Il componente
// AnimateOnScroll è client → esportato da "@repo/ui/client".
export type {RevealDirection, RevealProps} from './motion/types';

// Contratto (server-safe) del carosello immagini. Il componente ImageCarousel
// è client → esportato da "@repo/ui/client".
export type {
  ImageCarouselImage,
  ImageCarouselLabels,
  ImageCarouselProps
} from './media/types';

// Componenti di dominio del sito (server-safe). Presentazionali e config-agnostici:
// ricevono dati/testi/URL come props (l'app fa il join config + i18n).
export {
  ContactSection,
  type ContactHoursRow,
  type ContactLink,
  type ContactSectionProps,
  type FooterLink,
  Hero,
  type HeroCta,
  type HeroProps,
  MenuGallery,
  type MenuGalleryDish,
  type MenuGalleryProps,
  MenuList,
  type MenuListCourse,
  type MenuListDish,
  type MenuListProps,
  MosaicSection,
  type MosaicSectionProps,
  NavLinks,
  type NavItem,
  type NavLinkComponent,
  type NavLinksProps,
  PhotoMosaic,
  type PhotoMosaicPhoto,
  type PhotoMosaicProps,
  type PhotoMosaicSlot,
  SiteFooter,
  type SiteFooterProps,
  SplitSection,
  type SplitSectionImage,
  type SplitSectionProps,
  StatementBlock,
  type StatementBlockImage,
  type StatementBlockProps
} from './site';

// Modulo recensioni: sezione "Dicono di noi" e griglia delle card. Server-safe.
export {
  getInitials,
  type Review,
  ReviewGrid,
  type ReviewGridProps,
  ReviewsSection,
  type ReviewsSectionProps,
  StarRating,
  type StarRatingProps
} from './reviews';

// Modulo prenotazione (WhatsApp + telefono), config-driven e server-safe.
export {
  buildWhatsAppUrl,
  normalizeWhatsAppPhone,
  PhoneLink,
  type PhoneLinkProps,
  ReservationCallout,
  type ReservationCalloutProps,
  type ReservationChannel,
  type ReservationConfig,
  type ReservationLocation,
  type ReservationPhone
} from './reservation';
