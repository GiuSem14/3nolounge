'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent
} from 'react';
import {trackEvent} from '@/ui/client';
import {PRIVACY_POLICY_EXISTS} from '@/lib/legal-pages';
import type {BookingDay} from '@/lib/booking-slots';

/*
 * Form di prenotazione, aperto da TUTTI i "Prenota"/"Prenota un tavolo".
 *
 * Nessun backend: al submit compone un messaggio WhatsApp precompilato coi dati
 * e apre wa.me. In più un pulsante "Chiama" (tel:).
 *
 * Come si aggancia ai bottoni senza toccarli: header, hero e la sezione di
 * presentazione rendono i "Prenota" come `<a href="#prenota">` (ancora
 * sentinella da restaurant-config). Qui un listener delegato sul document
 * intercetta i click su quei link, previene la navigazione e apre il form. Così
 * i componenti condivisi (Header, Hero) restano invariati e il sito pubblico e
 * l'anteprima si comportano uguale. Senza JS il link non fa nulla (nessuna
 * sezione #prenota in pagina) — tranne sulla /qr, dove il "Prenota" è un `tel:`
 * con `data-reserve`: con JS apre questo form, senza JS chiama. Vedi più sotto.
 *
 * ── DUE PAGINE, UN COMPONENTE: I TESTI ARRIVANO COME PROPS ─────────────────
 *
 * Questo form è montato dal SITO (albero [locale], next-intl) e dalla /qr, che
 * next-intl non lo monta affatto. Perciò non legge le traduzioni da sé: le
 * riceve in `labels`, già risolte da chi lo monta —
 * `ReservationModalI18n` per il sito, la pagina server per la /qr. Il
 * componente non sa da dove vengano, e non c'è un secondo form da tenere
 * allineato al primo.
 *
 * ⛔ I TESTI RESTANO UNA COPIA SOLA, in messages/*.json: anche la /qr li legge
 * da lì, sul server. Non sono stati ricopiati nel dizionario della /qr, e non è
 * un dettaglio di comodo — il testo del consenso deve dire le stesse cose
 * dell'informativa (vedi qui sotto), e due copie di quel paragrafo sono due
 * cose che possono divergere senza che nessuno se ne accorga.
 *
 * ── FORMA: BOTTOM SHEET SU TELEFONO, RIQUADRO SU DESKTOP ───────────────────
 *
 * Su mobile il pannello è ancorato al bordo inferiore e sale da lì: è dove sta
 * il pollice, ed è la forma che su un telefono si legge come "pannello che si
 * apre" invece che come "pagina nuova". Da sm in su torna un riquadro centrato.
 * Le due entrate sono in app/reservation-tokens.css, agganciate a
 * `data-reservation-sheet`, e da lì le importano SIA globals.css SIA il foglio
 * della /qr: il pannello sale allo stesso modo nei due posti. (Stavano solo in
 * globals.css, e sulla /qr — che quel foglio non lo carica — il pannello
 * compariva di colpo, senza sfondo e senza velo: le utility dei suoi colori non
 * venivano nemmeno generate.)
 *
 * `max-h` + `overflow-y-auto` sul PANNELLO e non sul contenitore: con la
 * tastiera del telefono aperta il viewport si dimezza, e un pannello che non
 * scorre per conto suo lascia il pulsante d'invio irraggiungibile.
 *
 * ── CONSENSO ───────────────────────────────────────────────────────────────
 *
 * Il placeholder delle note invita a scrivere le allergie: è un dato sulla
 * salute (art. 9 GDPR), quindi il consenso dev'essere esplicito e informato.
 * Da qui la checkbox — MAI pre-spuntata, art. 4(11) — e il rimando
 * all'informativa. Il modello è `ReservationFormModal` di @repo/ui, che Al
 * Fogher usa già: stesse chiavi, stesso testo che cita le allergie per nome.
 *
 * ✓ L'INFORMATIVA ORA C'È, e `PRIVACY_POLICY_EXISTS` è true: la casella rende
 * il rimando a /privacy in scheda nuova. Qui c'era scritto il contrario, con la
 * guard che bloccava il build finché la pagina mancava — blocco caduto col
 * commit dell'informativa.
 *
 * ⛔ IL TESTO DELLA CASELLA E L'INFORMATIVA DEVONO DIRE LA STESSA COSA. Oggi
 * combaciano su tre punti, e sono i tre che contano: cita le allergie per nome,
 * qualifica la spunta come CONSENSO ESPLICITO e nomina l'art. 9. Sono le stesse
 * parole della §4 dell'informativa («la base giuridica è il tuo consenso
 * esplicito, art. 9 par. 2 lett. a, quello che dai spuntando la casella»). Se
 * un domani divergono, non è una questione di stile: uno dei due documenti sta
 * descrivendo un trattamento che non avviene.
 */

/** Digits-only per wa.me. */
function digits(raw: string): string {
  return raw.replace(/\D/g, '');
}

