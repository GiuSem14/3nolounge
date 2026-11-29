'use client';

// Punto di ingresso dei client component condivisi (export "./client").
// La direttiva "use client" qui sopra DEVE restare la prima istruzione del file:
// esbuild/tsup la preservano in cima all'output client.*, così l'export "./client"
// è un modulo client per Next senza bisogno di un banner in tsup.config.ts.
export {MobileMenu, type MobileMenuProps} from './site/MobileMenu';
export {Header, type HeaderProps} from './site/Header';

// Utility di animazione allo scroll (IntersectionObserver nativo, reduced-motion
// safe). Client → vive qui. Il contratto puro dei tipi è in "@repo/ui" (index).
export {AnimateOnScroll, type AnimateOnScrollProps} from './motion/AnimateOnScroll';

// Carosello immagini (autoplay + navigazione manuale, reduced-motion safe).
// Client → vive qui. Il contratto puro dei tipi è in "@repo/ui" (index).
export {ImageCarousel} from './media/ImageCarousel';

// Form di prenotazione in modale (apre wa.me col messaggio precompilato).
// Client (stato + window.open) → vive qui. La config/tipi server-safe stanno in
// "@repo/ui" (ReservationLocation, ecc.).
export {
  ReservationFormModal,
  type ReservationFormLabels,
  type ReservationFormModalProps
} from './reservation/ReservationFormModal';

// Statistiche: Vercel Web Analytics + conteggio dei click sui contatti
// (chiama, WhatsApp, prenota, indicazioni…). Si monta UNA volta nel root
// layout di ogni app. `trackEvent` serve a chi deve contare un'azione che non
// è un link (l'invio del modulo di prenotazione).
export {SiteAnalytics, trackEvent, type SiteEventName} from './analytics/SiteAnalytics';
