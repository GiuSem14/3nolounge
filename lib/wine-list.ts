/**
 * Carta dei vini di 3No: tre sezioni, vini raggruppati per produttore, prezzo
 * alla bottiglia e al calice.
 *
 * ── ⛔ NON È CONFERMATA DAL CLIENTE ─────────────────────────────────────────
 *
 * Questa trascrizione viene da una FOTO STORTA della carta stampata. Nomi,
 * produttori e prezzi sono stati letti da lì e NON sono ancora stati verificati
 * da Niccolò. Su una carta vini un errore di lettura non è un refuso: è un
 * prezzo sbagliato a un cliente che ordina.
 *
 * Perciò `WINE_LIST_VERIFIED` qui sotto è `false`, e finché lo è la guard
 * (lib/config-checks.ts) fa fallire `check-config` e il build di produzione.
 * Non è una nota da ricordarsi: è un blocco, per lo stesso motivo per cui lo
 * sono `PRIVACY_POLICY_EXISTS` e `menu.isSample`.
 *
 * ── DUE INCONGRUENZE NOTE, LASCIATE COM'ERANO ───────────────────────────────
 *
 * 1. DUE ROSATI SOTTO SEZIONI CHE NON SONO LA LORO: 'OSA (Rosato)' sta nei
 *    bianchi ed 'Etna Rosato' sta nei rossi. Sulla carta stampata è così. Non
 *    li ho spostati né ho creato una sezione "Rosati": sarebbe stato riscrivere
 *    la struttura del cliente, e la struttura è una sua scelta finché non dice
 *    il contrario. Da chiedergli insieme al resto.
 *
 * 2. LO STESSO PRODUTTORE SCRITTO IN DUE MODI: 'Muruassicu' fra i bianchi,
 *    'Muruasiccu' fra i rossi. Una delle due è sbagliata — quasi certamente
 *    una sola lettera invertita — ma indovinare QUALE vuol dire scrivere male
 *    il nome di un'azienda vera. Ricopiate entrambe come stanno, e per questo
 *    il raggruppamento per produttore le tratta come due produttori diversi:
 *    è la conseguenza visibile dell'incertezza, e va bene che si veda.
 *
 * ── PERCHÉ QUI E NON NEL CONFIG ─────────────────────────────────────────────
 *
 * Stessa ragione di `cocktail-menu.ts`: `RestaurantConfig` è un tipo condiviso
 * con Al Fogher e non ha un campo per una lista di vini — ha solo
 * `cellar: CellarStat`, che è il CONTEGGIO di etichette dello statement block
 * di Al Fogher, non un elenco. Aggiungerlo vorrebbe dire toccare un pacchetto
 * in produzione per una cosa che oggi serve a una app sola.
 *
 * I prezzi sono NUMERI: simbolo e separatore li mette la lingua a schermo.
 */

/** Un vino, come sta sulla carta. */
export interface Wine {
  /** Chiave stabile (slug): `key` di React, non si mostra. */
  id: string;
  /**
   * Produttore, ricopiato dalla carta. È anche la chiave del raggruppamento:
   * due grafie diverse fanno due gruppi diversi (vedi l'incongruenza 2).
   */
  producer: string;
  /**
   * Etichetta: nome del vino o vitigno. Assente quando la carta riporta solo il
   * produttore — è il caso del Metodo Classico, dove 'Brugnano Brut' è già
   * produttore + tipo e non c'è un nome di etichetta separato.
   */
  label?: string;
  /** Prezzo alla bottiglia, in euro. */
  bottle: number;
  /**
   * Prezzo al calice, in euro. ASSENTE = non si serve al calice, e non è un
   * dato mancante: il Pinot Nero di Franz Haas sulla carta il calice non ce
   * l'ha. Una riga vuota direbbe un'altra cosa.
   */
  glass?: number;
}

/** Una sezione della carta, nell'ordine in cui sta stampata. */
export interface WineSection {
  /** Chiave stabile: aggancia il titolo tradotto nell'i18n. */
  id: string;
  wines: readonly Wine[];
}

/**
 * ⛔ Portare a `true` SOLO dopo che Niccolò ha riletto nomi, produttori e
 * prezzi sulla carta vera. Finché è `false` il go-live è bloccato.
 *
 * Tipizzata `boolean` e non lasciata al letterale `false` di proposito: così il
 * ramo che rende la carta resta codice vivo per TypeScript e per il linter,
 * invece di diventare un ramo morto che il prossimo passaggio cancella. Stessa
 * forma di `PRIVACY_POLICY_EXISTS`.
 */