/**
 * 'yyyy-mm-dd' → giorno della settimana come `Date.getDay()` (0 = domenica),
 * o `null` se la stringa non è una data.
 *
 * ⚠️ `T12:00:00` e non la stringa nuda: `new Date('2026-09-30')` viene letta
 * come UTC e su un fuso a ovest di Greenwich torna indietro di un giorno —
 * cioè proporrebbe gli orari del giorno prima. Con l'ora esplicita la data è
 * LOCALE, e mezzogiorno è lontano da entrambi i bordi, cambi d'ora compresi.
 * (Stessa riga, e stessa ragione, del form condiviso di Al Fogher.)
 */
function weekdayOf(value: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const parsed = new Date(`${value}T12:00:00`);
  return Number.isNaN(parsed.getTime()) ? null : parsed.getDay();
}

/**
 * Data e ora ADESSO a Donnalucata: { date: 'yyyy-mm-dd', time: 'HH:MM' }.
 *
 * Fuso Europe/Rome esplicito, e non quello del telefono: la scadenza delle
 * 17:30 è l'ora del locale, e chi prenota dall'estero (o con il telefono
 * ancora su un altro fuso) deve vedere gli stessi orari di chi prenota da
 * Scicli. `en-CA` perché scrive la data già come yyyy-mm-dd, la stessa forma
 * del campo Data; `h23` perché la mezzanotte sia 00 e non 24.
 */
function nowInRome(): {date: string; time: string} {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Rome',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23'
  }).formatToParts(new Date());
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';
  return {date: `${get('year')}-${get('month')}-${get('day')}`, time: `${get('hour')}:${get('minute')}`};
}

/** yyyy-mm-dd → dd/mm/yyyy (più leggibile nel messaggio). Altrimenti invariato. */
function prettyDate(value: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : value;
}

/*
 * Elementi che possono ricevere il focus da tastiera, per la trappola del Tab.
 *
 * ⚠️ DUPLICATO da packages/ui/src/site/MobileMenu.tsx, e non per svista: là la
 * logica è scritta dentro il componente e non è esportata, quindi oggi NON è
 * riusabile senza estrarla in un modulo condiviso — cioè senza toccare
 * @repo/ui, che è anche di Al Fogher. Se un domani quella estrazione si fa, i
 * due punti da unire sono questo e quello: valgono una ventina di righe.
 */
const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Vero se l'elemento può davvero ricevere il focus adesso. */
function isFocusable(node: HTMLElement | null): node is HTMLElement {
  return (
    node != null &&
    node.isConnected &&
    node.getClientRects().length > 0 &&
    node.closest('[inert]') == null
  );
}

/*
 * Rimette il focus sul "Prenota" che aveva aperto il pannello. Se quel bottone
 * NON è più focalizzabile, ripiega sul primo "Prenota" visibile in pagina.
 *
 * Il ripiego serve a un caso concreto, non teorico: da telefono si apre il menu,
 * si tocca "Prenota un tavolo", e QUEL link chiude il menu insieme all'apertura
 * del form — quindi alla chiusura si trova dentro un pannello `inert`, e
 * `focus()` su di lui non fa niente in silenzio. Senza ripiego il focus
 * cadrebbe sul body, cioè in cima all'ordine di tabulazione, che per chi naviga
 * da tastiera vuol dire ricominciare la pagina da capo.
 *
 * Stessa cosa, meno ovvia, fra desktop e mobile: i due header rendono DUE
 * "Prenota" diversi e uno dei due è sempre nascosto. Se la larghezza cambia
 * mentre il form è aperto, quello che l'ha aperto può essere sparito.
 */
function focusOrFallback(node: HTMLElement | null): void {
  if (isFocusable(node)) {
    node.focus();
    return;
  }
  const fallback = Array.from(
    document.querySelectorAll<HTMLElement>('a[href$="#prenota"], [data-reserve]')
  ).find(isFocusable);
  fallback?.focus();
}

/**
 * Tutti i testi del form, già nella lingua della pagina che lo monta.
 *
 * Le chiavi sono quelle di `Reservation.form` in messages/*.json: chi monta il
 * componente le prende da lì (il sito via next-intl, la /qr via
 * `getTranslations` sul server) e le passa qui. Tenerle in un tipo esplicito
 * serve a una cosa sola, ma importante: aggiungendo un testo al form il
 * compilatore obbliga ENTRAMBI i punti di montaggio a fornirlo, invece di
 * lasciarne uno con una scritta mancante che si scopre in pagina.
 */
export interface ReservationLabels {
  title: string;
  intro: string;
  callOnlyIntro: string;
  name: string;
  guests: string;
  date: string;
  time: string;
  /** Prima voce del menu a tendina degli orari ('Scegli un orario'). */
  timePlaceholder: string;
  /** Perché l'elenco degli orari è vuoto: manca la data. */
  timeNeedsDate: string;
  /** Perché l'elenco degli orari è vuoto: quel giorno è di chiusura. */
  closedDay: string;
  /**
   * Perché l'elenco degli orari è vuoto: la data è passata, oppure è oggi e gli
   * orari rimasti sono finiti o scaduti. `{deadline}` = `sameDayCutoff.deadline`.
   */
  dayPassed: string;
  /** Riga sotto il campo Ora, con `{range}` al posto della fascia del giorno. */
  openingLine: string;
  phone: string;
  notes: string;
  notesPlaceholder: string;
  submit: string;
  call: string;
  close: string;
  greeting: string;
  required: string;
  consentBefore: string;
  consentLink: string;
  consentAfter: string;
  consentNoPolicy: string;
  consentRequired: string;
  dataNote: string;
}

