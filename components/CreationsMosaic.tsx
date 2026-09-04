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
 * `CreationsSection` non lo importa: lo riceve come slot `grid`. È ciò che
 * permette al commutatore dell'anteprima di mettere questo mosaico e la
 * spirale una accanto all'altra, senza che la sezione sappia dell'esistenza né
 * dell'uno né dell'altra.
 *
 * Viveva dentro `CreationsSection`: è stato estratto quando è servito passarlo
 * come variante, non prima. Il contratto è `CreationPhoto[]`, dichiarato in
 * creations-shared e condiviso con l'alternativa — chi la scrive riusa quello
 * invece di inventarne un altro.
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
