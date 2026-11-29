import type {ReactNode} from 'react';
import {Container, Heading, PhoneLink, type ReservationLocation, Section} from '@repo/ui';

/*
 * Sezione "Contatti" di 3No. Componente SERVER, presentazionale.
 *
 * ⚠️ È UN COMPONENTE D'APP, non quello condiviso. `ContactSection` di @repo/ui
 * resta com'è e continua a servire Al Fogher, che è in produzione: là i dati
 * stanno in tre colonne nella metà sinistra, con la mappa accanto e la
 * settimana riga per riga. Stessa scelta già fatta per sala, cocktail e
 * recensioni — quando la resa diverge fra i due siti il componente si sdoppia,
 * invece di riempirsi di varianti che nessuno dei due usa per intero.
 *
 * COSA CAMBIA rispetto alla sezione condivisa:
 *  - TRE SCHEDE affiancate al centro, ciascuna con filetto e etichetta propri,
 *    invece di tre colonne di testo appoggiate al bordo sinistro;
 *  - la MAPPA sta SOTTO, a tutta larghezza, invece che nella metà destra: è la
 *    cosa più grande della sezione e in mezza colonna restava un francobollo;
 *  - gli ORARI, quando sono uguali tutta la settimana, sono UNA RIGA ("tutti
 *    i giorni, 17:30–01:00", com'era fino a novembre 2026) invece di sette
 *    identiche. La riassunzione è calcolata, non scritta a mano: vedi
 *    `HomeContent` → `contactHours`. Con gli orari di oggi (pranzo solo
 *    venerdì–domenica) la settimana non è uniforme e tornano le righe per
 *    giorno, da sole.
 *
 * FASCIA TEAL. La sezione non si dipinge il fondo: lo eredita dal wrapper
 * `data-band="contatti"` di HomeContent, che ridefinisce i token di colore per
 * tutto il sottoalbero (vedi globals.css). Perciò qui NON si scrivono colori
 * cablati — `text-foreground` sulla fascia è già chiaro. L'unica eccezione è
 * l'ORO delle etichette e dei filetti, che è `secondary`: vedi sotto.
 */

/*
 * ORO su teal = `secondary` (#e0c9a6, la sabbia), NON `--color-gold` (#a8790a).
 * Quello è l'oro scuro delle stelle sulle card bianche delle recensioni: qui
 * starebbe scuro su scuro, attorno a 1,5:1. Sulla fascia la sabbia misura
 * 4,74:1 sul testo e vale come filetto (soglia 3:1 di WCAG 1.4.11) — è già la
 * coppia usata dall'occhiello dello chef, quindi le due fasce si somigliano
 * invece di divergere.
 *
 * `text-secondary` esplicito e non `text-primary`: dentro la fascia `primary`
 * CASCA sulla sabbia (globals.css), quindi oggi darebbe lo stesso colore, ma
 * per il motivo sbagliato — fuori dalla fascia tornerebbe teal. L'etichetta è
 * oro perché è oro, non perché sta lì dentro.
 */
const LABEL_CLASS = 'text-secondary font-ui text-xs font-semibold uppercase tracking-[0.24em]';

/** Filetto sottile in cima alla scheda: 1px, stessa sabbia dell'etichetta. */
const CARD_CLASS = 'border-secondary flex flex-col border-t pt-5';

const BODY_CLASS = 'font-body text-foreground/85 text-base leading-relaxed';

function ContactCard({label, children}: {label: ReactNode; children: ReactNode}) {
  return (
    <li className={CARD_CLASS}>
      <h3 className={LABEL_CLASS}>{label}</h3>
      {children}
    </li>
  );
}

/** Un link generico (destinazione + etichetta localizzata). */
export interface ContactLink {
  href: string;
  label: ReactNode;
}

export interface ContactSectionProps {
  /** id ancora della sezione — bersaglio dei link di navigazione. */
  id: string;
  eyebrow: ReactNode;
  title: ReactNode;

  /** DOVE — indirizzo, comune, struttura che ci ospita. */
  where: {
    label: ReactNode;
    /** Righe dell'indirizzo, nell'ordine di lettura. */
    lines: readonly ReactNode[];
    /** Riga attenuata sotto l'indirizzo ("dentro lo …"). Resa se presente. */
    venue?: ReactNode;
    /** "Come arrivare": reso SOLO se il link è reale (vedi buildDirectionsUrl). */
    directions?: ContactLink;
  };

  /**
   * QUANDO — giorni, fascia oraria, che pasto è. Scheda OPZIONALE: senza orari
   * dichiarati in config non si scrive niente, invece di sette "Chiuso" che
   * sarebbero un'informazione falsa e non un dato mancante (stessa regola della
   * sezione condivisa; vedi lib/opening-hours.ts).
   */
  when?: {
    label: ReactNode;
    /** Giorni coperti — "Tutti i giorni", oppure una riga per giorno. */
    days: readonly {label: ReactNode; hours: ReactNode}[];
    /** "apericena e cena". Resa se presente. */
    note?: ReactNode;
  };

  /** COME — telefono, email, Instagram. */
  how: {
    label: ReactNode;
    /** Sede da chiamare (fornisce il numero reale a `tel:`). */
    phoneLocation: ReservationLocation;
    callLabel: ReactNode;
    /**
     * Email: resa SOLO se presente. Dal 15/09/2026 in config c'è
     * (3nolounge@gmail.com) e compare come mailto:; lo slot resta opzionale
     * perché il tipo condiviso lo è.
     */
    email?: ContactLink;
    /** Instagram: reso SOLO se il profilo è in config. */
    instagram?: ContactLink;
  };

