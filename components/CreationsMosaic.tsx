import Image from 'next/image';
import {
  aspectFor,
  CREATIONS_CELL_CLASS,
  CREATIONS_CELL_SIZES,
  CREATIONS_GRID_CLASS,
  CREATIONS_ITEM_CLASS,
  type CreationPhoto
} from '@/components/creations-shared';

/**
 * Mosaico di "Le nostre creazioni": masonry a colonne, altezze sfalsate.
 * Componente SERVER, presentazionale, senza JS.
 *
 * ⚠️ QUESTO FILE È SOSTITUIBILE PER INTERO — stesso patto di `CocktailGrid`.
 * `CreationsSection` non lo importa: lo riceve come slot `grid`, quindi
 * sostituirlo non tocca la sezione.
 *
 * Viveva dentro `CreationsSection`: è stato estratto quando è servito passarlo
 * come variante accanto a una spirale, per far scegliere il cliente. Ha scelto
 * questo (15/09/2026) e la spirale è stata rimossa — ma l'estrazione resta
 * giusta, ed è quella che ha reso la rimozione una cancellazione di file invece
 * che una riscrittura.
 *
 * Il contratto è `CreationPhoto[]`, dichiarato in creations-shared: chi scriverà
 * la prossima alternativa riusa quello invece di inventarne un altro.
 */
export function CreationsMosaic({photos}: {photos: readonly CreationPhoto[]}) {
  return (
    <ul className={`mt-12 list-none p-0 sm:mt-16 ${CREATIONS_GRID_CLASS}`}>
      {photos.map((photo, index) => (
        <li key={index} className={CREATIONS_ITEM_CLASS}>
          <figure className="m-0">
            <div className={`${CREATIONS_CELL_CLASS} ${aspectFor(index)}`}>
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes={CREATIONS_CELL_SIZES}
                className="object-cover"
              />
            </div>
          </figure>
        </li>
      ))}
    </ul>
  );
}
