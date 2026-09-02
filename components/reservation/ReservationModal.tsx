'use client';

import {useCallback, useEffect, useRef, useState} from 'react';
import {useTranslations} from 'next-intl';

/*
 * Form di prenotazione in MODALE, aperto da TUTTI i "Prenota"/"Prenota un tavolo".
 *
 * Nessun backend: al submit compone un messaggio WhatsApp precompilato coi dati
 * e apre wa.me. In più un pulsante "Chiama" (tel:).
 *
 * Come si aggancia ai bottoni senza toccarli: header, hero e "Chi siamo" rendono
 * i "Prenota" come `<a href="#prenota">` (ancora sentinella da restaurant-config).
 * Qui un listener delegato sul document intercetta i click su quei link,
 * previene la navigazione e apre la modale. Così i componenti condivisi
 * (Header, Hero) restano invariati e il sito pubblico e l'anteprima si comportano
 * uguale. Senza JS il link non fa nulla (nessuna sezione #prenota in pagina).
 */

/** Digits-only per wa.me. */
function digits(raw: string): string {
  return raw.replace(/\D/g, '');
}

/** yyyy-mm-dd → dd/mm/yyyy (più leggibile nel messaggio). Altrimenti invariato. */
function prettyDate(value: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : value;
}

export interface ReservationModalProps {
  /**
   * Numero WhatsApp (con prefisso, cifre o formattato) a cui inviare la
   * prenotazione, da `reservation.location.whatsappPhone` del config.
   *
   * ASSENTE = il ristorante non offre WhatsApp: la modale non rende né il form
   * né il bottone "Invia su WhatsApp", e resta il solo "Chiama" (tel:). È il
   * caso di 3No oggi. Un form senza destinazione sarebbe peggio di nessun form:
   * inviterebbe a compilare campi che non arrivano da nessuna parte.
   */
  whatsappNumber?: string;
  /** Href del pulsante "Chiama" (es. 'tel:+393773790834'). */
  callHref: string;
  /** Numero da mostrare sul pulsante "Chiama". */
  callDisplay: string;
}

export function ReservationModal({whatsappNumber, callHref, callDisplay}: ReservationModalProps) {
  const t = useTranslations('Reservation');
  const f = (key: string) => t(`form.${key}`);

  const [open, setOpen] = useState(false);
  const [error, setError] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  const close = useCallback(() => {
    setOpen(false);
    setError(false);
  }, []);

  // Handler CONDIVISO: un solo form, aperto da TUTTI i punti di prenotazione
  // (header desktop/mobile, hero, AboutSection). Il criterio è FUNZIONALE —
  // l'ancora sentinella `reserve` = '#prenota' del config, o un esplicito
  // `data-reserve` — NON il testo del bottone. Delegando sul document, i
  // componenti condivisi (Header, Hero, AboutSection) restano invariati:
  // rendono `<a href="#prenota">` e vengono catturati qui, senza dover passare
  // un onClick attraverso @repo/ui.
  //
  // `href$="#prenota"` copre anche un href risolto col locale ('/it#prenota');
  // `[data-reserve]` è l'aggancio per trigger non-àncora (es. un <button>).
  // Restano ESCLUSI, come voluto: il "Chiama" dentro il form e il "Prenota" di
  // /qr, entrambi `tel:` (niente #prenota né data-reserve).
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const trigger = target?.closest<HTMLElement>('a[href$="#prenota"], [data-reserve]');
      if (trigger == null) return;
      e.preventDefault();
      setOpen(true);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  // Escape per chiudere + blocco scroll del body + focus iniziale quando aperta.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstFieldRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, close]);

  // Canale WhatsApp attivo solo con un numero reale in config (vedi props).
  const hasWhatsApp = whatsappNumber != null && whatsappNumber.trim() !== '';

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Guardia: senza numero il form non è nemmeno reso, ma se un domani lo
    // fosse non deve poter aprire un wa.me su una stringa vuota.
    if (!hasWhatsApp) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const name = String(data.get('name') ?? '').trim();
    const guests = String(data.get('guests') ?? '').trim();
    const date = String(data.get('date') ?? '').trim();
    const time = String(data.get('time') ?? '').trim();
    const phone = String(data.get('phone') ?? '').trim();
    const notes = String(data.get('notes') ?? '').trim();

    // Validazione minima: i cinque campi non opzionali.
    if (!name || !guests || !date || !time || !phone) {
      setError(true);
      return;
    }

    const lines = [
      f('greeting'),
      '',
      `${f('name')}: ${name}`,
      `${f('guests')}: ${guests}`,
      `${f('date')}: ${prettyDate(date)}`,
      `${f('time')}: ${time}`,
      `${f('phone')}: ${phone}`
    ];
    // Nel messaggio la nota va senza il "(facoltativo)" dell'etichetta di form.
    if (notes) lines.push(`${f('notes').replace(/\s*\([^)]*\)\s*$/, '')}: ${notes}`);

    const url = `https://wa.me/${digits(whatsappNumber ?? '')}?text=${encodeURIComponent(lines.join('\n'))}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    close();
  };

  if (!open) return null;

  const titleId = 'reservation-modal-title';
  const callButtonClass =
    'border-border text-foreground font-ui hover:bg-foreground/5 focus-visible:ring-primary focus-visible:ring-offset-background inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border px-6 text-[13px] font-medium uppercase tracking-[0.1em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';
  const callIcon = (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M6.6 10.8a15 15 0 006.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.5.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 013 4c0-.6.5-1 1-1h3.4c.6 0 1 .4 1 1 0 1.2.2 2.4.6 3.5.1.4 0 .8-.2 1l-2.2 2.3z" />
    </svg>
  );
  const fieldClass =
    'border-border bg-background text-foreground focus:border-primary focus:ring-primary/30 mt-1.5 w-full rounded-lg border px-3 py-2.5 text-base outline-none focus:ring-2';
  const labelClass = 'font-ui text-foreground/80 text-sm font-medium';

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center overflow-y-auto p-0 sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      {/* Sfondo scuro cliccabile per chiudere. */}
      <button
        type="button"
        aria-label={f('close')}
        onClick={close}
        className="bg-surface-dark/60 absolute inset-0 cursor-default"
      />

      <div
        ref={dialogRef}
        className="bg-background relative z-10 w-full max-w-lg rounded-t-2xl p-6 shadow-2xl sm:rounded-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id={titleId} className="text-foreground font-display text-2xl font-medium">
              {f('title')}
            </h2>
            <p className="font-body text-muted mt-1 text-sm leading-relaxed">
              {hasWhatsApp ? f('intro') : f('callOnlyIntro')}
            </p>
          </div>
          <button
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
            arrivano da nessuna parte. */}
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
              <input id="rf-date" name="date" type="date" required className={fieldClass} />
            </div>
            <div>
              <label className={labelClass} htmlFor="rf-time">
                {f('time')}
              </label>
              <input id="rf-time" name="time" type="time" required className={fieldClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass} htmlFor="rf-notes">
                {f('notes')}
              </label>
              <textarea id="rf-notes" name="notes" rows={2} placeholder={f('notesPlaceholder')} className={fieldClass} />
            </div>
          </div>

          {error ? (
            <p role="alert" className="font-body text-accent mt-4 text-sm">
              {f('required')}
            </p>
          ) : null}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row-reverse">
            <button
              type="submit"
              className="bg-primary text-primary-foreground font-ui hover:bg-primary/90 focus-visible:ring-primary focus-visible:ring-offset-background inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-full px-6 text-[13px] font-medium uppercase tracking-[0.1em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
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
