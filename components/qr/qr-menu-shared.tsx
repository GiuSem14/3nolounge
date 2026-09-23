import type {ReactNode} from 'react';

/*
 * Pezzi comuni alle tre carte della /qr (Cucina, Cocktail, Vini).
 *
 * Esiste perché le tre schede devono sembrare LA STESSA CARTA vista da tre
 * lati: stessa riga, stesso filetto punteggiato, stesso trattamento dei prezzi
 * e delle note. Copiando il markup in tre file, la prima modifica che qualcuno
 * fa a una riga le fa divergere — è già successo altrove in questo repo.
 *
 * NON è un clone di `MenuReveal` del sito. Quello vive dentro la home, con i
 * token del tema, l'i18n e il pannello a comparsa; questo vive nella /qr, che
 * ha una palette sua (`qr-*`) e nessun next-intl a runtime. Condividono la
 * forma, non il codice: unirli vorrebbe dire far dipendere la /qr da
 * globals.css e dal provider, cioè proprio ciò da cui è tenuta separata.
 */

/*
 * Prezzi in euro, nel formato della lingua della pagina: '12,00 €' in italiano,
 * '€12.00' in inglese. `Intl` e non `useFormatter` di next-intl: qui non c'è
 * provider, la /qr non monta next-intl a runtime — è la stessa cosa che
 * `useFormatter().number()` fa dentro.
 *
 * (Il formato era fisso su 'it-IT', perché la /qr era monolingua italiana. Ora
 * il locale arriva dalla pagina, che è l'unica a sapere quale delle due URL è
 * stata chiesta.)
 *
 * I formattatori si costruiscono una volta per locale e restano in cache:
 * `new Intl.NumberFormat` a ogni riga costa, e qui le righe sono sessanta.
 */
const PRICE_FORMATS = new Map<string, Intl.NumberFormat>();

export function formatPrice(value: number, locale: string): string {
  let format = PRICE_FORMATS.get(locale);
  if (format == null) {
    format = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2
    });
    PRICE_FORMATS.set(locale, format);
  }
  return format.format(value);
}

/**
 * Titolo di gruppo dentro una carta: la portata (Antipasti, Primi…) per il
 * cibo, la sezione (Metodo Classico, Vini bianchi) per i vini.
 *
 * `<h2>` perché l'unico titolo sopra di lui è l'`<h1>` "3No" della pagina: la
 * sequenza resta h1 → h2 senza salti. I NOMI dei piatti invece NON sono
 * heading, a differenza del sito: qui le voci sono sessanta e trasformarle in
 * altrettanti titoli riempirebbe l'elenco dei titoli di uno screen reader di
 * rumore, quando la cosa utile da saltare sono le portate. Stanno in una
 * `<ul>`, che è ciò che una carta è.
 */
export function CourseHeading({children}: {children: ReactNode}) {
  return (
    <h2 className="font-ui text-qr-panel-accent text-xs font-semibold uppercase tracking-[0.22em]">
      {children}
    </h2>
  );
}

/** Sotto-gruppo: il produttore, nella carta dei vini. */
export function GroupHeading({children}: {children: ReactNode}) {
  return (
    <h3 className="font-ui text-qr-panel-fg/85 text-xs font-semibold uppercase tracking-[0.16em]">
      {children}
    </h3>
  );
}

export interface MenuRowProps {
  name: ReactNode;
  /** Prezzo principale, già formattato. */
  price: string;
  /** Secondo prezzo (il calice, nei vini). Assente = niente seconda cifra. */
  secondaryPrice?: string;
}

/**
 * Una riga di carta: nome a sinistra, filetto punteggiato, prezzo a destra.
 *
 * `min-w-0 break-words` sul nome: "Carpaccio di salmone A.Q al profumo di aneto
 * con burrata e cialda di riso" a 375px va a capo, e senza questi due il nome
 * spinge il prezzo fuori dalla riga. `shrink-0` sul prezzo per lo stesso motivo,
 * dal lato opposto.
 *
 * `items-baseline` e non `items-center`: il nome può occupare tre righe, e il
 * prezzo deve stare sulla PRIMA, allineato alla prima riga del nome. Centrato,
 * su un nome lungo, il prezzo finirebbe a metà del blocco e si leggerebbe come
 * riferito alla riga sbagliata.
 *
 * Il filetto è `aria-hidden`: è una guida per l'occhio, non un contenuto.
 */
export function MenuRow({name, price, secondaryPrice}: MenuRowProps) {
  return (
    <li className="flex items-baseline gap-2">
      <span className="font-display text-qr-panel-fg min-w-0 break-words text-left text-[15px] leading-snug">
        {name}
      </span>
      <span
        aria-hidden="true"
        className="border-qr-panel-rule mb-1 min-w-4 flex-1 border-b border-dotted"
      />
      <span className="font-ui text-qr-panel-fg shrink-0 text-sm font-medium tabular-nums">
        {price}
        {secondaryPrice != null ? (
          <span className="text-qr-panel-fg/85"> · {secondaryPrice}</span>
        ) : null}
      </span>
    </li>
  );
}

/**
 * Le note in fondo a una carta. NON sono decorazione e non si possono
 * abbreviare: il rinvio al personale per allergie e intolleranze e l'avviso sul
 * congelamento rapido (Reg. CE 853/04) sono informazioni dovute, e una carta
 * consultata al tavolo è esattamente il posto in cui devono comparire.
 *
 * Il testo arriva dall'i18n come tutte le altre: la /qr lo riceve già risolto
 * come prop dalla pagina, che è server (vedi app/qr/page.tsx). Nessuna copia.
 */
export function MenuNotes({notes}: {notes: readonly string[]}) {
  if (notes.length === 0) return null;
  return (
    <ul className="border-qr-panel-rule mt-7 flex list-none flex-col gap-2 border-t pt-5 p-0">
      {notes.map((note) => (
        <li key={note} className="font-ui text-qr-panel-note text-[13px] leading-relaxed">
          {note}
        </li>
      ))}
    </ul>
  );
}

/** Contenitore di un gruppo: titolo + elenco, spaziatura uniforme fra le carte. */
export function MenuGroup({heading, children}: {heading?: ReactNode; children: ReactNode}) {
  return (
    <section className="mt-7 first:mt-0">
      {heading}
      <ul className={`flex list-none flex-col gap-4 p-0 ${heading != null ? 'mt-4' : ''}`}>
        {children}
      </ul>
    </section>
  );
}
