import {useTranslations} from 'next-intl';
import type {Review} from '@repo/ui';
import {ReviewsSection} from '@/components/ReviewsSection';
import {GOOGLE_REVIEW_WRITE_URL} from '@/lib/google-review-url';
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
 * ⚠️ NOTA VISIVA: la sezione dipinge da sé il proprio fondo CHIARO
 * (`bg-background text-foreground`, vedi components/ReviewsSection.tsx). La
 * sezione recensioni di 3No era su fascia TEAL con testi chiari: è chiara da
 * quando le recensioni sono diventate reali, e l'alternanza della home la dà
 * per chiara. Ora che la sezione è d'app il teal si potrebbe rimettere senza
 * toccare Al Fogher — ma sarebbe una decisione di alternanza, non di card.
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

  // NB: nessun `aggregateLabel`. Voto medio e conteggio non si pubblicano: sono
  // un dato congelato che invecchia a ogni nuova recensione. Il numero
  // aggiornato è su Google.
  /*
   * UN SOLO LINK A GOOGLE, ed è quello di SCRITTURA: "Sei stato da noi?
   * Raccontalo su Google", sotto le card.
   *
   * C'era anche "Leggi tutte su Google" sopra le card, come in Al Fogher. È
   * stato tolto: due link allo stesso posto, nella stessa sezione, si fanno
   * concorrenza, e quello che serve qui è che una recensione la LASCINO — non
   * che vadano a leggerne altre altrove. Sta sotto le card perché chiede una
   * cosa a chi è già stato al ristorante: in cima lo proporrebbe a chi non c'è
   * ancora andato, prima ancora di avergli fatto vedere cosa hanno scritto
   * gli altri.
   *
   * Di conseguenza `reviewsConfig.googleUrl` (l'URL di LETTURA) non viene più
   * letto da qui. Resta nel config: è un campo obbligatorio del contratto
   * condiviso `ReviewsConfig`, e Al Fogher ha ancora il suo bottone.
   * L'URL di SCRITTURA è un'altra risorsa (vedi lib/google-review-url.ts).
   */
  return (
    <ReviewsSection
      id={id}
      eyebrow={t('eyebrow')}
      title={t('title')}
      reviews={reviews}
      ratingLabel={cardRatingLabel}
      writeCta={{href: GOOGLE_REVIEW_WRITE_URL, label: t('writeCta')}}
    />
  );
}
