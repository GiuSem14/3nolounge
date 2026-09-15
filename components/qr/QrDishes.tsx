'use client';

import {CourseHeading, MenuGroup, MenuNotes, MenuRow} from './qr-menu-shared';

/*
 * Scheda CUCINA della /qr — la carta del cibo, ed è quella aperta per prima.
 *
 * ── PERCHÉ QUESTA NON È CARICATA CON `next/dynamic` ─────────────────────────
 *
 * Perché è la scheda ATTIVA all'apertura del pannello: differirla vorrebbe dire
 * far comparire il pannello vuoto e poi riempirlo, cioè pagare un caricamento
 * proprio nel momento in cui uno ha appena toccato "Menù" e sta guardando. Le
 * altre due sì (vedi `QrMenu`): quelle nessuno le sta guardando finché non le
 * sceglie.
 *
 * ── PERCHÉ I DATI ARRIVANO COME PROP, E NON DA UN IMPORT ────────────────────
 *
 * È l'unica delle tre carte che NON può importarsi i dati da sola, e la ragione
 * è nei dati stessi: `lib/food-menu.ts` contiene id, prezzi e allergeni — NON i
 * nomi. I nomi dei piatti vivono nell'i18n (`MenuFood.courses.<corso>.dishes`)
 * perché "Alici marinate con arancia e ricotta salata" è una descrizione da
 * tradurre, non un nome proprio come 'Negroni' o 'Etna Rosso'.
 *
 * La /qr non monta next-intl a runtime (nessun provider, nessun `[locale]`
 * nell'URL), quindi il join fra `FOOD_COURSES` e i nomi lo fa la PAGINA, che è
 * un componente server e può chiamare `getTranslations` — vedi app/qr/page.tsx.
 * Qui arrivano righe già pronte.
 *
 * L'alternativa sarebbe stata ricopiare i quindici nomi in un file della /qr:
 * una seconda carta del cibo, che si sarebbe scollata dalla prima al primo
 * piatto cambiato. Non è un'alternativa.
 */
export interface QrDishRow {
  id: string;
  name: string;
  /** Già formattato dalla pagina: qui non si fa conto né conversione. */
  price: string;
}

export interface QrDishCourse {
  id: string;
  label: string;
  dishes: readonly QrDishRow[];
}

export interface QrDishesProps {
  courses: readonly QrDishCourse[];
  /** Note obbligatorie, già risolte dall'i18n dalla pagina server. */
  notes: readonly string[];
}

export default function QrDishes({courses, notes}: QrDishesProps) {
  return (
    <>
      {courses.map((course) => (
        <MenuGroup key={course.id} heading={<CourseHeading>{course.label}</CourseHeading>}>
          {course.dishes.map((dish) => (
            <MenuRow key={dish.id} name={dish.name} price={dish.price} />
          ))}
        </MenuGroup>
      ))}
      <MenuNotes notes={notes} />
    </>
  );
}
