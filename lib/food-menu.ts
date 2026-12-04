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
 * ✓ PREZZI CONFERMATI DAL CLIENTE.
 *
 * Carta d'inverno (dicembre 2026): prezzi letti dalla lavagna fotografata il
 * 2/12/2026; Damiano ha confermato i menù il 3/12/2026. Menù delle feste: dal
 * file del cliente (70 € e 100 € a persona).
 *
 * La carta precedente (estate–autunno 2026) aveva i prezzi confermati il
 * 15/09/2026 e gli allergeni della lista dell'11/09: la storia sta nel git.
 *
 * Resta della famiglia di `WINE_LIST_VERIFIED` e `PRIVACY_POLICY_EXISTS`: se
 * un domani la carta cambia senza conferma, questo torna `false` e il blocco
 * si riarma da sé (lib/config-checks.ts + next.config.ts).
 */
export const FOOD_MENU_PRICES_VERIFIED: boolean = true;

export const FOOD_COURSES: readonly FoodCourse[] = [
  /*
   * MENÙ DELLE FESTE (file "Menù delle Feste" del cliente; Damiano, 4/12/2026):
   * Natale è il pranzo del 25 dicembre, 70 € a persona; Capodanno è la cena
   * del 31 dicembre, 100 € a persona, bevande escluse. Ogni voce è un menù
   * intero: le portate stanno nel nome (i18n), il prezzo è a persona.
   * ⚠️ DA TOGLIERE DOPO IL 1° GENNAIO 2027, insieme ai testi
   * `MenuFood.courses.feste` e al 31/12 di `specialDays`
   * (lib/restaurant-config.ts): niente lo spegne da solo.
   */
  {
    id: 'feste',
    dishes: [
      {id: 'natale', price: 70},
      {id: 'capodanno', price: 100}
    ]
  },
  /*
   * CARTA D'INVERNO, dalla lavagna fotografata il 2/12/2026 (Damiano: «il menù
   * della lavagna sostituisce l'attuale», dolci compresi, che quindi non ci
   * sono più). Il Pesce del giorno NON va sul sito: lo scrivono sulla lavagna
   * fuori dal locale.
   * Nessun codice allergene: la lavagna non ne porta e il cliente non ne ha
   * dati. Assenza = non detto, non "nessun allergene" (vedi in fondo).
   */
  {
    id: 'antipasti',
    dishes: [
      {id: 'tartare-vitello', price: 20},
      {id: 'polpetta-tradizione', price: 18},
      {id: 'insalata-gamberi-carciofi', price: 18}
    ]
  },
  {
    id: 'primi',
    dishes: [
      {id: 'spaghetto-bottarga', price: 22},
      {id: 'paccheri-seppie-burrata', price: 20},
      {id: 'pasta-ncasciata', price: 18}
    ]
  },
  {
    id: 'secondi',
    dishes: [
      {id: 'maialino-brace', price: 25},
      {id: 'coscia-pollo', price: 20},
      {id: 'hamburger', price: 15}
    ]
  }
];

/*
 * ⚠️ ALLERGENI. La carta d'inverno non ne porta: nessun piatto qui sopra ha
 * codici, e sul sito vale la nota `MenuFood.notes.allergens` («chiedete al
 * personale di sala»). La carta precedente aveva i codici della lista
 * confermata l'11/09/2026 (nel git).
 *
 * ⛔ NON SI AGGIUNGONO, NON SI CORREGGONO, NON SI DEDUCONO — stessa regola dei
 * cocktail, e vale anche qui dove i nomi dei piatti sembrano dire tutto.
 * Assenza di codici non significa "nessun allergene": significa che per quella
 * voce non ci è stato detto niente.
 *
 * ⛔ E NON VANNO A SCHERMO, come per i cocktail. La scala del locale è più
 * lunga di quella di legge — l'allegato II del Reg. UE 1169/2011 arriva a 14 e
 * il locale usa anche 15, 16 e 17 — quindi senza la mappa numero → allergene
 * confermata dal cliente quei numeri non direbbero niente a nessuno. Il
 * ragionamento per esteso sta in cima a cocktail-menu.ts.
 *
 * Perciò il join in HomeContent mappa solo id, nome e prezzo: i codici, quando
 * ci sono, restano in questo file per COSTRUZIONE, non per dimenticanza.
 */
