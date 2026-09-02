import {useTranslations} from 'next-intl';
import {type Review, ReviewsSection} from '@repo/ui';
import {restaurantConfig} from '@/lib/restaurant-config';

/**
 * Sezione "Dicono di noi" di 3No: fa il join config + i18n e rende
 * `ReviewsSection`. Componente SERVER. Copiato dall'omonimo di al-fogher —
 * stesso pattern, stessa fonte unica.
 *
 * Sostituisce `PlaceholderReviews`, che è stato rimosso: quello mostrava tre
 * recensioni INVENTATE con cinque stelle finte. Queste sono reali, dalla scheda
 * Google, e il contratto condiviso (`ReviewRef`) impedisce di reintrodurre un
 * voto dedotto: `rating` va copiato dalla scheda o omesso.
 *
 * ⚠️ NOTA VISIVA: `ReviewsSection` dipinge da sé il proprio fondo
 * (`bg-background text-foreground`, vedi packages/ui/src/reviews/ReviewsSection.tsx).
 * La sezione recensioni di 3No era su fascia TEAL (`bg-primary`) con testi
 * chiari e stelle gialle: con questo componente diventa una fascia CHIARA come
 * in Al Fogher. È una conseguenza del passaggio al componente condiviso, non
 * una svista. Per riavere il teal servirebbe rendere il fondo parametrico in
 * `ReviewsSection` (prop `className`/`tone`), che tocca anche Al Fogher.
 *
 * `id` è parametrico come in al-fogher: qui la home passa l'ancora dal config
 * (`domIdOf('reviews')`), una futura /menu passerebbe un id diverso.
 */
export function ReviewsBlock({id = 'recensioni'}: {id?: string}) {
  const t = useTranslations('Reviews');
  const reviewsConfig = restaurantConfig.reviews;

  // Nessun blocco `reviews` in config → niente sezione.
  if (reviewsConfig == null) return null;

  // Il config porta chiave + autore + voto reale, l'i18n il testo per id.
  // I testi NON sono tradotti: sono dichiarazioni di persone reali e in en.json
  // stanno in italiano, identici a it.json.
  const reviewTexts = t.raw('items') as Record<string, {text: string} | undefined>;
  const reviews: Review[] = reviewsConfig.items.map((ref) => ({
    id: ref.id,
    author: ref.author,
    rating: ref.rating,
    text: reviewTexts[ref.id]?.text ?? ''
  }));

  // `{rating}` letto grezzo: è un token che sostituisce ReviewGrid, non un
  // argomento ICU (t() lo tratterebbe come parametro mancante).
  const cardRatingLabel = t.raw('cardRatingLabel') as string;

  // CTA "Leggi tutte su Google": resa SOLO con un URL reale. Oggi `googleUrl` è
  // vuoto (manca il link alla scheda di 3No), quindi il bottone non compare.
  // Il gate vale solo per il bottone: le card si vedono comunque.
  const cta = reviewsConfig.googleUrl.startsWith('https://')
    ? {href: reviewsConfig.googleUrl, label: t('cta')}
    : undefined;

  // NB: nessun `aggregateLabel`. Voto medio e conteggio non si pubblicano: sono
  // un dato congelato che invecchia a ogni nuova recensione. Il numero
  // aggiornato è su Google, dove porterà la CTA qui sopra.
  return (
    <ReviewsSection
      id={id}
      eyebrow={t('eyebrow')}
      title={t('title')}
      reviews={reviews}
      cardRatingLabel={cardRatingLabel}
      cta={cta}
    />
  );
}
