'use client';

import {useEffect, useId, useState, type ReactNode} from 'react';

/** Una delle implementazioni a confronto. */
export interface SwitcherVariant {
  /** Chiave stabile: finisce in localStorage, quindi non va cambiata alla leggera. */
  id: string;
  /** Nome breve, quello che si legge sul pulsante. */
  label: string;
  /**
   * UNA riga, scritta per chi non è tecnico: cosa cambia davvero a guardare la
   * pagina. Non "usa GSAP", ma "le foto compaiono dopo qualche istante".
   */
  description: string;
  /** La sezione resa in questa variante. */
  content: ReactNode;
}

export interface VariantSwitcherProps {
  /**
   * Chiave di localStorage. Una per confronto, così due switcher su sezioni
   * diverse non si sovrascrivono la scelta a vicenda.
   */
  storageKey: string;
  /** Nome della sezione a confronto — es. "Le nostre creazioni". */
  title: string;
  /** La domanda posta al cliente — es. "Quale versione preferisci?". */
  question: string;
  /** Riga sotto ai controlli: spiega che la scelta resta dopo il reload. */
  hint: string;
  /** Almeno due. La prima è quella mostrata prima di qualsiasi scelta salvata. */
  variants: readonly SwitcherVariant[];
}

/*
 * COMMUTATORE DI VARIANTI — strumento di anteprima, non parte del sito.
 *
 * Serve a mettere due implementazioni della STESSA sezione una accanto all'altra
 * e a farle scegliere al cliente. Il primo confronto è mosaico contro spirale su
 * "Le nostre creazioni", ma il componente non sa niente né dell'una né
 * dell'altra: riceve un elenco di varianti già costruite e rende quella attiva.
 * Per un confronto su un'altra sezione non si tocca questo file — si passa un
 * altro array e un'altra `storageKey`.
 *
 * ⚠️ VIVE SOLO NELLA ROTTA DI ANTEPRIMA. Il sito pubblico non lo importa, e
 * quindi non importa nemmeno le varianti alternative: è così che la spirale
 * (codice di terzi, vedi THIRD-PARTY-NOTICES.md) resta fuori dal bundle
 * pubblico. Se un domani questo componente venisse importato da una pagina
 * pubblica, si porterebbe dietro tutto.
 *
 * ── ACCESSIBILITÀ: RADIO NATIVE, DI PROPOSITO ──────────────────────────────
 *
 * I controlli sono `<input type="radio">` veri dentro un `<fieldset>`, non
 * bottoni con `aria-pressed`. Costa qualche riga di stile in più e regala
 * gratis tutto il comportamento da tastiera che altrimenti andrebbe scritto a
 * mano: frecce per spostarsi fra le opzioni, il gruppo che entra e esce con UN
 * solo Tab, l'annuncio del gruppo e della posizione ("2 di 2") agli screen
 * reader. Un commutatore fatto di bottoni li avrebbe messi tutti nell'ordine di
 * tabulazione e non avrebbe detto a nessuno che sono alternative fra loro.
 *
 * È IN FLUSSO, non `fixed`: sta sopra alla sezione e la spinge in giù invece di
 * coprirla. Un pannello flottante su una pagina che si sta valutando nasconde
 * proprio ciò che si deve valutare.
 */
export function VariantSwitcher({
  storageKey,
  title,
  question,
  hint,
  variants
}: VariantSwitcherProps) {
  const first = variants[0];
  const [activeId, setActiveId] = useState<string>(first?.id ?? '');
  const groupId = useId();

  /*
   * La scelta salvata si legge DOPO il mount, non durante il primo render: il
   * server non ha localStorage, e leggerlo in fase di render darebbe markup
   * diverso fra server e client (errore di idratazione). Il prezzo è che con una
   * scelta salvata diversa dalla prima variante si vede per un istante quella di
   * default. Su uno strumento di anteprima è accettabile; su una pagina pubblica
   * non lo sarebbe.
   *
   * ⚠️ DIPENDE SOLO DA `storageKey`. `variants` NON va fra le dipendenze: è un
   * array costruito inline da chi ci chiama, quindi ha identità nuova a ogni
   * render, e l'effetto ripartirebbe di continuo. Un id salvato che non
   * corrisponde più a nessuna variante non fa danni: `find` più sotto non lo
   * trova e si ricade sulla prima.
   */
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved != null) setActiveId(saved);
    } catch {
      // Navigazione privata o storage negato: si resta sulla variante di default.
    }
  }, [storageKey]);

  const choose = (id: string) => {
    setActiveId(id);
    try {
      window.localStorage.setItem(storageKey, id);
    } catch {
      // Scelta non memorizzabile: vale comunque per questa sessione.
    }
  };

  const active = variants.find((variant) => variant.id === activeId) ?? first;
  if (active == null) return null;

  return (
    <>
      <div className="border-border bg-surface-dark/5 mt-12 rounded-xl border p-5 sm:mt-16 sm:p-6">
        <fieldset className="m-0 border-0 p-0">
          <legend className="font-ui text-foreground p-0 text-sm font-semibold">
            {title} — {question}
          </legend>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {variants.map((variant) => {
              const inputId = `${groupId}-${variant.id}`;
              const isActive = variant.id === active.id;
              return (
                <label
                  key={variant.id}
                  htmlFor={inputId}
                  className={`flex cursor-pointer gap-3 rounded-lg border p-4 transition-colors ${
                    isActive
                      ? 'border-primary bg-background'
                      : 'border-border bg-background/60 hover:border-primary/50'
                  }`}
                >
                  {/* `accent-color` tinge il pallino nativo col colore del tema
                      senza sostituire il controllo: restano il focus del sistema
                      e il comportamento con le frecce. */}
                  <input
                    id={inputId}
                    type="radio"
                    name={groupId}
                    value={variant.id}
                    checked={isActive}
                    onChange={() => choose(variant.id)}
                    className="accent-primary mt-1 h-4 w-4 shrink-0"
                  />
                  <span className="block">
                    <span className="font-ui text-foreground block text-sm font-semibold">
                      {variant.label}
                    </span>
                    <span className="font-body text-foreground/80 mt-1 block text-sm leading-snug">
                      {variant.description}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>

          <p className="font-body text-foreground/70 mt-4 text-xs leading-snug">{hint}</p>
        </fieldset>
      </div>

      {active.content}
    </>
  );
}
