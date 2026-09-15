import type {ReactNode} from 'react';
import {Container, Heading, Section} from '@repo/ui';

/**
 * Impaginazione delle pagine legali di 3No (informativa privacy, cookie policy).
 *
 * Componente SERVER e senza dati propri: riceve una struttura già risolta
 * dall'i18n. Le due pagine differiscono solo per il namespace dei testi, quindi
 * l'impaginazione sta qui una volta sola e non possono divergere.
 *
 * ── PERCHÉ UNA COPIA E NON IL COMPONENTE DI AL FOGHER ───────────────────────
 *
 * Perché è la regola di questo repo: quando un componente serve a un'app sola
 * vive nell'app (sala, cocktail, recensioni, contatti, footer hanno preso tutti
 * questa strada). Spostarlo in @repo/ui vorrebbe dire toccare il pacchetto che
 * Al Fogher usa IN PRODUZIONE per aggiungere un lettore, e i due file — pur
 * partendo uguali — divergeranno appena una delle due identità chiederà un
 * ritmo tipografico diverso.
 *
 * Differenze già presenti rispetto a quello di Al Fogher, e sono la ragione per
 * cui condividerlo sarebbe stato scomodo subito:
 *  - `scroll-mt-20` sulle sezioni: 3No ha l'header fisso alto 80px e i titoli
 *    delle sezioni sono bersagli di ancore, non solo testo;
 *  - `text-foreground/70` invece di `text-muted` per la riga della data. Il
 *    token `muted` di 3No su fondo chiaro fa 4,07:1, sotto i 4,5 richiesti al
 *    testo piccolo — già misurato quando toccò alle note della carta.
 *
 * Gerarchia: h1 il titolo della pagina, h2 ogni sezione. Nient'altro, così non
 * si aprono salti di livello a seconda di quanti paragrafi ha una sezione.
 */

export interface LegalLink {
  label: string;
  href: string;
}

export interface LegalSection {
  heading: string;
  /** Paragrafi della sezione. */
  paragraphs?: readonly string[];
  /** Elenco puntato (diritti, campi del modulo, cookie, …). */
  list?: readonly string[];
  /** Rimandi esterni (informative di terzi, Garante). Sempre in nuova scheda. */
  links?: readonly LegalLink[];
}

export interface LegalPageProps {
  title: string;
  /**
   * Riga "Ultimo aggiornamento: …". Obbligatoria di fatto: un'informativa senza
   * data non si può datare, e sapere DA QUANDO vale un testo è metà del suo
   * senso.
   */
  updated: string;
  intro?: string;
  sections: readonly LegalSection[];
  /**
   * Slot in fondo alla pagina. Serve alla cookie policy, che deve offrire il
   * modo di revocare il consenso e non solo raccontarlo: il pannello è un
   * componente client, e questa pagina resta server.
   */
  afterSections?: ReactNode;
}

const linkClass =
  'text-primary hover:text-primary/80 focus-visible:ring-accent focus-visible:ring-offset-background rounded-sm font-medium underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-offset-2';

export function LegalPage({title, updated, intro, sections, afterSections}: LegalPageProps) {
  return (
    /*
     * `pt-20` = altezza dell'header fisso. Su 3No queste sono le PRIME pagine
     * interne senza hero a tutto schermo: l'header qui è solido (vedi il check
     * `isHome` in components/header/Header.tsx), quindi il contenuto va spinto
     * sotto di lui o ci finisce dietro.
     */
    <main className="pt-20">
      <Section spacing="lg">
        {/* width="sm": misura di lettura stretta. Un'informativa su righe larghe
            non la legge nessuno, e questa deve essere leggibile per davvero,
            non solo presente. */}
        <Container width="sm">
          <Heading level={1} visualSize="xl">
            {title}
          </Heading>
          <p className="font-ui text-foreground/70 mt-4 text-sm">{updated}</p>
          {intro ? (
            <p className="font-body text-foreground/85 mt-8 text-lg leading-relaxed">{intro}</p>
          ) : null}

          <div className="mt-12 flex flex-col gap-10">
            {sections.map((section, index) => (
              <section key={index} className="scroll-mt-24">
                <Heading level={2} visualSize="md" className="text-foreground">
                  {section.heading}
                </Heading>

                {section.paragraphs?.map((paragraph, i) => (
                  <p
                    key={i}
                    className="font-body text-foreground/85 mt-4 text-base leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}

                {section.list != null && section.list.length > 0 ? (
                  <ul className="mt-4 flex list-none flex-col gap-2 p-0">
                    {section.list.map((item, i) => (
                      <li
                        key={i}
                        /* Filetto a sinistra in `primary/70` e non nel
                           `secondary/40` di Al Fogher: il secondary di 3No è
                           un sabbia chiaro che su questo fondo fa 1,18:1 —
                           misurato — cioè non si vede. Non è un requisito
                           WCAG (l'elenco si legge benissimo senza), ma un
                           filetto invisibile è decorazione che non decora. */
                        className="font-body text-foreground/85 border-primary/70 border-l-2 pl-4 text-base leading-relaxed"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {section.links != null && section.links.length > 0 ? (
                  <ul className="mt-4 flex list-none flex-col gap-1.5 p-0">
                    {section.links.map((link, i) => (
                      <li key={i} className="font-body text-base">
                        <a
                          href={link.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={linkClass}
                        >
                          {link.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          {afterSections != null ? <div className="mt-12">{afterSections}</div> : null}
        </Container>
      </Section>
    </main>
  );
}
