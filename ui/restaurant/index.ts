// Barrel del modulo restaurant: contratto dati per-ristorante, helper puri e
// costruzione del JSON-LD schema.org. Tutto server-safe.
export {isRouteHref} from './types';
export type {
  CarouselImageRef,
  CellarStat,
  DayOfWeek,
  GeoCoordinates,
  LegalEntity,
  MapConfig,
  MealService,
  MenuConfig,
  MenuCourse,
  MenuDish,
  MenuGalleryRef,
  MenuMosaicPlacement,
  MenuMosaicSlot,
  MosaicPhotoRef,
  MosaicPlacement,
  MosaicSlot,
  RestaurantAddress,
  RestaurantAssets,
  RestaurantConfig,
  RestaurantIdentity,
  RestaurantSection,
  RestaurantSectionId,
  ReviewRef,
  ReviewsConfig,
  ServiceHours,
  SocialLinks,
  SocialPlatform,
  StoryConfig,
  SalaConfig,
  SalaMoment,
  SalaPhotoRef,
  CocktailConfig,
  CocktailDrinkRef,
  TastingMenu,
  TimeString,
  VenueConfig,
  VenuePhotoRef,
  WeeklyHours
} from './types';
export {
  buildDirectionsUrl,
  type DayHours,
  formatLockupLine,
  formatWeekHours,
  getNavSections
} from './helpers';
export {
  buildRestaurantJsonLd,
  type BuildRestaurantJsonLdOptions,
  type RestaurantJsonLd
} from './schema-org';
