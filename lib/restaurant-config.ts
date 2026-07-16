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
 * ⚠️ STATO DATI (in aggiornamento man mano che Nicolò conferma):
 *  ✓ VERIFICATI: nome visualizzato, indirizzo, telefono, Instagram.
 *  ✗ ANCORA PLACEHOLDER (vedi i TODO): orari, mappa/come-arrivare, menù,
 *    cantina, email, foto/hero.
 * Con `preLaunch: true` il sito resta in holding (solo /qr + landing "prossima
 * apertura"): i dati non pronti NON sono esposti e la guard di build sospende il
 * blocco anti-placeholder. All'apertura, completati i campi sopra: preLaunch:
 * false + isDraft: false.
 */
export const restaurantConfig: RestaurantConfig = {
  // 3No non è ancora aperto: diversi dati sono ancora placeholder. Vedi @repo/ui/guard.
  isDraft: true,
  // Pre-apertura: sito in holding (solo /qr + landing "prossima apertura").
  // La guard sospende il blocco anti-placeholder; check-config continua a
  // elencare i todo. All'apertura: preLaunch: false + isDraft: false.
  preLaunch: true,
  identity: {
    // Nome visualizzato confermato: '3No' (mai '3No Lounge' — 'lounge' vive
    // solo in dominio e handle Instagram, non nel brand a schermo).
    name: '3No',
    locality: 'Donnalucata'
    // Nessun foundedYear: nuova apertura.
  },
  // Ordine di rendering/navigazione. Niente wines. reserve fuori dalla nav.
  sections: [
    {id: 'menu', href: '#menu'},
    {id: 'story', href: '#storia'},
    {id: 'events', href: '#eventi'},
    {id: 'contact', href: '#contatti'},
    {id: 'reserve', href: '#prenota', inNav: false}
  ],
  social: {
    // Handle Instagram reale ('lounge' vive qui e nel dominio, non nel brand a schermo).
    instagram: 'https://instagram.com/3no.lounge'
    // TODO: eventuale profilo Facebook, se disponibile.
  },
  hours: {
    // TODO: ORARI REALI — vuoto = nessun servizio dichiarato (ristorante non ancora aperto).
  },
  address: {
    // Indirizzo reale: dentro lo Zafran Boutique Hotel a Donnalucata (RG).
    street: 'Via Luigi Pirandello 47 — Zafran Boutique Hotel',
    postalCode: '97018',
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
  // TODO: MENÙ — portate, piatti e foto vetrina reali da definire (ristorante
  // non ancora aperto). Elenco vuoto = niente da mostrare. Quando ci sarà un
  // menù vero, 3No può seguire Al Fogher: pagina dedicata con
  // `sections: [{id: 'menu', href: '/menu'}]` invece dell'ancora '#menu'.
  menu: {courses: []},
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
      name: '3No',
      // 3No NON usa WhatsApp Business: numero vuoto e canale disattivato (channels).
      whatsappPhone: '',
      phone: {
        // Numero di telefono reale.
        e164: '+393773790834',
        display: '377 379 0834'
      }
    },
    // Solo telefono: WhatsApp non offerto (vedi whatsappPhone vuoto sopra).
    channels: ['phone']
  }
};
