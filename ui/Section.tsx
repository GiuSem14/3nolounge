import {forwardRef, type HTMLAttributes} from 'react';
import {cn} from './cn';

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  /** Spaziatura verticale della sezione. Default: "md". */
  spacing?: 'xs' | 'sm' | 'md' | 'lg';
}

const spacingClasses = {
  // "xs": striscia bassa, non una fascia (es. la barra prenotazioni).
  xs: 'py-7',
  sm: 'py-10 sm:py-14',
  md: 'py-16 sm:py-24',
  lg: 'py-24 sm:py-36'
} as const;

/**
 * Sezione semantica di pagina (<section>) con spaziatura verticale coerente.
 * Accetta `aria-labelledby` (via ...props) per legarsi al proprio heading.
 */
export const Section = forwardRef<HTMLElement, SectionProps>(function Section(
  {spacing = 'md', className, ...props},
  ref
) {
  return <section ref={ref} className={cn(spacingClasses[spacing], className)} {...props} />;
});
