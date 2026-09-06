'use client';

import {useId, useState, type ReactNode} from 'react';

/** Una voce già pronta al rendering (nome + prezzo). */
export interface MenuRevealDish {
  id: string;
  name: ReactNode;
  price: ReactNode;
}
/** Un gruppo di voci già pronto al rendering (una portata, una famiglia…). */
export interface MenuRevealCourse {
  id: string;
  /**
   * Intestazione del gruppo. OPZIONALE: senza, il gruppo si rende come elenco
   * nudo, senza titolo né filetto. Serve a chi ha un elenco solo e nessun
   * raggruppamento vero — la carta cocktail, finché i gruppi non li dà il
   * cliente (vedi lib/cocktail-menu.ts). Un'intestazione inventata lì sopra
   * darebbe un nome a una categoria che non esiste.
   */
  label?: ReactNode;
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
  /**
   * Fine-stampa in fondo al pannello. Si chiamava `provisional` quando l'unico
   * uso era la bozza della carta cibo; oggi la carta cocktail ci mette la nota
   * sugli allergeni, che provvisoria non è — un obbligo di legge sotto un nome
   * che dice "temporaneo" è un invito a cancellarlo.
   */
  footnote?: ReactNode;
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
 * ── DUE CARTE, UN COMPONENTE ───────────────────────────────────────────────
 *
 * Lo usano la presentazione (carta CIBO: bozza segnaposto, prezzi '—') e la
 * sezione Cocktail (carta COCKTAIL: nomi e prezzi reali, un gruppo unico senza
 * intestazione). Non c'è niente di specifico del cibo qui dentro: riceve
 * gruppi, voci, prezzi ed etichette già pronti, e la fascia in cui sta gli dà
 * i colori. Il nome è rimasto quello del primo uso.
 */
export function MenuReveal({
  panelLabel,
  footnote,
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
        /* `w-full`: il pannello sta in contenitori `items-center` (qui e nella
           sezione Cocktail), dove senza si stringerebbe sul contenuto invece di
           prendere la colonna. Il pulsante sopra resta `inline-flex`, quindi
           continua a centrarsi da sé. */
        className={`grid w-full transition-all duration-500 ease-out ${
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
              /* `aria-labelledby` SOLO se il gruppo ha un'intestazione:
                 puntare a un id che non viene reso lascerebbe la regione senza
                 nome accessibile invece che senza etichetta, che è peggio. */
              <section
                key={course.id}
                {...(course.label != null ? {'aria-labelledby': `${baseId}-${course.id}`} : {})}
              >
                {course.label != null ? (
                  <div className="text-center">
                    <h3
                      id={`${baseId}-${course.id}`}
                      className="text-primary font-ui text-xs font-semibold uppercase tracking-[0.28em] sm:text-sm"
                    >
                      {course.label}
                    </h3>
                    <span className="bg-secondary mx-auto mt-4 block h-px w-10" aria-hidden="true" />
                  </div>
                ) : null}
                <ul
                  className={`flex list-none flex-col gap-7 p-0 ${course.label != null ? 'mt-8' : ''}`}
                >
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

            {/*
              `text-foreground/75` e non `text-muted`: MISURATO, il muted di
              pagina (#6b7d83 su #f7f9fa) sta a 4,07:1, sotto i 4,5:1 che AA
              chiede a un testo di 14px. Qui sotto ci finisce la nota sugli
              allergeni, che è un obbligo di legge: scriverla in un grigio che
              non si legge è il modo di rispettarlo solo sulla carta. Ora 6,53.
              (Il token globale resta com'è: cambiarlo tocca tutta l'app ed è
              una decisione di sistema, non di questo pannello.)
            */}
            {footnote != null ? (
              <p className="font-body text-foreground/75 mx-auto max-w-md text-center text-sm italic leading-relaxed">
                {footnote}
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
