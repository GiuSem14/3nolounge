import {PRIVACY_POLICY_EXISTS} from './legal-pages';
import {FOOD_MENU_PRICES_VERIFIED} from './food-menu';
import {WINE_LIST_VERIFIED} from './wine-list';

/**
 * Controlli di prontezza SPECIFICI di 3No, in aggiunta a quelli condivisi di
 * `@repo/ui/guard`.
 *
 * Esiste perché non tutto ciò che blocca un go-live sta dentro il config:
 * l'esistenza di una PAGINA e la rilettura di una carta stampata non sono
 * campi, e nessuno dei due si può rappresentare lì. La forma della issue è la stessa della guard condivisa
 * (`field` + `message`), così `scripts/check-config.mjs` le stampa insieme
 * senza sapere da dove vengono.
 *
 * ⚠️ Al Fogher non ha questo file, e non deve averlo: lo script lo cerca e, se
 * non c'è, non aggiunge nulla. Nessuna delle due app vede i controlli
 * dell'altra.
 */
export interface ExtraConfigIssue {
  field: string;
  message: string;
}

export function extraConfigIssues(): ExtraConfigIssue[] {
  const issues: ExtraConfigIssue[] = [];

  /*
   * IL FORM DI PRENOTAZIONE RACCOGLIE DATI SULLA SALUTE.
   *
   * Il placeholder delle note invita esplicitamente a scrivere allergie e
   * intolleranze: è un dato dell'art. 9 GDPR, la categoria per cui il consenso
   * dev'essere esplicito e informato. "Informato" vuol dire che l'informativa
   * deve ESISTERE ed essere raggiungibile dal form — una checkbox che rimanda
   * a una pagina che non c'è non è un consenso, è un modulo firmato in bianco.
   *
   * Finché la pagina manca, questo check fa fallire `check-config` E il build
   * di produzione (vedi l'assert in next.config.ts). Non è una nota da leggere:
   * è un blocco, perché il momento in cui una nota verrebbe ignorata è
   * esattamente questo.
   */
  if (!PRIVACY_POLICY_EXISTS) {
    issues.push({
      field: 'legal.privacyPolicy',
      message:
        "manca la pagina /privacy, e il form di prenotazione chiede le allergie (dato sulla salute, art. 9 GDPR). Il consenso senza informativa raggiungibile non è valido. Scrivi l'informativa, poi porta PRIVACY_POLICY_EXISTS a true in lib/legal-pages.ts."
    });
  }

  /*
   * LA CARTA DEI VINI VIENE DA UNA FOTO STORTA.
   *
   * Nomi, produttori e prezzi sono trascritti da un'immagine e non ancora
   * riletti dal cliente. Su una carta vini un errore di trascrizione non resta
   * sulla pagina: diventa un prezzo sbagliato detto a un cliente che ordina, e
   * una bottiglia servita al posto di un'altra.
   *
   * Stessa forma di `menu.isSample` per la carta cibo: un flag esplicito, non
   * un'euristica. Nessuna sentinella potrebbe distinguere un 'Muruasiccu'
   * trascritto male da un produttore che si chiama davvero così.
   */
  if (!WINE_LIST_VERIFIED) {
    issues.push({
      field: 'wineList',
      message:
        "la carta dei vini è trascritta da una foto e NON è stata riletta dal cliente: nomi, produttori e prezzi possono essere sbagliati. Fatela verificare a Niccolò — restano aperte anche due incongruenze note (due rosati sotto bianchi e rossi, e il produttore scritto 'Muruassicu' e 'Muruasiccu') — poi porta WINE_LIST_VERIFIED a true in lib/wine-list.ts."
    });
  }

  /*
   * I PREZZI DELLA CARTA CIBO VENGONO DA UNA FOTO DEL 27/08.
   *
   * Il cliente aveva detto che alcuni sarebbero cambiati e non li ha più
   * mandati: non sappiamo quali siano ancora buoni. Un prezzo vecchio su un
   * sito pubblico non è un refuso — è una cifra che qualcuno si aspetta di
   * pagare, e che al tavolo diventa una discussione.
   *
   * È l'equivalente di `menu.isSample` per una carta che non sta nel config:
   * quel flag guarda `restaurantConfig.menu`, che per 3No resta vuoto perché il
   * tipo condiviso non ha un campo allergeni (vedi lib/food-menu.ts).
   *
   * NB: piatti e allergeni NON sono in dubbio — confermati dal cliente
   * l'11/09. In dubbio ci sono solo i prezzi.
   */
  if (!FOOD_MENU_PRICES_VERIFIED) {
    issues.push({
      field: 'foodMenu.prices',
      message:
        'i prezzi della carta cibo vengono dalla foto del 27/08 e il cliente aveva annunciato dei ritocchi che non ha mai mandato. Fatteli confermare per iscritto, poi porta FOOD_MENU_PRICES_VERIFIED a true in lib/food-menu.ts. (Piatti e allergeni sono confermati: in dubbio ci sono solo i prezzi.)'
    });
  }

  return issues;
}
