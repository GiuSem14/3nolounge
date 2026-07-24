'use client';

import {Fragment} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import {cn} from '@repo/ui';
import {Link, usePathname} from '@/i18n/navigation';
import {routing} from '@/i18n/routing';

/**
 * Selettore di lingua minimale "IT / EN": la lingua attiva è in evidenza, le
 * altre attenuate. Mantiene il percorso corrente cambiando solo il locale.
 * Gemello di quello di Al Fogher — stessa UX su entrambi i siti.
 */
export function LanguageSwitcher({className}: {className?: string}) {
  const activeLocale = useLocale();
  const pathname = usePathname();
  const t = useTranslations('Header');

  return (
    <div
      role="group"
      aria-label={t('switchLanguage')}
      className={cn('font-ui flex items-center text-[13px] tracking-wide text-current', className)}
    >
      {routing.locales.map((locale, index) => {
        const isActive = locale === activeLocale;
        return (
          <Fragment key={locale}>
            {index > 0 && (
              <span aria-hidden="true" className="px-2 opacity-40">
                /
              </span>
            )}
            <Link
              href={pathname}
              locale={locale}
              aria-current={isActive ? 'true' : undefined}
              className={cn(
                'rounded-sm uppercase outline-none transition-opacity',
                'focus-visible:ring-accent focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2',
                isActive ? 'font-semibold opacity-100' : 'opacity-50 hover:opacity-80'
              )}
            >
              {locale}
            </Link>
          </Fragment>
        );
      })}
    </div>
  );
}
