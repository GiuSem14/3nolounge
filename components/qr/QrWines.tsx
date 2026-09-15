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
 * ⛔ ATTENZIONE, ED È LA COSA PIÙ IMPORTANTE DI QUESTO FILE.
 *
 * `WINE_LIST_VERIFIED` è ancora `false`: nomi, produttori e prezzi sono
 * trascritti da una foto storta e il cliente NON li ha riletti. Finora non era
 * un problema pratico perché l'unica carta a schermo stava nella home, che in
 * pre-apertura non è montata. LA /qr INVECE È RAGGIUNGIBILE ORA: il middleware
 * la lascia passare anche con `preLaunch: true` (è in STANDALONE_PATHS), quindi
 * questa scheda pubblica prezzi non verificati su un URL vivo, stampato su un
 * QR che sta sui tavoli.
 *
 * La guard continua a bloccare il BUILD di produzione solo quando `preLaunch`
 * scende (vedi next.config.ts), quindi qui NON scatta. Se la cosa non va bene,
 * la riga da scrivere è una: rendere questa scheda solo se
 * `WINE_LIST_VERIFIED === true`, e togliere "Vini" dalle schede altrimenti.
 * Non è stato fatto di iniziativa perché le tre schede sono state chieste tutte
 * e tre, e far sparire una scheda è una decisione di prodotto, non un fix.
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
