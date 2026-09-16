/**
 * Carta dei vini di 3No: tre sezioni, vini raggruppati per produttore, prezzo
 * alla bottiglia e al calice.
 *
 * ── LA CARTA È QUELLA DATA DAL CLIENTE ──────────────────────────────────────
 *
 * La trascrizione nasceva da una foto storta della carta stampata. Il cliente
 * ha poi fornito la carta e ne ha autorizzato la pubblicazione: `WINE_LIST_
 * VERIFIED` è `true` e la guard non blocca più niente.
 *
 * Restano vere due cose. La prima è che su una carta vini un errore di lettura
 * non è un refuso: è un prezzo sbagliato a un cliente che ordina, quindi ogni
 * modifica qui sotto va riletta sulla carta vera e non a memoria. La seconda
 * sta nel paragrafo che segue.
 *
 * ── ⚠️ DUE DOMANDE APERTE AL CLIENTE, SENZA RISPOSTA ────────────────────────
 *
 * Non sono errori da correggere qui: sono due cose che il cliente deve dire.
 * Finché non risponde restano com'erano sulla carta. NON risolverle
 * indovinando — è già stato deciso di non farlo.
 *
 * 1. DUE ROSATI SOTTO SEZIONI CHE NON SONO LA LORO: 'OSA (Rosato)' sta nei
 *    bianchi ed 'Etna Rosato' sta nei rossi. Sulla carta stampata è così.
 *    Spostarli o aprire una sezione "Rosati" vorrebbe dire riscrivere la
 *    struttura del cliente, e la struttura è una sua scelta finché non dice il
 *    contrario. DOMANDA: li vuole dove stanno, o in una sezione loro?
 *
 * 2. LO STESSO PRODUTTORE SCRITTO IN DUE MODI: 'Muruassicu' fra i bianchi,
 *    'Muruasiccu' fra i rossi. Una delle due è sbagliata — quasi certamente
 *    una sola lettera invertita — ma indovinare QUALE vuol dire scrivere male
 *    il nome di un'azienda vera. Ricopiate entrambe come stanno, e per questo
 *    il raggruppamento per produttore le tratta come due produttori diversi:
 *    è la conseguenza visibile dell'incertezza, e a schermo si vede. DOMANDA:
 *    qual è la grafia giusta? Una volta saputo, va corretta nelle due voci e
 *    i due gruppi tornano uno.
 *
 * ⚠️ Queste due note vanno tolte solo quando il cliente ha risposto, non
 * quando qualcuno decide che la risposta è ovvia.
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
   * due grafie diverse fanno due gruppi diversi (vedi la domanda aperta 2).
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
 * `true` da quando il cliente ha fornito la carta e ne ha autorizzato la
 * pubblicazione. Da qui in poi la scheda Vini compare nella /qr e la guard non
 * blocca più il build.
 *
 * Riportarlo a `false` è la via rapida se salta fuori un prezzo sbagliato: la
 * carta sparisce dalla /qr e il deploy di produzione si ferma, senza dover
 * togliere niente a mano.
 *
 * Tipizzata `boolean` e non lasciata al letterale di proposito: così ENTRAMBI i
 * rami restano codice vivo per TypeScript e per il linter, invece che uno
 * diventi morto e il prossimo passaggio lo cancelli. Stessa forma di
 * `PRIVACY_POLICY_EXISTS`.
 */
export const WINE_LIST_VERIFIED: boolean = true;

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
      // ⚠️ ROSATO fra i bianchi: è così sulla carta. Domanda aperta 1 in testa
      // al file — non spostarlo finché il cliente non risponde.
      {
        id: 'caruso-osa-rosato',
        producer: 'Caruso Minnini',
        label: 'OSA (Rosato)',
        bottle: 28,
        glass: 7
      },
      {id: 'cali-blues-grillo', producer: 'Paolo Calì', label: 'Blues Grillo', bottle: 25, glass: 6},
      // ⚠️ 'Muruassicu' con due S: fra i rossi lo stesso produttore è scritto
      // 'Muruasiccu'. Domanda aperta 2 in testa al file — nessuna delle due è
      // "corretta" finché non lo dice il cliente, quindi non uniformarle.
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
      // ⚠️ ROSATO fra i rossi: è così sulla carta. Domanda aperta 1 in testa
      // al file — non spostarlo finché il cliente non risponde.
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
 * finiscono in due gruppi distinti. È voluto: vedi la domanda aperta 2.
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
