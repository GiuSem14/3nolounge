import type {ReactNode} from 'react';
import {SiteChrome} from '@/components/SiteChrome';
import {EffectSwitcher} from '@/components/anteprima/EffectSwitcher';
import {FxProvider} from '@/components/anteprima/FxProvider';

/*
 * Layout annidato della rotta di anteprima: monta header e footer che il layout
 * di [locale] tiene spenti finché il sito è in pre-apertura. La cornice è la
 * STESSA che userà la home vera (SiteChrome), non una copia.
 *
 * Qui vive anche il PROTOTIPO degli effetti sulle foto di "Le nostre creazioni":
 * il provider dello stato (FxProvider), lo script anti-lampo che fissa l'effetto
 * scelto prima del paint (da localStorage) e il pannello switcher. Tutto SOLO in
 * anteprima: il sito pubblico non monta nulla di questo. Quando la rotta di
 * anteprima verrà rimossa, cade con lei anche lo switcher.
 */

// Anti-lampo: allinea `data-fx` su <html> al valore salvato PRIMA del paint, così
// lo stato iniziale dello switcher non lampeggia sul default. Ripete a mano i
// valori di fx.ts perché gira prima del bundle.
const FX_ANTI_FLASH = `(function(){try{var k='3no-fx-creazioni';var v=localStorage.getItem(k);var a=['reveal','zoom','parallax'];if(a.indexOf(v)<0)v='reveal';document.documentElement.dataset.fx=v;}catch(e){document.documentElement.dataset.fx='reveal';}})();`;

export default async function AnteprimaLayout({
  children,
  params
}: {
  children: ReactNode;
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;

  return (
    <FxProvider>
      <script dangerouslySetInnerHTML={{__html: FX_ANTI_FLASH}} />
      <SiteChrome locale={locale}>{children}</SiteChrome>
      <EffectSwitcher />
    </FxProvider>
  );
}
