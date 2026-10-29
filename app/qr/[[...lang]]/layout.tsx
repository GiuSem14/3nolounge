import type {ReactNode} from 'react';
import {hankenGrotesk} from '@/lib/fonts';
import {SiteAnalytics} from '@repo/ui/client';
import {DEFAULT_QR_LANG, isQrLang} from '@/lib/qr-lang';
import '../qr.css';

/*
 * Root layout DEDICATO della /qr. La pagina vive fuori dall'albero [locale]
 * (niente next-intl a runtime, niente prefisso di lingua nel senso del sito) ed
 * è auto-contenuta: fornisce qui i propri <html>/<body> e il proprio stile
 * (qr.css), senza ereditare né i token del sito né il sistema multi-tema.
 *
 * ── PERCHÉ IL SEGMENTO OPZIONALE [[...lang]] ────────────────────────────────
 *
 * Da quando la pagina è bilingue servono due URL, `/qr` (italiano, quello
 * STAMPATO SUI QR DEI TAVOLI, che non cambia) e `/qr/en`. `<html lang>` però lo
 * può dichiarare solo un root layout, e un layout riceve i `params` del PROPRIO
 * segmento: mettendo le due lingue in due cartelle sorelle (`/qr` e `/qr/en`)
 * questo file resterebbe uno solo, sopra entrambe, costretto a un `lang` fisso —
 * cioè a dichiarare "italiano" su una pagina inglese.
 *
 * Con il segmento opzionale le due rotte sono lo stesso segmento, e la lingua
 * arriva qui come parametro. Una pagina sola, un layout solo, `lang` vero in
 * entrambe le lingue.
 */
export default async function QrLayout({
  children,
  params
}: {
  children: ReactNode;
  params: Promise<{lang?: string[]}>;
}) {
  const {lang} = await params;
  /*
   * `lang` è `undefined` su /qr e `['en']` su /qr/en. Il ripiego sulla lingua
   * predefinita non è difensivo per abitudine: le rotte valide sono fissate da
   * `generateStaticParams` + `dynamicParams = false` nella pagina, e qualunque
   * altra cosa è già 404 prima di arrivare qui.
   */
  const code = lang?.[0];
  const htmlLang = code != null && isQrLang(code) ? code : DEFAULT_QR_LANG;

  return (
    /* Il font SÌ, anche se tutto il resto della /qr è indipendente dal sito:
       qr.css dichiara `--font-display: Hanken Grotesk` come globals.css, e il
       wordmark "3No" in cima alla pagina è proprio quel carattere. È lo stesso
       modulo, quindi è lo stesso file scaricato, non un secondo. */
    <html lang={htmlLang} className={hankenGrotesk.variable}>
      <body className="bg-qr-bg text-qr-fg min-h-dvh antialiased">
        {children}
        {/* Anche qui: la /qr è quella dei tavoli, e i suoi click (Prenota,
            Chiama, Instagram…) sono i più interessanti da contare. */}
        <SiteAnalytics />
      </body>
    </html>
  );
}
