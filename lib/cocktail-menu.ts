/**
 * Carta cocktail di 3No: nomi e prezzi REALI, copiati dal menù del locale.
 *
 * ── PERCHÉ QUI E NON NEL CONFIG ─────────────────────────────────────────────
 *
 * Il posto naturale sarebbe `restaurantConfig.cocktail`, accanto ai ritratti
 * del barman e alle foto dei drink. Non ci può stare: `CocktailConfig` è
 * dichiarata in `packages/ui/src/restaurant/types.ts` e `restaurantConfig` è
 * annotato `RestaurantConfig` — una proprietà in più dentro quell'oggetto
 * letterale è un errore di excess property, respinto dal compilatore prima
 * ancora di essere una scelta di design. Aggiungerla al tipo vorrebbe dire
 * toccare il pacchetto condiviso con Al Fogher, che è in produzione.
 *
 * Vivendo qui, la carta è di 3No e basta. Stessa via già presa per
 * `GOOGLE_REVIEW_WRITE_URL`, `legal-pages.ts` e `opening-hours.ts`.
 *
 * ── PERCHÉ NON NELL'i18n ────────────────────────────────────────────────────
 *
 * Della carta cibo vivono nell'i18n (namespace `MenuFood`) i NOMI, perché sono
 * descrizioni da tradurre: "Alici marinate con arancia e ricotta salata" un
 * inglese ha il diritto di capirla. Questi no: sono nomi propri di cocktail —
 * 'Negroni' è 'Negroni' anche in inglese — e duplicarli in due file di lingua
 * sarebbe solo un modo di farli divergere.
 *
 * (Qui c'era scritto che la carta cibo era "una BOZZA INVENTATA, piatti e
 * prezzi segnaposto". Vero fino al commit del menù reale: da allora i piatti
 * sono quelli del ristorante, vivono in lib/food-menu.ts con prezzi e allergeni
 * e nell'i18n restano i soli nomi.)
 *
 * I prezzi sono NUMERI e non stringhe già formattate: il simbolo e il
 * separatore decimale li mette `useFormatter().number(…, {style: 'currency'})`
 * secondo la lingua, come fa la pagina /menu di Al Fogher. '6,00 €' in
 * italiano, '€6.00' in inglese, da un dato solo.
 */

export interface CocktailItem {
  /** Chiave stabile (slug del nome): serve come `key` di React, non si mostra. */
  id: string;
  /** Nome come sta sul menù del locale. Nome proprio: non si traduce. */
  name: string;
  /** Prezzo in euro. Formattato a schermo secondo la lingua. */
  price: number;
  /**
   * Codici allergene DICHIARATI DAL CLIENTE, nel suo ordine. Assente = il
   * cliente non ne ha indicati per quella voce.
   *
   * ⚠️ NON SONO DEDOTTI, e non vanno dedotti. Assenza di codici NON significa
   * "nessun allergene": significa "il cliente non ce l'ha detto". La differenza
   * conta, perché qui l'informazione riguarda la salute di chi ordina — vedi il
   * blocco ALLERGENI in fondo al file.
   */
  allergens?: readonly number[];
}

/*
 * ⚠️ ORDINAMENTO PROVVISORIO — PER PREZZO CRESCENTE.
 *
 * NON è il modo in cui una carta cocktail va organizzata, ed è temporaneo. Una
 * carta vera raggruppa per famiglia (gli IBA, i long, i sour, gli analcolici,
 * la firma della casa), e i gruppi li deve dare il cliente: oggi non li
 * abbiamo, e inventarli avrebbe voluto dire mettere in bocca al barman una
 * classificazione che non è la sua.
 *
 * QUANDO ARRIVANO I GRUPPI VERI: questa lista piatta va spezzata in gruppi, con
 * la stessa forma della carta cibo (`MenuRevealCourse`: un `label` e le voci
 * sotto). Il componente non cambia — `MenuReveal` prende già un elenco di
 * gruppi, e oggi ne riceve UNO SOLO che li contiene tutti. Cambia solo questo
 * file e il join in HomeContent. Finché resta un gruppo unico, il pannello non
 * mostra nessuna intestazione di gruppo: era l'alternativa a scriverci sopra
 * "Tutti i cocktail", che avrebbe dato un nome a un raggruppamento che non
 * esiste.
 *
 * ⚠️ E NON ORDINARE ALFABETICAMENTE "per intanto": un ordine per prezzo si
 * legge come provvisorio, uno alfabetico si legge come una scelta, e nessuno
 * si accorgerebbe più che i gruppi mancano.
 */
