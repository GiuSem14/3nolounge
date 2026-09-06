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
 * La carta cibo vive nell'i18n (namespace `MenuFood`) perché è una BOZZA
 * INVENTATA: piatti e prezzi segnaposto, testo che si riscrive. Questi no:
 * sono nomi propri di cocktail — 'Negroni' è 'Negroni' anche in inglese — e
 * prezzi veri. Tradurli non avrebbe senso e duplicarli in due file di lingua
 * sarebbe solo un modo di farli divergere.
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
  {id: 'spritz', name: 'Aperol / Campari Spritz', price: 7},
  {id: 'negroni', name: 'Negroni', price: 8},
  {id: 'negroni-sbagliato', name: 'Negroni Sbagliato', price: 8},
  {id: 'americano', name: 'Americano', price: 8},
  {id: 'long-island', name: 'Long Island', price: 8},
  {id: 'cosmopolitan', name: 'Cosmopolitan', price: 10},
  {id: 'mojito', name: 'Mojito', price: 10},
  {id: 'mexican-mojito', name: 'Mexican Mojito', price: 10},
  {id: 'bajito', name: 'Bajito', price: 10},
  {id: 'moscow-mule', name: 'Moscow Mule', price: 10},
  {id: 'london-mule', name: 'London Mule', price: 10},
  {id: 'caipirinha', name: 'Caipirinha', price: 10},
  {id: 'caipiroska', name: 'Caipiroska', price: 10},
  {id: 'pina-colada', name: 'Piña Colada', price: 10},
  {id: 'daiquiri', name: 'Daiquiri / Frozen', price: 10},
  {id: 'tequila-sunrise', name: 'Tequila Sunrise', price: 10},
  {id: 'rum-cooler', name: 'Rum Cooler', price: 10},
  {id: 'paloma', name: 'Paloma', price: 10},
  {id: 'vodka-sour', name: 'Vodka Sour', price: 10},
  {id: 'vodka-gimlet', name: 'Vodka Gimlet / on the rocks', price: 10},
  {id: 'margarita', name: 'Margarita', price: 12},
  {id: 'pornstar-martini', name: 'Pornstar Martini', price: 12},
  /*
   * 'St-Germain' con il trattino e senza la 'e' finale: è il nome del liquore
   * di fiori di sambuco. Sul menù stampato del locale è scritto 'St Germaine',
   * che è un refuso — un marchio registrato scritto male, e qui non si ricopia.
   */
  {id: 'hugo-spritz', name: 'Hugo Spritz (St-Germain)', price: 12},
  {id: 'whiskey-sour', name: 'Whiskey Sour', price: 12},
  {id: 'espresso-martini', name: 'Espresso Martini', price: 15},
  {id: 'cocktail-martini', name: 'Cocktail Martini', price: 15}
];

/*
 * ⚠️ ALLERGENI: NON CI SONO, ED È UN DEBITO APERTO.
 *
 * Il Reg. UE 1169/2011 vale anche per le BEVANDE, non solo per i piatti: la
 * carta cocktail del locale non indica niente, e in queste ricette gli
 * allergeni ci sono davvero — SOLFITI negli spritz e in tutto ciò che passa
 * dai vermouth (Negroni, Americano, Cocktail Martini), ALBUME nei sour montati,
 * LATTE nella Piña Colada fatta con la crema di cocco. Ce ne sono altri a
 * seconda di come il barman li prepara: la lista qui sopra è un esempio, non
 * un censimento.
 *
 * Quello che il sito fa oggi è l'unica cosa onesta possibile senza il dato:
 * rimanda a chi lo sa (i18n `Cocktail.allergens`). È la nota di Al Fogher, ma
 * indirizzata al BARMAN e non al personale di sala: su un drink è lui che sa
 * cosa c'è dentro, e mandare qualcuno a chiederlo in sala vorrebbe dire
 * mandarlo a chiederlo a chi non l'ha preparato. La nota della carta cibo resta
 * alla sala, dov'è corretta. Non è la conformità piena: è il segnaposto che la
 * rende raggiungibile.
 *
 * PER CHIUDERLO davvero servono gli allergeni PER BEVANDA, e vanno chiesti al
 * BARMAN, non dedotti dal nome del cocktail: due Mojito fatti in due posti
 * diversi non hanno gli stessi ingredienti, e dedurli qui vorrebbe dire
 * scrivere un'informazione sanitaria inventata. Quando arrivano, ogni voce
 * prende il suo elenco e la nota generica resta come rinvio, non come sostituto.
 */

/*
 * ── DOVE ANDRÀ LA CARTA DEI VINI ────────────────────────────────────────────
 *
 * OGGI NON ESISTE, per nessuna delle due app, e non è stata nemmeno chiesta al
 * cliente. Nel tipo condiviso non c'è niente che la regga: `RestaurantConfig`
 * ha solo `cellar: CellarStat`, che è un CONTEGGIO di etichette per lo
 * statement block di Al Fogher (450), non un elenco. Il sito di Al Fogher parla
 * della cantina, ma non ha mai avuto la lista dei vini.
 *
 * Quando arriverà, il posto è questo file — o meglio, il suo gemello
 * `wine-list.ts` accanto — con la stessa forma di `COCKTAILS`: nome, eventuale
 * annata, prezzo, ed eventualmente il flag "acquistabile online" che il
 * progetto prevede per la cantina di Al Fogher. Il pannello che la mostra è già
 * pronto e non va scritto: `MenuReveal` prende un elenco di gruppi (per i vini
 * sarebbero le tipologie — bianchi, rossi, bollicine) e li rende uguale.
 *
 * ⚠️ SE SERVIRÀ A ENTRAMBE LE APP, allora NON va qui: va nel config condiviso,
 * con un tipo `WineListConfig` in packages/ui — e quella è una modifica al
 * pacchetto che Al Fogher usa in produzione, quindi da concordare prima. Per
 * 3No soltanto, questo file è il posto giusto.
 */
