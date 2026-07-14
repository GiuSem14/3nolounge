import type {RestaurantConfig} from '@repo/ui';

/*
 * Contratto dati per-ristorante di 3No (Donnalucata) — PREDISPOSTO MA NON
 * MONTATO. Il ristorante non è ancora aperto: nessun componente consuma ancora
 * questa config, e il modulo prenotazione resta non renderizzato (vedi sotto).
 *
 * Fonte di verità unica: il blocco `reservation` è ri-esportato da
 * lib/reservation-config.ts (composizione RestaurantConfig ⊃ ReservationConfig).
 *
 * Set di sezioni diverso da Al Fogher: NIENTE `wines` (niente cantina),
 * NIENTE `foundedYear` (nuova apertura). Rispetto ad Al Fogher il profilo è
 * più marino e leggero.
 *
 * ⚠️ QUASI TUTTO È PLACEHOLDER (vedi i TODO): nome definitivo, foto/hero,
 * social, orari, indirizzo, mappa, numeri. NON attivare finché non arrivano
 * i dati reali del ristorante.
 */
export const restaurantConfig: RestaurantConfig = {
  // 3No non è ancora aperto: dati tutti placeholder. Vedi @repo/ui/guard.
  isDraft: true,
  identity: {
    // TODO: nome definitivo del ristorante ('3No' è provvisorio).
    name: '3No',
    locality: 'Donnalucata'
    // Nessun foundedYear: nuova apertura.
  },
  // Ordine di rendering/navigazione. Niente wines. reserve fuori dalla nav.
  sections: [
    {id: 'menu', anchor: '#menu'},
    {id: 'story', anchor: '#storia'},
    {id: 'events', anchor: '#eventi'},
    {id: 'contact', anchor: '#contatti'},
    {id: 'reserve', anchor: '#prenota', inNav: false}
  ],
  social: {
    // TODO: profili social reali (Instagram/Facebook) appena disponibili.
  },
  hours: {
    // TODO: ORARI REALI — vuoto = nessun servizio dichiarato (ristorante non ancora aperto).
  },
  address: {
    // TODO: INDIRIZZO REALE — via e CAP esatti da confermare a Donnalucata (RG).
    street: 'TODO — via e civico',
    postalCode: '97010',
    locality: 'Donnalucata',
    region: 'RG',
    country: 'IT'
  },
  // TODO: coordinate reali (geo opzionale: omesso finché ignote).
  map: {
    // TODO: link "come arrivare" reale (Google Maps).
    directionsUrl: 'https://maps.google.com/?q=Donnalucata'
  },
  assets: {
    // TODO: HERO REALE — nessuna immagine ancora in public/ (solo .gitkeep).
    heroImage: '/images/hero/hero-home.webp',
    // TODO: FOTO STORIA REALE — nessuna immagine ancora in public/ (solo .gitkeep).
    storyImage: '/images/storia/story.webp',
    // TODO: FOTO FAMIGLIA REALE — nessuna immagine ancora in public/ (solo .gitkeep).
    familyImage: '/images/storia/family.webp'
  },
  // TODO: VETRINA MENÙ — nessun piatto ancora (ristorante non aperto).
  menu: {dishes: []},
  // TODO: CANTINA — numero etichette reale da definire.
  cellar: {labelCount: 0},
  /*
   * Modulo prenotazione predisposto ma NON montato (ristorante non aperto).
   * Per attivarlo, quando sarà il momento:
   * 1. In app/[locale]/page.tsx: importare {ReservationSection} da '@repo/ui' e
   *    {reservationConfig} da '@/lib/reservation-config', renderlo in fondo al
   *    <main> (testi pronti nel namespace "Reservation" di messages/*.json).
   * 2. In app/[locale]/layout.tsx: importare {WhatsAppFloatingButton} da
   *    '@repo/ui' e renderlo dopo {children} con location, message e label dal
   *    namespace "Reservation" (vedi al-fogher per l'esempio già cablato).
   */
  reservation: {
    location: {
      id: 'donnalucata',
      // TODO: nome definitivo del ristorante.
      name: '3No',
      // TODO: numero WhatsApp reale (solo cifre con prefisso, senza '+').
      // Da chiedere: sarà un account WhatsApp Business?
      whatsappPhone: '390000000000',
      phone: {
        // TODO: numero di telefono reale.
        e164: '+390000000000',
        display: '+39 000 000 0000'
      }
    },
    channels: ['whatsapp', 'phone']
  }
};