export interface ReservationModalProps {
  /** I testi del form, già tradotti. Vedi `ReservationLabels`. */
  labels: ReservationLabels;
  /**
   * Percorso dell'informativa CON il prefisso di lingua ('/it/privacy').
   *
   * Esplicito e non costruito qui: il `Link` di next-intl aggiungeva il
   * prefisso da sé, ma la /qr non ha un locale di routing da cui dedurlo. Chi
   * monta il form sa in che lingua sta, e lo dice.
   */
  privacyHref: string;
  /**
   * Orari prenotabili per giorno della settimana, indice = `Date.getDay()`
   * (0 = domenica), già calcolati da `lib/booking-slots.ts` a partire da
   * `restaurantConfig.hours`. Array vuoto = giorno di chiusura.
   */
  slotsByWeekday: readonly (readonly string[])[];
  /**
   * Gli orari di ogni giorno, già formattati ('10:00–17:30 · la sera su
   * prenotazione, entro le 17:30'), stesso indice degli slot. Stringa vuota =
   * chiuso.
   */
  openingByWeekday: readonly string[];
  /**
   * Orari che per la data di OGGI si prenotano solo fino a `deadline` (ora di
   * Donnalucata). Per 3No è la sera: «prenotazioni per la sera fino alle
   * 17:30» (Damiano, 23/11/2026). `slotsByWeekday` ha lo stesso indice di
   * quello sopra e contiene solo gli orari soggetti alla scadenza.
   *
   * Obbligatoria e non facoltativa: il form ha due punti di montaggio (sito e
   * /qr), e così il compilatore li obbliga entrambi a passarla.
   */
  sameDayCutoff: {deadline: string; slotsByWeekday: readonly (readonly string[])[]};
  /**
   * Giorni con orari diversi dalla settimana tipo (festività, aperture fuori
   * settimana), per data 'yyyy-mm-dd': per quella data vincono su
   * `slotsByWeekday`, `sameDayCutoff.slotsByWeekday` e `openingByWeekday`.
   * Li calcola `buildBookingByDate` da `specialDays` (lib/restaurant-config.ts).
   * Obbligatoria per la stessa ragione di `sameDayCutoff`: due punti di
   * montaggio, e il compilatore li obbliga entrambi a passarla.
   */
  bookingByDate: Readonly<Record<string, BookingDay>>;
  /**
   * Numero WhatsApp (con prefisso, cifre o formattato) a cui inviare la
   * prenotazione, da `reservation.location.whatsappPhone` del config.
   *
   * ASSENTE = il ristorante non offre WhatsApp: il pannello non rende né il
   * form né il bottone "Invia su WhatsApp", e resta il solo "Chiama" (tel:).
   * Un form senza destinazione sarebbe peggio di nessun form: inviterebbe a
   * compilare campi che non arrivano da nessuna parte e, da quando c'è la
   * checkbox, a dare un consenso per un invio che non avviene.
   *
   * NON è più il caso di 3No: WhatsApp Business è attivo dal 15/09/2026 e il
   * numero c'è in config, quindi il form si rende per intero. Questa riga
   * diceva ancora il contrario.
   */
  whatsappNumber?: string;
  /** Href del pulsante "Chiama" (es. 'tel:+393773790834'). */
  callHref: string;
  /** Numero da mostrare sul pulsante "Chiama". */
  callDisplay: string;
}

