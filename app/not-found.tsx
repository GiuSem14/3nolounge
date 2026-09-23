import type {Metadata} from 'next';
import {NextIntlClientProvider} from 'next-intl';
import {getMessages, getTranslations, setRequestLocale} from 'next-intl/server';
import {Container, Heading, Section} from '@repo/ui';
import {routing} from '@/i18n/routing';
import {SiteChrome} from '@/components/SiteChrome';
import {hankenGrotesk} from '@/lib/fonts';
import {restaurantConfig} from '@/lib/restaurant-config';
import './globals.css';

/*
 * LA 404 del sito — una sola, per qualunque URL che non esiste, in ITALIANO E
 * INGLESE nella stessa pagina. Portata da al-fogher/app/not-found.tsx.
 *
 * ── Perché UNA pagina bilingue e non una per lingua ─────────────────────────
 * `app/[locale]/layout.tsx` fa da root layout (è lui a emettere <html>: non
 * esiste un `app/layout.tsx`). In questa configurazione un `notFound()`
 * sollevato dentro il segmento [locale] non viene servito come HTML completo:
 * Next risponde col proprio guscio d'errore (`<html id="__next_error__">`,
 * senza `lang` e senza <h1>) e il contenuto vero arriva solo dopo
 * l'idratazione — è la ragione per cui al-fogher ha spostato la sua 404 qui, e
 * per cui il vecchio `app/[locale]/not-found.tsx` di 3No è stato rimosso
 * insieme a questo file: due 404 divergenti, di cui una che non si renderizza.
 *
 * Facendo cadere TUTTE le URL inesistenti qui — fuori da [locale] — la pagina è
 * prerenderizzata per intero: `lang`, <title>, <h1> e la cornice ci sono
 * nell'HTML, anche senza JavaScript e anche per un crawler.
 *
 * ⚠️ PRECONDIZIONE: `dynamicParams = false` in app/[locale]/layout.tsx. Senza
 * quello un segmento non valido (/favicon.ico, /wp-login.php) entra comunque
 * nella route [locale] con locale = "favicon.ico" e fa esplodere le API `Intl`
 * → 500 invece di 404. Le due cose vanno insieme.
 *
 * ── Differenza da al-fogher: qui il guscio non c'è ──────────────────────────
 * Là la 404 monta `SiteShell`, che emette <html> e serve a due alberi. 3No non
 * ha un equivalente — `SiteChrome` è solo header + footer — quindi <html>,
 * <body> e il CSS globale sono dichiarati QUI a mano, ricopiando gli attributi
 * di [locale]/layout.tsx (registro delle scelte visive, vedi il commento lì).
 *
 * E come il layout, la cornice si monta solo a sito APERTO: in pre-apertura una
 * nav verso sezioni inesistenti e un footer con orari che non ci sono sarebbero
 * peggio del nulla. In pre-apertura, peraltro, questa pagina è quasi
 * irraggiungibile: il middleware redirige 307 alla home ogni rotta che non sia
 * `/` o `/qr`. Vale per quando il sito aprirà, e per i path con un punto nel
 * nome, che il matcher del middleware non intercetta.
 */

const [IT, EN] = routing.locales;

/*
 * I SOLI namespace che finiscono nel browser, e il motivo per cui l'elenco
 * esiste.
 *
 * `NextIntlClientProvider` senza prop `messages` prende quelle della richiesta,
 * cioè TUTTE, e le serializza nel payload. Questa pagina è la 404 globale, e
 * Next la include come confine d'errore nel payload di OGNI pagina statica del
 * sito: quel blocco pesava 29,5 KB su ogni HTML — misurato il 23/09/2026 — ed
 * era il 51% della /qr, una pagina che si apre al tavolo su rete mobile e che
 * di next-intl nel browser non ha alcun bisogno.
 *
 * Dentro ci finivano anche `Privacy` e `CookiePolicy`, da soli 13,6 KB: i testi
 * integrali delle due informative, resi da componenti SERVER, spediti al
 * browser di chiunque aprisse qualunque pagina.
 *
 * ⚠️ QUESTO ELENCO DEVE CONTENERE TUTTI I NAMESPACE CHIESTI DA UN COMPONENTE
 * CLIENT sotto questa pagina — oggi quelli dentro `SiteChrome`: header e nav,
 * banner dei cookie, modulo di prenotazione. Se ne manca uno, la 404 si rompe a
 * RUNTIME e solo lì: il compilatore non può accorgersene. L'elenco si riverifica
 * con
 *   grep -rln "'use client'" components | xargs grep -o "useTranslations('[A-Za-z]*'"
 * (vale anche per gli hook importati da un componente client, come
 * use-nav-items.ts, che il `'use client'` non ce l'ha scritto sopra).
 *
 * I testi della 404 stessa NON stanno qui: `NotFound` lo legge questa pagina,
 * che è un componente server, e arriva al browser già come HTML.
 */
