// Barrel dei componenti di dominio del sito (Hero, e in seguito NavLinks,
// MobileMenu, Header, ...). Solo componenti server-safe stanno nell'entry `.`;
// i client component avranno il proprio entry `./client`.
export {
  ContactSection,
  type ContactHoursRow,
  type ContactLink,
  type ContactSectionProps
} from './ContactSection';
export {Hero, type HeroCta, type HeroProps} from './Hero';
export {
  MenuGallery,
  type MenuGalleryDish,
  type MenuGalleryProps
} from './MenuGallery';
export {
  MenuList,
  type MenuListCourse,
  type MenuListDish,
  type MenuListProps
} from './MenuList';
export {MosaicSection, type MosaicSectionProps} from './MosaicSection';
export {
  NavLinks,
  type NavItem,
  type NavLinkComponent,
  type NavLinksProps
} from './NavLinks';
export {
  PhotoMosaic,
  type PhotoMosaicPhoto,
  type PhotoMosaicProps,
  type PhotoMosaicSlot
} from './PhotoMosaic';
export {
  SplitSection,
  type SplitSectionImage,
  type SplitSectionProps
} from './SplitSection';
export {
  SiteFooter,
  type FooterLink,
  type SiteFooterProps
} from './SiteFooter';
export {
  StatementBlock,
  type StatementBlockImage,
  type StatementBlockProps
} from './StatementBlock';
