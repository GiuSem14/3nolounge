'use client';

import {useCallback, useEffect, useId, useRef, useState} from 'react';
import {QR_LANG_COOKIE, QR_LANGS, QR_UI, type QrLang, qrPath} from '@/lib/qr-lang';

/*
 * Selettore di lingua della /qr: pillola col globo in alto a destra, menu a
 * tendina sotto.
 *
 * ── PERCHÉ LINK E NON BOTTONI ───────────────────────────────────────────────
 *
 * Le voci del menu sono `<a href>` verso l'altra versione della pagina. Tre
 * conseguenze, tutte volute: si aprono anche col tasto centrale o in una scheda
 * nuova, Invio le attiva senza codice nostro, e la navigazione fra `/qr` e
 * `/qr/en` è un caricamento pieno — che qui è giusto, perché le due pagine
 * hanno root layout diversi (`<html lang>` cambia) e Next non può scambiarne
 * uno per l'altro in client-side.
 *
 * Il cookie della scelta si scrive nel `click`, prima che il browser segua il
 * link: è la stessa cosa che fa il resto del sito quando si cambia lingua, e
 * serve a spegnere l'auto-rilevamento (vedi QrAutoLang).
 *
 * ── LE BANDIERE SONO SVG, NON EMOJI ─────────────────────────────────────────
 *
 * Su Windows le emoji bandiera non hanno glifo e il browser ripiega sulle due
 * lettere del codice paese: "IT" dentro un menu dove accanto c'è già scritto
 * "IT" sul pulsante. Disegnate qui come rettangoli, sono quattro tag l'una.
 *
 * `aria-hidden`: la bandiera non è il nome della lingua — quello è il testo
 * accanto, che porta anche il proprio `lang`. Una bandiera non è nemmeno una
 * lingua (l'inglese non è la bandiera del Regno Unito), ma è il segnale che chi
 * arriva da un QR riconosce prima di leggere.
 */
const FLAGS: Record<QrLang, React.ReactElement> = {
  it: (
    <svg viewBox="0 0 21 15" className="h-3.5 w-5 shrink-0 rounded-[2px]" aria-hidden="true">
      <rect width="21" height="15" fill="#f1f1f1" />
      <rect width="7" height="15" fill="#009246" />
      <rect x="14" width="7" height="15" fill="#ce2b37" />
    </svg>
  ),
  en: (
    <svg viewBox="0 0 21 15" className="h-3.5 w-5 shrink-0 rounded-[2px]" aria-hidden="true">
      <rect width="21" height="15" fill="#012169" />
      <path d="M0 0l21 15M21 0L0 15" stroke="#f1f1f1" strokeWidth="3" />
      <path d="M0 0l21 15M21 0L0 15" stroke="#c8102e" strokeWidth="1.6" />
      <path d="M10.5 0v15M0 7.5h21" stroke="#f1f1f1" strokeWidth="5" />
      <path d="M10.5 0v15M0 7.5h21" stroke="#c8102e" strokeWidth="3" />
    </svg>
  )
};

export interface QrLangSwitcherProps {
  /** Lingua della pagina che sta rendendo lo switcher. */
  current: QrLang;
}

