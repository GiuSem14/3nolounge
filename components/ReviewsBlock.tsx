import {useTranslations} from 'next-intl';
import {Container, type Review, ReviewsSection} from '@repo/ui';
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

  // CTA "Leggi tutte su Google": resa SOLO con un URL reale. Il gate vale solo
  // per il bottone: le card si vedono comunque.
  // (Il commento diceva che `googleUrl` era vuoto e il bottone non compariva:
  // non è più vero da quando il link alla scheda è stato valorizzato.)
  const cta = reviewsConfig.googleUrl.startsWith('https://')
    ? {href: reviewsConfig.googleUrl, label: t('cta')}
    : undefined;

  // NB: nessun `aggregateLabel`. Voto medio e conteggio non si pubblicano: sono
  // un dato congelato che invecchia a ogni nuova recensione. Il numero
  // aggiornato è su Google, dove porterà la CTA qui sopra.
  /*
   * DUE AZIONI DIVERSE, e stanno in due punti diversi di proposito.
   *
   * Sopra le card, dalla prop `cta` di ReviewsSection: "Leggi tutte su Google"
   * — porta all'elenco. È un invito a LEGGERE, e sta prima di ciò che si legge.
   *
   * Sotto le card, qui: "Sei stato da noi? Raccontalo su Google" — apre il form
   * di scrittura. È un invito a SCRIVERE, e ha senso solo dopo aver visto cosa
   * hanno scritto gli altri. Chiede una cosa a chi è già stato al ristorante:
   * metterlo in cima lo proporrebbe a chi non c'è ancora andato.
   *
   * ⚠️ Perché sta FUORI da ReviewsSection e non in una seconda prop: la sezione
   * vive in @repo/ui e non ha uno slot sotto la griglia. Aggiungerlo avrebbe
   * toccato Al Fogher, che è in produzione. Il wrapper qui sotto ottiene la
   * stessa cosa restando dentro l'app — stessa scelta già fatta per le fasce
   * scure con `data-band`.
   */
  return (
    <div className="bg-background">
      <ReviewsSection
        id={id}
        eyebrow={t('eyebrow')}
        title={t('title')}
        reviews={reviews}
        cardRatingLabel={cardRatingLabel}
        cta={cta}
      />
      {/*
        `-mt-16 sm:-mt-24` annulla ESATTAMENTE il padding inferiore di
        `Section spacing="md"` (py-16 sm:py-24, vedi packages/ui/src/Section.tsx):
        senza, questa riga cadrebbe a un'intera fascia di distanza dalle card e
        non si leggerebbe più come la loro coda. Lo spazio giusto lo rimette
        `mt-10` sul link, il respiro sotto lo rimette il `pb-*` qui.
        Se un giorno cambia lo `spacing` della sezione, va cambiato anche questo.
      */}
      <div className="-mt-16 pb-16 sm:-mt-24 sm:pb-24">
        <Container width="xl" className="text-center">
          <a
            href={GOOGLE_REVIEW_WRITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-ui text-foreground/80 hover:text-foreground focus-visible:ring-accent focus-visible:ring-offset-background decoration-secondary mt-10 inline-flex min-h-[44px] items-center justify-center rounded-md px-3 text-base underline decoration-2 underline-offset-[6px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          >
            {t('writeCta')}
          </a>
        </Container>
      </div>
    </div>
  );
}