export function ReservationModal({
  labels,
  privacyHref,
  slotsByWeekday,
  openingByWeekday,
  sameDayCutoff,
  bookingByDate,
  whatsappNumber,
  callHref,
  callDisplay
}: ReservationModalProps) {
  const f = (key: keyof ReservationLabels) => labels[key];

  const [open, setOpen] = useState(false);
  /*
   * La data scelta è STATO, non un valore letto solo all'invio: da lei
   * dipendono gli orari proposti, e il campo Ora deve cambiare nel momento in
   * cui la data cambia.
   */
  const [date, setDate] = useState('');
  /*
   * Anche l'ora è STATO, e non un valore letto dal DOM all'invio: cambiando la
   * data cambia l'elenco, e un orario scelto per il giorno prima deve sparire
   * invece di restare selezionato su una lista che non lo contiene più. Con un
   * campo non controllato quel valore sopravvive alla sostituzione delle
   * opzioni, e il messaggio WhatsApp partirebbe con un orario che il form non
   * mostra. Da novembre 2026 capita davvero: lunedì–giovedì non hanno orari, e
   * per la data di oggi l'elenco si accorcia con il passare delle ore.
   */
  const [time, setTime] = useState('');
  const [error, setError] = useState(false);
  // Consenso: parte SEMPRE da false. Una checkbox pre-spuntata non è un
  // consenso (art. 4(11) GDPR, e la sentenza Planet49 lo dice per esteso).
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  /** La X. Ripiego per il focus quando non c'è un form da mettere a fuoco. */
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  /** Il "Prenota" che ha aperto il pannello: ci torna il focus alla chiusura. */
  const triggerRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setError(false);
    setConsentError(false);
    // Il consenso NON si conserva fra un'apertura e l'altra: chi riapre il form
    // ricomincia da capo, come se non avesse mai spuntato niente.
    setConsent(false);
    // E con lui la data: riaprendo, il campo Ora non deve mostrare gli orari
    // di una data che nel modulo non si vede più.
    setDate('');
    setTime('');
  }, []);

  // Handler CONDIVISO: un solo form, aperto da TUTTI i punti di prenotazione
  // (header desktop/mobile, hero, sezione di presentazione). Il criterio è
  // FUNZIONALE — l'ancora sentinella `reserve` = '#prenota' del config, o un
  // esplicito `data-reserve` — NON il testo del bottone. Delegando sul
  // document, i componenti condivisi restano invariati: rendono
  // `<a href="#prenota">` e vengono catturati qui, senza dover passare un
  // onClick attraverso @repo/ui.
  //
  // `href$="#prenota"` copre anche un href risolto col locale ('/it#prenota');
  // `[data-reserve]` è l'aggancio per trigger non-àncora, e dal 29/09/2026 è
  // anche quello del "Prenota" della /qr: là il link resta un `tel:` — così
  // senza JavaScript chiama, invece di non fare niente — e `data-reserve` fa sì
  // che con JavaScript apra questo form. L'unico `tel:` che resta escluso è il
  // "Chiama" dentro il form, che non ha né l'ancora né l'attributo.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const trigger = target?.closest<HTMLElement>('a[href$="#prenota"], [data-reserve]');
      if (trigger == null) return;
      e.preventDefault();
      // Si ricorda QUI e non da `document.activeElement`: il trigger è
      // l'elemento cliccato, che è ciò a cui il focus deve tornare. Un click
      // col mouse non sempre lascia il focus dove ci si aspetta.
      triggerRef.current = trigger;
      setOpen(true);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  /*
   * IL MODULO SI APRE ANCHE DA UN LINK: 3nolounge.it/#prenota (o /it#prenota,
   * /qr#prenota) apre la pagina col form già aperto. Serve a chi arriva da
   * fuori — la bio di Instagram, un messaggio WhatsApp, un pulsante su un
   * altro sito — e che altrimenti atterrerebbe sulla home e dovrebbe cercare
   * il "Prenota".
   *
   * Anche su `hashchange`: chi incolla il link con la pagina già aperta.
   * I "Prenota" dentro il sito NON passano di qui: il click qui sopra fa
   * `preventDefault`, quindi l'ancora non cambia.
   *
   * L'ancora poi si TOGLIE dall'URL (`replaceState`, senza ricaricare): se
   * restasse, chiudendo il form e ricaricando la pagina si riaprirebbe da
   * solo, e copiando l'indirizzo per mandarlo a qualcuno partirebbe un link
   * che apre il form invece della home.
   */
  useEffect(() => {
    const openFromHash = () => {
      if (window.location.hash !== '#prenota') return;
      setOpen(true);
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
    };
    openFromHash();
    window.addEventListener('hashchange', openFromHash);
    return () => window.removeEventListener('hashchange', openFromHash);
  }, []);

  /*
   * Esc per chiudere + blocco dello scroll del body.
   * Separato dall'effetto del focus qui sotto: quello dipende solo da `open`.
   */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close]);

  /*
   * FOCUS: dentro all'apertura, indietro alla chiusura.
   *
   * ⚠️ DIPENDE SOLO DA `open`, e non da `close`. `close` è una `useCallback`
   * stabile, quindi oggi non farebbe danni — ma metterla fra le dipendenze
   * legherebbe il ripristino del focus a un dettaglio che può cambiare, e la
   * cleanup ripartirebbe a ogni cambio di identità rimettendo il focus sul
   * "Prenota" a pannello ancora aperto. È lo stesso motivo per cui in
   * MobileMenu i due effetti sono separati.
   *
   * Il ripristino sta nella cleanup, quindi copre TUTTI i modi di chiudere —
   * X, Esc, click sullo sfondo, invio riuscito — senza doverli conoscere.
   *
   * `preventScroll`: mettere a fuoco il primo campo non deve portarlo in vista
   * scrollando via l'intestazione. Su un bottom sheet vorrebbe dire aprirlo
   * "già a metà form".
   */
  useEffect(() => {
    if (!open) return;
    /*
     * SEMPRE qualcosa dentro il pannello, mai niente.
     *
     * Senza numero WhatsApp non c'è un form, quindi non c'è un primo campo: il
     * focus restava dov'era e finiva FUORI da un dialog che si dichiara
     * `aria-modal`. Si vedeva aprendo dal menu del telefono — il menu si chiude
     * e restituisce il focus all'hamburger, che a quel punto è dietro il
     * pannello aperto. La X è il ripiego giusto: è il primo elemento del
     * pannello, ed è l'uscita.
     */
    const target = firstFieldRef.current ?? closeButtonRef.current;
    target?.focus({preventScroll: true});
    return () => {
      const node = triggerRef.current;
      triggerRef.current = null;
      focusOrFallback(node);
    };
  }, [open]);

  /*
   * TRAPPOLA DEL TAB: il focus non esce dal pannello finché è aperto.
   *
   * La lista si ricalcola a ogni pressione e non è memorizzata all'apertura:
   * il contenuto del pannello CAMBIA mentre è aperto — il messaggio d'errore
   * del consenso compare e sparisce, e il link all'informativa esiste solo se
   * la pagina esiste. Una lista congelata chiuderebbe il ciclo nel punto
   * sbagliato. Stessa scelta, e stesse ragioni, di MobileMenu.
   */
  const handleTabKey = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab') return;

    const root = event.currentTarget;
    const focusable = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
      (element) => element.getClientRects().length > 0
    );
    if (focusable.length === 0) return;

    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;
    const active = document.activeElement;

    if (event.shiftKey) {
      if (active === first) {
        event.preventDefault();
        last.focus();
      }
      return;
    }
    if (active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  // Canale WhatsApp attivo solo con un numero reale in config (vedi props).
  const hasWhatsApp = whatsappNumber != null && whatsappNumber.trim() !== '';

  /*
   * GLI ORARI DIPENDONO DAL GIORNO, ed è il motivo per cui la data si sceglie
   * prima. `hours` è per giorno della settimana: finché la data non c'è non
   * esiste un elenco da proporre, e proporne uno qualsiasi vorrebbe dire
   * offrire un orario che quel giorno potrebbe non esserci.
   *
   * Da novembre 2026 3No è chiuso da lunedì a giovedì, e `closedDay` lo dice
   * da sé: lo decide la config (giorni senza fasce né in `hours` né in
   * `eveningByReservation`), non questo file.
   */
  const weekday = weekdayOf(date);
  // Un giorno di `specialDays` (festività, aperture fuori settimana) vince sul
  // giorno della settimana: stessi tre dati, presi per data.
  const special = weekday == null ? undefined : bookingByDate[date];
  const daySlots =
    weekday == null ? [] : special != null ? special.slots : (slotsByWeekday[weekday] ?? []);

  /*
   * OGGI E LE DATE PASSATE. Il giorno della settimana dice quali orari
   * esistono; per oggi conta anche che ore sono, a Donnalucata:
   *  - gli orari già passati non si propongono;
   *  - dopo `sameDayCutoff.deadline` spariscono anche quelli soggetti alla
   *    scadenza (la sera), anche se sono ancora nel futuro.
   * Una data già passata non ha orari. Con l'elenco vuoto per queste ragioni
   * il messaggio è `dayPassed`, non `closedDay`: il locale quel giorno è
   * aperto, è la prenotazione online che non si può più fare.
   *
   * Confronto fra stringhe 'HH:MM': vale perché nessun orario di oggi va
   * oltre la mezzanotte. Se un turno tornasse a scavalcarla (com'era fino a
   * novembre 2026, 17:30–01:00), gli orari dopo le 00:00 risulterebbero
   * "passati" e andrebbe gestito qui.
   *
   * `nowInRome()` si legge a ogni render, e il form si rende solo da aperto e
   * solo nel browser: niente differenze fra server e client, e l'ora si
   * aggiorna a ogni interazione con il form.
   */
  const now = weekday == null ? null : nowInRome();
  const lateSlots = new Set(
    weekday == null
      ? []
      : special != null
        ? special.lateSlots
        : (sameDayCutoff.slotsByWeekday[weekday] ?? [])
  );
  const slots =
    now == null || date > now.date
      ? daySlots
      : date < now.date
        ? []
        : daySlots.filter(
            (slot) => slot > now.time && !(now.time >= sameDayCutoff.deadline && lateSlots.has(slot))
          );
  const closedDay = weekday != null && daySlots.length === 0;
  const dayPassed = !closedDay && weekday != null && slots.length === 0;
  const timeUnavailable = slots.length === 0;
  const openingRange =
    weekday == null ? '' : special != null ? special.opening : (openingByWeekday[weekday] ?? '');

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Guardia: senza numero il form non è nemmeno reso, ma se un domani lo
    // fosse non deve poter aprire un wa.me su una stringa vuota.
    if (!hasWhatsApp) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const guests = String(data.get('guests') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    const notes = String(data.get('notes') ?? '').trim();

    // Validazione minima: i cinque campi non opzionali. L'ora deve essere
    // ANCORA fra quelle proposte: chi ha scelto le 20:00 alle 17:25 e invia
    // alle 17:31 non la vede più nell'elenco, e non deve partire lo stesso.
    if (!slots.includes(time)) setTime('');
    if (!name || !guests || !date.trim() || !slots.includes(time) || !phone) {
      setError(true);
      return;
    }

    /*
     * IL CANCELLO VERO È QUI, non nell'attributo del bottone. Il bottone si
     * annuncia come non attivabile (`aria-disabled`) ma resta cliccabile
     * proprio per poter arrivare fin qui e SPIEGARE: un `disabled` non genera
     * eventi, quindi non potrebbe dire niente a nessuno e sembrerebbe soltanto
     * rotto.
     */
    if (!consent) {
      setConsentError(true);
      return;
    }

    const lines = [
      f('greeting'),
      '',
      `${f('name')}: ${name}`,
      `${f('guests')}: ${guests}`,
      `${f('date')}: ${prettyDate(date.trim())}`,
      `${f('time')}: ${time.trim()}`,
      `${f('phone')}: ${phone}`
    ];
    // Nel messaggio la nota va senza il "(facoltativo)" dell'etichetta di form.
    if (notes) lines.push(`${f('notes').replace(/\s*\([^)]*\)\s*$/, '')}: ${notes}`);

    const url = `https://wa.me/${digits(whatsappNumber ?? '')}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    // Conta la prenotazione INVIATA, distinta da 'Apri prenotazione' (chi apre
    // soltanto il modulo). La /qr monta questo stesso modulo: la proprietà
    // `pagina` dice da dove è partita.
    trackEvent('Prenotazione inviata', 'modulo');
    close();
  };

  if (!open) return null;

  const titleId = 'reservation-modal-title';
  const consentId = 'rf-consent';
  const consentErrorId = 'rf-consent-error';
  const dataNoteId = 'rf-data-note';
  const timeNoteId = 'rf-time-note';
  /*
   * ⚠️ `border-foreground/50` e NON `border-border`.
   *
   * Il token `--color-border` su questo fondo fa 1,25:1 — misurato — contro i
   * 3:1 che WCAG 1.4.11 chiede al contorno di un controllo. Su questo bottone e
   * sui campi qui sotto il bordo È il controllo: il fondo è lo stesso del
   * pannello, quindi senza contorno visibile non si vede dove finisce il
   * bersaglio da toccare.
   *
   * MISURATO sul bordo di un campo del form (fondo rgb(247,249,250), alpha
   * composto): la prima volta su 3nolounge.it il 18 settembre 2026, e di nuovo
   * il 29 settembre sulla /qr, dove il form ora si apre. I valori valgono per
   * ENTRAMBE le pagine perché il pannello è lo stesso e i suoi token arrivano
   * dallo stesso file (app/reservation-tokens.css):
   *
   *   border-border   1,25      foreground/50   3,91   ← in uso
   *   foreground/45   3,32      muted           4,07
   *   primary/70      8,29
   *
   * ⚠️ Fino al 18 settembre questo commento riportava come «misurati» anche
   * valori che erano STIME: /50 a 3,07, /45 a 2,69, primary/70 a 3,06. Solo
   * border-border (1,25) e muted (4,07) erano giusti. E chiamava /50 «il valore
   * neutro più leggero che supera la soglia»: non è così, anche /45 la supera.
   * /50 è stato scelto su quella stima sbagliata; regge, con margine, ma /45
   * non è stato valutato a occhio. Le altre due alternative erano state
   * scartate per l'aspetto — primary/70 «virato di colore», muted «troppo
   * marcato» — non per il contrasto.
   *
   * Il token globale resta com'è: lo usano card, filetti e separatori di tutto
   * il sito, dove è decorazione e 1.4.11 non si applica. Cambiarlo lì per
   * sistemare un form vorrebbe dire ridisegnare il sito per un bottone.
   */
  const callButtonClass =
    'border-foreground/50 text-foreground font-ui hover:bg-foreground/5 focus-visible:ring-primary focus-visible:ring-offset-background inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border px-6 text-[13px] font-medium uppercase tracking-[0.1em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';
  const callIcon = (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.5.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.5-1 1-1h3.4c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.5.1.4 0 .8-.2 1l-2.2 2.3z" />
    </svg>
  );
  // Stesso ragionamento del bordo qui sopra: un campo il cui contorno non si
  // vede è un campo che non si vede.
  const fieldClass =
    'border-foreground/50 bg-background text-foreground focus:border-primary focus:ring-primary/30 mt-1.5 w-full rounded-lg border px-3 py-2.5 text-base outline-none focus:ring-2';
  const labelClass = 'font-ui text-foreground/80 text-sm font-medium';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onKeyDown={handleTabKey}
      ref={dialogRef}
    >
      {/* Sfondo scuro cliccabile per chiudere. */}
      <button
        type="button"
        aria-label={f('close')}
        onClick={close}
        className="bg-surface-dark/60 absolute inset-0 cursor-default"
      />

      <div
        data-reservation-sheet
        className="bg-background relative z-10 max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl sm:max-h-[90dvh] sm:rounded-2xl sm:p-8 sm:pb-8"
      >
        {/* Maniglia: solo su telefono, dove il pannello è un foglio che sale.
            Decorativa — si chiude con la X, con Esc o toccando fuori. */}
        <span
          aria-hidden="true"
          className="bg-foreground/20 mx-auto -mt-2 mb-4 block h-1 w-10 rounded-full sm:hidden"
        />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-foreground font-display text-2xl font-medium">
              {f('title')}
            </h2>
            <p className="font-body text-foreground/70 mt-1 text-sm leading-relaxed">
              {hasWhatsApp ? f('intro') : f('callOnlyIntro')}
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={close}
            aria-label={f('close')}
            className="text-foreground/60 hover:bg-foreground/5 focus-visible:ring-primary -mr-2 -mt-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-2"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* Senza numero WhatsApp niente form: solo il "Chiama". Un form che non
            ha dove inviare i dati inviterebbe a compilare campi che non
            arrivano da nessuna parte — e a dare un consenso per niente. */}
        {!hasWhatsApp ? (
          <div className="mt-6">
            <a href={callHref} className={`${callButtonClass} w-full`}>
              {callIcon}
              {f('call')} {callDisplay}
            </a>
          </div>
        ) : (
        <form onSubmit={onSubmit} noValidate className="mt-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="rf-name">
                {f('name')}
              </label>
              <input ref={firstFieldRef} id="rf-name" name="name" type="text" required autoComplete="name" className={fieldClass} />
            </div>
            <div>
              <label className={labelClass} htmlFor="rf-guests">
                {f('guests')}
              </label>
              <input id="rf-guests" name="guests" type="number" min="1" max="30" required className={fieldClass} />
            </div>
            <div>
              <label className={labelClass} htmlFor="rf-phone">
                {f('phone')}
              </label>
              <input id="rf-phone" name="phone" type="tel" required autoComplete="tel" className={fieldClass} />
            </div>
            <div>
              <label className={labelClass} htmlFor="rf-date">
                {f('date')}
              </label>
              <input
                id="rf-date"
                name="date"
                type="date"
                required
                value={date}
                onChange={(event) => {
                  setDate(event.target.value);
                  // L'orario scelto vale per il giorno in cui è stato scelto:
                  // cambiando data si riparte dal segnaposto.
                  setTime('');
                }}
                className={fieldClass}
              />
            </div>
            {/*
              ORA: un menu a tendina con gli orari del giorno scelto, al posto
              dell'`<input type="time">` libero. Quello accettava le 03:00 di
              un locale che alle 01:00 ha chiuso, e chi prenotava lo scopriva
              solo dalla risposta su WhatsApp. Gli orari vengono da
              lib/booking-slots.ts, cioè da `hours` del config.

              ⚠️ `aria-disabled` E NON `disabled`, come il bottone d'invio senza
              consenso e per lo stesso motivo: un `<select disabled>` esce
              dall'ordine di tabulazione, quindi chi naviga da tastiera ci passa
              sopra senza sapere che esiste e non sente mai la spiegazione. Così
              il campo resta raggiungibile, si annuncia come non disponibile e
              `aria-describedby` porta al motivo. Il gate vero è in `onSubmit`,
              che senza `time` non invia.
            */}
            <div>
              <label className={labelClass} htmlFor="rf-time">
                {f('time')}
              </label>
              <select
                id="rf-time"
                name="time"
                required
                value={time}
                onChange={(event) => setTime(event.target.value)}
                aria-disabled={timeUnavailable || undefined}
                aria-describedby={timeNoteId}
                className={`${fieldClass} min-h-[44px] ${timeUnavailable ? 'cursor-not-allowed opacity-60' : ''}`}
              >
                <option value="">{f('timePlaceholder')}</option>
                {slots.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>

              {/*
                UN SOLO nodo per i quattro messaggi — manca la data, giorno
                chiuso, data passata o orari di oggi finiti, oppure la fascia di
                apertura del giorno scelto — così l'id a cui punta
                `aria-describedby` esiste sempre e il campo non resta a puntare
                nel vuoto.

                `role="alert"` SOLO su giorno chiuso e data passata: sono esiti
                inattesi di un'azione appena compiuta e vanno annunciati subito.
                Gli altri due descrivono uno stato normale, e gridarli a ogni
                apertura del form sarebbe rumore.
              */}
              <p
                id={timeNoteId}
                {...(closedDay || dayPassed ? {role: 'alert'} : {})}
                className={`font-body mt-2 text-sm leading-relaxed ${
                  closedDay || dayPassed ? 'text-danger' : 'text-foreground/70'
                }`}
              >
                {closedDay
                  ? f('closedDay')
                  : dayPassed
                    ? f('dayPassed').replace('{deadline}', sameDayCutoff.deadline)
                    : timeUnavailable
                      ? f('timeNeedsDate')
                      : f('openingLine').replace('{range}', openingRange)}
              </p>
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="rf-notes">
                {f('notes')}
              </label>
              <textarea id="rf-notes" name="notes" rows={2} placeholder={f('notesPlaceholder')} className={fieldClass} />
            </div>
          </div>

          {error ? (
            <p role="alert" className="font-body text-danger mt-4 text-sm">
              {f('required')}
            </p>
          ) : null}

          {/* ── Consenso ──────────────────────────────────────────────────── */}
          <div className="border-border mt-6 border-t pt-5">
            <div className="flex items-start gap-3">
              <input
                id={consentId}
                type="checkbox"
                checked={consent}
                onChange={(e) => {
                  setConsent(e.target.checked);
                  if (e.target.checked) setConsentError(false);
                }}
                aria-invalid={consentError || undefined}
                aria-describedby={consentError ? consentErrorId : undefined}
                className="accent-primary focus-visible:ring-primary focus-visible:ring-offset-background mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              />
              <label
                htmlFor={consentId}
                className="font-body text-foreground/85 cursor-pointer text-sm leading-relaxed"
              >
                {/* Il link compare SOLO se l'informativa esiste: rimandare a un
                    404 non renderebbe il consenso più informato, lo renderebbe
                    falso. Stessa tecnica di COOKIE_POLICY_EXISTS nel banner.
                    Dal commit dell'informativa il flag è `true`, quindi oggi si
                    rende sempre questo ramo — l'altro resta vivo per TypeScript
                    e come rete se un domani la pagina sparisse. */}
                {PRIVACY_POLICY_EXISTS ? (
                  <>
                    {f('consentBefore')}
                    <a
                      href={privacyHref}
                      target="_blank"
                      /*
                       * `rel` esplicito come ovunque nel repo. I browser
                       * moderni implicano `noopener` su target="_blank", ma
                       * "implicito nei browser aggiornati" non è una garanzia
                       * che si scrive in un form che raccoglie dati sulla
                       * salute.
                       */
                      rel="noopener noreferrer"
                      /*
                       * SECONDA RETE, e va detto che oggi è inerte.
                       *
                       * Questo link vive dentro la `<label>` della casella di
                       * consenso, e la domanda è: cliccandolo si spunta anche
                       * la casella? Sarebbe grave — un consenso dato da chi
                       * voleva solo leggere l'informativa non è inequivocabile
                       * (art. 4(11) GDPR).
                       *
                       * MISURATO, non dedotto: riprodotta la stessa struttura
                       * con un href che non naviga, il click sul link NON
                       * cambia la casella — né con questo `stopPropagation` né
                       * senza. La protezione vera è la specifica HTML, che
                       * esclude l'attivazione della label quando il bersaglio
                       * del click è contenuto interattivo, e un `<a href>` lo
                       * è. (Controprova nello stesso test: il click sul TESTO
                       * della label spunta, come deve.)
                       *
                       * La riga resta lo stesso, ed è una scelta: costa un
                       * carattere, e l'unico scenario in cui servirebbe è un
                       * browser che sbaglia — dove il danno sarebbe un consenso
                       * raccolto per errore su dati sulla salute. È lo stesso
                       * criterio delle altre doppie reti del progetto
                       * (`dynamicParams` + `hasLocale`, il redirect del
                       * middleware + `notFound()`).
                       */
                      onClick={(event) => event.stopPropagation()}
                      className="text-primary focus-visible:ring-primary rounded-sm font-medium underline underline-offset-2 outline-none focus-visible:ring-2"
                    >
                      {f('consentLink')}
                    </a>
                    {f('consentAfter')}
                  </>
                ) : (
                  f('consentNoPolicy')
                )}
              </label>
            </div>

            {consentError ? (
              <p id={consentErrorId} role="alert" className="font-body text-danger mt-3 text-sm">
                {f('consentRequired')}
              </p>
            ) : null}

            {/* Dove finiscono davvero i dati. Non è una rassicurazione di
                cortesia: è il motivo per cui questo form non ha un backend da
                dichiarare nell'informativa. */}
            <p id={dataNoteId} className="font-body text-foreground/70 mt-4 text-xs leading-relaxed">
              {f('dataNote')}
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
            {/* `aria-disabled` e non `disabled`: il bottone si annuncia come non
                attivabile, ma resta raggiungibile col Tab e cliccabile — così
                chi prova a inviare senza consenso RICEVE il messaggio che
                spiega perché non parte. Il gate vero è in `onSubmit`. */}
            <button
              type="submit"
              aria-disabled={!consent || undefined}
              aria-describedby={dataNoteId}
              className={`bg-primary text-primary-foreground font-ui focus-visible:ring-primary focus-visible:ring-offset-background inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full px-6 text-[13px] font-medium uppercase tracking-[0.1em] transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                consent ? 'hover:opacity-90' : 'cursor-not-allowed opacity-50'
              }`}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 2a10 10 0 00-8.6 15l-1.3 4.8 4.9-1.3A10 10 0 1012 2zm0 18a8 8 0 01-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1112 20zm4.5-5.9c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.6.1-.6.8-.7 1-.3.2-.5.1a6.6 6.6 0 01-1.9-1.2 7.3 7.3 0 01-1.4-1.7c-.1-.2 0-.4.1-.5l.4-.4.2-.4v-.4l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3A2.9 2.9 0 006 8.7a5 5 0 001.1 2.7 11.5 11.5 0 004.4 3.9c.6.3 1.1.4 1.5.5a3.5 3.5 0 001.6.1c.5-.1 1.4-.6 1.6-1.1s.2-1 .1-1.1l-.9-.6z" />
              </svg>
              {f('submit')}
            </button>
            <a href={callHref} className={callButtonClass}>
              {callIcon}
              {f('call')} {callDisplay}
            </a>
          </div>
        </form>
        )}
      </div>
    </div>
  );
}