export function QrLangSwitcher({current}: QrLangSwitcherProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef(new Map<QrLang, HTMLAnchorElement>());
  const menuId = `${useId()}-lang`;
  const ui = QR_UI[current];

  const close = useCallback((refocus: boolean) => {
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  }, []);

  /*
   * Esc chiude e RIMETTE IL FUOCO sul pulsante: senza, il fuoco resterebbe su
   * una voce appena smontata e ripartirebbe dall'inizio della pagina. Su
   * `document` e non sul menu, così funziona anche col fuoco sul pulsante.
   */
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [close, open]);

  /*
   * Chiusura al tocco fuori. `pointerdown` e non `click`: si chiude appena il
   * dito tocca, non quando lo si alza, ed è ciò che ci si aspetta da un menu su
   * mobile. Il pulsante è escluso, altrimenti chiuderebbe qui e riaprirebbe nel
   * suo onClick — cioè non si chiuderebbe mai.
   */
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (target == null) return;
      if (menuRef.current?.contains(target) === true) return;
      if (buttonRef.current?.contains(target) === true) return;
      setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [open]);

  // All'apertura il fuoco entra nel menu, sulla lingua attiva: da tastiera il
  // menu è aperto E raggiungibile, non solo visibile.
  useEffect(() => {
    if (!open) return;
    itemRefs.current.get(current)?.focus();
  }, [current, open]);

  /** Frecce, Home e End fra le voci; il giro è circolare come nelle linguette. */
  const onItemKeyDown = (event: React.KeyboardEvent<HTMLAnchorElement>, index: number) => {
    let next: number | null = null;
    if (event.key === 'ArrowDown') next = (index + 1) % QR_LANGS.length;
    else if (event.key === 'ArrowUp') next = (index - 1 + QR_LANGS.length) % QR_LANGS.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = QR_LANGS.length - 1;
    if (next == null) return;
    event.preventDefault();
    const lang = QR_LANGS[next];
    if (lang != null) itemRefs.current.get(lang.code)?.focus();
  };

  /*
   * La scelta manuale, registrata PRIMA di seguire il link. Cookie di sessione
   * (niente `max-age`): è ciò che la cookie policy dichiara per `NEXT_LOCALE` —
   * vedi il commento in lib/qr-lang.ts, dove c'è anche il perché non è un
   * cookie nuovo.
   */
  const rememberChoice = (code: QrLang) => {
    const secure = window.location.protocol === 'https:' ? '; secure' : '';
    document.cookie = `${QR_LANG_COOKIE}=${code}; path=/; samesite=lax${secure}`;
  };

  return (
    <div className="relative">
      {/*
        Pillola: bordo sottile, fondo trasparente — non compete col logo né coi
        bottoni pieni sotto. 44×44 di area toccabile (min-h-11 + padding), che è
        il minimo di WCAG 2.5.8 e la dimensione sotto la quale su un telefono si
        sbaglia bersaglio.
      */}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={ui.langLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        className="border-qr-border text-qr-fg font-ui focus-visible:ring-qr-teal focus-visible:ring-offset-qr-bg hover:bg-qr-surface/60 inline-flex min-h-11 items-center gap-2 rounded-full border bg-transparent px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
      >
        {/* Globo: stroke come le altre icone del progetto, mai riempito. */}
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
          className="shrink-0"
        >
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18" />
          <path d="M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z" />
        </svg>
        {QR_LANGS.find((lang) => lang.code === current)?.short ?? current.toUpperCase()}
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
          className={`shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open ? (
        /*
          Tendina ancorata SOTTO A DESTRA (`right-0`): il pulsante sta nell'angolo
          destro, e un menu allineato a sinistra uscirebbe dallo schermo. Fondo
          chiaro come chiede un menu di scelta — è il `qr-fg` della palette, cioè
          il colore del testo della pagina usato come superficie, col fondo scuro
          come testo: stesso paio di colori, ruoli invertiti, contrasto identico.
        */
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label={ui.langLabel}
          className="bg-qr-fg border-qr-border absolute right-0 z-10 mt-2 min-w-48 overflow-hidden rounded-xl border shadow-xl"
        >
          {QR_LANGS.map((lang, index) => {
            const isActive = lang.code === current;
            return (
              <a
                key={lang.code}
                ref={(node) => {
                  if (node == null) itemRefs.current.delete(lang.code);
                  else itemRefs.current.set(lang.code, node);
                }}
                href={qrPath(lang.code)}
                // `lang` sulla voce: il nome della lingua è scritto NELLA
                // lingua, e senza questo una sintesi vocale italiana leggerebbe
                // "English" con la pronuncia italiana.
                lang={lang.code}
                hrefLang={lang.code}
                role="menuitemradio"
                aria-checked={isActive}
                onKeyDown={(event) => onItemKeyDown(event, index)}
                onClick={() => {
                  rememberChoice(lang.code);
                  setOpen(false);
                }}
                className="font-ui text-qr-bg hover:bg-qr-bg/10 focus-visible:bg-qr-bg/10 flex min-h-11 items-center gap-3 px-4 py-2.5 text-sm no-underline focus-visible:outline-none"
              >
                {FLAGS[lang.code]}
                <span className="flex-1">{lang.name}</span>
                {/* Spunta sulla lingua attiva. Lo stato lo dice `aria-checked`:
                    qui è il segno per chi guarda, quindi `aria-hidden`. */}
                {isActive ? (
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <path d="m5 13 4 4L19 7" />
                  </svg>
                ) : null}
              </a>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
