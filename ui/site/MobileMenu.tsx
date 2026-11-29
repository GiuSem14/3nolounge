import {useEffect, useRef, type KeyboardEvent as ReactKeyboardEvent, type ReactNode} from 'react';
import {cn} from '../cn';
import {NavLinks, type NavItem, type NavLinkComponent} from './NavLinks';

export interface MobileMenuProps {
  /** Visibilità del menu; resta montato anche da chiuso (per animare). */
  open: boolean;
  /** Chiusura richiesta (X, Esc, click su una voce). */
  onClose: () => void;
  /** Voci di navigazione con label GIÀ localizzata (l'app fa il join config + i18n). */
  navItems: readonly NavItem[];
  /** Slot: selettore di lingua — resta nell'app (dipende dal routing i18n). */
  languageSwitcher?: ReactNode;
  /** Slot: contenuto del footer (es. link Instagram da `social.instagram`), costruito dall'app. */
  footer?: ReactNode;
  /** Etichette accessibili localizzate dall'app. `mainNav` sana il bug i18n dell'aria-label. */
  labels: {menu: string; close: string; mainNav: string};
  /** Link i18n iniettato dall'app, per le voci che puntano a una rotta ('/menu'). */
  link?: NavLinkComponent;
  /**
   * Trattamento visivo:
   * - 'centered' (default): voci grandi centrate verticalmente (look originale).
   * - 'panel': "chiaro con separatori" — marchio in cima, voci in lista con
   *   filetti divisori, CTA + azioni in fondo. Attivato dall'app che passa i
   *   nuovi slot (`brand`, `primaryCta`).
   */
  variant?: 'centered' | 'panel';
  /** Slot (solo 'panel'): marchio in cima, centrato, con filetto sotto. */
  brand?: ReactNode;
  /** Slot (solo 'panel'): CTA primaria in fondo (es. "Prenota un tavolo"). */
  primaryCta?: ReactNode;
}

/*
 * Selettore degli elementi che possono ricevere il focus da tastiera. Serve al
 * ciclo del Tab qui sotto.
 *
 * `:not([disabled])` c'è perché un controllo disabilitato è fuori dall'ordine
 * di tabulazione; `[tabindex="-1"]` è escluso per lo stesso motivo — quello è
 * il modo di dire "raggiungibile da codice, non da Tab".
 */
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Menu fullscreen per mobile/tablet (< 1024px). Componente client condiviso,
 * presentazionale: dialog, gestione focus, Esc, `inert` e transizioni sono qui;
 * i pezzi app-specifici (voci, testi, selettore lingua, footer, marchio, CTA)
 * arrivano come prop/slot. Esportato SOLO dall'entry `./client`.
 *
 * Resta montato per poter animare apertura e chiusura (fade + slide); quando è
 * chiuso non è interattivo (`pointer-events-none`) né raggiungibile da tastiera.
 */
