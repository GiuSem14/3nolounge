'use client';

import {useId, useState, type ReactNode} from 'react';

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
  /**
   * Nome del pannello — 'La carta'. È ciò che resta del vecchio occhiello di
   * sezione: non intitola più una fascia (non ce n'è più una sua), ma dà un
   * nome alla carta che si apre. A schermo è una riga in cima al pannello;
   * per chi naviga con uno screen reader è l'etichetta della regione, via
   * `aria-labelledby` — senza, il pannello sarebbe una regione senza nome.
   */
  panelLabel: ReactNode;
  /** Rimando alla natura provvisoria (mostrato dentro il menù aperto). */
  provisional?: ReactNode;
  courses: readonly MenuRevealCourse[];
  openLabel: string;
  closeLabel: string;
}

/*
 * Menù DIETRO UN PULSANTE. Al click la carta si espande nella stessa pagina
 * (animazione morbida di altezza + fade, via CSS grid-rows: 0fr→1fr — niente JS
 * di misura, niente GSAP: è un componente pubblico e leggero). Il pulsante fa
 * toggle.
 *
 * ── COS'È CAMBIATO, E PERCHÉ NON È PIÙ UNA SEZIONE ─────────────────────────
 *
 * Era una fascia intera ("La carta", con <Section>, <Container>, occhiello e
 * titolo suoi) e stava lontana dalla presentazione. Ora è lo SLOT `disclosure`
 * di AboutSection: qui restano solo il pulsante e il pannello, cioè le uniche
 * due cose che hanno bisogno di stato e quindi di essere client. La cornice —
 * sezione, gabbia, marchio, titolo — la mette la sezione che lo ospita, che è
 * server.
 *
 * Il pulsante è quindi l'UNICO invito all'azione di quella fascia, e non è un
 * link: non manda da nessuna parte, apre la carta dov'è. Da lì viene il senso
 * dell'unione — dopo le foto si vuole il menù, e il menù è lì sotto.
 *
 * Contenuto: la carta segnaposto provvisoria (prezzi '—'), la stessa di prima.
 */
export function MenuReveal({
  panelLabel,
  provisional,
  courses,
  openLabel,
  closeLabel
}: MenuRevealProps) {
  const [open, setOpen] = useState(false);
  /*
   * Gli id delle intestazioni arrivavano dall'`id` della sezione, che questo
   * componente non riceve più. `useId` li rende univoci comunque, e stabili
   * fra server e client (è la garanzia che React dà su questo hook).
   */
  const baseId = useId();
  const panelId = `${baseId}-panel`;
  const labelId = `${baseId}-label`;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className="bg-primary text-primary-foreground font-ui hover:bg-primary/90 focus-visible:ring-primary focus-visible:ring-offset-background inline-flex min-h-[52px] items-center justify-center rounded-full px-8 text-[13px] font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
      >
        {open ? closeLabel : openLabel}
      </button>

      {/* Rivelazione morbida: grid-rows 0fr→1fr anima l'altezza fino ad auto,
          con l'interno in overflow-hidden; opacità in dissolvenza. */}
      <div
        id={panelId}
        role="region"
        aria-labelledby={labelId}
        className={`grid transition-all duration-500 ease-out ${
          open ? 'mt-14 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          {/* `max-w-2xl`: la sezione che ospita ha una gabbia più larga dei
              paragrafi, e un menù largo quanto quella si legge male — le righe
              nome/prezzo diventerebbero filetti lunghissimi. Questa è la stessa
              larghezza dei paragrafi qui sopra. */}
          <div
            className="mx-auto flex max-w-2xl flex-col gap-14 sm:gap-16"
            aria-hidden={!open}
          >
            <p
              id={labelId}
              className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm"
            >
              {panelLabel}
            </p>

            {courses.map((course) => (
              <section key={course.id} aria-labelledby={`${baseId}-${course.id}`}>
                <div className="text-center">
                  <h3
                    id={`${baseId}-${course.id}`}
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
    </>
  );
}
