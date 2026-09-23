'use client';

import {useRouter} from 'next/navigation';
import {useEffect} from 'react';
import {DEFAULT_QR_LANG, isQrLang, QR_LANG_COOKIE, type QrLang, qrPath} from '@/lib/qr-lang';

/*
 * Auto-rilevamento della lingua, SOLO sulla /qr italiana.
 *
 * Chi inquadra il QR al tavolo non ha modo di sapere che esiste una versione
 * inglese finché non apre il selettore. Questo componente guarda la lingua del
 * browser e, se non è italiano, porta chi legge sulla versione inglese.
 *
 * ── LE TRE REGOLE ───────────────────────────────────────────────────────────
 *
 *  1. IL COOKIE VINCE SEMPRE SUL BROWSER. Se `NEXT_LOCALE` c'è, comanda lui: è
 *     la lingua in cui chi legge sta già vedendo questo sito, e vale più della
 *     lingua del suo sistema operativo. Attenzione a cosa contiene davvero: lo
 *     scrive lo switcher (QrLangSwitcher) ma anche il middleware del sito, da
 *     sé, a chi apre una pagina in una lingua diversa da quella del browser —
 *     il dettaglio, verificato, sta su `QR_LANG_COOKIE` in lib/qr-lang.ts.
 *     QUESTO componente non lo scrive MAI: legge e basta. Un passaggio
 *     automatico non è una scelta di nessuno, e registrarlo come tale
 *     impedirebbe al controllo di rifarsi la domanda alla visita dopo;
 *  2. NIENTE RIMBALZO. Gira solo sulla pagina in lingua predefinita, e solo per
 *     mandare altrove: la versione inglese non monta questo componente e non
 *     può rispedire indietro. Nessun ciclo possibile, in nessun ordine;
 *  3. `replace` E NON `push`. La pagina italiana non deve restare nella
 *     cronologia: col `push`, «Indietro» tornerebbe su /qr, che rimanderebbe
 *     subito su /qr/en — e il tasto Indietro non funzionerebbe più.
 *
 * ⚠️ IL LAMPO DI CONTENUTO ITALIANO NON È ELIMINABILE COSÌ. Il controllo gira
 * dopo l'idratazione, quindi chi ha il browser in inglese vede per un istante la
 * pagina italiana. È il prezzo di farlo con `router.replace` invece che con uno
 * script inline nel `<head>`: quello partirebbe prima della prima pittura, ma
 * sarebbe codice non idratato scritto a mano dentro il layout. Se il lampo dà
 * fastidio più di quanto valga la pulizia, quella è la strada — e va misurata
 * su un telefono vero, non in locale.
 *
 * Non rende NIENTE: è solo l'effetto. Sta in un componente e non nella pagina
 * perché la pagina è un server component.
 */
export function QrAutoLang() {
  const router = useRouter();

  useEffect(() => {
    const chosen = readLangCookie();
    // Nessun cookie → decide il browser. `navigator.language` è la
    // lingua dell'interfaccia, che è il segnale migliore che abbiamo lato
    // client (l'header Accept-Language non arriva fin qui: la pagina è statica).
    const wanted: QrLang | null =
      chosen ?? (navigator.language.toLowerCase().startsWith('it') ? 'it' : 'en');
    if (wanted === DEFAULT_QR_LANG) return;
    router.replace(qrPath(wanted));
  }, [router]);

  return null;
}

/** Valore del cookie di scelta, se c'è ed è una lingua che la /qr conosce. */
function readLangCookie(): QrLang | null {
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${QR_LANG_COOKIE}=([^;]*)`));
  const value = match?.[1];
  if (value == null) return null;
  const decoded = decodeURIComponent(value);
  return isQrLang(decoded) ? decoded : null;
}
