'use client';

import {useId, useRef, useState, type ReactNode} from 'react';

/** Una voce già pronta al rendering (nome + prezzo). */
export interface MenuRevealDish {
  id: string;
  name: ReactNode;
  price: ReactNode;
  /**
   * SECONDO prezzo della riga, a destra del primo. OPZIONALE, e dove manca la
   * riga non cambia di un pixel: il nodo non viene reso affatto, non viene reso
   * vuoto.
   *
   * Esiste per la carta dei VINI, dove una bottiglia ha due prezzi — bottiglia
   * e calice — e non è una forzatura: sono due modi di comprare la stessa cosa.
   * Cibo e cocktail non lo passano e restano com'erano. Chi non si serve al
   * calice (il Pinot Nero di Franz Haas) semplicemente non ce l'ha: assenza,
   * non riga vuota.
   */
  secondaryPrice?: ReactNode;
  /**
   * Intestazione del sotto-gruppo a cui la voce appartiene — per i vini è il
   * PRODUTTORE. Resa una sola volta, sopra la prima voce del gruppo, e poi solo
   * quando cambia.
   *
   * È un terzo livello dentro l'elenco e non una nuova nidificazione di
   * proposito: `dishes` resta piatto, l'ordine è quello dell'array, e chi non
   * ne ha bisogno (cibo, cocktail) non passa niente e non vede niente.
   */
  groupLabel?: ReactNode;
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

export interface MenuRevealPanel {
  /**
   * Nome del pannello — 'La carta'. È ciò che resta del vecchio occhiello di
   * sezione: non intitola più una fascia (non ce n'è più una sua), ma dà un
   * nome alla carta che si apre. A schermo è una riga in cima al pannello;
   * per chi naviga con uno screen reader è l'etichetta della regione, via
   * `aria-labelledby` — senza, il pannello sarebbe una regione senza nome.
   */
  panelLabel: ReactNode;
  /**
   * Fine-stampa in fondo al pannello, una riga per nota.
   *
   * Si chiamava `provisional` ed era UNA sola, quando l'unico uso era la bozza
   * della carta cibo; poi è diventata `footnote` perché la carta cocktail ci
   * mette la nota sugli allergeni, che provvisoria non è. Ora è un ELENCO
   * perché la carta cibo di note ne ha quattro — sconto albergo, variabilità,
   * allergeni, congelamento rapido — e infilarle in un nodo solo avrebbe
   * voluto dire annidare <p> dentro <p>, che non è HTML valido.
   *
   * Con una nota sola il risultato è identico a prima: stesso <p>, stesse
   * classi. È la stessa forma dei `footnotes` di `MenuList` in @repo/ui, che
   * la carta di Al Fogher usa già così.
   */
  footnotes?: readonly ReactNode[];
  courses: readonly MenuRevealCourse[];
  openLabel: string;
  closeLabel: string;
  /** Chiave stabile del pannello: `key` di React fra i pulsanti e i pannelli. */
  id: string;
  /**
   * Superficie del pannello. Assente = eredita il fondo della fascia che lo
   * ospita, ed è il caso di cibo e vini: stanno già sul teal della fascia di
   * presentazione e non devono cambiare di una riga.
   *
   * `'dark'` dipinge il pannello di `--color-sea` e rimappa i token di colore
   * al suo interno, come fanno le fasce scure. Serve alla carta COCKTAIL, che
   * sta su una sezione CHIARA: senza, sarebbe l'unica delle tre carte su fondo
   * chiaro.
   *
   * ⚠️ LO SCOPE È IL PANNELLO, NON LA SEZIONE, e non è un dettaglio. Una
   * banda scura attorno all'intera sezione prenderebbe dentro anche il
   * PULSANTE, e la mappatura delle fasce gira `--color-primary` sulla sabbia:
   * il pulsante diventerebbe color sabbia invece che teal. E prenderebbe
   * dentro il CAROSELLO dei ritratti del barman, che colora le sue frecce con
   * `text-background` — il caso che globals.css documenta come trappola
   * (misurato a suo tempo: 1,39:1, frecce invisibili). Restando sul pannello,
   * né l'uno né l'altro vengono toccati.
   */
  surface?: 'dark';
}

export interface MenuRevealProps {
  /**
   * Le carte dietro ai pulsanti. Una per pannello, nell'ordine in cui i
   * pulsanti compaiono.
   *
   * ── PERCHÉ UN ELENCO E NON UN COMPONENTE PER CARTA ─────────────────────────
   *
   * Perché i PULSANTI vanno affiancati e i PANNELLI vanno sotto entrambi.
   * Montando due componenti separati verrebbe pulsante-pannello-pulsante-
   * pannello, col secondo pulsante spinto in fondo dal primo pannello aperto.
   * Tenendoli insieme, i pulsanti stanno su una riga e i pannelli sotto.
   *
   * È anche l'unico modo perché siano MUTUAMENTE ESCLUSIVI: due componenti
   * separati non saprebbero l'uno dell'altro, e per chiudere il primo quando
   * si apre il secondo servirebbe uno stato sollevato fuori da entrambi —
   * cioè questo, scritto in un posto peggiore.
   *
   * Con UN pannello solo il risultato è identico a com'era prima (la sezione
   * Cocktail lo usa così): un pulsante, il suo pannello sotto.
   */
  panels: readonly MenuRevealPanel[];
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
export function MenuReveal({panels}: MenuRevealProps) {
  /*
   * UN SOLO PANNELLO APERTO PER VOLTA. Lo stato è l'id di quello aperto, o
   * `null`: non un flag per pannello. La forma del dato è la regola — con due
   * booleani indipendenti "aperti insieme" sarebbe sempre uno stato possibile,
   * da escludere a mano a ogni click; con un id solo non è rappresentabile.
   *
   * Prima erano indipendenti e restavano aperti entrambi, con i vini in coda al
   * cibo: due documenti lunghi uno sotto l'altro, e il secondo che cominciava
   * dopo quindici piatti.
   */
  const [openId, setOpenId] = useState<string | null>(null);
  /*
   * Gli id delle intestazioni arrivavano dall'`id` della sezione, che questo
   * componente non riceve più. `useId` li rende univoci comunque, e stabili
   * fra server e client (è la garanzia che React dà su questo hook).
   */
  const baseId = useId();
  const buttons = useRef(new Map<string, HTMLButtonElement>());

  const toggle = (id: string) => {
    const apre = openId !== id;
    setOpenId(apre ? id : null);
    /*
     * Il pulsante appena premuto resta in vista. NON serve quasi mai — i
     * pulsanti stanno SOPRA i pannelli, quindi chiudere quello aperto accorcia
     * la pagina solo sotto di loro e la fila non si muove di un pixel — ma
     * copre il caso in cui il cambio avvenga mentre il pulsante è al limite
     * dello schermo, dove il ricalcolo dell'altezza può portarselo via.
     *
     * `block: 'nearest'` non fa NIENTE se il pulsante è già visibile, ed è il
     * motivo per cui è sicuro chiamarlo sempre. Nessuno `smooth`: uno scatto
     * di scorrimento non richiesto è esattamente ciò che `prefers-reduced-
     * motion` chiede di non fare, e qui non serve a capire niente.
     */
    if (apre) buttons.current.get(id)?.scrollIntoView({block: 'nearest'});
  };

  return (
    <>
      {/* I PULSANTI, su una riga. Impilati sotto sm e a piena larghezza: a
          375px "Vedi la carta dei vini" e "Vedi il menù" affiancati diventano
          due pastiglie strette con l'etichetta a capo. Con un pannello solo il
          contenitore ha un figlio e non cambia nulla di visibile. */}
      <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center sm:justify-center">
        {panels.map((panel) => (
          <button
            key={panel.id}
            ref={(node) => {
              if (node) buttons.current.set(panel.id, node);
              else buttons.current.delete(panel.id);
            }}
            type="button"
            onClick={() => toggle(panel.id)}
            /* `aria-expanded` su ENTRAMBI, sempre: quando uno si apre l'altro
               torna a false da sé, perché legge lo stesso `openId`. Con due
               booleani separati era la cosa più facile da dimenticare. */
            aria-expanded={openId === panel.id}
            aria-controls={`${baseId}-${panel.id}-panel`}
            className="bg-primary text-primary-foreground font-ui hover:bg-primary/90 focus-visible:ring-primary focus-visible:ring-offset-background inline-flex min-h-[52px] items-center justify-center rounded-full px-8 text-center text-[13px] font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
          >
            {openId === panel.id ? panel.closeLabel : panel.openLabel}
          </button>
        ))}
      </div>

      {panels.map((panel) => (
        <RevealPanel
          key={panel.id}
          panel={panel}
          open={openId === panel.id}
          baseId={`${baseId}-${panel.id}`}
        />
      ))}
    </>
  );
}

function RevealPanel({
  panel,
  open,
  baseId
}: {
  panel: MenuRevealPanel;
  open: boolean;
  baseId: string;
}) {
  const {panelLabel, footnotes, courses, surface} = panel;
  const dark = surface === 'dark';
  const panelId = `${baseId}-panel`;
  const labelId = `${baseId}-label`;

  // Rivelazione morbida: grid-rows 0fr→1fr anima l'altezza fino ad auto, con
  // l'interno in overflow-hidden; opacità in dissolvenza.
  return (
    <div
      id={panelId}
      role="region"
      aria-labelledby={labelId}
      /* `w-full`: il pannello sta in contenitori `items-center` (qui e nella
         sezione Cocktail), dove senza si stringerebbe sul contenuto invece di
         prendere la colonna. Il pulsante sopra resta `inline-flex`, quindi
         continua a centrarsi da sé. */
      /*
       * `data-menu-surface`: l'aggancio della mappatura token, che vive in
       * globals.css accanto a quella delle fasce — stesso meccanismo, stesso
       * posto, così le due non divergono.
       *
       * Il FONDO sta su questo contenitore e la SPAZIATURA su quello interno,
       * e l'ordine conta: il pannello si apre animando `grid-rows` da 0fr a
       * 1fr, e un padding qui resterebbe alto anche da chiuso, lasciando una
       * striscia scura sotto il pulsante a pannello chiuso. Dentro
       * `overflow-hidden` invece si apre col resto.
       *
       * Angoli tondi su tutti e quattro i lati: il pannello è un oggetto
       * appoggiato sulla fascia, non una fascia a sua volta. A spigolo vivo su
       * fondo chiaro si legge come una banda tagliata male.
       *
       * La spaziatura ORIZZONTALE è 16px sotto sm e 24px sopra, e i 16 non sono
       * pigrizia: a 375px ogni pixel tolto alla riga manda a capo un nome in
       * più. MISURATO sulla carta cocktail — con 24px i nomi a capo sono tre,
       * con 16 sono due, con 12 restano due. Sedici è dove la curva si
       * appiattisce.
       */
      {...(dark ? {'data-menu-surface': 'dark'} : {})}
      className={`grid w-full transition-all duration-500 ease-out ${
        dark ? 'rounded-2xl' : ''
      } ${open ? 'mt-14 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
    >
      <div className="overflow-hidden">
        {/* `max-w-2xl`: la sezione che ospita ha una gabbia più larga dei
            paragrafi, e un menù largo quanto quella si legge male — le righe
            nome/prezzo diventerebbero filetti lunghissimi. Questa è la stessa
            larghezza dei paragrafi qui sopra. */}
        <div
          className={`mx-auto flex max-w-2xl flex-col gap-14 sm:gap-16 ${
            dark ? 'px-4 py-12 sm:px-6 sm:py-14' : ''
          }`}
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
                {course.dishes.map((dish, index) => {
                  /*
                   * Intestazione di sotto-gruppo (il PRODUTTORE, per i vini):
                   * si rende quando cambia rispetto alla voce precedente, e
                   * mai per chi non la passa. `index > 0` distingue la prima
                   * del gruppo — che non ha bisogno di stacco dall'alto —
                   * dalle successive.
                   */
                  const previous = index > 0 ? course.dishes[index - 1] : undefined;
                  const startsGroup =
                    dish.groupLabel != null && dish.groupLabel !== previous?.groupLabel;

                  return (
                    <li key={dish.id} className={startsGroup && index > 0 ? 'mt-3' : undefined}>
                      {startsGroup ? (
                        <p className="font-ui text-foreground/85 mb-3 text-xs font-semibold uppercase tracking-[0.18em]">
                          {dish.groupLabel}
                        </p>
                      ) : null}
                      <div className="flex items-baseline gap-3">
                        <h4 className="font-display text-foreground min-w-0 break-words text-left text-xl font-medium leading-tight">
                          {dish.name}
                        </h4>
                        <span
                          className="border-border mb-1 min-w-6 flex-1 border-b border-dotted"
                          aria-hidden="true"
                        />
                        <span className="font-ui text-foreground shrink-0 text-sm font-medium tabular-nums">
                          {dish.price}
                        </span>
                        {dish.secondaryPrice != null ? (
                          <span className="font-ui text-foreground/85 shrink-0 text-sm tabular-nums">
                            {dish.secondaryPrice}
                          </span>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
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
          {footnotes != null && footnotes.length > 0 ? (
            <div className="mx-auto max-w-md text-center">
              {footnotes.map((note, index) => (
                <p
                  key={index}
                  className="font-body text-foreground/75 text-sm italic leading-relaxed [&+p]:mt-2"
                >
                  {note}
                </p>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
