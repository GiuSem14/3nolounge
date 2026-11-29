import type {ReactNode} from 'react';
import {cn} from '../cn';
import {Container} from '../Container';
import {Heading} from '../Heading';
import {PhoneLink} from '../reservation/PhoneLink';
import type {ReservationLocation} from '../reservation/types';
import {Section} from '../Section';

/** Un link generico (destinazione + etichetta localizzata). */
export interface ContactLink {
  href: string;
  label: ReactNode;
}

/** Una riga di orario già formattata per il display. */
export interface ContactHoursRow {
  /** Nome del giorno (già localizzato). */
  label: ReactNode;
  /** Fasce del giorno — es. '12:30–14:30, 19:30–22:30'. Vuoto/omesso ⇒ usa `closedLabel`. */
  value?: ReactNode;
  /** Evidenzia la riga (es. il giorno corrente). Opzionale. */
  highlighted?: boolean;
}

export interface ContactSectionProps {
  /** id ancora della sezione — bersaglio dei link di navigazione. */
  id: string;
  eyebrow: ReactNode;
  title: ReactNode;
  intro?: ReactNode;
  /**
   * Allineamento del blocco intestazione (occhiello, titolo, filetto, intro):
   * 'start' (default) o 'center'. I dati sotto (indirizzo/orari/mappa) non cambiano.
   */
  align?: 'start' | 'center';

  /** Blocco "Dove siamo". */
  addressTitle: ReactNode;
  /** Righe dell'indirizzo, nell'ordine di lettura. */
  addressLines: readonly ReactNode[];
  /** "Come arrivare": reso SOLO se presente (arriva quando il link mappa è reale). */
  directions?: ContactLink;

  /** Blocco "Orari". */
  hoursTitle: ReactNode;
  hoursRows: readonly ContactHoursRow[];
  /** Etichetta per i giorni di chiusura (riga senza fasce). */
  closedLabel: ReactNode;

  /** Blocco "Contatti". */
  contactTitle: ReactNode;
  /** Sede da chiamare (fornisce il numero reale a `tel:`). */
  phoneLocation: ReservationLocation;
  /** Etichetta del bottone "Chiama". */
  callLabel: ReactNode;
  /** "Scrivici": reso SOLO se presente (arriva quando l'email è valorizzata). */
  email?: ContactLink;

  /**
   * URL embed della mappa Google (iframe). La mappa è resa SOLO se questo è
   * valorizzato: finché è assente/placeholder non si renderizza nulla. L'app
   * passa questo valore solo quando è un URL reale.
   *
   * ⚠️ L'iframe carica risorse di Google e fa scrivere cookie di terze parti
   * NON APPENA è nel DOM. Per un sito soggetto al GDPR questo richiede il
   * consenso preventivo dell'utente: in quel caso NON usare questa prop, ma
   * `map`, passando un componente che monti l'iframe solo dopo il consenso
   * (vedi al-fogher → components/consent/ConsentGatedMap.tsx).
   */
  mapEmbedUrl?: string;
  /** Titolo accessibile dell'iframe mappa (obbligatorio se c'è la mappa). */
  mapTitle?: string;
  /**
   * Slot mappa: sostituisce integralmente il blocco `mapEmbedUrl`. Serve a chi
   * deve subordinare la mappa a un consenso cookie — il componente iniettato
   * decide se rendere l'iframe, un segnaposto, o nulla.
   *
   * Se presente vince su `mapEmbedUrl`: questo componente resta SERVER e
   * i18n-agnostico, la logica di consenso (che è client) vive nell'app.
   */
  map?: ReactNode;
}

function ColumnTitle({children}: {children: ReactNode}) {
  return (
    <h3 className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.24em]">
      {children}
    </h3>
  );
}

/**
 * Sezione "Contatti": dove siamo, orari e contatti in una griglia a tre blocchi.
 * Componente SERVER, presentazionale e i18n-agnostico. Config-driven: i campi
 * opzionali (`directions`, `email`) sono resi SOLO se presenti, così i dati
 * mancanti si aggiungono in seguito senza toccare il componente. Il canale
 * WhatsApp non è previsto qui finché il numero non è confermato.
 */
