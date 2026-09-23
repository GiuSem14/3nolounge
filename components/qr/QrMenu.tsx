'use client';

import dynamic from 'next/dynamic';
import {useCallback, useEffect, useId, useRef, useState} from 'react';
import QrDishes, {type QrDishCourse} from './QrDishes';

/*
 * IL PULSANTE "MENÙ" DELLA /qr, e le carte che apre.
 *
 * Un solo bottone in pila con gli altri; toccandolo si apre QUI SOTTO un
 * pannello a schede — Cucina, Cocktail, e Vini quando è pubblicabile — invece
 * di portare altrove. Chi inquadra il QR è seduto al tavolo: mandarlo su
 * un'altra pagina per leggere la carta, e poi farlo tornare indietro per
 * prenotare, è un giro in più su una connessione che al mare non è mai buona.
 *
 * "CUCINA" E NON "MENÙ" per la prima scheda: il bottone si chiama già Menù, e
 * una scheda che ripete il nome del contenitore non dice a nessuno cosa
 * contiene. Le schede sono i pezzi del menù, non tanti menù.
 *
 * ⛔ QUANTE SCHEDE CI SONO DIPENDE DAI DATI, NON DAL LAYOUT. Vini si rende solo
 * con `WINE_LIST_VERIFIED === true` — vedi la prop `showWines`. Oggi il flag è
 * `false` e le linguette a schermo sono DUE. Non è una svista di chi legge il
 * codice aspettandosene tre.
 *
 * ── COSA SI CARICA, E QUANDO ────────────────────────────────────────────────
 *
 * Cucina è dentro il chunk della pagina: è la scheda aperta per prima, e
 * differirla vorrebbe dire mostrare un pannello vuoto proprio mentre uno lo sta
 * guardando. Cocktail e Vini invece arrivano con `next/dynamic`, cioè due
 * chunk separati scaricati alla prima selezione della rispettiva scheda. Chi
 * apre il menù per leggere i piatti — la maggioranza — non paga mai i trenta
 * cocktail e le sedici etichette.
 *
 * ── PERCHÉ ATTIVAZIONE AUTOMATICA ───────────────────────────────────────────
 *
 * Le frecce spostano il fuoco E cambiano scheda nello stesso gesto (pattern
 * "automatic activation" delle WAI-ARIA Practices). È la forma che ci si
 * aspetta da delle schede, e qui non ha il difetto che di solito la sconsiglia:
 * il contenuto non arriva da un server ma da un chunk locale di pochi KB, e
 * viene comunque caricato solo quando la scheda diventa attiva — cioè quando
 * serve davvero. `tabIndex` a rotazione (roving): dalla pila dei bottoni il Tab
 * entra nel gruppo una volta sola, sulla scheda attiva, e le altre due si
 * raggiungono con le frecce, non con altri due Tab.
 *
 * ── PERCHÉ NON C'È UNA TRAPPOLA DEL FUOCO ───────────────────────────────────
 *
 * Perché non è una finestra modale: è un pannello che si apre nella pagina,
 * sopra bottoni che restano visibili e usabili. Intrappolare il fuoco qui
 * impedirebbe di raggiungere "Prenota" con la tastiera senza prima chiudere la
 * carta — cioè romperebbe la cosa più importante della pagina per rispettare la
 * regola di un pattern diverso da questo. Quello che serve a un pannello a
 * comparsa è che il fuoco non si PERDA, ed è garantito da due cose: il pannello
 * sta subito dopo il suo bottone nel DOM (quindi Tab ci entra in ordine
 * naturale, e continua verso i bottoni sotto), ed Esc lo chiude riportando il
 * fuoco sul bottone che lo ha aperto — senza il quale, chiudendo, il fuoco
 * finirebbe sul `<body>`.
 */

const PANEL_LOADING = (
  <p className="font-ui text-qr-panel-note py-6 text-center text-sm">Un momento…</p>
);

const QrCocktails = dynamic(() => import('./QrCocktails'), {
  loading: () => PANEL_LOADING
});
const QrWines = dynamic(() => import('./QrWines'), {
  loading: () => PANEL_LOADING
});

type TabId = 'cucina' | 'cocktail' | 'vini';

/*
 * L'ORDINE delle linguette, che è l'unica cosa che resta qui: si mangia, si
 * beve, si sceglie il vino. Le ETICHETTE arrivano invece dalle props — erano
 * scritte qui in italiano, e da quando la /qr è bilingue la lingua la conosce
 * solo la pagina (vedi lib/qr-lang.ts).
 */
