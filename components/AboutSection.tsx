import type {ReactNode} from 'react';
import {Container, Heading, Section} from '@repo/ui';

export interface AboutSectionProps {
  /** id ancora della sezione. */
  id: string;
  /** Marchio 3No piccolo e centrato in cima (slot: l'app passa l'<Image>). */
  logo: ReactNode;
  /** Occhiello azzurro (primary) — es. 'Ristorante di pesce — Donnalucata'. */
  eyebrow: ReactNode;
  /** Titolo azzurro (primary) — es. 'Il mare, in tavola'. */
  title: ReactNode;
  /** Paragrafi introduttivi, in ordine di lettura. */
  paragraphs: readonly ReactNode[];
  /** CTA di prenotazione: destinazione (ancora) + etichetta localizzata. */
  cta: {href: string; label: ReactNode};
}

/*
 * "Chi siamo": presentazione centrata subito sotto l'hero, su fondo chiaro
 * (il `background` del body — stesso colore dell'onda che chiude l'hero, così la
 * transizione è continua). Marchio piccolo, occhiello e titolo azzurri (primary,
 * ottimo contrasto sul bianco), poche righe e un CTA.
 *
 * Componente app-local (3No-specifico) e presentazionale: testi e logo arrivano
 * come props, il join config+i18n resta in HomeContent.
 *
 * NB tipografia: il titolo usa `font-display` (Hanken Grotesk, il carattere dei
 * titoli di 3No), non un serif — 3No ha un'identità grottesca/pulita, non
 * serif. Se si vuole un vero serif editoriale qui, va introdotto un font
 * dedicato via next/font e applicato coerentemente alle altre sezioni.
 */
export function AboutSection({id, logo, eyebrow, title, paragraphs, cta}: AboutSectionProps) {
  const headingId = `${id}-title`;

  return (
    <Section
      id={id}
      spacing="lg"
      aria-labelledby={headingId}
      /* Sezione volutamente più BASSA delle altre (~20-25% di padding verticale
         in meno rispetto a `lg`): è una presentazione breve, non deve occupare
         quanto le sezioni piene. Le classi py-* vincono su quelle di `lg` via
         twMerge (cn in Section). */
      className="scroll-mt-20 py-20 sm:py-28"
    >
      <Container width="md" className="flex flex-col items-center text-center">
        {/* Marchio piccolo, centrato. */}
        <div className="mb-8">{logo}</div>

        <p className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm">
          {eyebrow}
        </p>

        <Heading
          id={headingId}
          level={2}
          className="text-primary font-display mt-5 text-[clamp(30px,5vw,48px)] font-medium leading-tight"
        >
          {title}
        </Heading>

        <span className="bg-secondary mt-6 block h-px w-16" aria-hidden="true" />

        <div className="mt-7 max-w-2xl space-y-5">
          {paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className={
                index === 0
                  ? 'font-body text-foreground/85 text-lg leading-relaxed sm:text-xl'
                  : 'font-body text-foreground/85 text-base leading-relaxed sm:text-lg'
              }
            >
              {paragraph}
            </p>
          ))}
        </div>

        <a
          href={cta.href}
          className="bg-primary text-primary-foreground font-ui hover:bg-primary/90 focus-visible:ring-primary focus-visible:ring-offset-background mt-10 inline-flex min-h-[52px] items-center justify-center rounded-full px-8 text-[13px] font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
        >
          {cta.label}
        </a>
      </Container>
    </Section>
  );
}
