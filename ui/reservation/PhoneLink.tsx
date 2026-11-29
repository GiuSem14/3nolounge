import {forwardRef, type AnchorHTMLAttributes} from 'react';
import {cn} from '../cn';
import {PhoneIcon} from './icons';
import type {ReservationLocation} from './types';

type PhoneLinkVariant = 'solid' | 'outline' | 'inverse';
type PhoneLinkSize = 'md' | 'lg';

export interface PhoneLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> {
  /** Sede da chiamare (fornisce il numero tel:). */
  location: ReservationLocation;
  /** Variante visiva. Default: "outline" (il telefono è il canale secondario). */
  variant?: PhoneLinkVariant;
  /** Dimensione: entrambe ≥ 44px di altezza (tap target EAA). Default: "md". */
  size?: PhoneLinkSize;
}

// Solo token del tema: il canale telefono si adatta al brand
// del ristorante, il verde resta riservato al canale WhatsApp.
const variantClasses: Record<PhoneLinkVariant, string> = {
  solid: 'bg-primary text-background hover:opacity-90',
  outline: 'border border-foreground/30 text-foreground hover:bg-muted/10',
  // "inverse": il negativo di "solid" — per bottoni SU fondo primary. L'offset
  // del focus ring segue il fondo della fascia, non quello di pagina.
  inverse: 'bg-background text-primary hover:opacity-90 focus-visible:ring-offset-primary'
};

const sizeClasses: Record<PhoneLinkSize, string> = {
  md: 'h-12 px-6 text-base',
  lg: 'h-13 px-7 text-lg'
};

/**
 * CTA telefono: link tel: tap-to-call. Server-safe.
 * L'etichetta è `children`; in assenza mostra il numero leggibile
 * (`location.phone.display`).
 */
export const PhoneLink = forwardRef<HTMLAnchorElement, PhoneLinkProps>(function PhoneLink(
  {location, variant = 'outline', size = 'md', className, children, ...props},
  ref
) {
  return (
    <a
      ref={ref}
      href={`tel:${location.phone.e164}`}
      data-reservation-channel="phone"
      data-reservation-location={location.id}
      className={cn(
        'font-ui inline-flex items-center justify-center gap-2 rounded-md font-medium',
        'outline-none transition-[opacity,background-color,color]',
        'focus-visible:ring-accent focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      <PhoneIcon className="h-5 w-5 shrink-0" />
      {children ?? location.phone.display}
    </a>
  );
});