export const COCKTAILS: readonly CocktailItem[] = [
  {id: 'vodka-red-bull', name: 'Vodka Red Bull', price: 6},
  {id: 'gin-tonic', name: 'Gin Tonic (base)', price: 7},
  {id: 'spritz', name: 'Aperol / Campari Spritz', price: 7, allergens: [12]},
  {id: 'negroni', name: 'Negroni', price: 8, allergens: [12]},
  /*
   * 12 CONFERMATO DAL CLIENTE l'11/09/2026: il prosecco può presentare
   * solfiti. Era uno dei tre casi in verifica — mancava, e mancava per
   * errore, non perché il drink ne fosse privo.
   */
  {id: 'negroni-sbagliato', name: 'Negroni Sbagliato', price: 8, allergens: [12]},
  {id: 'americano', name: 'Americano', price: 8, allergens: [12]},
  {id: 'long-island', name: 'Long Island', price: 8, allergens: [12]},
  {id: 'cosmopolitan', name: 'Cosmopolitan', price: 10, allergens: [12]},
  {id: 'mojito', name: 'Mojito', price: 10},
  /*
   * ⚠️ I QUATTRO CODICI SONO CONFERMATI DAL CLIENTE l'11/09/2026, compresi i
   * tre fuori dall'allegato UE (15 aceto, 16 aglio, 17 cipolla): dipendono
   * dalle SPEZIE che possono essere aggiunte a questo drink. Non sono un
   * errore di trascrizione, ed è la voce che ha fatto scoprire che la scala
   * del locale è più lunga di quella di legge — vedi il blocco ALLERGENI in
   * fondo al file.
   */
  {id: 'mexican-mojito', name: 'Mexican Mojito', price: 10, allergens: [10, 15, 16, 17]},
  {id: 'bajito', name: 'Bajito', price: 10},
  {id: 'moscow-mule', name: 'Moscow Mule', price: 10},
  {id: 'london-mule', name: 'London Mule', price: 10},
  {id: 'caipiroska', name: 'Caipiroska', price: 10},
  /*
   * ⚠️ NIENTE 7 (latte), ED È CORRETTO — CONFERMATO DAL CLIENTE l'11/09/2026.
   * Qui si usa la Batida de Coco, un liquore di cocco SENZA latte: non è la
   * versione con la crema di cocco, che il latte ce l'ha. Sta scritto perché
   * al prossimo confronto con la carta stampata l'assenza non sembri una
   * dimenticanza nostra: è la ricetta di questo bar.
   */
  {id: 'pina-colada', name: 'Piña Colada', price: 10},
  {id: 'daiquiri', name: 'Daiquiri / Frozen', price: 10},
  {id: 'tequila-sunrise', name: 'Tequila Sunrise', price: 10},
  {id: 'rum-cooler', name: 'Rum Cooler', price: 10},
  {id: 'paloma', name: 'Paloma', price: 10},
  {id: 'vodka-gimlet', name: 'Vodka Gimlet / on the rocks', price: 10},
  // I due Russian sono le voci NUOVE della lista di settembre 2026.
  {id: 'white-russian', name: 'White Russian', price: 10, allergens: [7]},
  {id: 'black-russian', name: 'Black Russian', price: 10},
  {id: 'margarita', name: 'Margarita', price: 12, allergens: [12]},
  {id: 'pornstar-martini', name: 'Pornstar Martini', price: 12, allergens: [12]},
  /*
   * 'St-Germain' è il nome del liquore di fiori di sambuco: col TRATTINO, e
   * senza la 'e' finale. Sulla carta stampata del locale sta scritto
   * 'St Germain', senza trattino. È un marchio registrato e qui si scrive
   * giusto: al prossimo confronto con la carta la differenza si nota, ed è
   * voluta.
   */
  {id: 'hugo-spritz', name: 'Hugo Spritz (St-Germain)', price: 12, allergens: [12]},
  {id: 'whiskey-sour', name: 'Whiskey Sour', price: 12, allergens: [3]},
  // Caipirinha e Vodka Sour sono passati da 10 a 12 con la lista di settembre.
  {id: 'caipirinha', name: 'Caipirinha', price: 12},
  {id: 'vodka-sour', name: 'Vodka Sour', price: 12, allergens: [3]},
  {id: 'espresso-martini', name: 'Espresso Martini', price: 15},
  // 'Pornstar Martini' è la grafia corretta del cocktail: il cliente lo ha
  // scritto 'Pornostar', che non è il nome della ricetta.
  {id: 'cocktail-martini', name: 'Cocktail Martini', price: 15, allergens: [12]}
];

