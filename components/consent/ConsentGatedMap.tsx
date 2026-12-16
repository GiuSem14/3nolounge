'use client';

import {useTranslations} from 'next-intl';
import {useConsent} from './ConsentProvider';

/**
 * La mappa di Google, subordinata al consenso.
 *
 * Il requisito è preciso e non è "nascondere l'iframe": **l'iframe non deve
 * esistere nel DOM** finché l'utente non ha acconsentito. Un iframe nascosto
 * con `display:none` carica lo stesso, e Google scrive lo stesso i suoi cookie.
 *
 * Come è garantito qui:
 * - al primo render (server e client) `ready` è false → esce il segnaposto,
 *   quindi nell'HTML servito l'iframe non c'è mai;
 * - dopo l'idratazione l'iframe compare solo se `consent === 'accepted'`;
 * - chi rifiuta, o chi non sceglie, resta sul segnaposto — che non è una pagina
 *   vuota: spiega perché la mappa non c'è, ha un bottone per caricarla, e sotto
 *   il link "Come arrivare" della sezione Contatti continua a funzionare
 *   (è un <a> verso Google Maps: nessuna risorsa caricata finché non ci clicchi).
 */
export function ConsentGatedMap({embedUrl, title}: {embedUrl: string; title: string}) {
  const t = useTranslations('Consent.map');
  const {consent, ready, decide} = useConsent();

  if (ready && consent === 'accepted') {
    return (
      <iframe
        src={embedUrl}
        title={title}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
        className="absolute inset-0 h-full w-full border-0"
      />
    );
  }

  return (
    <div className="bg-secondary/8 absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 py-8 text-center">
      <svg
        width="32"
        height="32"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="text-secondary"
      >
        <path d="M12 21s7-5.7 7-11a7 7 0 1 0-14 0c0 5.3 7 11 7 11z" />
        <circle cx="12" cy="10" r="2.5" />
      </svg>
      <p className="font-body text-foreground/80 max-w-sm text-sm leading-relaxed">{t('blocked')}</p>
      {/* `text-foreground` e non `text-primary`: sulla fascia teal `primary` è la
          sabbia, che sul fondo di questo riquadro (teal + `secondary/8`) misura
          4,14:1, sotto i 4,5:1 di WCAG AA. Il bordo resta sabbia (soglia 3:1). */}
      <button
        type="button"
        onClick={() => decide('accepted')}
        className="font-ui border-primary text-foreground hover:bg-primary hover:text-primary-foreground focus-visible:ring-accent focus-visible:ring-offset-background inline-flex min-h-[48px] items-center justify-center rounded-full border px-6 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-offset-2"
      >
        {t('load')}
      </button>
    </div>
  );
}