  /**
   * Slot mappa, a tutta larghezza sotto le schede. L'app inietta un componente
   * che monta l'iframe solo DOPO il consenso (`ConsentGatedMap`): questo resta
   * server e i18n-agnostico, e la mappa non compare finché lo slot è vuoto.
   *
   * ⚠️ NON esiste la scorciatoia `mapEmbedUrl` della sezione condivisa, che
   * monta l'iframe di Google direttamente: qui sarebbe una via per scrivere
   * cookie di terze parti senza chiedere niente a nessuno, e l'unico modo per
   * usarla sarebbe scriverla apposta.
   */
  map?: ReactNode;
}

export function ContactSection({id, eyebrow, title, where, when, how, map}: ContactSectionProps) {
  const headingId = `${id}-title`;

  return (
    <Section id={id} spacing="lg" aria-labelledby={headingId} className="scroll-mt-20">
      <Container width="xl">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm">
            {eyebrow}
          </p>
          <Heading id={headingId} level={2} className="text-foreground mt-5 font-medium">
            {title}
          </Heading>
          <span className="bg-secondary mx-auto mt-6 block h-px w-16" aria-hidden="true" />
        </div>

        {/* Tre affiancate da md in su, impilate sotto. `md` e non `sm`: a 640px
            una colonna su tre è più stretta del bottone "Chiama +39 …". */}
        <ul className="mt-12 grid list-none gap-8 p-0 sm:mt-16 md:grid-cols-3 md:gap-10">
          <ContactCard label={where.label}>
            <address className={`${BODY_CLASS} mt-4 space-y-1 not-italic`}>
              {where.lines.map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </address>
            {where.venue != null ? (
              <p className="font-body text-muted mt-2 text-sm leading-relaxed">{where.venue}</p>
            ) : null}
            {where.directions != null ? (
              <a
                href={where.directions.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-secondary font-ui hover:text-foreground focus-visible:ring-accent focus-visible:ring-offset-background mt-4 inline-flex w-fit items-center rounded-sm text-sm font-medium underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              >
                {where.directions.label}
              </a>
            ) : null}
          </ContactCard>

          {when != null ? (
            <ContactCard label={when.label}>
              {/*
                `dl` e non righe libere: giorni e orari sono coppie, e con una
                riga sola ("Tutti i giorni" / "17:30–01:00") restano leggibili
                di seguito. Con più righe — settimana non uniforme — la coppia
                si legge ancora come tale.
              */}
              <dl className="mt-4 space-y-1">
                {when.days.map((row, index) => (
                  <div key={index} className={`${BODY_CLASS} flex flex-wrap items-baseline gap-x-2`}>
                    {/* `first-letter:uppercase` e NON `capitalize`: i nomi dei
                        giorni escono minuscoli da Intl ('lunedì') e vanno alzati,
                        ma `capitalize` alza OGNI parola e faceva "Tutti I
                        Giorni". Misurato a schermo, non dedotto. */}
                    <dt className="first-letter:uppercase">{row.label}</dt>
                    <dd className="text-foreground font-medium tabular-nums">{row.hours}</dd>
                  </div>
                ))}
              </dl>
              {when.note != null ? (
                <p className="font-body text-muted mt-2 text-sm leading-relaxed">{when.note}</p>
              ) : null}
            </ContactCard>
          ) : null}

          <ContactCard label={how.label}>
            <div className="mt-4 flex flex-col items-start gap-3">
              {/*
                `border-secondary` sostituisce il bordo della variante "outline"
                di PhoneLink (`border-foreground/30`). MISURATO sulla fascia:
                quel bordo sta a 2,00:1, sotto i 3:1 che WCAG 1.4.11 chiede al
                contorno di un controllo — ed è il contorno a dire che quello è
                un bottone, perché dentro c'è solo testo. La sabbia lo porta a
                4,74:1 ed è la stessa dei filetti e delle etichette, quindi il
                bottone appartiene alla scheda invece di galleggiarci sopra.
                Passato da qui e non corretto in @repo/ui: PhoneLink è
                condiviso, e su fondo chiaro quel bordo regge — il problema è
                questa fascia, non il componente. `cn` usa tailwind-merge,
                quindi la classe di qui VINCE su quella della variante.
              */}
              <PhoneLink
                location={how.phoneLocation}
                variant="outline"
                size="md"
                className="border-secondary"
              >
                {how.callLabel}
              </PhoneLink>
              {how.email != null ? (
                <a
                  href={how.email.href}
                  className="text-secondary font-ui hover:text-foreground focus-visible:ring-accent focus-visible:ring-offset-background inline-flex min-h-[44px] w-fit items-center rounded-sm text-sm font-medium underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                >
                  {how.email.label}
                </a>
              ) : null}
              {how.instagram != null ? (
                <a
                  href={how.instagram.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-secondary font-ui hover:text-foreground focus-visible:ring-accent focus-visible:ring-offset-background inline-flex min-h-[44px] w-fit items-center rounded-sm text-sm font-medium underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                >
                  {how.instagram.label}
                </a>
              ) : null}
            </div>
          </ContactCard>
        </ul>

        {/* Mappa a tutta larghezza. Più alta da lg in su: a schermo largo un
            riquadro di 320px su 1200 di larghezza è una fessura, non una mappa. */}
        {map != null ? (
          <div className="ring-border/60 relative mt-12 min-h-[320px] overflow-hidden rounded-lg ring-1 sm:mt-16 lg:min-h-[420px]">
            {map}
          </div>
        ) : null}
      </Container>
    </Section>
  );
}