/*
 * ⚠️ ALLERGENI: CI SONO, MA NON SONO COMPLETI.
 *
 * Il Reg. UE 1169/2011 vale anche per le BEVANDE, non solo per i piatti. Da
 * settembre 2026 il cliente ha indicato dei codici allergene per 14 delle 30
 * voci: sono quelli in `allergens`, ricopiati alla lettera.
 *
 * ⛔ NON SI AGGIUNGONO, NON SI CORREGGONO, NON SI DEDUCONO. Nemmeno dove
 * sembra ovvio, e i casi che sembrano ovvi sono parecchi — i sour montati
 * all'albume sono segnati in due casi su tre. Non è una svista da riparare: è
 * quello che il cliente ha dichiarato, e la sua ricetta la conosce lui.
 *
 * ✓ I TRE CASI DUBBI SONO CHIUSI, confermati dal cliente l'11/09/2026 e non
 * dedotti da noi. È la differenza che dà valore a questi numeri: li ha
 * confermati chi prepara il drink, non chi legge il regolamento.
 *   • Negroni Sbagliato → aggiunto il 12: il prosecco può presentare solfiti.
 *     Mancava per errore.
 *   • Piña Colada → RESTA SENZA il 7, ed è corretto: qui si usa la Batida de
 *     Coco, liquore di cocco senza latte. Non è la versione con la crema.
 *   • Mexican Mojito → i quattro codici sono giusti come stanno: dipendono
 *     dalle spezie che possono essere aggiunte.
 * Ognuna delle tre è annotata anche sulla riga a cui si riferisce, perché è
 * lì che qualcuno la rimetterà in discussione.
 *
 * ASSENZA DI CODICI NON VUOL DIRE "NESSUN ALLERGENE": vuol dire che per quella
 * voce non ci è stato detto niente. È la ragione per cui la nota di rinvio
 * resta e non viene sostituita dai numeri.
 *
 * ⛔ I NUMERI NON SI MOSTRANO A SCHERMO, E NON È PROVVISORIO PER PIGRIZIA.
 *
 * La scala del locale È PIÙ LUNGA di quella di legge. L'allegato II del Reg. UE
 * 1169/2011 elenca QUATTORDICI categorie; qui il Mexican Mojito porta 15, 16 e
 * 17, che nella tabella del cliente sono ACETO, AGLIO e CIPOLLA. Nessuno dei
 * tre è un allergene dell'allegato — l'aceto non ci sta nemmeno come
 * ingrediente derivato.
 *
 * La conseguenza è la parte che conta: SE HANNO ESTESO LA SCALA, ANCHE I PRIMI
 * QUATTORDICI NON SI POSSONO DARE PER SCONTATI. Chi aggiunge tre voci in fondo
 * può aver spostato o rinumerato quelle sopra, e "12 = solfiti" sarebbe una
 * nostra deduzione dal regolamento, non un dato loro. Su un'informazione
 * sanitaria la differenza fra le due cose è tutta.
 *
 * ⚠️ E LA TABELLA CHE ABBIAMO VISTO È INTESTATA AD AL FOGHER: è lo stesso
 * foglio riusato fra i due locali. Non c'è nessuna garanzia che 3No usi la
 * stessa scala — solo che qualcuno ha fotocopiato la stessa pagina.
 *
 * Perciò i codici RESTANO NEL DATO, pronti ad accendersi, e a schermo non
 * compaiono. La mappa numero→allergene va confermata da CHI PREPARA, non
 * dedotta dal regolamento; e va confermata per 3No, non ereditata da Al Fogher.
 * Quando arriva: si scrive la legenda, si accendono i numeri nelle righe, e la
 * nota di rinvio qui sotto guadagna la frase che oggi non ha.
 *
 * LA NOTA DI RINVIO SI INTEGRA, NON SI SOSTITUISCE (i18n `Cocktail.allergens`).
 * I codici coprono una parte della carta; per tutto il resto — le voci senza
 * codici, le varianti di preparazione, le contaminazioni — la sola risposta
 * vera resta chiedere al BARMAN, che è chi il drink lo prepara. La nota della
 * carta cibo resta indirizzata alla sala, dov'è corretta.
 */

/*
 * ── LA CARTA DEI VINI STA IN wine-list.ts ─────────────────────────
 *
 * Qui c'era la nota "oggi non esiste, ecco dove andrà". La carta è arrivata a
 * settembre 2026 ed è nel file accanto, con la stessa forma di questo: dati
 * d'app, prezzi come numeri, nessun testo tradotto.
 *
 * Resta vero il vincolo di allora: se un domani servisse anche ad Al Fogher,
 * NON basta spostarla — va nel config condiviso con un tipo suo in
 * packages/ui, cioè una modifica a un pacchetto in produzione, da concordare.
 */
