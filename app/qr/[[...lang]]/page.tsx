import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getTranslations} from 'next-intl/server';
import {buildBookingByDate, buildOpeningByWeekday, buildSlotsByWeekday} from '@/lib/booking-slots';
import {FOOD_COURSES} from '@/lib/food-menu';
import {PRIVACY_POLICY_PATH} from '@/lib/legal-pages';
import {
  EVENING_BOOKING_DEADLINE,
  EVENING_OPENS,
  eveningByReservation,
  restaurantConfig,
  specialDays
} from '@/lib/restaurant-config';
import {DEFAULT_QR_LANG, isQrLang, QR_LANGS, QR_UI, type QrLang} from '@/lib/qr-lang';
import {qrLinks} from '@/lib/qr-links';
import {WINE_LIST_VERIFIED} from '@/lib/wine-list';
import {QrAutoLang} from '@/components/qr/QrAutoLang';
import {QrLangSwitcher} from '@/components/qr/QrLangSwitcher';
import {QrMenu} from '@/components/qr/QrMenu';
import {
  ReservationModal,
  type ReservationLabels
} from '@/components/reservation/ReservationModal';
import type {QrDishCourse} from '@/components/qr/QrDishes';

/*
 * ── LA LINGUA DELLA /qr, E PERCHÉ NON SI SPOSTA DENTRO [locale] ─────────────
 *
 * Questa pagina è BILINGUE da settembre 2026, ma non nel modo del resto del
 * sito: vive fuori dall'albero `[locale]`, il middleware la lascia passare
 * intatta (è nei STANDALONE_PATHS) e i suoi due URL sono `/qr` — italiano,
 * quello stampato sui QR dei tavoli — e `/qr/en`.
 *
 * (Qui c'era scritto che la pagina era monolingua italiana con `QR_LOCALE` a
 * 'it'. Era vero fino al selettore di lingua, e il commento diceva già quale
 * sarebbe stata la strada: «aggiungere un selettore che passi un locale a
 * questa funzione e alle etichette di qr-links. L'URL stampato deve restare
 * /qr». È esattamente ciò che è stato fatto.)
 *
 * I NOMI DEI PIATTI stanno nell'i18n, perché sono descrizioni da tradurre e
 * nella home vanno mostrati in entrambe le lingue.
 * `getTranslations({locale, namespace})` funziona OVUNQUE lato server, anche
 * fuori da `[locale]`: il locale glielo si passa, non lo deve dedurre dalla
 * rotta. Il precedente in questo repo è app/not-found.tsx, che legge i testi in
 * due lingue nello stesso render.
 *
 * Quindi: il join fra `FOOD_COURSES` (id, prezzi) e i nomi lo fa QUESTA pagina,
 * che è un componente server, e ai componenti client arrivano righe già pronte.
 * Nessuna copia dei testi, nessun next-intl nel bundle del browser. Le stringhe
 * che esistono solo qui — bottoni, linguette, titolo — stanno in lib/qr-lang.ts.
 *
 * ⛔ LA /qr NON SI SPOSTA IN `[locale]`, nemmeno ora che ha due lingue:
 * spostarla le cambierebbe l'URL, e quell'URL è stampato sui tavoli.
 */

/*
 * Le due rotte, e SOLO quelle: `/qr` e `/qr/en`. Con `dynamicParams = false`
 * qualunque altro segmento (`/qr/fr`, `/qr/en/x`) è 404 senza codice nostro,
 * invece di rendere la pagina in una lingua che non esiste.
 */
export function generateStaticParams(): {lang: string[]}[] {
  return QR_LANGS.map((lang) => (lang.code === DEFAULT_QR_LANG ? {lang: []} : {lang: [lang.code]}));
}

export const dynamicParams = false;

type QrPageProps = {params: Promise<{lang?: string[]}>};

/** Lingua della richiesta: assente ⇒ la predefinita, che è quella di `/qr`. */
function langOf(segments: string[] | undefined): QrLang {
  if (segments == null || segments.length === 0) return DEFAULT_QR_LANG;
  const code = segments[0];
  if (segments.length > 1 || code == null || !isQrLang(code)) notFound();
  return code;
}

export async function generateMetadata({params}: QrPageProps): Promise<Metadata> {
  const {lang} = await params;
  return {
    title: QR_UI[langOf(lang)].metaTitle,
    /*
     * Pagina utility (link-in-bio via QR): fuori dall'indice dei motori di
     * ricerca, in TUTTE le lingue. Per questo non ci sono canonical né
     * hreflang: sono dichiarazioni rivolte a un crawler a cui abbiamo appena
     * chiesto di non indicizzare, e Google ignora gli hreflang delle pagine che
     * non indicizza. Stessa scelta delle pagine legali di Al Fogher. Se un
     * domani la /qr diventasse indicizzabile, le due versioni andrebbero
     * dichiarate l'una alternativa dell'altra — e la /qr entrerebbe in sitemap.
     */
    robots: {index: false, follow: false}
  };
}