const CLIENT_NAMESPACES = ['Nav', 'Cta', 'Header', 'Consent', 'Reservation'] as const;

export async function generateMetadata(): Promise<Metadata> {
  const [tMeta, tNotFound] = await Promise.all([
    getTranslations({locale: IT, namespace: 'Metadata'}),
    getTranslations({locale: IT, namespace: 'NotFound'})
  ]);
  return {
    title: `${tNotFound('title')} · ${tMeta('siteName')}`,
    description: tNotFound('description'),
    // Una 404 non va indicizzata in nessun ambiente, produzione compresa.
    // `follow: true` perché i link verso la home sono validi.
    robots: {index: false, follow: true}
  };
}

/** Classi del link "torna alla home", identiche nelle due lingue. */
const LINK_CLASS =
  'font-ui text-primary focus-visible:ring-accent font-medium underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2';

export default async function GlobalNotFound() {
  // Il locale della richiesta non è impostato (siamo fuori da [locale]): lo
  // fissiamo all'italiano, che è anche il `lang` del documento.
  setRequestLocale(IT);

  const [tIt, tEn, allMessages] = await Promise.all([
    getTranslations({locale: IT, namespace: 'NotFound'}),
    getTranslations({locale: EN, namespace: 'NotFound'}),
    getMessages({locale: IT})
  ]);

  // Solo i namespace dell'elenco qui sopra, e solo quelli che esistono davvero:
  // una chiave rimasta indietro rispetto a messages/it.json finirebbe altrimenti
  // nel payload come `undefined`.
  const clientMessages = Object.fromEntries(
    CLIENT_NAMESPACES.filter((namespace) => allMessages[namespace] != null).map((namespace) => [
      namespace,
      allMessages[namespace]
    ])
  );

  const isLive = restaurantConfig.preLaunch !== true;

  const content = (
    <main className={isLive ? 'pt-20' : undefined}>
      <Section spacing="lg">
        <Container width="sm" className="flex flex-col items-start gap-12">
          <div className="flex flex-col items-start gap-5">
            {/* `visualSize` uguale nei due blocchi: la gerarchia h1 → h2 dice
                qual è la lingua principale del documento, ma a schermo le due
                versioni pesano uguale — è la stessa pagina detta due volte,
                non un titolo con un sottotitolo. */}
            <Heading level={1} visualSize="xl">
              {tIt('title')}
            </Heading>
            <p className="font-body text-foreground/80 text-lg">{tIt('description')}</p>
            <a href={`/${IT}`} className={LINK_CLASS}>
              {tIt('backHome')}
            </a>
          </div>

          <span className="bg-secondary block h-px w-10" aria-hidden="true" />

          <div lang={EN} className="flex flex-col items-start gap-5">
            <Heading level={2} visualSize="xl">
              {tEn('title')}
            </Heading>
            <p className="font-body text-foreground/80 text-lg">{tEn('description')}</p>
            <a href={`/${EN}`} className={LINK_CLASS}>
              {tEn('backHome')}
            </a>
          </div>
        </Container>
      </Section>
    </main>
  );

  return (
    /* `hankenGrotesk.variable` come in app/[locale]/layout.tsx: questa pagina
       ha un <html> tutto suo, quindi non eredita niente da lì — senza la classe
       i titoli della 404 uscirebbero in un carattere diverso da quelli del
       sito, che è il genere di scarto che si nota solo dopo il go-live. */
    <html
      lang={IT}
      className={hankenGrotesk.variable}
      data-variant="onda"
      data-logo="lockup"
      data-hero="attuale"
    >
      <body className="bg-background text-foreground font-body antialiased">
        <NextIntlClientProvider locale={IT} messages={clientMessages}>
          {isLive ? <SiteChrome locale={IT}>{content}</SiteChrome> : content}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
