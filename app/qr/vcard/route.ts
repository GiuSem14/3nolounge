/*
 * Download "Salva contatto" per la /qr: ritorna una vCard 3.0 come allegato.
 * Dati non localizzati, coerenti con restaurant-config ma tenuti qui per
 * mantenere la utility /qr indipendente.
 *
 * ADR (vCard 3.0): PO-Box;Extended;Street;Locality;Region;PostalCode;Country.
 */
const VCARD = [
  'BEGIN:VCARD',
  'VERSION:3.0',
  'FN:3No',
  'ORG:3No',
  'TEL;TYPE=CELL:+393773790834',
  'ADR;TYPE=WORK:;;Via Luigi Pirandello 47;Donnalucata;RG;97018;Italia',
  // URL: da aggiungere quando il sito pubblico esisterà (oggi in pre-apertura).
  'END:VCARD'
].join('\r\n');

export function GET() {
  return new Response(VCARD, {
    status: 200,
    headers: {
      'Content-Type': 'text/vcard; charset=utf-8',
      'Content-Disposition': 'attachment; filename="3No.vcf"',
      'Cache-Control': 'public, max-age=3600'
    }
  });
}
