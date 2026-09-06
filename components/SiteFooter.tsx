import type {ReactNode} from 'react';
import {Container} from '@repo/ui';

/*
 * Footer di 3No. Componente SERVER, presentazionale.
 *
 * ⚠️ È UN COMPONENTE D'APP, non quello condiviso. `SiteFooter` di @repo/ui resta
 * com'è e continua a servire Al Fogher, che è in produzione: là il footer è a
 * quattro colonne allineate a sinistra (marchio, contatti, naviga, seguici) e
 * deve restare così.
 *
 * QUI È TUTTO CENTRATO E IN RIGHE, non in colonne:
 *   marchio → voci di nav → indirizzo · telefono · orario → filetto → legale.
 * Il contenuto di 3No è poco — niente cantina, niente eventi, una pagina sola —
 * e quattro colonne di due voci l'una lasciavano tre quarti di footer vuoto.
 *
 * Le colonne portavano anche i loro titoli ("Contatti", "Naviga", "Seguici"):
 * senza colonne non hanno più niente da intestare, e sono cadute con loro.
 * Instagram non sparisce, si sposta: sta nella scheda COME dei Contatti, dove
 * è accanto al telefono invece che in fondo alla pagina da solo.
 */

/** Un link del footer (destinazione + etichetta localizzata). */
export interface FooterLink {
  href: string;
  label: ReactNode;
  /** Apri in nuova scheda (link esterni). */
  external?: boolean;
}

/*
 * Stessa classe per ogni link del footer, compresi quelli della riga legale e
 * il bottone "Preferenze cookie" (che replica queste classi in
 * CookiePreferencesButton): nella riga devono sembrare tutti la stessa cosa,
 * perché per chi legge lo sono. La differenza fra <a> e <button> è semantica.
 *
 * `text-background/85` e non `/80`: su `surface-dark` sono 9,4:1 contro 8,6:1 —
 * entrambi passano, ma questo footer ha righe più piccole di quello condiviso
 * (11-12px nella riga legale) e conviene partire con margine.
 */
export const FOOTER_LINK_CLASS =
  'font-body text-background/85 hover:text-background focus-visible:ring-accent focus-visible:ring-offset-surface-dark rounded-sm text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';

