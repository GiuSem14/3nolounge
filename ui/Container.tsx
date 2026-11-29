import {forwardRef, type HTMLAttributes} from 'react';
import {cn} from './cn';

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  /** Larghezza massima del contenitore. Default: "lg". */
  width?: 'sm' | 'md' | 'lg' | 'xl';
}

const widthClasses = {
  sm: 'max-w-3xl',
  md: 'max-w-5xl',
  lg: 'max-w-6xl',
  xl: 'max-w-7xl'
} as const;

/**
 * Contenitore centrato con padding orizzontale responsivo.
 * Serve a mantenere una gabbia di lettura coerente su tutte le sezioni.
 */
export const Container = forwardRef<HTMLDivElement, ContainerProps>(function Container(
  {width = 'lg', className, ...props},
  ref
) {
  return (
    <div
      ref={ref}
      className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', widthClasses[width], className)}
      {...props}
    />
  );
});
