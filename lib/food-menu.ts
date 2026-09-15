/**
 * Carta CIBO di 3No: portate, prezzi e allergeni REALI del ristorante.
 *
 * Sostituisce i dodici piatti SEGNAPOSTO che vivevano nell'i18n
 * (`MenuFood.courses`) con prezzi a '—'. Quelli erano inventati per riempire
 * una pagina in attesa della carta vera; questi vengono dal locale.
 *
 * ── PERCHÉ QUI E NON IN `menu.courses` DEL CONFIG ───────────────────────────
 *
 * Al Fogher tiene la sua carta in `restaurantConfig.menu.courses`, e sarebbe la
 * strada naturale. Non regge per 3No: `MenuDish` di @repo/ui è `{id, price,
 * image?}` e NON HA UN CAMPO ALLERGENI. Metterla lì vorrebbe dire o buttare via
 * gli allergeni, o tenere lo stesso piatto in due file — la struttura nel
 * config e i codici altrove — che è il modo più rapido per farli divergere.
 * Aggiungere il campo al tipo condiviso significherebbe toccare il pacchetto
 * che Al Fogher usa in produzione, per un dato che oggi serve a un'app sola.
 *
 * Perciò la carta sta qui INTERA, come già fanno `cocktail-menu.ts` e
 * `wine-list.ts`. `menu.courses` nel config resta vuoto, e lì c'è scritto
 * perché: i due elenchi non si contraddicono, uno rimanda all'altro.
 *
 * ── I NOMI DEI PIATTI STANNO NELL'i18n ──────────────────────────────────────
 *
 * Qui ci sono solo `id`, prezzo e allergeni. I NOMI vivono in
 * `MenuFood.courses.<corso>.dishes.<piatto>`, agganciati per id, ed è una
 * differenza sostanziale rispetto a cocktail e vini: 'Negroni' e 'Etna Rosso'
 * sono nomi propri uguali in ogni lingua, "Alici marinate con arancia e ricotta
 * salata" è una DESCRIZIONE, e un inglese che legge il menù ha il diritto di
 * capirla. Stessa divisione di Al Fogher: struttura e prezzi da una parte,
 * parole da tradurre dall'altra.
 */

export interface FoodDish {
  /** Chiave stabile: aggancia il piatto al suo nome i18n. */
  id: string;
  /** Prezzo in euro. Formattato a schermo secondo la lingua. */
  price: number;
  /**
   * Codici allergene DICHIARATI DAL CLIENTE. Assente = nessun codice indicato
   * per quella voce, che NON vuol dire "nessun allergene".
   *
   * Stessa regola dei cocktail: non si aggiungono, non si correggono, non si
   * deducono. Vedi il blocco ALLERGENI in fondo a questo file.
   */
  allergens?: readonly number[];
}

export interface FoodCourse {
  /** Chiave stabile: aggancia la portata al suo titolo i18n. */
  id: string;
  dishes: readonly FoodDish[];
}

/**
 * ✓ PREZZI CONFERMATI DAL CLIENTE IL 15/09/2026.
 *
 * Venivano dalla carta FOTOGRAFATA IL 27/08/2026, e il cliente aveva detto che
 * alcuni sarebbero cambiati senza mai rimandarli: finché non lo ha fatto, il
 * flag è rimasto `false` e ha bloccato il build di produzione.
 *
 * Ora la lista è arrivata, e conferma che la foto era buona su DODICI voci su
 * quindici. Le tre che non lo erano, corrette qui:
 *   paccheri-stracciatella       25 → 22
 *   tiramisu                     10 →  8
 *   gelato-vaniglia-porto        12 → 10
 * Le altre dodici combaciano alla cifra, riverificate una per una.
 *
 * ⚠️ LA CONFERMA VALE SOLO PER I PREZZI. Gli ALLERGENI restano quelli della
 * lista dell'11/09 e NON si toccano: la carta fotografata ne porta di vecchi e
 * sbagliati, e il cliente lo ha ribadito passando questi prezzi. Vedi il blocco
 * ALLERGENI in fondo al file.
 *
 * Resta della famiglia di `WINE_LIST_VERIFIED` e `PRIVACY_POLICY_EXISTS`: se
 * un domani la carta cambia, questo torna `false` e il blocco si riarma da sé
 * (lib/config-checks.ts + next.config.ts).
 */
export const FOOD_MENU_PRICES_VERIFIED: boolean = true;