function FooterAnchor({link}: {link: FooterLink}) {
  return (
    <a
      href={link.href}
      className={FOOTER_LINK_CLASS}
      {...(link.external ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
    >
      {link.label}
    </a>
  );
}

export interface SiteFooterProps {
  /** Marchio (lockup). */
  brand: ReactNode;
  /** Voci di navigazione, in una riga sola. */
  nav?: readonly FooterLink[];
  /** Etichetta accessibile della riga di nav. */
  navLabel?: string;

  /** Indirizzo su una riga — es. 'Via …, Donnalucata (RG)'. */
  addressLine?: ReactNode;
  /** Telefono — {href: 'tel:…', label: display}. Reso solo se presente. */
  phone?: FooterLink;
  /** Email — resa solo se presente (in config non c'è ancora). */
  email?: FooterLink;
  /** Orario in forma breve — es. 'Tutti i giorni 17:30–01:00'. */
  hoursLine?: ReactNode;

  /**
   * Link legali (privacy, cookie policy). Arrivano già filtrati dall'app: qui
   * si rende quello che c'è, e finché le pagine non esistono l'elenco è vuoto e
   * la riga porta solo l'anagrafica e le preferenze cookie.
   */
  legal?: readonly ReactNode[];
  /**
   * Voce extra della riga legale, come slot invece che come link: serve al
   * bottone "Preferenze cookie", che esegue un'AZIONE nella pagina e non porta
   * da nessuna parte. Un `<a href="#">` mentirebbe agli screen reader.
   */
  legalExtra?: ReactNode;
  /**
   * Riga anagrafica (ragione sociale · P.IVA · sede legale) — TESTO, non link.
   * Ragione sociale e P.IVA sono obbligatorie per legge.
   */
  legalInfo?: ReactNode;
  /** Riga di copyright. */
  copyright: ReactNode;
}

export function SiteFooter({
  brand,
  nav,
  navLabel,
  addressLine,
  phone,
  email,
  hoursLine,
  legal,
  legalExtra,
  legalInfo,
  copyright
}: SiteFooterProps) {
  const hasNav = nav != null && nav.length > 0;
  const hasContact = addressLine != null || phone != null || email != null || hoursLine != null;
  const hasLegalRow = (legal != null && legal.length > 0) || legalExtra != null;

  return (
    <footer className="bg-surface-dark text-background">
      <Container width="xl" className="py-14 sm:py-20">
        <div className="flex flex-col items-center text-center">
          {brand}

          {hasNav ? (
            <nav aria-label={navLabel} className="mt-8">
              {/* Riga sola che va a capo da sé sugli schermi stretti: le voci
                  sono sei e a 375px non ci stanno in fila. `gap-x-6` tiene i
                  bersagli separati anche quando la riga si spezza. */}
              <ul className="flex list-none flex-wrap items-center justify-center gap-x-6 gap-y-3 p-0">
                {nav.map((link, index) => (
                  <li key={index}>
                    <FooterAnchor link={link} />
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          {/*
            Indirizzo, telefono e orario su UNA riga, separati da punti medi.
            I separatori sono `aria-hidden`: letti ad alta voce sarebbero
            "punto" fra un dato e l'altro. A capo su mobile, dove la riga
            intera non entra.
          */}
          {hasContact ? (
            <p className="font-body text-background/85 mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm leading-relaxed">
              {addressLine != null ? <span>{addressLine}</span> : null}
              {addressLine != null && (phone != null || email != null) ? (
                <span aria-hidden="true" className="text-background/40">
                  ·
                </span>
              ) : null}
              {phone != null ? <FooterAnchor link={phone} /> : null}
              {phone != null && email != null ? (
                <span aria-hidden="true" className="text-background/40">
                  ·
                </span>
              ) : null}
              {email != null ? <FooterAnchor link={email} /> : null}
              {hoursLine != null && (addressLine != null || phone != null || email != null) ? (
                <span aria-hidden="true" className="text-background/40">
                  ·
                </span>
              ) : null}
              {hoursLine != null ? <span>{hoursLine}</span> : null}
            </p>
          ) : null}
        </div>

        {/* Filetto, poi il legale. `/35` e non `/20`: MISURATO, /20 sta a
            1,87:1 e /35 a 3,14 — sopra i 3:1 di WCAG 1.4.11. Un separatore si
            può considerare decorativo, ma questo è l'unica cosa che divide il
            sito dai suoi obblighi di legge: se non si vede, non separa niente.
            (Nel footer condiviso è /15, ancora più tenue.) */}
        <div className="border-background/35 mt-12 border-t pt-6 sm:mt-16">
          <div className="flex flex-col items-center gap-3 text-center">
            {hasLegalRow ? (
              <ul className="flex list-none flex-wrap items-center justify-center gap-x-5 gap-y-2 p-0">
                {legal?.map((item, index) => <li key={index}>{item}</li>)}
                {legalExtra != null ? <li>{legalExtra}</li> : null}
              </ul>
            ) : null}

            {/* Anagrafica legale: obbligo di legge, quindi piccola ma LEGGIBILE.
                Nel footer condiviso è `text-background/40` a 11px — 3,1:1, sotto
                la soglia AA per un testo che deve poter essere letto. */}
            {legalInfo != null ? (
              <p className="font-body text-background/75 text-xs leading-relaxed">{legalInfo}</p>
            ) : null}

            <p className="font-body text-background/75 text-xs">{copyright}</p>
          </div>
        </div>
      </Container>
    </footer>
  );
}