export function ContactSection({
  id,
  eyebrow,
  title,
  intro,
  align = 'start',
  addressTitle,
  addressLines,
  directions,
  hoursTitle,
  hoursRows,
  closedLabel,
  contactTitle,
  phoneLocation,
  callLabel,
  email,
  mapEmbedUrl,
  mapTitle,
  map
}: ContactSectionProps) {
  const headingId = `${id}-title`;
  const hasMap = map != null || (mapEmbedUrl != null && mapEmbedUrl !== '');
  const centered = align === 'center';

  return (
    <Section id={id} spacing="lg" aria-labelledby={headingId} className="scroll-mt-20">
      <Container width="xl">
        <div className={cn('max-w-2xl', centered && 'mx-auto text-center')}>
          <p className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm">
            {eyebrow}
          </p>
          <Heading id={headingId} level={2} className="text-foreground mt-5 font-medium">
            {title}
          </Heading>
          <span
            className={cn('bg-secondary mt-6 block h-px w-16', centered && 'mx-auto')}
            aria-hidden="true"
          />
          {intro != null ? (
            <p className="font-body text-foreground/85 mt-6 text-lg leading-relaxed">{intro}</p>
          ) : null}
        </div>

        <div
          className={cn(
            'mt-12 sm:mt-16',
            hasMap && 'grid gap-10 lg:grid-cols-2 lg:items-stretch lg:gap-14'
          )}
        >
          {/* Colonna dati di contatto. Con la mappa: impilati nella metà sinistra
              su desktop; senza mappa: griglia a 3 colonne come prima. */}
          <div
            className={cn(
              'grid gap-10',
              hasMap
                ? 'sm:grid-cols-2 sm:gap-8 lg:grid-cols-1'
                : 'sm:grid-cols-2 sm:gap-12 lg:grid-cols-3'
            )}
          >
          {/* Dove siamo */}
          <div>
            <ColumnTitle>{addressTitle}</ColumnTitle>
            <address className="font-body text-foreground/85 mt-4 space-y-1 text-base not-italic leading-relaxed">
              {addressLines.map((line, index) => (
                <p key={index}>{line}</p>
              ))}
            </address>
            {directions != null ? (
              <a
                href={directions.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary font-ui hover:text-accent focus-visible:ring-accent focus-visible:ring-offset-background mt-4 inline-flex items-center gap-1 rounded-sm text-sm font-medium underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
              >
                {directions.label}
              </a>
            ) : null}
          </div>

          {/* Orari — resa SOLO se ci sono righe. Un ristorante che non ha ancora
              dichiarato gli orari (`hours` vuoto in config) passa qui una lista
              vuota: sette righe "Chiuso" sarebbero un'informazione falsa, non un
              dato mancante. Stessa regola di `directions`, `email`, `mapEmbedUrl`. */}
          {hoursRows.length > 0 ? (
            <div>
              <ColumnTitle>{hoursTitle}</ColumnTitle>
              <dl className="mt-4 space-y-1.5">
                {hoursRows.map((row, index) => {
                  const hasHours = row.value != null && row.value !== '';
                  return (
                    <div
                      key={index}
                      className={`flex items-baseline justify-between gap-4 ${
                        row.highlighted ? 'text-foreground font-medium' : 'text-foreground/85'
                      }`}
                    >
                      <dt className="font-body text-base capitalize">{row.label}</dt>
                      <dd
                        className={`font-body text-right text-base tabular-nums ${
                          hasHours ? '' : 'text-muted'
                        }`}
                      >
                        {hasHours ? row.value : closedLabel}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          ) : null}

          {/* Contatti */}
          <div>
            <ColumnTitle>{contactTitle}</ColumnTitle>
            <div className="mt-4 flex flex-col items-start gap-3">
              <PhoneLink location={phoneLocation} variant="outline" size="md">
                {callLabel}
              </PhoneLink>
              {email != null ? (
                <a
                  href={email.href}
                  className="text-primary font-ui hover:text-accent focus-visible:ring-accent focus-visible:ring-offset-background rounded-sm text-sm font-medium underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                >
                  {email.label}
                </a>
              ) : null}
            </div>
          </div>
          </div>

          {/* Mappa. Due modi, in ordine di precedenza:
              1. `map` — slot: l'app inietta quello che vuole (tipicamente un
                 componente client che monta l'iframe solo dopo il consenso);
              2. `mapEmbedUrl` — iframe diretto, lazy. Comodo, ma carica Google
                 senza chiedere niente a nessuno: usabile solo dove il consenso
                 non serve. */}
          {hasMap ? (
            <div className="ring-border/60 relative min-h-[320px] overflow-hidden rounded-lg ring-1">
              {map ?? (
                <iframe
                  src={mapEmbedUrl}
                  title={mapTitle}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full border-0"
                />
              )}
            </div>
          ) : null}
        </div>
      </Container>
    </Section>
  );
}
