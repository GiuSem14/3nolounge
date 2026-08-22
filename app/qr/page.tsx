import type {Metadata} from 'next';
import {qrLinks} from '@/lib/qr-links';

export const metadata: Metadata = {
  title: '3No · Contatti e link',
  // Pagina utility (link-in-bio via QR): fuori dall'indice dei motori di ricerca.
  robots: {index: false, follow: false}
};

/*
 * Logo del brand. Nessun asset logo è ancora disponibile (loghi vettoriali
 * richiesti a Niccolò — vedi CLAUDE.md): fallback al wordmark testuale "3No".
 * Quando arriverà il logo, valorizzare logoSrc con il path in /public e verrà
 * mostrato al posto del testo.
 */
const logoSrc: string | null = null;

const BUTTON_BASE =
  'flex h-14 w-full items-center justify-center rounded-xl px-5 text-center ' +
  'font-ui text-base font-medium transition-colors focus-visible:outline-none ' +
  'focus-visible:ring-2 focus-visible:ring-qr-teal focus-visible:ring-offset-2 ' +
  'focus-visible:ring-offset-qr-bg';
const BUTTON_PRIMARY = 'bg-qr-teal text-qr-teal-fg hover:bg-qr-teal/90';
const BUTTON_SECONDARY =
  'bg-qr-surface text-qr-fg border border-qr-border hover:bg-qr-surface/70';

// Server component: mobile-first, pila verticale di bottoni grandi (link-in-bio).
export default function QrPage() {
  // Solo le voci con destinazione reale: href null = non ancora disponibile.
  const links = qrLinks.filter((link) => link.href !== null);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 py-14">
      <header className="mb-10 flex flex-col items-center gap-2 text-center">
        {logoSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoSrc} alt="3No" className="h-16 w-auto" />
        ) : (
          <span className="font-display text-qr-fg text-6xl font-semibold tracking-tight">
            3No
          </span>
        )}
        <p className="font-ui text-qr-muted text-sm uppercase tracking-[0.25em]">
          Donnalucata
        </p>
      </header>

      <nav aria-label="Contatti e link" className="flex w-full flex-col gap-3">
        {links.map((link) => {
          const external = link.external === true;
          const className = `${BUTTON_BASE} ${link.primary ? BUTTON_PRIMARY : BUTTON_SECONDARY}`;

          return (
            <a
              key={link.id}
              href={link.href as string}
              className={className}
              {...(external ? {target: '_blank', rel: 'noopener noreferrer'} : {})}
            >
              {link.label}
            </a>
          );
        })}
      </nav>
    </main>
  );
}
