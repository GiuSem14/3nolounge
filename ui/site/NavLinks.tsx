import type {ComponentType, ReactNode} from 'react';
import {cn} from '../cn';

/** Una voce di navigazione: id stabile, destinazione, etichetta GIÀ localizzata. */
export interface NavItem {
  /** Chiave stabile (coincide con `RestaurantSectionId`); usata come React key. */
  id: string;
  /** Destinazione — ancora della home ('#storia') o rotta ('/menu'). */
  href: string;
  /** Etichetta già localizzata dall'app (l'app fa il join config + i18n). */
  label: string;
}

/**
 * Componente Link consapevole della lingua (es. il `Link` di next-intl),
 * iniettato dall'app. Il pacchetto non dipende dal routing: stesso pattern di
 * `carousel`/`reveal` in SplitSection.
 */
export type NavLinkComponent = ComponentType<{
  href: string;
  onClick?: () => void;
  className?: string;
  children: ReactNode;
}>;

export interface NavLinksProps {
  /** Voci da renderizzare, nell'ordine di navigazione. */
  items: readonly NavItem[];
  /** Stile: barra orizzontale (desktop) o elenco verticale grande (menu mobile). */
  variant: 'desktop' | 'mobile';
  /** Callback invocata al click di una voce (per chiudere il menu mobile). */
  onNavigate?: () => void;
  /**
   * Link i18n iniettato dall'app. Usato SOLO per le voci che puntano a una
   * ROTTA ('/menu'): serve a mantenere il prefisso di lingua (/it/menu) e a
   * navigare lato client. Le ancore ('#storia') restano `<a>` puri — un Link
   * non aggiunge nulla a uno scroll nella stessa pagina.
   */
  link?: NavLinkComponent;
}

/**
 * Elenco delle voci di navigazione, riusato sia nella barra desktop sia nel
 * menu fullscreen mobile. Componente presentazionale e config-agnostico: le
 * voci (con label GIÀ localizzata) arrivano come prop — l'app fa il join
 * config + i18n. L'underline animato è pura utility Tailwind (`after:*`):
 * la linea in accent si espande dal centro ai bordi in hover/focus-visible,
 * disattivata da `motion-reduce`.
 */
export function NavLinks({items, variant, onNavigate, link: Link}: NavLinksProps) {
  const isDesktop = variant === 'desktop';

  return (
    <ul className={isDesktop ? 'flex items-center gap-8 xl:gap-11' : 'flex flex-col gap-6'}>
      {items.map((item) => {
        // Rotta ('/menu') → Link i18n se l'app l'ha iniettato; ancora → <a> puro.
        // Un href che contiene '#' è SEMPRE un'ancora, anche quando è assoluto e
        // locale-aware ('/it#storia', per tornare alla home da una pagina
        // interna): un Link i18n ri-prefisserebbe la lingua ('/it/it#storia') e
        // per uno scroll con hash non aggiunge nulla. Senza Link iniettato le
        // rotte ricadono su <a> (il middleware i18n redirige, con full load).
        const isRoute = item.href.startsWith('/') && !item.href.includes('#');
        const Component = isRoute && Link != null ? Link : 'a';
        return (
        <li key={item.id}>
          <Component
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'relative inline-block text-current outline-none',
              'after:absolute after:left-1/2 after:right-1/2 after:-bottom-1.5 after:h-px after:bg-accent after:transition-[left,right] after:duration-300 hover:after:left-0 hover:after:right-0 focus-visible:after:left-0 focus-visible:after:right-0 motion-reduce:after:transition-none',
              'focus-visible:ring-accent focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2',
              isDesktop
                ? 'font-ui text-[13px] font-medium uppercase tracking-[0.14em]'
                : 'font-display text-3xl italic sm:text-4xl'
            )}
          >
            {item.label}
          </Component>
        </li>
        );
      })}
    </ul>
  );
}