const BUTTON_BASE =
  'flex min-h-14 w-full items-center justify-center rounded-xl px-5 text-center ' +
  'font-ui text-base transition-colors focus-visible:outline-none ' +
  'focus-visible:ring-2 focus-visible:ring-qr-teal focus-visible:ring-offset-2 ' +
  'focus-visible:ring-offset-qr-bg';

/*
 * DUE PESI, e la differenza è voluta: Menù e Prenota sono le due cose per cui
 * uno inquadra il codice stando seduto al tavolo, e devono leggersi come le due
 * risposte alla domanda che si è appena fatto. Pieni, testo scuro sul teal,
 * semibold. Gli altri cinque sono servizi: fondo appena staccato dalla pagina,
 * bordo sottile, peso normale.
 */
const BUTTON_PRIMARY = `${BUTTON_BASE} bg-qr-teal text-qr-teal-fg font-semibold hover:bg-qr-teal/90`;
const BUTTON_SECONDARY = `${BUTTON_BASE} bg-qr-surface text-qr-fg border border-qr-border font-medium hover:bg-qr-surface/70`;

// Server component: mobile-first, pila verticale di bottoni grandi (link-in-bio).
export default async function QrPage({params}: QrPageProps) {
  const {lang} = await params;
  const locale = langOf(lang);
  const ui = QR_UI[locale];
  const priceLocale = QR_LANGS.find((item) => item.code === locale)?.priceLocale ?? 'it-IT';

  const [tFood, tCocktail, tWine, tReservation] = await Promise.all([
    getTranslations({locale, namespace: 'MenuFood'}),
    getTranslations({locale, namespace: 'Cocktail'}),
    getTranslations({locale, namespace: 'Wine'}),
    getTranslations({locale, namespace: 'Reservation'})
  ]);

  /*
   * I TESTI DEL MODULO DI PRENOTAZIONE, risolti QUI, sul server.
   *
   * Non stanno in lib/qr-lang.ts insieme alle etichette dei bottoni, e la
   * differenza non è di comodo: quelle scritte esistono SOLO sulla /qr, queste
   * sono le stesse del sito. Ricopiarle vorrebbe dire avere due volte il testo
   * del consenso — che deve dire quello che dice l'informativa, parola per
   * parola sui tre punti che contano (allergie, consenso esplicito, art. 9) —
   * e due copie di quel paragrafo sono due cose che divergono senza che nessuno
   * se ne accorga.
   *
   * Leggerle con `getTranslations({locale})` NON monta next-intl nel browser:
   * è la stessa cosa che questa pagina fa già per i nomi dei piatti, e ai
   * componenti client arrivano stringhe già risolte.
   */
  const reservationLabels: ReservationLabels = {
    title: tReservation('form.title'),
    intro: tReservation('form.intro'),
    callOnlyIntro: tReservation('form.callOnlyIntro'),
    name: tReservation('form.name'),
    guests: tReservation('form.guests'),
    date: tReservation('form.date'),
    time: tReservation('form.time'),
    timePlaceholder: tReservation('form.timePlaceholder'),
    timeNeedsDate: tReservation('form.timeNeedsDate'),
    closedDay: tReservation('form.closedDay'),
    dayPassed: tReservation('form.dayPassed'),
    openingLine: tReservation('form.openingLine'),
    phone: tReservation('form.phone'),
    notes: tReservation('form.notes'),
    notesPlaceholder: tReservation('form.notesPlaceholder'),
    submit: tReservation('form.submit'),
    call: tReservation('form.call'),
    close: tReservation('form.close'),
    greeting: tReservation('form.greeting'),
    required: tReservation('form.required'),
    consentBefore: tReservation('form.consentBefore'),
    consentLink: tReservation('form.consentLink'),
    consentAfter: tReservation('form.consentAfter'),
    consentNoPolicy: tReservation('form.consentNoPolicy'),
    consentRequired: tReservation('form.consentRequired'),
    dataNote: tReservation('form.dataNote')
  };
  const reservationPhone = restaurantConfig.reservation.location.phone;

  /*
   * JOIN carta cibo: la struttura e i prezzi da `FOOD_COURSES`, i nomi dall'i18n
   * agganciati per id. Stessa operazione che fa HomeContent per la carta della
   * home — stessi due file, stesso aggancio, due rese diverse.
   *
   * I prezzi si formattano QUI, sul server, e arrivano al client come stringhe:
   * la carta del cibo è l'unica delle tre che passa per props, e mandarci dentro
   * anche i numeri grezzi vorrebbe dire spedire un formattatore che le altre due
   * schede si costruiscono da sé (vedi formatPrice in qr-menu-shared).
   */
  const priceFormat = new Intl.NumberFormat(priceLocale, {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2
  });
  const dishNames = tFood.raw('courses') as Record<
    string,
    {label: string; dishes: Record<string, string>} | undefined
  >;
  const dishCourses: QrDishCourse[] = FOOD_COURSES.map((course) => {
    const texts = dishNames[course.id];
    return {
      id: course.id,
      label: texts?.label ?? course.id,
      dishes: course.dishes.map((dish) => ({
        id: dish.id,
        name: texts?.dishes?.[dish.id] ?? dish.id,
        price: priceFormat.format(dish.price)
      }))
    };
  });

  /*
   * LE NOTE SONO OBBLIGATORIE, non decorazione, e sono le stesse che la home
   * mostra sotto le rispettive carte — stesse chiavi i18n, nessun testo nuovo:
   *
   *  - CUCINA: sconto agli ospiti dell'albergo, variabilità delle materie prime,
   *    rinvio al PERSONALE DI SALA per allergie e intolleranze, e l'avviso sul
   *    CONGELAMENTO RAPIDO (Reg. CE 853/04). Gli ultimi due sono dovuti;
   *  - COCKTAIL: rinvio al BARMAN — non alla sala: al banco è lui che prepara il
   *    drink e che sa cosa c'è dentro — e la disponibilità di analcolici;
   *  - VINI: "in carta anche altre etichette", perché quelle qui elencate sono
   *    una selezione e chi legge deve saperlo prima di chiedere.
   */
  const notes = {
    cucina: [
      tFood('notes.hotel'),
      tFood('notes.availability'),
      tFood('notes.allergens'),
      tFood('notes.freezing')
    ],
    cocktail: [tCocktail('allergens'), tCocktail('alcoholFree')],
    vini: [tWine('footnote')]
  };

  // Solo le voci con destinazione reale: href null = non ancora disponibile.
  const links = qrLinks.filter((link) => link.href !== null);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 pb-14 pt-[max(1.5rem,env(safe-area-inset-top))]">
      {/*
        L'auto-rilevamento gira SOLO sulla pagina in lingua predefinita, e solo
        se non c'è una scelta registrata: il perché, e perché non può rimbalzare
        all'infinito, stanno in cima a QrAutoLang.
      */}
      {locale === DEFAULT_QR_LANG ? <QrAutoLang /> : null}

      {/*
        Selettore in alto a destra, sopra il logo. Il padding destro legge la
        safe-area orizzontale: su un telefono in orizzontale con la tacca, senza
        quello la pillola finisce sotto l'angolo arrotondato dello schermo.

        ⚠️ NON scrivere il nome di quella classe abbreviato in un commento: il
        motore di Tailwind 4 scandaglia il sorgente per TESTO, commenti
        compresi, e da una forma come `pr-[env(…)]` scritta qui aveva generato
        davvero una regola `padding-right: env(...)`, con tanto di warning
        «Unexpected token» in fase di build. Le classi si nominano intere o non
        si nominano.
      */}
      <div className="mb-6 flex justify-end pr-[env(safe-area-inset-right)]">
        <QrLangSwitcher current={locale} />
      </div>

      <header className="mb-10 flex flex-col items-center gap-2 text-center">
        {/*
          `<h1>` e non `<span>`: la pagina non aveva NESSUN titolo, quindi per un
          lettore di schermo non aveva un nome — e ora ha anche dei sotto-titoli
          (le portate della carta), che senza un h1 sopra partirebbero da h2 nel
          vuoto. Il logo è il titolo della pagina: dirlo nel markup costa
          zero e non cambia un pixel.
        */}
        {/*
          IL LOGO, variante CHIARA (`3no-logo-chiaro.svg`, 4 KB): il fondo è blu
          notte (`qr-bg`, rgb(10,28,34)): misurata lì sopra fa 16,54:1, la
          variante scura 1,15:1 — invisibile. È la stessa di HeroSplit e del
          footer. NON il PNG in `brand/`: è il
          sorgente da 623 KB per i generatori, e questa pagina si apre al tavolo
          su rete mobile.

          `<img>` e non `next/image`: next/image non ottimizza gli SVG (li
          serve così come sono) e porterebbe il suo codice client in una pagina
          che oggi non ne ha bisogno. width/height veri del file, così il posto
          è riservato prima che arrivi e i pulsanti non saltano.

          Resta DENTRO l'h1: il nome della pagina per chi usa uno screen reader
          è l'alt, «3No», come prima era il testo.

          h-40 (160 px): il «3No» del logo occupa circa un quinto dell'altezza,
          quindi a 160 px è alto ~34 px — leggibile a 375 px, con Menù e Prenota
          ancora sopra la piega anche su uno schermo alto 667 px.
        */}
        <h1>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo/3no-logo-chiaro.svg"
            alt="3No"
            width={569}
            height={902}
            fetchPriority="high"
            className="block h-40 w-auto"
          />
        </h1>
        <p className="font-ui text-qr-muted text-sm uppercase tracking-[0.25em]">Donnalucata</p>
      </header>

      <nav aria-label={ui.navLabel} className="flex w-full flex-col gap-3">
        {/*
          Il Menù è il PRIMO e non è un link: è un pannello che si apre qui
          sotto. Sta dentro la stessa <nav> e riceve le stesse classi degli
          altri, così la pila si legge come una pila sola — il fatto che uno dei
          sette apra qualcosa invece di portare altrove lo dice `aria-expanded`,
          non una forma diversa.
        */}
        <QrMenu
          labels={{
            open: ui.menuButton,
            close: ui.menuButton,
            tablist: ui.menuTablist,
            tabs: ui.menuTabs
          }}
          priceLocale={priceLocale}
          dishCourses={dishCourses}
          notes={notes}
          wineSectionLabels={tWine.raw('sections') as Record<string, string>}
          wineGlassPrefix={tWine('glassPrefix')}
          /*
           * ⛔ LA SCHEDA VINI ESISTE SOLO SE LA CARTA È VERIFICATA.
           *
           * `WINE_LIST_VERIFIED` è la stessa costante che fa fallire
           * `check-config` e il build di produzione (lib/config-checks.ts): lì
           * però il blocco è sospeso finché `preLaunch` è alzato, perché in
           * pre-apertura la home non è montata e quei prezzi non li vede
           * nessuno. LA /qr È L'ECCEZIONE: sta in STANDALONE_PATHS e risponde
           * anche adesso, su un URL stampato sui QR dei tavoli. Il flag va
           * quindi letto ANCHE qui, dove la guard non arriva.
           *
           * Letto sul SERVER e passato come booleano: importarlo nel componente
           * client tirerebbe `lib/wine-list.ts` nel chunk iniziale insieme alle
           * sedici etichette, disfacendo il caricamento differito.
           *
           * Il flag è passato a `true` quando il cliente ha fornito la
           * carta, e la linguetta è ricomparsa da sé: non è stato toccato
           * altro. Vale anche al contrario — abbassarlo la fa sparire.
           */
          showWines={WINE_LIST_VERIFIED}
          buttonClassName={BUTTON_PRIMARY}
        />

        {links.map((link) => {
          const external = link.external === true;
          return (
            <a
              key={link.id}
              href={link.href as string}
              className={link.primary ? BUTTON_PRIMARY : BUTTON_SECONDARY}
              {...(external ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
              /* `data-reserve` sul solo "Prenota": è l'aggancio che il modulo
                 intercetta. L'href resta il `tel:`, che è ciò che succede senza
                 JavaScript — vedi il commento su `reserve` in lib/qr-links.ts. */
              {...(link.reserve === true ? {'data-reserve': ''} : {})}
            >
              {link.label[locale]}
            </a>
          );
        })}
      </nav>

      {/*
        IL MODULO DI PRENOTAZIONE, lo stesso del sito: si apre toccando
        "Prenota" qui sopra e non rende niente finché non lo si apre.

        ⚠️ NON CARICA NIENTE DA FUORI, ed è la riga della cookie policy che
        dice che questa pagina non contatta server esterni: i testi arrivano
        già risolti dal server, gli orari pure, e wa.me si apre SOLO quando chi
        prenota preme "Invia su WhatsApp".

        `privacyHref` esplicito perché qui non c'è il routing i18n che lo
        aggiungerebbe da sé: la /qr sta fuori da [locale], ma l'informativa no.
      */}
      <ReservationModal
        labels={reservationLabels}
        privacyHref={`/${locale}${PRIVACY_POLICY_PATH}`}
        slotsByWeekday={buildSlotsByWeekday(restaurantConfig.hours, eveningByReservation)}
        openingByWeekday={buildOpeningByWeekday(
          restaurantConfig.hours,
          eveningByReservation,
          tReservation('form.eveningByReservation', {
            deadline: EVENING_BOOKING_DEADLINE,
            from: EVENING_OPENS
          })
        )}
        sameDayCutoff={{
          deadline: EVENING_BOOKING_DEADLINE,
          slotsByWeekday: buildSlotsByWeekday(eveningByReservation)
        }}
        bookingByDate={buildBookingByDate(
          specialDays,
          tReservation('form.eveningByReservation', {
            deadline: EVENING_BOOKING_DEADLINE,
            from: EVENING_OPENS
          })
        )}
        whatsappNumber={restaurantConfig.reservation.location.whatsappPhone}
        callHref={`tel:${reservationPhone.e164}`}
        callDisplay={reservationPhone.display}
      />
    </main>
  );
}
