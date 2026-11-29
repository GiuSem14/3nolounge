'use client';

import {useEffect, useId, useRef, useState} from 'react';
import {cn} from '../cn';
import {PhoneIcon, WhatsAppIcon} from './icons';
import type {ReservationLocation} from './types';
import {buildWhatsAppUrl} from './whatsapp';
import {trackEvent} from '../analytics/SiteAnalytics';

/*
 * Form di prenotazione in MODALE, condiviso e i18n-agnostico (i testi arrivano
 * come props dall'app, come tutto il modulo prenotazione). CLIENT component.
 *
 * NON è una prenotazione garantita: raccoglie i dati e, al click su "Invia",
 * compone un messaggio WhatsApp precompilato e APRE wa.me (app su mobile,
 * WhatsApp Web su desktop). L'invio finale lo fa il cliente dentro WhatsApp —
 * qui non parte nulla da solo, nessun backend. In alternativa, un link tel:.
 *
 * Niente <form> con submit nativo: i campi sono controllati (useState) e l'invio
 * è un <button type="button" onClick> che valida, costruisce l'URL e apre la
 * finestra. Così non c'è mai una navigazione/submit implicito da gestire.
 */

/**
 * Etichette localizzate del form (l'app le risolve col proprio i18n).
 *
 * ⛔ SE AGGIUNGI, TOGLI O RINOMINI UN CAMPO, RILEGGI L'INFORMATIVA PRIVACY
 * PER INTERO — non solo gli elenchi.
 *
 * L'informativa deve dire quali dati il modulo raccoglie, ed è un documento
 * legale: se il form e l'informativa divergono, a essere sbagliata è
 * l'informativa. I campi però non sono nominati solo nell'elenco puntato:
 * compaiono anche IN PROSA, dentro frasi che parlano d'altro. Un grep sugli
 * elenchi non li trova.
 *
 * È successo davvero, aggiungendo il Telefono ad Al Fogher: i due elenchi si
 * erano trovati subito, ma in "Come avviene il trattamento" una frase diceva
 * che il numero di telefono "non lo chiede il modulo" — vera fino al giorno
 * prima, falsa dopo. Se ne è accorto solo chi ha riletto il documento intero.
 *
 * Per Al Fogher i punti da controllare sono in `messages/*.json` → `Privacy`,
 * in ENTRAMBE le lingue: `sections[1].list` (l'elenco dei campi),
 * `sections[3].paragraphs[2]` (quali campi servono davvero) e
 * `sections[4].paragraphs[2]` (cosa arriva da WhatsApp e cosa dal modulo).
 * Quell'elenco vale oggi: la regola è rileggere, non fidarsi di questa lista.
 */
export interface ReservationFormLabels {
  /** Etichetta del bottone che apre il modale (es. "Prenota un tavolo"). */
  trigger: string;
  /** Titolo del modale. */
  title: string;
  /** Riga introduttiva sotto il titolo (opzionale). */
  intro?: string;
  /** Avvertenza: è una RICHIESTA, non una prenotazione confermata. */
  disclaimer: string;
  /** Etichetta campo Nome. */
  name: string;
  /** Etichetta campo Data. */
  date: string;
  /**
   * Etichetta campo Ora. HA SOSTITUITO il vecchio gruppo Turno
   * (`shift`/`shiftLunch`/`shiftDinner`): il turno non si chiede più, si legge
   * dall'ora scelta — chi legge "20:00" sa che è cena, e una riga in più da
   * compilare per dire una cosa che l'orario dice già è attrito.
   */
  time: string;
  /** Prima voce del menù orari, quando non se n'è scelto ancora nessuno. */
  timePlaceholder: string;
  /** Spiegazione quando la data non è ancora stata scelta e gli orari non ci sono. */
  timeNeedsDate: string;
  /** Avviso quando il giorno scelto è di chiusura — es. "Il lunedì siamo chiusi…". */
  closedDay: string;
  /**
   * Avviso quando il giorno scelto cade in `closedPeriod` (chiusura
   * temporanea). Facoltativo: serve solo a chi passa `closedPeriod`, e se
   * manca vale `closedDay`. Arriva già con le date scritte dentro.
   */
  closedPeriod?: string;
  /** Etichetta campo Persone. */
  guests: string;
  /**
   * Etichetta campo Telefono. Il campo è FACOLTATIVO: accanto all'etichetta
   * compare `optional`, come per le Note.
   */
  phone: string;
  /** Etichetta campo Note. */
  notes: string;
  /** Suffisso "(facoltativo)" mostrato accanto a Note (non entra nel messaggio). */
  optional: string;
  /** Placeholder del campo Note (opzionale). */
  notesPlaceholder?: string;
  /** Testo del bottone d'invio (es. "Invia su WhatsApp"). */
  submit: string;
  /** Messaggio d'errore se mancano i campi obbligatori. */
  required: string;
  /** Testo della checkbox di consenso, PRIMA del link — es. "Ho letto l'". */
  consentBefore: string;
  /** Testo del link all'informativa — es. "informativa privacy". */
  consentLink: string;
  /** Testo della checkbox DOPO il link — es. " e acconsento al trattamento…". */
  consentAfter: string;
  /** Messaggio d'errore se si tenta l'invio senza spuntare il consenso. */
  consentRequired: string;
  /** Riga sotto il form: dove finiscono davvero i dati inseriti. */
  dataNote: string;
  /** aria-label del bottone/overlay di chiusura. */
  close: string;
  /** Introduzione all'alternativa telefonica (es. "Preferisci chiamare?"). */
  callPrompt: string;
  /**
   * Prima riga del messaggio WhatsApp, GIÀ localizzata e con il nome del
   * ristorante — es. "Ciao, vorrei prenotare un tavolo da Al Fogher."
   */
  greeting: string;
}