const TAB_ORDER: readonly TabId[] = ['cucina', 'cocktail', 'vini'];

export interface QrMenuProps {
  /**
   * Etichetta del bottone (aperto/chiuso), testo del gruppo di schede e nomi
   * delle tre linguette: tutto già nella lingua della pagina.
   */
  labels: {
    open: string;
    close: string;
    tablist: string;
    tabs: Readonly<Record<TabId, string>>;
  };
  /** Locale del formato prezzi, passato alle due carte caricate a richiesta. */
  priceLocale: string;
  /** Carta cibo già risolta dalla pagina server: nomi da i18n, prezzi formattati. */
  dishCourses: readonly QrDishCourse[];
  /** Note per scheda, già risolte dall'i18n. */
  notes: {cucina: readonly string[]; cocktail: readonly string[]; vini: readonly string[]};
  /** Titoli delle sezioni della carta vini, per id. */
  wineSectionLabels: Readonly<Record<string, string>>;
  /** Prefisso del prezzo al calice ('cal.'). */
  wineGlassPrefix: string;
  /**
   * Se mostrare la scheda VINI. `false` ⇒ la linguetta non esiste proprio, e
   * il pannello ne ha due.
   *
   * ⛔ NON è una preferenza di layout: è `WINE_LIST_VERIFIED`, calcolato dalla
   * pagina (server) e passato qui come booleano. La carta dei vini è trascritta
   * da una foto e il cliente non l'ha ancora riletta, e la /qr è pubblica ORA —
   * il middleware la lascia passare anche con `preLaunch: true`. Pubblicare
   * quei prezzi su un URL stampato sui tavoli vuol dire che qualcuno si aspetta
   * di pagarli.
   *
   * ⚠️ IL FLAG ARRIVA COME PROP, E NON SI IMPORTA QUI. Importare
   * `WINE_LIST_VERIFIED` in questo file tirerebbe `lib/wine-list.ts` — e con
   * lui le sedici etichette — dentro il chunk iniziale, esattamente ciò che
   * `next/dynamic` serve a evitare. Un booleano costa quattro byte nel payload;
   * l'import costerebbe la carta intera a chi non la apre.
   */
  showWines: boolean;
  /** Classi del bottone, così la pila resta identica agli altri (page.tsx). */
  buttonClassName: string;
}

