import type {Metadata} from 'next';
import {getTranslations} from 'next-intl/server';
import {FOOD_COURSES} from '@/lib/food-menu';
import {qrLinks} from '@/lib/qr-links';
import {WINE_LIST_VERIFIED} from '@/lib/wine-list';
import {QrMenu} from '@/components/qr/QrMenu';
import type {QrDishCourse} from '@/components/qr/QrDishes';

export const metadata: Metadata = {
  title: '3No · Contatti e link',
  // Pagina utility (link-in-bio via QR): fuori dall'indice dei motori di ricerca.
  robots: {index: false, follow: false}
};

/*
 * ── LA LINGUA DELLA /qr, E PERCHÉ NON SI SPOSTA DENTRO [locale] ─────────────
 *
 * Questa pagina è monolingua italiana: `<html lang="it">` fisso nel suo layout,
 * etichette dei bottoni scritte a mano in `lib/qr-links.ts`, nessun prefisso di
 * lingua nell'URL (il middleware la lascia passare intatta — è nei
 * STANDALONE_PATHS). I NOMI DEI PIATTI però stanno nell'i18n, perché sono
 * descrizioni da tradurre e non nomi propri, e nella home vanno mostrati anche
 * in inglese.
 *
 * Sembrava un aut-aut: o si duplicano i quindici nomi in un file della /qr, o
 * si porta la pagina dentro l'albero `[locale]`. Non è né l'uno né l'altro.
 *
 * `getTranslations({locale: 'it', namespace})` funziona OVUNQUE lato server,
 * anche fuori da `[locale]`: il locale glielo si passa, non lo deve dedurre
 * dalla rotta. In questo repo il precedente c'è già ed è app/not-found.tsx, che
 * vive fuori da `[locale]` e legge i testi in due lingue nello stesso render.
 *
 * Quindi: il join fra `FOOD_COURSES` (id, prezzi) e i nomi lo fa QUESTA pagina,
 * che è un componente server, e ai componenti client arrivano righe già pronte.
 * Nessuna copia dei testi, nessun next-intl nel bundle del browser, `lang="it"`
 * resta vero. La /qr NON si sposta in `[locale]`: spostarla le cambierebbe
 * l'URL — e quell'URL è stampato su un QR che sta già sui tavoli.
 *
 * ⚠️ Il giorno in cui la /qr dovrà essere bilingue, la strada NON è spostarla:
 * è aggiungere un selettore che passi un `locale` a questa funzione e alle
 * etichette di qr-links. L'URL stampato deve restare `/qr`.
 */
const QR_LOCALE = 'it';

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
export default async function QrPage() {
  const [tFood, tCocktail, tWine] = await Promise.all([
    getTranslations({locale: QR_LOCALE, namespace: 'MenuFood'}),
    getTranslations({locale: QR_LOCALE, namespace: 'Cocktail'}),
    getTranslations({locale: QR_LOCALE, namespace: 'Wine'})
  ]);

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
  const priceFormat = new Intl.NumberFormat('it-IT', {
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
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 py-14">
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

      <nav aria-label="Contatti e link" className="flex w-full flex-col gap-3">
        {/*
          Il Menù è il PRIMO e non è un link: è un pannello che si apre qui
          sotto. Sta dentro la stessa <nav> e riceve le stesse classi degli
          altri, così la pila si legge come una pila sola — il fatto che uno dei
          sette apra qualcosa invece di portare altrove lo dice `aria-expanded`,
          non una forma diversa.
        */}
        <QrMenu
          labels={{open: 'Menù', close: 'Menù', tablist: 'Sezioni del menù'}}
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
            >
              {link.label}
            </a>
          );
        })}
      </nav>
    </main>
  );
}
