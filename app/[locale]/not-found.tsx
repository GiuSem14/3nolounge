import {useTranslations} from 'next-intl';
import {Container, Heading, Section} from '@repo/ui';
import {Link} from '@/i18n/navigation';

// Pagina 404 localizzata.
export default function NotFound() {
  const t = useTranslations('NotFound');

  return (
    <main>
      <Section spacing="lg">
        <Container width="sm" className="flex flex-col items-start gap-5">
          <Heading level={1}>{t('title')}</Heading>
          <p className="font-body text-foreground/80 text-lg">{t('description')}</p>
          <Link
            href="/"
            className="font-ui text-primary focus-visible:ring-accent font-medium underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2"
          >
            {t('backHome')}
          </Link>
        </Container>
      </Section>
    </main>
  );
}
