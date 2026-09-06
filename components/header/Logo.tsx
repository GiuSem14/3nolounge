'use client';

import Image from 'next/image';
import {useTranslations} from 'next-intl';
import {cn} from '@repo/ui';
import {Link} from '@/i18n/navigation';
import {useHomeHref} from '@/lib/home-href';

/*
 * Marchio nell'header: lockup completo (lampada + wordmark), verticale, a
 * piena altezza della barra. Contiene già "3No", quindi non porta sotto la riga
 * della località — in una barra da 80px non ci starebbe.
 *
 * Restano due immagini nel DOM, una chiara e una scura, e a scegliere è il CSS
 * in base a `data-solid` sul tag <header>: header trasparente sopra l'hero →
 * marchio chiaro, header solido dopo lo scroll → marchio scuro. Lo stato di
 * scroll vive dentro il componente Header condiviso, che riceve questo logo
 * come SLOT e non può passarcelo come prop; leggerlo qui con un secondo hook
 * significherebbe duplicare la logica e rischiare che le due copie si
 * desincronizzino a metà transizione. Il costo è irrisorio: i due SVG pesano
 * 8 KB in tutto.
 *
 * Le regole di visibilità stanno in app/globals.css (sezione "marchio").
 */

/** Rapporto del viewBox, per riservare lo spazio ed evitare salti di layout. */
const LOCKUP = {w: 569.14, h: 901.8};

export function Logo({className}: {className?: string}) {
  const t = useTranslations('Header');
  /*
   * NON `/` fisso: in anteprima quella è la landing di holding, cioè fuori
   * dalla pagina che si sta guardando. La regola sta in lib/home-href.ts, non
   * qui: non riguarda il marchio ma quale pagina faccia da home — vedi lì.
   */
  const home = useHomeHref();

  return (
    <Link
      href={home}
      aria-label={t('home')}
      className={cn(
        'group inline-flex items-center text-current',
        'focus-visible:ring-accent focus-visible:ring-offset-background rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        className
      )}
    >
      {(
        [
          ['chiaro', 'rt-logo-chiaro'],
          ['scuro', 'rt-logo-scuro']
        ] as const
      ).map(([tinta, classe]) => (
        <Image
          key={tinta}
          src={`/logo/3no-logo-${tinta}.svg`}
          alt=""
          width={LOCKUP.w}
          height={LOCKUP.h}
          priority
          className={cn(classe, 'block w-auto', 'h-12 lg:h-14')}
        />
      ))}
    </Link>
  );
}
