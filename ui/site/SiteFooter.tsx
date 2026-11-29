import type {ReactNode} from 'react';
import {Container} from '../Container';

/** Un link del footer (destinazione + etichetta localizzata). */
export interface FooterLink {
  href: string;
  label: ReactNode;
  /** Apri in nuova scheda (link esterni: social, mappa). */
  external?: boolean;
}

export interface SiteFooterProps {
  /** Nome del brand (lockup). */
  brandName: ReactNode;
  /** Riga sotto il nome — es. 'Piazza Armerina · 1992'. */
  brandLine?: ReactNode;
  /** Frase breve sotto il lockup. Opzionale. */
  tagline?: ReactNode;

  /** Titolo della colonna contatti. */
  contactTitle?: ReactNode;
  /** Righe indirizzo. Opzionali. */
  addressLines?: readonly ReactNode[];
  /** Telefono — {href: 'tel:…', label: display}. Reso solo se presente. */
  phone?: FooterLink;
  /** Email — reso solo se presente. */
  email?: FooterLink;

  /** Titolo della colonna navigazione. */
  navTitle?: ReactNode;
  /** Voci di navigazione. Opzionali. */
  nav?: readonly FooterLink[];

  /** Titolo della colonna social. */
  socialTitle?: ReactNode;
  /** Link social. Resi solo se presenti. */
  social?: readonly FooterLink[];

  /** Link legali (privacy, cookie…). Resi SOLO se presenti. */
  legal?: readonly FooterLink[];
  /**
   * Voce extra nella barra legale, come slot invece che come link: serve al
   * bottone "Preferenze cookie", che esegue un'AZIONE nella pagina e non porta
   * da nessuna parte. Un `<a href="#">` mentirebbe agli screen reader.
   * Resa in coda ai `legal`, con la stessa spaziatura.
   */
  legalExtra?: ReactNode;
  /**
   * Riga anagrafica legale (ragione sociale, P.IVA, sede legale) — TESTO, non
   * link. Ragione sociale e P.IVA sono obbligatorie per legge. Resa in piccolo
   * e attenuata in fondo al footer. Distinta dai `legal` (link a privacy/cookie).
   */
  legalInfo?: ReactNode;
  /** Riga di copyright — es. '© 2026 Al Fogher. Tutti i diritti riservati.'. */
  copyright: ReactNode;
}

function FooterColumnTitle({children}: {children: ReactNode}) {
  return (
    <h2 className="text-background/50 font-ui text-xs font-semibold uppercase tracking-[0.24em]">
      {children}
    </h2>
  );
}

const linkClass =
  'font-body text-background/80 hover:text-background focus-visible:ring-accent focus-visible:ring-offset-surface-dark rounded-sm text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2';

function FooterAnchor({link}: {link: FooterLink}) {
  return (
    <a
      href={link.href}
      className={linkClass}
      {...(link.external ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
    >
      {link.label}
    </a>
  );
}

/**
 * Footer del sito, a piè di pagina su fondo scuro (tema Focolare). Componente
 * SERVER, presentazionale e i18n-agnostico. Ogni blocco (contatti, nav, social,
 * legali) è reso SOLO se i relativi dati sono presenti: i campi mancanti — es.
 * i dati legali — si aggiungono in seguito senza toccare il componente.
 */
export function SiteFooter({
  brandName,
  brandLine,
  tagline,
  contactTitle,
  addressLines,
  phone,
  email,
  navTitle,
  nav,
  socialTitle,
  social,
  legal,
  legalExtra,
  legalInfo,
  copyright
}: SiteFooterProps) {
  const hasContact = (addressLines != null && addressLines.length > 0) || phone != null || email != null;
  const hasNav = nav != null && nav.length > 0;
  const hasSocial = social != null && social.length > 0;
  const hasLegal = (legal != null && legal.length > 0) || legalExtra != null;

  return (
    <footer className="bg-surface-dark text-background">
      <Container width="xl" className="py-14 sm:py-20">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <p className="font-display text-background text-3xl italic leading-none">{brandName}</p>
            {brandLine != null ? (
              <p className="text-background/60 font-ui mt-3 text-xs font-medium uppercase tracking-[0.24em]">
                {brandLine}
              </p>
            ) : null}
            {tagline != null ? (
              <p className="font-body text-background/70 mt-4 max-w-xs text-sm leading-relaxed">
                {tagline}
              </p>
            ) : null}
          </div>

          {/* Contatti */}
          {hasContact ? (
            <div>
              {contactTitle != null ? <FooterColumnTitle>{contactTitle}</FooterColumnTitle> : null}
              <div className="mt-4 space-y-3">
                {addressLines != null && addressLines.length > 0 ? (
                  <address className="font-body text-background/80 space-y-1 text-sm not-italic leading-relaxed">
                    {addressLines.map((line, index) => (
                      <p key={index}>{line}</p>
                    ))}
                  </address>
                ) : null}
                {phone != null ? (
                  <p>
                    <FooterAnchor link={phone} />
                  </p>
                ) : null}
                {email != null ? (
                  <p>
                    <FooterAnchor link={email} />
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* Navigazione */}
          {hasNav ? (
            <nav aria-label={typeof navTitle === 'string' ? navTitle : undefined}>
              {navTitle != null ? <FooterColumnTitle>{navTitle}</FooterColumnTitle> : null}
              <ul className="mt-4 space-y-2">
                {nav.map((link, index) => (
                  <li key={index}>
                    <FooterAnchor link={link} />
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          {/* Social */}
          {hasSocial ? (
            <div>
              {socialTitle != null ? <FooterColumnTitle>{socialTitle}</FooterColumnTitle> : null}
              <ul className="mt-4 space-y-2">
                {social.map((link, index) => (
                  <li key={index}>
                    <FooterAnchor link={link} />
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        {/* Barra inferiore: copyright + eventuali link legali. */}
        <div className="border-background/15 mt-12 flex flex-col gap-4 border-t pt-6 sm:mt-16 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-body text-background/60 text-xs">{copyright}</p>
          {hasLegal ? (
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {legal?.map((link, index) => (
                <li key={index}>
                  <FooterAnchor link={link} />
                </li>
              ))}
              {legalExtra != null ? <li>{legalExtra}</li> : null}
            </ul>
          ) : null}
        </div>

        {/* Anagrafica legale (ragione sociale · P.IVA · sede legale): obbligo di
            legge, resa piccola e attenuata in fondo a tutto. */}
        {legalInfo != null ? (
          <p className="font-body text-background/40 mt-6 text-[11px] leading-relaxed">
            {legalInfo}
          </p>
        ) : null}
      </Container>
    </footer>
  );
}
