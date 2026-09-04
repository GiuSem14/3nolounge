import {PRIVACY_POLICY_EXISTS} from './legal-pages';

/**
 * Controlli di prontezza SPECIFICI di 3No, in aggiunta a quelli condivisi di
 * `@repo/ui/guard`.
 *
 * Esiste perché non tutto ciò che blocca un go-live sta dentro il config: qui
 * la condizione è l'esistenza di una PAGINA, che nessun campo del config può
 * rappresentare. La forma della issue è la stessa della guard condivisa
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

  return issues;
}