export function QrMenu({
  labels,
  priceLocale,
  dishCourses,
  notes,
  wineSectionLabels,
  wineGlassPrefix,
  showWines,
  buttonClassName
}: QrMenuProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<TabId>('cucina');

  /*
   * Le schede EFFETTIVE. Tutta la navigazione (frecce, giro, Home/End, roving
   * tabindex) legge questa lista e non `ALL_TABS`: togliendo una linguetta il
   * giro delle frecce si accorcia da sé, invece di passare per una scheda che
   * non c'è. `active` non può valere 'vini' quando è nascosta — parte da
   * 'cucina' e cambia solo per selezione di una linguetta resa.
   */
  const tabs = (showWines ? TAB_ORDER : TAB_ORDER.filter((id) => id !== 'vini')).map((id) => ({
    id,
    label: labels.tabs[id]
  }));

  const baseId = useId();
  const panelId = `${baseId}-panel`;
  const tabId = (id: TabId) => `${baseId}-tab-${id}`;

  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const tabRefs = useRef(new Map<TabId, HTMLButtonElement>());
  const scrollRef = useRef<HTMLDivElement | null>(null);

  /*
   * Cambio scheda: il pannello torna in cima. Senza, passando da trenta
   * cocktail scorsi a metà alla carta dei vini si atterra a metà dei vini,
   * su una riga a caso, e sembra che la scheda non sia cambiata.
   */
  const selectTab = useCallback((id: TabId) => {
    setActive(id);
    tabRefs.current.get(id)?.focus();
    if (scrollRef.current != null) scrollRef.current.scrollTop = 0;
  }, []);

  const onTabKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      const i = tabs.findIndex((tab) => tab.id === active);
      let next: number | null = null;
      if (event.key === 'ArrowRight') next = (i + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      if (next == null) return;
      event.preventDefault();
      const tab = tabs[next];
      if (tab != null) selectTab(tab.id);
    },
    [active, selectTab, tabs]
  );

  /*
   * Esc chiude e RIPORTA IL FUOCO sul bottone. Vive su un listener di document
   * e non sul pannello perché deve funzionare anche col fuoco su una scheda o
   * dentro l'area che scorre, e perché `keydown` su un contenitore non lo
   * riceve se il fuoco è su un figlio che ferma la propagazione.
   */
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className={buttonClassName}
      >
        {open ? labels.close : labels.open}
      </button>

      {/*
        Il pannello sta QUI, fra il suo bottone e il resto della pila: aprendolo
        spinge in giù i bottoni sotto e non tocca niente sopra, quindi la pagina
        non salta sotto le dita di chi ha appena toccato "Menù".

        `max-h` + `overflow-y-auto` sull'area interna: senza, sessanta righe
        renderebbero la pagina altissima e "Prenota" finirebbe a una decina di
        schermate di distanza. Con il tetto, la carta scorre per conto suo e i
        bottoni restano a un pollice di scroll.

        `tabIndex={0}` sull'area che scorre: un riquadro con lo scroll che non
        contiene elementi attivabili non è raggiungibile da tastiera, e chi
        naviga senza mouse non potrebbe scorrerlo (WCAG 2.1.1).
      */}
      {open ? (
        <div
          id={panelId}
          className="bg-qr-panel border-qr-panel-rule -mt-1 rounded-xl border p-4"
        >
          <div role="tablist" aria-label={labels.tablist} className="flex gap-1">
            {tabs.map((tab) => {
              const isActive = tab.id === active;
              return (
                <button
                  key={tab.id}
                  ref={(node) => {
                    if (node != null) tabRefs.current.set(tab.id, node);
                    else tabRefs.current.delete(tab.id);
                  }}
                  type="button"
                  role="tab"
                  id={tabId(tab.id)}
                  aria-selected={isActive}
                  /* Il bersaglio è il TABPANEL, non il contenitore: quello è
                     ciò che il bottone "Menù" apre e chiude (`aria-controls`
                     suo), questo è ciò che la scheda commuta. Puntarli allo
                     stesso id direbbe a un lettore di schermo che le tre
                     schede governano anche l'apertura del pannello. */
                  aria-controls={`${panelId}-content`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => selectTab(tab.id)}
                  onKeyDown={onTabKeyDown}
                  className={`font-ui focus-visible:ring-qr-teal focus-visible:ring-offset-qr-panel min-h-[44px] flex-1 rounded-lg px-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                    isActive
                      ? 'bg-qr-panel-tab text-qr-panel-tab-fg'
                      : 'text-qr-panel-fg/80 hover:text-qr-panel-fg'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            ref={scrollRef}
            role="tabpanel"
            id={`${panelId}-content`}
            aria-labelledby={tabId(active)}
            tabIndex={0}
            /*
             * 45vh, MISURATO e non scelto a occhio. A 375×812 un pannello da
             * 55vh spingeva "Prenota" a 801px dall'alto: dentro il viewport per
             * 11 pixel, cioè fuori vista per chiunque. Con 45vh resta a ~719,
             * visibile per intero senza scorrere. In `vh` e non in pixel perché
             * la stessa proporzione regge sia sull'iPhone SE sia su un telefono
             * alto: è la quota di schermo che la carta può prendersi, non una
             * misura.
             */
            className="focus-visible:ring-qr-teal mt-4 max-h-[45vh] overflow-y-auto rounded-lg pr-1 focus-visible:outline-none focus-visible:ring-2"
          >
            {active === 'cucina' ? (
              <QrDishes courses={dishCourses} notes={notes.cucina} />
            ) : null}
            {active === 'cocktail' ? (
              <QrCocktails notes={notes.cocktail} priceLocale={priceLocale} />
            ) : null}
            {/* `showWines &&`: seconda rete. `active` non può valere 'vini'
                senza la linguetta, ma questo ramo è ciò che monta davvero il
                componente — e quindi ciò che scarica il chunk con i prezzi.
                Metterci la condizione qui significa che, comunque ci si
                arrivasse, la carta non verrebbe resa. */}
            {showWines && active === 'vini' ? (
              <QrWines
                sectionLabels={wineSectionLabels}
                glassPrefix={wineGlassPrefix}
                notes={notes.vini}
                priceLocale={priceLocale}
              />
            ) : null}
          </div>
        </div>
      ) : null}
    </>
  );
}