type TriggerVariant = 'solid' | 'outline' | 'inverse';
type TriggerSize = 'md' | 'lg';

export interface ReservationFormModalProps {
  /** Sede: fornisce il numero WhatsApp (wa.me) e il telefono (tel:). */
  location: ReservationLocation;
  /** Testi localizzati del form. */
  labels: ReservationFormLabels;
  /**
   * URL dell'informativa privacy, già localizzato dall'app (es. '/it/privacy').
   * OBBLIGATORIO, e per un motivo: questo form raccoglie dati personali, e senza
   * un rimando all'informativa il consenso non sarebbe informato. Renderlo
   * opzionale significherebbe permettere di dimenticarlo.
   */
  privacyHref: string;
  /**
   * Orari prenotabili per giorno della settimana, indicizzati come
   * `Date.getDay()` — 0 domenica, 1 lunedì, … Array vuoto = giorno di CHIUSURA.
   *
   * Arriva già calcolato dall'app (Al Fogher: `lib/booking-slots.ts`, derivato
   * da `config.hours`) e non si calcola qui, per due motivi: questo componente
   * è i18n- e config-agnostico come tutto il modulo prenotazione, e soprattutto
   * è CLIENT montato da pagine SERVER — una funzione non attraversa quel
   * confine, un array di stringhe sì.
   *
   * OBBLIGATORIO: senza, il campo Ora non avrebbe niente da proporre e il form
   * chiederebbe un dato che non può ricevere.
   */
  slotsByWeekday: readonly (readonly string[])[];
  /**
   * Chiusura temporanea (ferie, pausa stagionale): date 'yyyy-mm-dd', entrambe
   * COMPRESE. Un giorno nell'intervallo non ha orari prenotabili, come un
   * giorno di riposo, e il form mostra `labels.closedPeriod`.
   *
   * Facoltativo, e assente = comportamento di prima: 3No ha il suo form e non
   * lo usa. Al Fogher lo prende da `lib/temporary-closure.ts`. Il confronto è
   * fra stringhe 'yyyy-mm-dd', quindi non dipende dal fuso di chi visita.
   */
  closedPeriod?: {from: string; until: string};
  /** Variante visiva del bottone che apre il modale. Default: "solid". */
  triggerVariant?: TriggerVariant;
  /** Dimensione del bottone. Default: "md". */
  triggerSize?: TriggerSize;
  /** Classi extra sul bottone trigger. */
  triggerClassName?: string;
  /**
   * Se true, oltre al proprio bottone il componente INTERCETTA i click sui link
   * di prenotazione della pagina — `a[href$="#prenota"]` (l'ancora sentinella
   * `reserve`, anche se risolta col locale) e `[data-reserve]` — e apre lo
   * stesso, unico form. Serve a far aprire il form anche da header/hero senza
   * passare un handler attraverso i componenti condivisi. Il criterio è
   * FUNZIONALE, non il testo; i `tel:` (Chiama nel form, /qr) non matchano e
   * restano esclusi. Va abilitato su UNA sola istanza per pagina.
   */
  intercept?: boolean;
}

