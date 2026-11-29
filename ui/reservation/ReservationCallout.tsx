import type {ReactNode} from 'react';
import {Container} from '../Container';
import {Heading} from '../Heading';
import {Section, type SectionProps} from '../Section';
import {PhoneLink} from './PhoneLink';
import type {ReservationLocation} from './types';

export interface ReservationCalloutProps {
  /** Ancora della sezione (destinazione dei CTA "Prenota"). Default: "prenota". */
  id?: string;
  /** Occhiello sopra il titolo (es. 'Prenotazioni'). */
  eyebrow: ReactNode;
  /** Titolo della sezione. */
  title: ReactNode;
  /** Sede da chiamare: fornisce il numero reale al bottone `tel:`. */
  location: ReservationLocation;
  /** Etichetta del bottone. Default: il numero (`location.phone.display`). */
  callLabel?: ReactNode;
  /**
   * CTA alternativo, iniettato dall'app (es. un trigger client che apre un
   * modale di prenotazione). Se presente SOSTITUISCE il bottone telefono di
   * default: il modulo condiviso resta server, il client lo passa come prop.
   */
  action?: ReactNode;
  /** Spaziatura verticale della sezione, pass-through a Section. Default: "xs". */
  spacing?: SectionProps['spacing'];
}

/**
 * Striscia di prenotazione: fascia FULL-BLEED bassa su fondo bordeaux (token
 * `primary`, lo stesso della sezione Cantina), non un riquadro. Una sola riga
 * centrata: occhiello + titolo e, accanto, l'UNICO CTA — il telefono. Su
 * schermi stretti va a capo (flex-wrap): titolo sopra, bottone sotto.
 * Componente SERVER, presentazionale e i18n-agnostico.
 *
 * Al Fogher non ha WhatsApp (il numero è un fisso): qui c'è solo il bottone
 * "Chiama". Il numero arriva da `location.phone` (config), il tel: da PhoneLink.
 */
export function ReservationCallout({
  id = 'prenota',
  eyebrow,
  title,
  location,
  callLabel,
  action,
  spacing = 'xs'
}: ReservationCalloutProps) {
  const titleId = `${id}-title`;

  return (
    <Section
      id={id}
      spacing={spacing}
      aria-labelledby={titleId}
      className="bg-primary text-primary-foreground scroll-mt-20"
    >
      <Container width="xl">
        {/* justify-center + gap contenuto: testo e bottone stanno vicini al
            centro. Con space-between finivano agli angoli opposti della fascia,
            slegati tra loro. Su schermi stretti va a capo (flex-wrap). */}
        <div className="flex flex-wrap items-center justify-center gap-x-20 gap-y-5">
          <div className="text-left">
            <p className="text-secondary font-ui text-xs font-semibold uppercase tracking-[0.3em]">
              {eyebrow}
            </p>
            {/* visualSize "md": il titolo resta contenuto, così la fascia
                resta una striscia e non cresce in altezza. */}
            <Heading
              level={2}
              visualSize="md"
              id={titleId}
              className="text-primary-foreground mt-2 font-medium"
            >
              {title}
            </Heading>
          </div>

          {/* CTA: se l'app inietta un `action` (es. trigger del modale
              prenotazione) usa quello; altrimenti il bottone telefono di
              default — crema su bordeaux (variant inverse). `shrink-0`. */}
          {action != null ? (
            <div className="shrink-0">{action}</div>
          ) : (
            <PhoneLink location={location} variant="inverse" size="lg" className="shrink-0">
              {callLabel}
            </PhoneLink>
          )}
        </div>
      </Container>
    </Section>
  );
}
