import {useEffect, useState, type ReactNode} from 'react';
import {cn} from '../cn';
import {NavLinks, type NavItem, type NavLinkComponent} from './NavLinks';
import {MobileMenu} from './MobileMenu';
import {useScrolled} from './use-scrolled';

export interface HeaderProps {
  /** Slot: lockup del marchio — resta nell'app (Link i18n + brand, pronto per SVG). */
  logo: ReactNode;
  /** Voci di navigazione con label GIÀ localizzata (l'app fa il join config + i18n). */
  navItems: readonly NavItem[];
  /** CTA "Prenota": ancora (da config) + label GIÀ localizzata. */
  reserveCta: {href: string; label: string};
  /** Slot: selettore di lingua della barra DESKTOP — resta nell'app (routing i18n). */
  languageSwitcher?: ReactNode;
  /** Slot: selettore di lingua dentro il MENU MOBILE (dimensione `text-base`). */
  mobileMenuLanguageSwitcher?: ReactNode;
  /** Slot: footer del menu mobile (es. link Instagram da `social.instagram`). */
  mobileMenuFooter?: ReactNode;
  /** Trattamento del menu mobile: 'centered' (default) o 'panel' (con separatori). */
  mobileMenuVariant?: 'centered' | 'panel';
  /** Slot: marchio in cima al menu mobile (solo variante 'panel'). */
  mobileMenuBrand?: ReactNode;
  /** Slot: CTA primaria in fondo al menu mobile (solo 'panel', es. "Prenota"). */
  mobileMenuPrimaryCta?: ReactNode;
  /** Etichette accessibili localizzate dall'app. */
  labels: {openMenu: string; closeMenu: string; mainNav: string};
  /** Soglia di scroll (px) per passare a solido. Default 50. */
  scrollThreshold?: number;
  /** Header trasparente in cima (default true). `false` = sempre solido (es. 3no senza hero). */
  transparent?: boolean;
  /**
   * Link i18n iniettato dall'app, per le voci di nav che puntano a una rotta
   * ('/menu'). Passato a NavLinks (desktop) e MobileMenu.
   */
  link?: NavLinkComponent;
  /**
   * Classi aggiuntive sull'elemento <header>. Serve a spostarlo quando sopra di
   * lui c'è una barra fissa (es. `top-8` con il banner di anteprima): l'header è
   * `fixed top-0`, quindi senza offset la barra glielo coprirebbe.
   */
  className?: string;
}

/**
 * Bottone "Prenota" in stile primario, riusato in desktop e mobile. Testo e URL
 * arrivano come props (config + i18n a carico dell'app).
 */
function ReserveButton({href, label, className}: {href: string; label: string; className?: string}) {
  return (
    <a
      href={href}
      className={cn(
        'bg-primary text-primary-foreground inline-flex items-center justify-center rounded-full px-5',
        'font-ui hover:bg-primary/90 text-[12px] font-medium uppercase tracking-[0.12em] transition-colors',
        'focus-visible:ring-accent focus-visible:ring-offset-background outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        className
      )}
    >
      {label}
    </a>
  );
}

/**
 * Header globale del sito. Componente client condiviso, presentazionale: orchestra
 * `NavLinks`, `MobileMenu`, lo stato di scroll (`useScrolled`) e del menu mobile
 * (`menuOpen` + body-lock); i pezzi app-specifici (logo, voci, selettore lingua,
 * footer, testi, ancora prenota) arrivano come prop/slot. Esportato SOLO dall'entry
 * `./client` (`"use client"` iniettato dal banner tsup, non scritto nel sorgente).
 *
 * - Desktop (≥1024px): logo a sinistra, nav centrata, lingua + "Prenota" a destra.
 * - Mobile (<1024px): logo, "Prenota" compatto e hamburger che apre il menu fullscreen.
 * Lo sfondo passa da trasparente a solido (con blur) dopo `scrollThreshold` px di
 * scroll; con `transparent={false}` resta sempre solido.
 */
export function Header({
  logo,
  navItems,
  reserveCta,
  languageSwitcher,
  mobileMenuLanguageSwitcher,
  mobileMenuFooter,
  mobileMenuVariant,
  mobileMenuBrand,
  mobileMenuPrimaryCta,
  labels,
  scrollThreshold = 50,
  transparent = true,
  link,
  className
}: HeaderProps) {
  const scrolled = useScrolled(scrollThreshold);
  const [menuOpen, setMenuOpen] = useState(false);

  // Solido allo scroll oppure sempre solido se l'header non è trasparente.
  const solid = scrolled || !transparent;

  // Blocca lo scroll del body quando il menu mobile è aperto.
  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);

  return (
    <>
      <header
        /*
         * Lo stato solido/trasparente è esposto anche come data-attribute, non
         * solo come classi: il `logo` è uno SLOT che arriva dall'app, quindi
         * non può leggere questo stato via prop. Con l'attributo, l'app lo
         * intercetta da CSS (`header[data-solid='true'] …`) e può scambiare la
         * versione chiara del marchio con quella scura senza duplicare qui la
         * logica di scroll — che, duplicata, si desincronizzerebbe.
         */
        data-solid={solid ? 'true' : 'false'}
        className={cn(
          'motion-safe:rt-header-enter fixed inset-x-0 top-0 z-50',
          'transition-[background-color,backdrop-filter,border-color,color,box-shadow] duration-300',
          solid
            ? 'border-border bg-background/80 text-foreground supports-[backdrop-filter]:bg-background/70 border-b shadow-sm backdrop-blur-md'
            : 'text-background border-b border-transparent bg-transparent',
          className
        )}
      >
        {/* ----- Layout desktop ----- */}
        <div className="mx-auto hidden h-20 max-w-7xl grid-cols-[1fr_auto_1fr] items-center px-6 lg:grid lg:px-8">
          <div className="justify-self-start">{logo}</div>
          <nav aria-label={labels.mainNav} className="justify-self-center">
            <NavLinks variant="desktop" items={navItems} link={link} />
          </nav>
          <div className="flex items-center gap-6 justify-self-end">
            {languageSwitcher}
            <ReserveButton href={reserveCta.href} label={reserveCta.label} className="h-10" />
          </div>
        </div>

        {/* ----- Layout mobile/tablet ----- */}
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:hidden">
          {logo}
          <div className="flex items-center gap-2">
            <ReserveButton href={reserveCta.href} label={reserveCta.label} className="h-10" />
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={labels.openMenu}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="focus-visible:ring-accent -mr-2 inline-flex h-11 w-11 items-center justify-center rounded-sm text-current outline-none focus-visible:ring-2"
            >
              <svg
                width="26"
                height="26"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        navItems={navItems}
        labels={{menu: labels.openMenu, close: labels.closeMenu, mainNav: labels.mainNav}}
        languageSwitcher={mobileMenuLanguageSwitcher}
        footer={mobileMenuFooter}
        link={link}
        variant={mobileMenuVariant}
        brand={mobileMenuBrand}
        primaryCta={mobileMenuPrimaryCta}
      />
    </>
  );
}
