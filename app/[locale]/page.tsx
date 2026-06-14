import {use} from 'react';
import {useTranslations} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {Button, cn, Container, Heading, Section} from '@repo/ui';
import {Link} from '@/i18n/navigation';

// Home di scaffolding per Donnalucata (contenuti reali in attesa di nome
// definitivo, foto e materiali — vedi CLAUDE.md).
export default function HomePage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = use(params);
  setRequestLocale(locale);

  const t = useTranslations('HomePage');

  return (
    <main>
      <Section spacing="lg">
        <Container width="md" className="flex flex-col items-start gap-6">
          <p className="font-ui text-muted text-sm uppercase tracking-widest">{t('eyebrow')}</p>
          <Heading level={1}>{t('title')}</Heading>
          <p className="font-body text-foreground/80 max-w-2xl text-lg">{t('subtitle')}</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <Button variant="primary">{t('ctaReservations')}</Button>
            <Link
              href="/"
              className={cn(
                'font-ui inline-flex h-11 items-center justify-center rounded-md px-5 font-medium',
                'text-foreground hover:bg-muted/10 outline-none transition-colors',
                'focus-visible:ring-accent focus-visible:ring-offset-background focus-visible:ring-2 focus-visible:ring-offset-2'
              )}
            >
              {t('ctaStory')}
            </Link>
          </div>
        </Container>
      </Section>
    </main>
  );
}
