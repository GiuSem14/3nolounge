'use client';

import {groupByProducer, WINE_SECTIONS} from '@/lib/wine-list';
import {
  CourseHeading,
  formatPrice,
  GroupHeading,
  MenuGroup,
  MenuNotes,
  MenuRow
} from './qr-menu-shared';

/*
 * Scheda VINI della /qr — 16 etichette in tre sezioni, dal modulo dati.
 *
 * File a parte e 'use client' per la stessa ragione di `QrCocktails`: è
 * caricato con `next/dynamic`, quindi la carta dei vini pesa zero finché
 * qualcuno non seleziona questa scheda. Vedi il commento lì.
 *
 * `lib/wine-list.ts` è un modulo di soli dati (zero import): stessa fonte della
 * carta in home, nessuna copia.
 *
 * ── DUE PREZZI PER RIGA, E UNO PUÒ MANCARE ──────────────────────────────────
 *
 * Bottiglia sempre, calice solo se c'è. `glass` assente NON è un buco nei dati:
 * il Pinot Nero di Franz Haas al calice non si serve, e scrivere una cifra
 * inventata o un trattino direbbe una cosa diversa dal non scrivere niente.
 *
 * Il prefisso 'cal.' arriva dall'i18n come le note (prop `glassPrefix`): è
 * l'unica parola di questa scheda che non sia un nome proprio o un numero.
 *
 * ── I PRODUTTORI RAGGRUPPANO, E LA GRAFIA CONTA ─────────────────────────────
 *
 * `groupByProducer` raggruppa sulla STRINGA del produttore, quindi 'Muruassicu'
 * e 'Muruasiccu' fanno due gruppi distinti. È una delle due incongruenze note
 * della carta trascritta, ed è voluto che si vedano invece di essere sanate a
 * mano: vanno chieste al cliente, non indovinate.
 *
 * ⛔ OGGI QUESTO FILE NON VA IN PAGINA, ED È VOLUTO.
 *
 * `WINE_LIST_VERIFIED` è `false`: nomi, produttori e prezzi sono trascritti da
 * una foto storta e il cliente NON li ha riletti. Finché resta `false` la
 * linguetta "Vini" non viene resa e questo chunk non viene mai scaricato —
 * il gate sta in app/qr/page.tsx (`showWines`) e, come seconda rete, nel ramo
 * che monta il componente in QrMenu.
 *
 * Perché serviva un gate QUI e non bastava la guard di build: la guard blocca
 * il deploy di produzione solo quando `preLaunch` scende, perché in pre-apertura
 * la home non è montata e le carte non le vede nessuno. La /qr è l'eccezione —
 * sta in STANDALONE_PATHS e risponde ANCHE ADESSO, su un URL stampato sui QR
 * dei tavoli. Senza questo gate, la prima carta di 3No visibile al pubblico
 * sarebbe stata l'unica che il repo dichiara inattendibile.
 *
 * Il file resta qui, completo e compilato, non commentato via: quando Niccolò
 * rilegge la carta si porta il flag a `true` in lib/wine-list.ts e la scheda
 * ricompare. Non c'è altro da rimettere.
 */
export interface QrWinesProps {
  /** Titoli delle sezioni per id ('metodo-classico' → 'Metodo Classico'), da i18n. */
  sectionLabels: Readonly<Record<string, string>>;
  /** Prefisso del prezzo al calice ('cal.'), da i18n. */
  glassPrefix: string;
  /** Note obbligatorie, già risolte dall'i18n dalla pagina server. */
  notes: readonly string[];
}

export default function QrWines({sectionLabels, glassPrefix, notes}: QrWinesProps) {
  return (
    <>
      {WINE_SECTIONS.map((section) => (
        <MenuGroup
          key={section.id}
          heading={<CourseHeading>{sectionLabels[section.id] ?? section.id}</CourseHeading>}
        >
          {groupByProducer(section.wines).map((group) => (
            /*
             * Il produttore è l'intestazione di un sotto-elenco, non una riga
             * della carta: sta in un `<li>` che contiene a sua volta la lista
             * delle sue etichette. Annidare liste è il modo in cui un lettore
             * di schermo capisce che "Brugnano" non è un vino da 35 €.
             */
            <li key={group.producer}>
              <GroupHeading>{group.producer}</GroupHeading>
              <ul className="mt-3 flex list-none flex-col gap-4 p-0">
                {group.wines.map((wine) => (
                  <MenuRow
                    key={wine.id}
                    name={wine.label ?? group.producer}
                    price={formatPrice(wine.bottle)}
                    secondaryPrice={
                      wine.glass != null ? `${glassPrefix} ${formatPrice(wine.glass)}` : undefined
                    }
                  />
                ))}
              </ul>
            </li>
          ))}
        </MenuGroup>
      ))}
      <MenuNotes notes={notes} />
    </>
  );
}
