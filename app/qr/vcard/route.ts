import {restaurantConfig} from '@/lib/restaurant-config';
import {absoluteUrl} from '@/lib/site-url';

/*
 * Download "Salva contatto" della /qr: una vCard 3.0 come allegato.
 *
 * ── PERCHÉ I DATI ARRIVANO DAL CONFIG E NON SONO PIÙ SCRITTI QUI ────────────
 *
 * Perché erano scritti qui, ed è la stessa classe di bug del link "Come
 * arrivare" che per settimane ha portato alla Pescheria Conti & Figli invece
 * che a 3No: un fatto sul ristorante ricopiato a mano in un secondo posto, che
 * nessuno ricorda di aggiornare insieme al primo.
 *
 * Qui però è PEGGIO, e vale la pena scriverlo per intero. Un link sbagliato lo
 * si scopre cliccandolo, e si corregge con un deploy. Una vCard sbagliata
 * FINISCE NELLA RUBRICA DI CHI L'HA SCARICATA: da lì nessun deploy la
 * raggiunge più. Il giorno in cui il numero cambia, chi ha salvato il contatto
 * chiama per anni quello vecchio — e non ha modo di sapere che è vecchio.
 *
 * `restaurant-config.ts` è un modulo di soli dati (nessun React, nessun
 * next-intl, nessun routing): importarlo qui non porta dentro niente di ciò da
 * cui la /qr è tenuta separata. Vale lo stesso ragionamento già scritto in cima
 * a lib/qr-links.ts.
 *
 * ⛔ SE AGGIUNGI UN CAMPO A QUESTA vCARD, PRENDILO DAL CONFIG. Se il dato nel
 * config non c'è, il posto dove aggiungerlo è il config, non questo file.
 *
 * ── FORMATO ─────────────────────────────────────────────────────────────────
 *
 * vCard 3.0 (RFC 2426). Due dettagli che un file scritto a mano di solito
 * sbaglia e che qui sono gestiti:
 *  - ESCAPING: dentro un valore, ';' ',' e '\' hanno significato strutturale e
 *    vanno preceduti da backslash. L'indirizzo di 3No oggi non ne contiene, ma
 *    basta che il cliente aggiunga "Via Tal dei Tali, 4" al config perché la
 *    riga ADR si spezzi in campi sbagliati: la virgola finirebbe a separare
 *    valori invece che a stare nel testo;
 *  - FOLDING: le righe oltre 75 ottetti vanno spezzate con CRLF + uno spazio.
 *    La riga ADR di 3No ne conta 92 (il trattino lungo di "— Zafran" da solo ne
 *    occupa 3), quindi il caso è reale, non teorico.
 */

/** Sequenza di fine riga della vCard: CRLF, come chiede la specifica. */
const CRLF = '\r\n';

/**
 * Escape di un VALORE di proprietà (RFC 2426 §5): backslash per primo — se no
 * si raddoppierebbero anche quelli appena inseriti — poi ';' e ',', poi gli
 * a capo, che in una vCard si scrivono '\n' letterale.
 */
function esc(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

/**
 * Folding RFC 2425 §5.8.1: massimo 75 OTTETTI per riga, le continuazioni
 * cominciano con uno spazio (che conta nel limite).
 *
 * Conta byte UTF-8 e non caratteri, ma spezza sempre su un confine di code
 * point: tagliare in mezzo a una sequenza multibyte produrrebbe un file non
 * decodificabile — ed è esattamente ciò che succederebbe misurando `length`,
 * visto che il carattere che sfora questa riga è un trattino lungo da 3 byte.
 */
function fold(line: string): string {
  const out: string[] = [];
  let current = '';
  let bytes = 0;
  let limit = 75;
  for (const char of line) {
    const size = new TextEncoder().encode(char).length;
    if (bytes + size > limit) {
      out.push(current);
      current = ' ';
      bytes = 1;
      limit = 75;
    }
    current += char;
    bytes += size;
  }
  out.push(current);
  return out.join(CRLF);
}

/**
 * Nome del paese per esteso a partire dal codice ISO del config ('IT').
 *
 * Nella rubrica il campo paese si legge, e "IT" si legge male. Il nome NON è
 * ricopiato da nessuna parte: lo deriva `Intl.DisplayNames` dal codice, che
 * resta l'unica cosa scritta (nel config). Se l'ambiente non avesse i dati di
 * localizzazione, si ricade sul codice — brutto ma mai sbagliato.
 */
function countryName(code: string): string {
  try {
    return new Intl.DisplayNames(['it'], {type: 'region'}).of(code) ?? code;
  } catch {
    return code;
  }
}

function buildVCard(): string {
  const {identity, address, email, reservation, preLaunch} = restaurantConfig;
  const name = identity.name;

  const lines: string[] = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${esc(name)}`,
    `ORG:${esc(name)}`,
    `TEL;TYPE=CELL:${esc(reservation.location.phone.e164)}`
  ];

  // L'email è opzionale nel tipo condiviso: si rende solo se c'è davvero.
  if (email != null && email !== '') {
    lines.push(`EMAIL;TYPE=INTERNET:${esc(email)}`);
  }

  /*
   * ADR 3.0, nell'ordine della specifica:
   *   PO-Box ; Extended ; Street ; Locality ; Region ; PostalCode ; Country
   * I primi due restano vuoti. `street` è la forma POSTALE del config (quella
   * identica al Google Business Profile), che è anche l'unica corretta da
   * mettere in una rubrica — `displayLines` serve al testo a schermo.
   */
  lines.push(
    `ADR;TYPE=WORK:;;${esc(address.street)};${esc(address.locality)};` +
      `${esc(address.region)};${esc(address.postalCode)};${esc(countryName(address.country))}`
  );

  /*
   * URL — SOLO A SITO APERTO, stessa regola del bottone "Visita il nostro sito"
   * in lib/qr-links.ts, e per la stessa ragione: in pre-apertura quell'indirizzo
   * porta alla landing "Prossima apertura".
   *
   * Qui la regola pesa di più, non di meno. Un bottone sbagliato lo tocchi
   * adesso, capisci e passi oltre; un URL sbagliato resta nella rubrica e viene
   * toccato fra mesi, da qualcuno che ha già mangiato qui e che leggerebbe
   * "prossima apertura" del posto dove è stato. Meglio un campo che manca di un
   * campo che dice una cosa falsa.
   *
   * IL PREZZO DI QUESTA SCELTA, perché ce n'è uno: chi salva il contatto oggi
   * avrà per sempre una scheda senza sito — la vCard non si aggiorna da sola
   * nella rubrica di nessuno. Resta comunque il numero di telefono, che è ciò
   * per cui un contatto si salva.
   *
   * `absoluteUrl` e non '/': in una rubrica un percorso relativo non significa
   * niente. La fonte è `SITE_URL`, cioè l'origine del deploy — in produzione
   * https://3nolounge.it. Non è una copia del dominio: è la stessa costante da
   * cui escono canonical, hreflang, sitemap e JSON-LD.
   */
  if (preLaunch !== true) {
    lines.push(`URL:${esc(absoluteUrl('/'))}`);
  }

  lines.push('END:VCARD');

  return lines.map(fold).join(CRLF) + CRLF;
}

const VCARD = buildVCard();

export function GET() {
  return new Response(VCARD, {
    status: 200,
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': 'attachment; filename="3No.vcf"',
      'Cache-Control': 'public, max-age=3600'
    }
  });
}