export function MobileMenu({
  open,
  onClose,
  navItems,
  languageSwitcher,
  footer,
  labels,
  link: Link,
  variant = 'centered',
  brand,
  primaryCta
}: MobileMenuProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  /** Chi aveva il focus prima dell'apertura: di norma l'hamburger. */
  const restoreFocusRef = useRef<HTMLElement | null>(null);

  /*
   * FOCUS: lo prende all'apertura, lo restituisce alla chiusura.
   *
   * ⚠️ DIPENDE SOLO DA `open`, ed è la ragione per cui questo effetto è
   * SEPARATO da quello dell'Esc qui sotto. Quello ha `onClose` fra le
   * dipendenze, e `onClose` arriva dall'Header come funzione inline: identità
   * nuova a ogni render. Un effetto solo avrebbe eseguito la propria CLEANUP a
   * ogni render con il menu aperto — cioè avrebbe rimesso il focus
   * sull'hamburger mentre il pannello era ancora aperto, che è un guasto
   * peggiore di quello che questo codice viene a correggere.
   * Se un domani i due effetti vengono riuniti, torna quel bug.
   *
   * Il ripristino sta nella cleanup, quindi copre TUTTI i modi di chiudere —
   * X, Esc, click su una voce — senza doverli conoscere: passano tutti da
   * `open` che torna false.
   */
  useEffect(() => {
    if (!open) return;

    const previous = document.activeElement;
    restoreFocusRef.current = previous instanceof HTMLElement ? previous : null;
    closeButtonRef.current?.focus();

    return () => {
      const node = restoreFocusRef.current;
      restoreFocusRef.current = null;
      /*
       * `isConnected`: una voce di nav può essere una ROTTA (in Al Fogher
       * "Menù" punta a /menu). Il click chiude il menu E cambia pagina, e se
       * quella navigazione avesse sostituito il nodo che aveva il focus,
       * qui ci ritroveremmo a chiamare focus() su un elemento staccato dal
       * documento: innocuo ma inutile, e il focus resterebbe sul body.
       * Oggi l'Header sopravvive alla navigazione e il nodo è lo stesso;
       * il controllo copre il caso in cui un domani non lo sia.
       */
      if (node?.isConnected) node.focus();
    };
  }, [open]);

  // Chiusura con Esc. Effetto a sé: vedi la nota sulle dipendenze qui sopra.
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  /*
   * TRAPPOLA DEL TAB: il focus non esce dal dialog finché è aperto.
   *
   * Senza, dall'ultimo elemento del pannello un Tab portava sui contenuti della
   * PAGINA DIETRO — misurato: si finiva sul CTA dell'hero, invisibile sotto
   * l'overlay. Il resto della pagina non è `inert`, quindi non basta l'`inert`
   * che questo componente mette su di sé da chiuso.
   *
   * ⚠️ LA LISTA DEI FOCUSABILI SI RICALCOLA A OGNI PRESSIONE, e non va
   * memorizzata all'apertura. Sembra spreco — una query del DOM per ogni Tab —
   * e la versione "furba" che la calcola una volta sola è quella che qualcuno
   * riscriverà prima o poi. Sarebbe sbagliata: il contenuto del pannello NON è
   * fisso. Instagram è reso solo se il config lo dichiara, lo switch di lingua
   * dipende dalle locali disponibili, e le voci di nav sono filtrate a runtime
   * da `isSectionLive`. Una lista congelata all'apertura punterebbe a nodi che
   * non ci sono più, o si fermerebbe prima dell'ultimo elemento vero — e il
   * ciclo si chiuderebbe nel punto sbagliato. Il costo è una querySelectorAll
   * su una decina di elementi, alla velocità di un dito che preme Tab.
   *
   * `getClientRects().length` scarta ciò che è nel DOM ma non renderizzato
   * (`display: none`): un elemento invisibile non deve entrare nel ciclo.
   */
  const handleTabKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;

    const root = event.currentTarget;
    const focusable = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (element) => element.getClientRects().length > 0
    );
    if (focusable.length === 0) return;

    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;
    const active = document.activeElement;

    if (event.shiftKey) {
      // All'indietro dal primo: si riparte dall'ultimo.
      if (active === first) {
        event.preventDefault();
        last.focus();
      }
      return;
    }
    // In avanti dall'ultimo: si torna al primo.
    if (active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const shellClass = cn(
    'bg-background text-foreground fixed inset-0 z-[60] flex flex-col lg:hidden',
    'transition-[opacity,transform] duration-300 ease-out',
    open ? 'translate-y-0 opacity-100' : 'pointer-events-none -translate-y-2 opacity-0'
  );

  const closeButton = (
    <button
      ref={closeButtonRef}
      type="button"
      onClick={onClose}
      aria-label={labels.close}
      className="text-foreground focus-visible:ring-accent inline-flex h-11 w-11 items-center justify-center rounded-sm outline-none focus-visible:ring-2"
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
        <path d="M6 6l12 12M18 6L6 18" />
      </svg>
    </button>
  );

  // ——— Variante "panel": chiaro con separatori ————————————————————————————
  if (variant === 'panel') {
    return (
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={labels.menu}
        aria-hidden={!open}
        inert={!open}
        onKeyDown={handleTabKey}
        className={shellClass}
      >
        {/* Cima: marchio centrato, X in alto a destra, filetto sotto. */}
        <div className="border-border relative flex min-h-20 items-center justify-center border-b px-4 py-3">
          {brand}
          <div className="absolute right-3 top-1/2 -mr-1 -translate-y-1/2">{closeButton}</div>
        </div>

        {/* Voci in lista, separate da filetti sottili. */}
        <nav aria-label={labels.mainNav} className="flex-1 overflow-y-auto px-6">
          <ul className="divide-border flex list-none flex-col divide-y p-0">
            {navItems.map((item) => {
              // Stessa regola di NavLinks: un href con '#' è un'ancora → <a> puro.
              const isRoute = item.href.startsWith('/') && !item.href.includes('#');
              const Component = isRoute && Link != null ? Link : 'a';
              return (
                <li key={item.id}>
                  <Component
                    href={item.href}
                    onClick={onClose}
                    className="font-display text-foreground focus-visible:ring-accent block rounded-sm py-4 text-2xl outline-none focus-visible:ring-2"
                  >
                    {item.label}
                  </Component>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Fondo: CTA primaria + riga azioni (telefono, social, lingua). */}
        <div className="border-border space-y-5 border-t px-6 py-6">
          {/*
            IL CLICK SULLA CTA CHIUDE IL MENU, come già fanno le voci di nav.
            Senza, il "Prenota" apriva il form di prenotazione SOPRA il menu
            rimasto aperto: due pannelli modali sovrapposti, e chiudendo il form
            si tornava dentro il menu invece che alla pagina.

            È un wrapper e non un `onClick` sullo slot: `primaryCta` è contenuto
            arbitrario dell'app — un <a>, un <button>, domani altro — e questo
            componente non può iniettargli una prop senza sapere cosa sia. Il
            click risale comunque fin qui, dalla tastiera come dal dito: Invio
            su un link emette un evento click che bubbla come gli altri.

            ⚠️ ORDINE, ed è la parte delicata. Il click fa DUE cose insieme:
            chiude questo menu e apre il form (che ascolta i click sui link
            '#prenota' delegando sul document). Entrambe finiscono nello stesso
            commit di React, e lì le cleanup di TUTTO l'albero girano prima delle
            create: quindi il ripristino del focus di questo menu — che è in una
            cleanup — gira PRIMA che il form metta a fuoco il suo primo campo, e
            non glielo ruba. Verificato a schermo su entrambe le app, non
            dedotto: se un domani questo ripristino si spostasse fuori da una
            cleanup, il focus tornerebbe all'hamburger con il form aperto.
          */}
          <div onClick={onClose}>{primaryCta}</div>
          {footer}
        </div>
      </div>
    );
  }

  // ——— Variante "centered" (default): look originale, invariato ————————————
  return (
    <div
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label={labels.menu}
      aria-hidden={!open}
      inert={!open}
      onKeyDown={handleTabKey}
      className={shellClass}
    >
      {/* Barra superiore con sola X di chiusura. */}
      <div className="flex h-20 items-center justify-end px-4 sm:px-6">
        <div className="-mr-2">{closeButton}</div>
      </div>

      {/* Voci di navigazione, centrate verticalmente. */}
      <nav
        aria-label={labels.mainNav}
        className="flex flex-1 flex-col items-start justify-center gap-10 px-8"
      >
        <NavLinks variant="mobile" items={navItems} onNavigate={onClose} link={Link} />
        {languageSwitcher}
      </nav>

      {/* Footer del menu (slot costruito dall'app: es. link Instagram). */}
      {footer && <div className="border-border border-t px-8 py-8">{footer}</div>}
    </div>
  );
}
