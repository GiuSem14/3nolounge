import {useEffect, useState} from 'react';

/**
 * Restituisce `true` quando la pagina è stata scrollata oltre `threshold` px.
 * Usato dall'Header per passare dallo stato trasparente a quello solido.
 *
 * Hook interno del pacchetto: non ha la direttiva `"use client"` nel sorgente
 * (la inietta il banner tsup dell'entry `./client`, dove finisce bundlato via
 * l'import di `Header`).
 */
export function useScrolled(threshold = 50): boolean {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > threshold);

    // Valuta subito lo stato iniziale (es. ricarica a pagina già scrollata).
    handleScroll();
    window.addEventListener('scroll', handleScroll, {passive: true});
    return () => window.removeEventListener('scroll', handleScroll);
  }, [threshold]);

  return scrolled;
}
