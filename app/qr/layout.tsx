import type {ReactNode} from 'react';
import {hankenGrotesk} from '@/lib/fonts';
import './qr.css';

/*
 * Root layout DEDICATO della /qr. La pagina vive fuori dall'albero [locale]
 * (niente i18n, niente prefisso di lingua) ed è auto-contenuta: fornisce qui
 * i propri <html>/<body> e il proprio stile (qr.css), senza ereditare né i
 * token del sito né il sistema multi-tema.
 */
export default function QrLayout({children}: {children: ReactNode}) {
  return (
    /* Il font SÌ, anche se tutto il resto della /qr è indipendente dal sito:
       qr.css dichiara `--font-display: Hanken Grotesk` come globals.css, e il
       wordmark "3No" in cima alla pagina è proprio quel carattere. È lo stesso
       modulo, quindi è lo stesso file scaricato, non un secondo. */
    <html lang="it" className={hankenGrotesk.variable}>
      <body className="bg-qr-bg text-qr-fg min-h-dvh antialiased">{children}</body>
    </html>
  );
}
