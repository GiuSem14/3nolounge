import type {ReactNode} from 'react';
import './qr.css';

/*
 * Root layout DEDICATO della /qr. La pagina vive fuori dall'albero [locale]
 * (niente i18n, niente prefisso di lingua) ed è auto-contenuta: fornisce qui
 * i propri <html>/<body> e il proprio stile (qr.css), senza ereditare né i
 * token del sito né il sistema multi-tema.
 */
export default function QrLayout({children}: {children: ReactNode}) {
  return (
    <html lang="it">
      <body className="bg-qr-bg text-qr-fg min-h-dvh antialiased">{children}</body>
    </html>
  );
}