/**
 * Chiude una voce del messaggio col punto, ma SOLO se non finisce già con
 * punteggiatura.
 *
 * Serve perché le voci finiscono con testo scritto da chi compila: una nota
 * come "…tavolo interno." produceva "…tavolo interno.." — due punti, che in un
 * messaggio da leggere si vedono. Vale per TUTTE le voci e non solo per le
 * note: il nome può finire con un punto (un'iniziale puntata), e domani
 * potrebbero aggiungersene altre a testo libero.
 *
 * La classe include i tre puntini singolo carattere (…) e i due punti/punto e
 * virgola, che chiudono una frase quanto un punto: aggiungerne uno dopo
 * sarebbe comunque doppia punteggiatura.
 */
function closeSentence(part: string): string {
  return /[.!?…:;]$/.test(part.trimEnd()) ? part : `${part}.`;
}

/** yyyy-mm-dd → dd/mm/yyyy (più leggibile nel messaggio). Altrimenti invariato. */
function prettyDate(value: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : value;
}

/**
 * Giorno della settimana di una data 'yyyy-mm-dd', nella convenzione di
 * `Date.getDay()`. `null` se la data non è ancora stata scelta o è malformata.
 *
 * `T12:00:00` e non la stringa nuda: `new Date('2026-09-14')` viene letta come
 * UTC e su un fuso a ovest di Greenwich torna indietro di un giorno, mentre
 * con l'ora esplicita la data è LOCALE e mezzogiorno è lontano da entrambi i
 * bordi, cambi d'ora compresi.
 */
function weekdayOf(value: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const d = new Date(`${value}T12:00:00`);
  return Number.isNaN(d.getTime()) ? null : d.getDay();
}

