import {createElement, forwardRef, type HTMLAttributes} from 'react';
import {cn} from './cn';

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export interface HeadingProps extends HTMLAttributes<HTMLHeadingElement> {
  /** Livello semantico del titolo (h1–h6). Default: 2. */
  level?: HeadingLevel;
  /** Scala visiva indipendente dal livello semantico. Default: segue il livello. */
  visualSize?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

// Scala tipografica di default associata a ciascun livello semantico.
const levelSize: Record<HeadingLevel, NonNullable<HeadingProps['visualSize']>> = {
  1: '2xl',
  2: 'xl',
  3: 'lg',
  4: 'md',
  5: 'sm',
  6: 'sm'
};

const sizeClasses = {
  sm: 'text-lg sm:text-xl',
  md: 'text-xl sm:text-2xl',
  lg: 'text-2xl sm:text-3xl',
  xl: 'text-3xl sm:text-4xl',
  '2xl': 'text-4xl sm:text-5xl lg:text-6xl'
} as const;

/**
 * Titolo con livello semantico (h1–h6) e dimensione visiva disaccoppiati:
 * permette di rispettare la gerarchia dei landmark per gli screen reader
 * mantenendo libertà nel peso visivo. Usa il font "display" del tema.
 */
export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(function Heading(
  {level = 2, visualSize, className, children, ...props},
  ref
) {
  const size = visualSize ?? levelSize[level];
  return createElement(
    `h${level}`,
    {
      ref,
      className: cn(
        'font-display font-semibold tracking-tight text-balance text-foreground',
        sizeClasses[size],
        className
      ),
      ...props
    },
    children
  );
});
