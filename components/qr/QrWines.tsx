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
 * e 'Muruasiccu' fanno due gruppi distinti. È una delle due domande ancora
 * aperte col cliente (vedi la testata di lib/wine-list.ts), ed è voluto che si
 * veda invece di essere sanata a mano: va chiesta, non indovinata.
 *
 * ── IL GATE C'È ANCORA, ANCHE SE ORA È APERTO ───────────────────────────────
 *
 * `WINE_LIST_VERIFIED` è `true` da quando il cliente ha fornito la carta, e la
 * linguetta "Vini" viene resa. Il gate però non è stato tolto: sta in
 * app/qr/page.tsx (`showWines`) e, come seconda rete, nel ramo che monta il
 * componente in QrMenu. Abbassare il flag rimette tutto com'era, chunk
 * compreso, senza toccare una riga di markup.
 *
 * Perché il gate qui e non solo la guard di build: la guard blocca il deploy di
 * produzione solo quando `preLaunch` scende, perché in pre-apertura la home non
 * è montata e le carte non le vede nessuno. La /qr è l'eccezione — sta in
 * STANDALONE_PATHS e risponde ANCHE ADESSO, su un URL stampato sui QR dei
 * tavoli. Quando la carta non era confermata, questo gate era l'unica cosa che
 * teneva fuori dal pubblico la sola carta che il repo dichiarava inattendibile.
 */
export interface QrWinesProps {
  /** Titoli delle sezioni per id ('metodo-classico' → 'Metodo Classico'), da i18n. */
  sectionLabels: Readonly<Record<string, string>>;
  /** Prefisso del prezzo al calice ('cal.'), da i18n. */
  glassPrefix: string;
  /** Note obbligatorie, già risolte dall'i18n dalla pagina server. */
  notes: readonly string[];
  /** Locale del formato prezzi ('it-IT', 'en-GB'), deciso dalla pagina. */
  priceLocale: string;
}

export default function QrWines({
  sectionLabels,
  glassPrefix,
  notes,
  priceLocale
}: QrWinesProps) {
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
                    price={formatPrice(wine.bottle, priceLocale)}
                    secondaryPrice={
                      wine.glass != null
                        ? `${glassPrefix} ${formatPrice(wine.glass, priceLocale)}`
                        : undefined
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