/** Oggi in formato 'yyyy-mm-dd', ora LOCALE (`toISOString` darebbe UTC). */
function todayISO(): string {
  const now = new Date();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${m}-${d}`;
}

// Stesse varianti/misure di PhoneLink, così il trigger è coerente con gli altri
// CTA prenotazione (≥44px di altezza = tap target EAA).
const triggerVariants: Record<TriggerVariant, string> = {
  solid: 'bg-primary text-background hover:opacity-90',
  outline: 'border border-foreground/30 text-foreground hover:bg-muted/10',
  inverse: 'bg-background text-primary hover:opacity-90 focus-visible:ring-offset-primary'
};
const triggerSizes: Record<TriggerSize, string> = {
  md: 'h-12 px-6 text-base',
  lg: 'h-13 px-7 text-lg'
};

export function ReservationFormModal({
  location,
  labels,
  privacyHref,
  slotsByWeekday,
  closedPeriod,
  triggerVariant = 'solid',
  triggerSize = 'md',
  triggerClassName,
  intercept = false
}: ReservationFormModalProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [guests, setGuests] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState(false);
  // Consenso privacy: parte SEMPRE da false. Una checkbox pre-spuntata non è un
  // consenso (art. 4(11) GDPR, e Planet49 lo dice per esteso).
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);

  const firstFieldRef = useRef<HTMLInputElement>(null);
  const baseId = useId();
  const titleId = `${baseId}-title`;
  const descId = `${baseId}-desc`;
  const consentId = `${baseId}-consent`;
  const consentErrorId = `${baseId}-consent-error`;
  const dataNoteId = `${baseId}-data-note`;
  const timeNoteId = `${baseId}-time-note`;

  /*
   * DATA MINIMA = OGGI. Prima non c'era: si poteva chiedere un tavolo per il
   * mese scorso, e il messaggio partiva lo stesso.
   *
   * Calcolata DOPO il montaggio e non al primo render: "oggi" sul server è
   * l'istante del build (la home è statica) e sul client è adesso. Scriverlo
   * nell'HTML servito significherebbe consegnare una data che invecchia con la
   * pagina, e far divergere server e client all'idratazione. Finché lo stato è
   * vuoto l'attributo `min` non c'è: nessun limite, ma nemmeno un limite
   * sbagliato.
   */
  const [minDate, setMinDate] = useState('');
  useEffect(() => setMinDate(todayISO()), []);

  /*
   * Orari del giorno scelto. Nessuna data ⇒ niente da proporre; giorno di
   * chiusura ⇒ lista vuota, ed è la stessa lista vuota a dirlo: `hours` non ha
   * il lunedì, quindi `slotsByWeekday[1]` è vuoto. Non esiste una seconda
   * fonte "giorni di chiusura" che possa divergere da quella.
   */
  const weekday = weekdayOf(date);
  // Chiusura temporanea: vince sugli orari della settimana, ed è anche qui la
  // lista VUOTA a dire "chiuso" — stesso ramo del giorno di riposo, nessun
  // percorso nuovo fino al messaggio.
  const inClosedPeriod =
    weekday != null &&
    closedPeriod != null &&
    date >= closedPeriod.from &&
    date <= closedPeriod.until;
  const slots =
    weekday == null || inClosedPeriod ? [] : (slotsByWeekday[weekday] ?? []);
  const closedDay = weekday != null && slots.length === 0;
  const timeUnavailable = slots.length === 0;

  // Escape per chiudere + blocco scroll del body + focus iniziale quando aperto.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // `preventScroll`: mettere a fuoco il primo campo NON deve portarlo in vista
    // scrollando via l'intestazione — su mobile il modale si apriva "a metà form".
    firstFieldRef.current?.focus({preventScroll: true});
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Handler CONDIVISO (opt-in): apre QUESTO form dai link di prenotazione della
  // pagina, delegando sul document. Così header/hero — che rendono
  // `<a href="#prenota">` — aprono lo stesso, unico form senza dover ricevere un
  // onClick. Il bottone-trigger qui sopra è un <button> (niente href/data-reserve)
  // quindi non viene ri-processato. `tel:` non matcha → Chiama/qr restano esclusi.
  useEffect(() => {
    if (!intercept) return;
    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement | null;
      if (el?.closest('a[href$="#prenota"], [data-reserve]') == null) return;
      e.preventDefault();
      setOpen(true);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, [intercept]);

  const close = () => {
    setOpen(false);
    setError(false);
    setConsentError(false);
  };

  // Costruisce il messaggio e apre wa.me. Nessun submit nativo: chiamato da un
  // <button type="button" onClick>.
  const send = () => {
    const n = name.trim();
    const g = guests.trim();
    const ph = phone.trim();
    const nt = notes.trim();

    // Il consenso si controlla per primo e con un messaggio suo: "compila i
    // campi obbligatori" non spiegherebbe che cosa manca davvero.
    if (!consent) {
      setConsentError(true);
      return;
    }
    setConsentError(false);

    /*
     * Obbligatori: nome, data, ORA, persone. `time` copre anche il giorno di
     * chiusura senza un controllo in più: lì la lista è vuota, quindi non si
     * può aver scelto nulla e il form si ferma qui da sé.
     */
    if (!n || !date || !time || !g) {
      setError(true);
      return;
    }

    const parts = [
      `${labels.name}: ${n}`,
      `${labels.date}: ${prettyDate(date)}`,
      `${labels.time}: ${time}`,
      `${labels.guests}: ${g}`
    ];
    /*
     * Il telefono entra nel messaggio SOLO se è stato scritto: è facoltativo, e
     * una riga "Telefono:" vuota non direbbe niente a chi legge.
     *
     * Va prima delle Note perché è un dato di contatto, non un desiderio: chi
     * riceve il messaggio scorre i dati e poi legge le richieste.
     */
    if (ph) parts.push(`${labels.phone}: ${ph}`);
    if (nt) parts.push(`${labels.notes}: ${nt}`);

    // Es.: "Ciao, vorrei prenotare un tavolo da Al Fogher. Nome: … . Data: … ."
    // Il punto lo mette `closeSentence`, che non lo raddoppia se la voce
    // finisce già con punteggiatura (vedi lì sopra).
    const message = labels.greeting + parts.map((p) => ` ${closeSentence(p)}`).join('');
    window.open(buildWhatsAppUrl(location, message), '_blank', 'noopener,noreferrer');
    // Conta la prenotazione INVIATA (il click che apre WhatsApp col messaggio),
    // distinta da 'Apri prenotazione' che conta chi apre soltanto il modulo.
    trackEvent('Prenotazione inviata', 'modulo');
    close();
  };

  /*
   * ⚠️ `border-foreground/50` e NON `border-border`.
   *
   * Sul tema Focolare il token `--color-border` misura 1,49:1 contro i 3:1 che
   * WCAG 1.4.11 chiede al contorno di un controllo. E qui il bordo è tutto
   * quello che c'è: lo sfondo del campo e quello del pannello sono lo STESSO
   * colore — rgb(245,240,232) misurati entrambi — quindi senza contorno
   * visibile non si vede dove comincia e dove finisce il campo da compilare.
   *
   * MISURATO sull'elemento, su alfogher.it il 18 settembre 2026 (bordo reso,
   * alpha composto sul fondo del campo):
   *
   *   border-border   1,49      foreground/45   3,28
   *   foreground/30   2,09      foreground/50   3,87   ← in uso
   *   foreground/40   2,80      foreground/55   4,62
   *
   * ⚠️ Fino al 18 settembre questo commento riportava STIME aritmetiche
   * presentate come misure — /50 a 3,07, /45 «si ferma a 2,69», /55 a 3,55 — e
   * chiamava /50 «il neutro più leggero che supera la soglia». Non è così: anche
   * /45 la supera. /50 è stato scelto su quella stima sbagliata; regge, con
   * margine, ma /45 non è stato valutato a occhio sul form.
   *
   * Il token globale resta com'è: lo usano card, filetti e separatori di tutto
   * il sito, dove è decorazione e 1.4.11 non si applica. Il filetto sopra il
   * consenso, qui sotto, per la stessa ragione resta `border-border/60`.
   *
   * Stessa scelta e stesso valore del fork di 3No, dove il problema era
   * identico su un fondo diverso.
   */
  const fieldClass =
    'border-foreground/50 bg-background text-foreground focus:border-primary focus:ring-primary/30 mt-1.5 w-full rounded-lg border px-3 py-2.5 text-base outline-none focus:ring-2';
  const labelClass = 'font-ui text-foreground/80 text-sm font-medium';

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-reservation-channel="whatsapp"
        data-reservation-location={location.id}
        className={cn(
          'font-ui inline-flex items-center justify-center gap-2 rounded-md font-medium',
          'outline-none transition-[opacity,background-color,color]',
          'focus-visible:ring-accent focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2',
          triggerVariants[triggerVariant],
          triggerSizes[triggerSize],
          triggerClassName
        )}
      >
        {labels.trigger}
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-[100] flex justify-center sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descId}
        >
          {/* Overlay scuro cliccabile per chiudere. */}
          <button
            type="button"
            aria-label={labels.close}
            onClick={close}
            className="bg-surface-dark/60 absolute inset-0 cursor-default"
          />

          {/* Pannello: FULL-SCREEN su mobile (h-[100dvh]: il viewport REALE, non
              vh — su mobile vh ignora le barre del browser), riquadro centrato su
              desktop (max-h-[90dvh]). Colonna con `overflow-hidden`; il contenuto
              sta in un contenitore `overflow-y-auto`: se il form supera lo schermo
              scorre TUTTO dall'inizio (header) alla fine (invia/telefono), con la
              cima sempre in vista all'apertura. */}
          <div className="bg-background relative z-10 flex h-[100dvh] w-full max-w-lg flex-col overflow-hidden shadow-2xl sm:h-auto sm:max-h-[90dvh] sm:rounded-2xl">
            <div className="overflow-y-auto overscroll-contain p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id={titleId} className="text-foreground font-display text-2xl font-medium">
                  {labels.title}
                </h2>
                {labels.intro ? (
                  <p className="font-body text-muted mt-1 text-sm leading-relaxed">{labels.intro}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={close}
                aria-label={labels.close}
                className="text-foreground/60 hover:bg-foreground/5 focus-visible:ring-primary -mr-2 -mt-2 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-2"
              >
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor={`${baseId}-name`}>
                  {labels.name}
                </label>
                <input
                  ref={firstFieldRef}
                  id={`${baseId}-name`}
                  type="text"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={fieldClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor={`${baseId}-date`}>
                  {labels.date}
                </label>
                <input
                  id={`${baseId}-date`}
                  type="date"
                  required
                  min={minDate || undefined}
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    /*
                     * L'ora scelta si azzera al cambio di data, e non è una
                     * cortesia: gli orari dipendono dal giorno, e le 22:00
                     * scelte per un sabato non esistono la domenica. Tenerle
                     * significherebbe mandare una richiesta per un orario che
                     * il ristorante non ha mai offerto.
                     */
                    setTime('');
                  }}
                  className={fieldClass}
                />
              </div>


              {/*
                ORA: un <select> con gli orari del giorno scelto, al posto del
                vecchio gruppo Pranzo/Cena. Il turno non si chiede più perché
                l'ora lo contiene già.

                ⚠️ `aria-disabled` E NON `disabled`, ed è deliberato. Un
                <select disabled> esce dall'ordine di tabulazione: chi naviga
                da tastiera ci passa sopra senza accorgersi che esiste, e non
                sente mai la spiegazione. Così invece il campo resta
                raggiungibile, si annuncia come non disponibile, e
                `aria-describedby` porta al motivo — "scegli prima la data"
                oppure "il lunedì siamo chiusi". È la stessa scelta già fatta
                per il bottone d'invio senza consenso, e per lo stesso motivo:
                un controllo spento che non può spiegarsi sembra rotto.
                Il gate vero resta in `send()`, che senza `time` non parte.
              */}
              <div>
                <label className={labelClass} htmlFor={`${baseId}-time`}>
                  {labels.time}
                </label>
                <select
                  id={`${baseId}-time`}
                  required
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  aria-disabled={timeUnavailable || undefined}
                  aria-describedby={timeUnavailable ? timeNoteId : undefined}
                  className={cn(fieldClass, timeUnavailable && 'cursor-not-allowed opacity-60')}
                >
                  <option value="">{labels.timePlaceholder}</option>
                  {slots.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>

                {/*
                  Un solo nodo per i due messaggi, così l'id a cui punta
                  `aria-describedby` esiste sempre finché serve.
                  `role="alert"` SOLO sul giorno di chiusura: quello è un
                  esito inatteso di un'azione appena compiuta e va annunciato
                  subito. "Scegli prima la data" invece descrive uno stato
                  normale, e gridarlo a ogni apertura del form sarebbe rumore.
                */}
                {timeUnavailable ? (
                  <p
                    id={timeNoteId}
                    {...(closedDay ? {role: 'alert'} : {})}
                    className={cn(
                      'font-body mt-2 text-sm leading-relaxed',
                      closedDay ? 'text-accent' : 'text-muted'
                    )}
                  >
                    {closedDay
                      ? inClosedPeriod
                        ? (labels.closedPeriod ?? labels.closedDay)
                        : labels.closedDay
                      : labels.timeNeedsDate}
                  </p>
                ) : null}
              </div>

              {/*
                PERSONE e TELEFONO sulla stessa riga, come su 3No. Persone era
                a piena larghezza e sprecava metà riga per un campo che
                contiene una cifra o due; il telefono gli sta accanto senza
                allungare il form. La coppia è anche coerente: sopra c'è
                "quando" (data + ora), qui "chi e come si raggiunge".
              */}
              <div>
                <label className={labelClass} htmlFor={`${baseId}-guests`}>
                  {labels.guests}
                </label>
                <input
                  id={`${baseId}-guests`}
                  type="number"
                  inputMode="numeric"
                  min="1"
                  max="30"
                  required
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className={fieldClass}
                />
              </div>

              {/*
                TELEFONO — FACOLTATIVO, ed è una scelta, non una dimenticanza.
                Il form non invia niente: apre WhatsApp, e il messaggio parte
                dal telefono di chi prenota. Il numero il ristorante ce l'ha
                già, è quello del mittente. Il campo serve al caso in cui i due
                numeri non coincidano — si scrive da WhatsApp Web collegato a
                un'altra utenza, si prenota per qualcun altro, si vuole essere
                richiamati su un fisso — e rendere obbligatorio un dato che nel
                caso normale è già noto aggiunge attrito e basta. È anche
                minimizzazione dei dati: non si chiede quello che si ha già.
                (Su 3No il campo è invece obbligatorio; lì varrà la pena
                riguardarlo con lo stesso metro.)

                NESSUNA VALIDAZIONE DI FORMATO, e nemmeno di lunghezza: i numeri
                italiani si scrivono con e senza prefisso, con spazi, punti o
                trattini, e un controllo severo respinge prenotazioni valide per
                fare le pulci a un dato facoltativo. Quello che si scrive qui
                finisce nel messaggio come sta, e lo legge una persona.
              */}
              <div>
                <label className={labelClass} htmlFor={`${baseId}-phone`}>
                  {labels.phone} <span className="text-muted font-normal">{labels.optional}</span>
                </label>
                <input
                  id={`${baseId}-phone`}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className={fieldClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor={`${baseId}-notes`}>
                  {labels.notes}{' '}
                  <span className="text-muted font-normal">{labels.optional}</span>
                </label>
                <textarea
                  id={`${baseId}-notes`}
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={labels.notesPlaceholder}
                  className={fieldClass}
                />
              </div>
            </div>

            {error ? (
              <p role="alert" className="font-body text-accent mt-4 text-sm">
                {labels.required}
              </p>
            ) : null}

            {/* Avvertenza: è una richiesta, non una prenotazione confermata. */}
            <p id={descId} className="font-body text-muted mt-4 text-sm leading-relaxed">
              {labels.disclaimer}
            </p>

            {/* Consenso privacy. NON pre-spuntato, obbligatorio, con il link
                all'informativa in nuova scheda: aprirla non deve far perdere
                quello che si è già scritto nel form. */}
            <div className="border-border/60 mt-5 border-t pt-5">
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
                  className="accent-primary focus-visible:ring-primary mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                />
                <label
                  htmlFor={consentId}
                  className="font-body text-foreground/85 cursor-pointer text-sm leading-relaxed"
                >
                  {labels.consentBefore}
                  <a
                    href={privacyHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary focus-visible:ring-primary rounded-sm font-medium underline underline-offset-2 outline-none focus-visible:ring-2"
                  >
                    {labels.consentLink}
                  </a>
                  {labels.consentAfter}
                </label>
              </div>

              {consentError ? (
                <p
                  id={consentErrorId}
                  role="alert"
                  className="font-body text-accent mt-3 text-sm"
                >
                  {labels.consentRequired}
                </p>
              ) : null}
            </div>

            {/* `aria-disabled` e non `disabled`: il bottone si annuncia come non
                attivabile, ma resta raggiungibile col Tab e cliccabile — così
                chi prova a inviare senza consenso RICEVE il messaggio che
                spiega perché non parte. Un <button disabled> non genera eventi,
                quindi non potrebbe dire niente a nessuno: sembrerebbe solo
                rotto. Il gate vero resta in `send()`.

                `aria-describedby` punta SEMPRE alla nota sui dati: dice che il
                messaggio viaggia dentro l’indirizzo e che Meta può vederlo
                all’apertura del collegamento. A schermo sta sotto il bottone e
                si legge; senza questo attributo, chi usa uno screen reader
                arriva sul bottone e non la sente.

                Quando manca il consenso i due id si CONCATENANO, non si
                sostituiscono: prima il motivo per cui non parte, poi la nota.
                Sostituire perderebbe uno dei due proprio nel momento in cui
                servono entrambi. */}
            <button
              type="button"
              onClick={send}
              aria-disabled={!consent || undefined}
              aria-describedby={
                consentError ? `${consentErrorId} ${dataNoteId}` : dataNoteId
              }
              className={cn(
                'bg-whatsapp text-whatsapp-foreground font-ui focus-visible:ring-accent focus-visible:ring-offset-background mt-5 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full px-6 text-base font-medium transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
                consent ? 'hover:opacity-90' : 'cursor-not-allowed opacity-50'
              )}
            >
              <WhatsAppIcon className="h-5 w-5 shrink-0" />
              {labels.submit}
            </button>

            {/* Dove finiscono i dati: detto sotto il bottone, in chiaro.
                NON è `text-muted`: a 12px quel token misura 3,73:1 sul pannello,
                sotto il minimo AA, e questo testo dice che Meta può vedere i dati
                all’apertura del collegamento — va letto. Con `text-foreground/70`
                misura 8,03:1. Il fork di 3No usa lo stesso token. */}
            <p
              id={dataNoteId}
              className="font-body text-foreground/70 mt-4 text-center text-xs leading-relaxed"
            >
              {labels.dataNote}
            </p>

            {/* Alternativa: telefono. */}
            <p className="font-body text-foreground/70 mt-4 text-center text-sm">
              {labels.callPrompt}{' '}
              <a
                href={`tel:${location.phone.e164}`}
                data-reservation-channel="phone"
                data-reservation-location={location.id}
                className="text-primary font-ui focus-visible:ring-primary inline-flex items-center gap-1 font-medium underline underline-offset-2 outline-none focus-visible:ring-2"
              >
                <PhoneIcon className="h-4 w-4 shrink-0" />
                {location.phone.display}
              </a>
            </p>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
