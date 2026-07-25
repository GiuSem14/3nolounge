'use client';

import {useId, useState, type ReactNode} from 'react';
import {Container, Heading, Section} from '@repo/ui';

/** Un piatto già pronto al rendering (nome + prezzo, qui '—'). */
export interface MenuRevealDish {
  id: string;
  name: ReactNode;
  price: ReactNode;
}
/** Una portata già pronta al rendering. */
export interface MenuRevealCourse {
  id: string;
  label: ReactNode;
  dishes: readonly MenuRevealDish[];
}

export interface MenuRevealProps {
  id: string;
  eyebrow: ReactNode;
  title: ReactNode;
  /** Nota in evidenza (es. cambia ogni giorno col pescato). */
  note?: ReactNode;
  /** Rimando alla natura provvisoria (mostrato dentro il menù aperto). */
  provisional?: ReactNode;
  courses: readonly MenuRevealCourse[];
  openLabel: string;
  closeLabel: string;
}

/*
 * Menù DIETRO UN PULSANTE: la fascia mostra occhiello, titolo, nota e un bottone
 * "Vedi il menu". Al click il menù si espande nella stessa pagina (animazione
 * morbida di altezza + fade, via CSS grid-rows: 0fr→1fr — niente JS di misura,
 * niente GSAP: è un componente pubblico e leggero). Il bottone fa toggle.
 *
 * Contenuto: la carta segnaposto provvisoria (prezzi '—'), la stessa di prima —
 * qui solo nascosta finché non si apre.
 */
export function MenuReveal({
  id,
  eyebrow,
  title,
  note,
  provisional,
  courses,
  openLabel,
  closeLabel
}: MenuRevealProps) {
  const [open, setOpen] = useState(false);
  const headingId = `${id}-title`;
  const panelId = useId();

  return (
    <Section id={id} spacing="lg" aria-labelledby={headingId} className="scroll-mt-20">
      <Container width="sm">
        <div className="text-center">
          <p className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm">
            {eyebrow}
          </p>
          <Heading id={headingId} level={2} className="text-foreground mt-5 font-medium">
            {title}
          </Heading>
          <span className="bg-secondary mx-auto mt-6 block h-px w-16" aria-hidden="true" />
          {note != null ? (
            <p className="font-body text-foreground/85 mx-auto mt-6 max-w-md text-lg leading-relaxed">
              {note}
            </p>
          ) : null}

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls={panelId}
            className="bg-primary text-primary-foreground font-ui hover:bg-primary/90 focus-visible:ring-primary focus-visible:ring-offset-background mt-8 inline-flex min-h-[52px] items-center justify-center rounded-full px-8 text-[13px] font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          >
            {open ? closeLabel : openLabel}
          </button>
        </div>

        {/* Rivelazione morbida: grid-rows 0fr→1fr anima l'altezza fino ad auto,
            con l'interno in overflow-hidden; opacità in dissolvenza. */}
        <div
          id={panelId}
          className={`grid transition-all duration-500 ease-out ${
            open ? 'mt-14 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
          }`}
        >
          <div className="overflow-hidden">
            <div className="flex flex-col gap-14 sm:gap-16" aria-hidden={!open}>
              {courses.map((course) => (
                <section key={course.id} aria-labelledby={`${id}-${course.id}`}>
                  <div className="text-center">
                    <h3
                      id={`${id}-${course.id}`}
                      className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm"
                    >
                      {course.label}
                    </h3>
                    <span className="bg-secondary mx-auto mt-4 block h-px w-10" aria-hidden="true" />
                  </div>
                  <ul className="mt-8 flex list-none flex-col gap-7 p-0">
                    {course.dishes.map((dish) => (
                      <li key={dish.id}>
                        <div className="flex items-baseline gap-3">
                          <h4 className="font-display text-foreground text-xl font-medium leading-tight">
                            {dish.name}
                          </h4>
                          <span
                            className="border-border mb-1 min-w-6 flex-1 border-b border-dotted"
                            aria-hidden="true"
                          />
                          <span className="font-ui text-foreground shrink-0 text-sm font-medium tabular-nums">
                            {dish.price}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}

              {provisional != null ? (
                <p className="font-body text-muted mx-auto max-w-md text-center text-sm italic leading-relaxed">
                  {provisional}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