export const WINE_LIST_VERIFIED: boolean = false;

export const WINE_SECTIONS: readonly WineSection[] = [
  {
    id: 'metodo-classico',
    wines: [
      {id: 'brugnano-brut', producer: 'Brugnano', label: 'Brut', bottle: 35, glass: 8},
      {
        id: 'brugnano-dosaggio-zero',
        producer: 'Brugnano',
        label: 'Dosaggio Zero',
        bottle: 40,
        glass: 10
      },
      {
        id: 'aaron-montis-dosaggio-zero',
        producer: 'Aaron Montis',
        label: 'Dosaggio Zero',
        bottle: 70,
        glass: 15
      },
      {id: 'milazzo-brut', producer: 'Milazzo', label: 'Brut', bottle: 35, glass: 8}
    ]
  },
  {
    id: 'bianchi',
    wines: [
      {id: 'caruso-inzolia', producer: 'Caruso Minnini', label: 'Inzolia', bottle: 25, glass: 6},
      {
        id: 'caruso-catarratto',
        producer: 'Caruso Minnini',
        label: 'Catarratto',
        bottle: 25,
        glass: 6
      },
      {
        id: 'caruso-chardonnay',
        producer: 'Caruso Minnini',
        label: 'Chardonnay',
        bottle: 25,
        glass: 6
      },
      // ⚠️ ROSATO fra i bianchi: è così sulla carta. Vedi l'incongruenza 1.
      {
        id: 'caruso-osa-rosato',
        producer: 'Caruso Minnini',
        label: 'OSA (Rosato)',
        bottle: 28,
        glass: 7
      },
      {id: 'cali-blues-grillo', producer: 'Paolo Calì', label: 'Blues Grillo', bottle: 25, glass: 6},
      // ⚠️ 'Muruassicu' con due S: fra i rossi lo stesso produttore è scritto
      // 'Muruasiccu'. Vedi l'incongruenza 2 — nessuna delle due è "corretta"
      // finché non lo dice il cliente.
      {
        id: 'muruassicu-carricante-catarratto',
        producer: 'Muruassicu',
        label: 'Carricante/Catarratto',
        bottle: 40,
        glass: 10
      },
      {
        id: 'bonsignore-io-grillo',
        producer: 'Baglio Bonsignore',
        label: 'IO Grillo',
        bottle: 35,
        glass: 8
      }
    ]
  },
  {
    id: 'rossi',
    wines: [
      {id: 'muruasiccu-etna-rosso', producer: 'Muruasiccu', label: 'Etna Rosso', bottle: 40, glass: 10},
      // ⚠️ ROSATO fra i rossi: è così sulla carta. Vedi l'incongruenza 1.
      {
        id: 'muruasiccu-etna-rosato',
        producer: 'Muruasiccu',
        label: 'Etna Rosato',
        bottle: 40,
        glass: 10
      },
      {id: 'caruso-perripo', producer: 'Caruso Minnini', label: 'Perripò', bottle: 25, glass: 6},
      // Senza `glass`: sulla carta questo non si serve al calice.
      {id: 'haas-pinot-nero', producer: 'Franz Haas', label: 'Pinot Nero', bottle: 45},
      {
        id: 'bonsignore-petricore-syrah',
        producer: 'Baglio Bonsignore',
        label: 'Petricore Syrah',
        bottle: 35,
        glass: 8
      }
    ]
  }
];

/**
 * Vini raggruppati per produttore dentro ciascuna sezione, nell'ordine di
 * apparizione. Il raggruppamento si calcola, non si scrive: scriverlo a mano
 * significherebbe tenere due volte l'informazione "di chi è questo vino".
 *
 * ⚠️ La chiave è la STRINGA del produttore, quindi 'Muruassicu' e 'Muruasiccu'
 * finiscono in due gruppi distinti. È voluto: vedi l'incongruenza 2.
 */
export function groupByProducer(
  wines: readonly Wine[]
): readonly {producer: string; wines: readonly Wine[]}[] {
  const groups: {producer: string; wines: Wine[]}[] = [];
  for (const wine of wines) {
    const last = groups.find((g) => g.producer === wine.producer);
    if (last) last.wines.push(wine);
    else groups.push({producer: wine.producer, wines: [wine]});
  }
  return groups;
}