export const FOOD_COURSES: readonly FoodCourse[] = [
  {
    id: 'antipasti',
    dishes: [
      {id: 'parmigiana', price: 12, allergens: [7, 17]},
      {id: 'cocktail-gamberi', price: 20, allergens: [2, 3, 10, 15, 16, 17]},
      {id: 'carpaccio-salmone', price: 22, allergens: [4, 7, 12]},
      /*
       * ⚠️ IL 7 (latte) È AGGIUNTO SU CONFERMA ESPLICITA DEL CLIENTE
       * dell'11/09/2026: la ricotta salata c'è, e sulla carta stampata il
       * codice era saltato per errore. Non è una nostra deduzione dal nome del
       * piatto — è la risposta di chi lo prepara a una domanda che gli abbiamo
       * fatto.
       */
      {id: 'alici-marinate', price: 18, allergens: [4, 7, 15]},
      {id: 'insalata-filetto', price: 22, allergens: [9, 15, 17]}
    ]
  },
  {
    id: 'primi',
    dishes: [
      /*
       * ⚠️ Sulla carta stampata questo piatto aveva (14, 17, 4). La lista
       * confermata l'11/09 dice (1, 2, 7, 10, 17): tre codici diversi su
       * cinque, e il 4 (pesce) sparito da un piatto con la tartare di gambero
       * — che è crostaceo, il 2. La stampa aveva errori, segnalati ad agosto.
       * Vale la lista nuova, ed è il caso che spiega perché.
       */
      {id: 'paccheri-stracciatella', price: 22, allergens: [1, 2, 7, 10, 17]},
      {id: 'tonnarelli-zafferano', price: 22, allergens: [1, 12, 14, 16]},
      {id: 'pasta-ncasciata', price: 20, allergens: [1, 7, 9, 12, 17]}
    ]
  },
  {
    id: 'secondi',
    dishes: [
      {id: 'ventresca-tonno', price: 25, allergens: [4, 8, 17]},
      {id: 'spada-mediterranea', price: 25, allergens: [4, 16, 17]},
      {id: 'trasparenza-siciliana', price: 25, allergens: [4, 9]},
      {id: 'filetto-manzo', price: 28, allergens: [7, 10, 12, 15]}
    ]
  },
  {
    id: 'dessert',
    dishes: [
      {id: 'tiramisu', price: 8, allergens: [1, 3, 7]},
      {id: 'gelato-vaniglia-porto', price: 10, allergens: [3, 7, 12]},
      // Senza codici: è l'unica voce della carta che non ne ha. Il cliente non
      // ne ha indicati, e "frutta tagliata" non autorizza a dedurne zero.
      {id: 'tagliata-frutta', price: 8}
    ]
  }
];

/*
 * ⚠️ ALLERGENI — LA LISTA CONFERMATA SOSTITUISCE QUELLA STAMPATA.
 *
 * I codici qui sopra vengono dalla lista che il cliente ha confermato
 * l'11/09/2026, NON dalla carta stampata: su diversi piatti le due non
 * coincidono, e la stampa aveva errori che gli avevamo segnalato ad agosto.
 * Due casi per capire la portata della differenza:
 *  - PACCHERI: stampa (14, 17, 4) → lista nuova (1, 2, 7, 10, 17);
 *  - COCKTAIL DI GAMBERI: quattro codici sulla stampa → SEI nella lista nuova
 *    (2, 3, 10, 15, 16, 17).
 * Se un giorno qualcuno riconfronta il sito con la carta appesa in sala e le
 * trova diverse, la risposta è questa: la carta è vecchia, non il sito.
 *
 * ⛔ NON SI AGGIUNGONO, NON SI CORREGGONO, NON SI DEDUCONO — stessa regola dei
 * cocktail, e vale anche qui dove i nomi dei piatti sembrano dire tutto.
 * Assenza di codici non significa "nessun allergene": significa che per quella
 * voce non ci è stato detto niente.
 *
 * ⛔ E NON VANNO A SCHERMO, come per i cocktail. La scala del locale è più
 * lunga di quella di legge — l'allegato II del Reg. UE 1169/2011 arriva a 14 e
 * qui si vedono 15, 16 e 17 — quindi senza la mappa numero → allergene
 * confermata dal cliente quei numeri non direbbero niente a nessuno, e i primi
 * quattordici non si possono dare per scontati. Il ragionamento per esteso sta
 * in cima a cocktail-menu.ts, che è dove è nato: non si ripete qui per non
 * averne due versioni che possono divergere.
 *
 * Perciò il join in HomeContent mappa solo id, nome e prezzo: i codici restano
 * in questo file per COSTRUZIONE, non per dimenticanza.
 */
