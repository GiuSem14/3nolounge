import type {Metadata} from 'next';
import {use} from 'react';
import {notFound} from 'next/navigation';
import {hasLocale, useTranslations} from 'next-intl';
import {setRequestLocale} from 'next-intl/server';
import {routing} from '@/i18n/routing';
import {LegalPage, type LegalSection} from '@/components/LegalPage';
import {buildRouteMetadata} from '@/lib/seo';

/*
 * Informativa privacy (art. 13 GDPR).
 *
 * Il testo vive interamente nell'i18n (namespace `Privacy`), come ogni altro
 * testo del sito: qui c'è solo il montaggio. È una scelta che conta più del
 * solito su questa pagina — un'informativa va riletta e corretta da chi ha
 * responsabilità legale, e deve poterlo fare senza aprire un file .tsx.
 *
 * ⛔ QUANDO CAMBIA QUALCOSA NEL MODULO DI PRENOTAZIONE, QUESTO DOCUMENTO VA
 * RILETTO PER INTERO. Non basta un grep sugli elenchi: i campi sono nominati
 * anche in prosa, dentro frasi che parlano d'altro — quale sia obbligatorio e
 * perché, che cosa vediamo comunque da WhatsApp anche se non l'hai scritto.
 * In Al Fogher è già successo: aggiungendo il Telefono gli elenchi furono
 * corretti subito, ma una frase continuò a dire che il numero "non lo chiede il
 * modulo", vera fino al giorno prima. In un'informativa una frase invecchiata
 * così non è un refuso: è una dichiarazione falsa su un trattamento di dati.
 *
 * Vale per ENTRAMBE le lingue: it.json ed en.json vanno riletti tutti e due.
 *
 * ⛔ VALE ANCHE PER I FORNITORI. Oggi sono due, Meta (WhatsApp) e Vercel
 * (hosting), e sono nominati nelle sezioni "A chi comunichiamo i dati" e
 * "Trasferimenti fuori dall'Unione Europea". Se se ne aggiunge uno — un
 * gestionale delle prenotazioni, una newsletter, uno strumento di statistiche —
 * vanno aggiornate tutte e due, e va rivista la cookie policy.
 */

// Pre-genera /it/privacy e /en/privacy come statiche.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{locale: string}>;
}): Promise<Metadata> {
  const {locale} = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  return buildRouteMetadata({locale, path: '/privacy', key: 'privacy'});
}

export default function PrivacyPage({params}: {params: Promise<{locale: string}>}) {
  const {locale} = use(params);
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);
  const t = useTranslations('Privacy');

  return (
    <LegalPage
      title={t('title')}
      updated={t('updated')}
      intro={t('intro')}
      sections={t.raw('sections') as LegalSection[]}
    />
  );
}
