import Image from 'next/image';

/**
 * Griglia 3×3 dei drink. Componente SERVER, presentazionale, senza stato.
 *
 * ⚠️ QUESTO FILE È SOSTITUIBILE PER INTERO.
 * `CocktailSection` non lo importa: lo riceve come slot `grid`. Sostituire la
 * griglia con un'altra resa — una spirale animata, un carosello, quello che
 * sia — vuol dire scrivere un componente nuovo con la stessa firma
 * (`{photos}`) e passarlo da HomeContent. Nessuna riga di CocktailSection
 * cambia, nessuna riga di HomeContent oltre a quale componente si passa.
 *
 * È lo stesso schema già usato da `CreationsSection` con `fxGrid`. Perché
 * questo file resti sostituibile davvero:
 *  - NON deve conoscere la sezione che lo ospita (niente titolo, niente
 *    <section>, niente ancora: quelli stanno in CocktailSection);
 *  - NON deve leggere il config né l'i18n: riceve `photos` già risolte;
 *  - il contratto è `CocktailGridPhoto[]`, che è dichiarato qui e importato
 *    dagli altri — un'alternativa lo riusa invece di inventarne uno.
 */

/** Una foto della griglia: sorgente già ottimizzata + alt. */
export interface CocktailGridPhoto {
  src: string;
  alt: string;
}

export interface CocktailGridProps {
  photos: readonly CocktailGridPhoto[];
}

export function CocktailGrid({photos}: CocktailGridProps) {
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 sm:grid-cols-3 sm:gap-4">
      {photos.map((photo) => (
        <li key={photo.src}>
          {/*
            Celle QUADRATE, non 2:3 come gli scatti originali. È una scelta: i
            drink sono soggetti centrati e verticali, e un quadrato li tiene
            allineati su tre colonne senza far diventare la griglia una torre
            alta il doppio della colonna del carosello accanto. Il ritaglio
            `object-cover` centrato non taglia mai il bicchiere.
          */}
          <div className="ring-border/60 bg-surface-dark/5 relative aspect-square overflow-hidden rounded-xl ring-1">
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              /* Tre colonne dentro metà gabbia: al massimo ~1/6 di viewport su
                 desktop, metà su mobile. I master sono a 900px (preset
                 `cocktail`), quindi qui non si serve mai più del necessario. */
              sizes="(min-width: 1024px) 17vw, (min-width: 640px) 30vw, 45vw"
              className="object-cover"
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
