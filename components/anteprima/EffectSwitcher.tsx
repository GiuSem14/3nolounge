'use client';

import {FX_VALUES, type Fx} from './fx';
import {useFx} from './FxProvider';

/*
 * Pannello di ANTEPRIMA per scegliere l'effetto delle foto di "Le nostre
 * creazioni". Prototipo: esiste solo qui, il sito pubblico non lo monta. Fisso
 * in basso a destra, sopra tutto. La scelta persiste (localStorage, via il
 * provider) e non lampeggia al reload (script anti-lampo nel layout).
 */

const LABELS: Record<Fx, string> = {
  reveal: 'Reveal',
  zoom: 'Zoom',
  parallax: 'Parallax'
};

export function EffectSwitcher() {
  const ctx = useFx();
  if (ctx == null) return null;
  const {fx, setFx} = ctx;

  return (
    <div className="fixed bottom-4 right-4 z-50 print:hidden">
      <div className="border-border bg-background/95 rounded-xl border p-3 shadow-lg backdrop-blur">
        <p className="text-muted font-ui mb-2 text-[10px] font-semibold uppercase tracking-[0.18em]">
          Effetto creazioni
        </p>
        <div className="flex gap-1.5" role="group" aria-label="Effetto creazioni">
          {FX_VALUES.map((value) => {
            const active = value === fx;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setFx(value)}
                aria-pressed={active}
                className={
                  active
                    ? 'bg-primary text-primary-foreground font-ui rounded-lg px-3 py-1.5 text-xs font-medium transition-colors'
                    : 'text-foreground/70 hover:bg-foreground/5 font-ui rounded-lg px-3 py-1.5 text-xs font-medium transition-colors'
                }
              >
                {LABELS[value]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
