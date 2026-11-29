/**
 * Helper puri del modulo recensioni. Nessuna dipendenza runtime, nessun DOM:
 * usabili sia da server component sia da client component.
 */

/**
 * Iniziali per l'avatar, derivate dal nome dell'autore — es. 'Maria Rossi' → 'MR',
 * 'Giuseppe' → 'G'. Massimo 2 lettere.
 *
 * Le iniziali sono generate LOCALMENTE apposta: le foto profilo degli autori
 * NON vanno scaricate da Google (sono immagini di persone reali, ospitate da
 * terzi, senza licenza d'uso per il sito).
 *
 * `Array.from` per non spezzare i caratteri fuori dal BMP; `toLocaleUpperCase`
 * per non rovinare gli alfabeti non latini.
 */
export function getInitials(author: string): string {
  return author
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0)
    .slice(0, 2)
    .map((word) => Array.from(word)[0]?.toLocaleUpperCase() ?? '')
    .join('');
}
