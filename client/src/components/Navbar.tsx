import { DownloadIcon, VolumeOffIcon, VolumeOnIcon } from './Icons';
import WaxSeal from './WaxSeal';

const LINKS = [
  { href: '#como-funciona', label: 'Cómo funciona' },
  { href: '#autor', label: 'El bibliotecario' },
  { href: '#testimonios', label: 'Testimonios' },
];

interface NavbarProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export default function Navbar({ soundEnabled, onToggleSound }: NavbarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-40 h-20 border-b border-gold/30 bg-[#FFF7ED]/80 shadow-[0_1px_2px_rgba(0,0,0,0.05)] backdrop-blur-xl">
      <div className="mx-auto flex h-full max-w-book items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#top" className="group flex min-w-0 items-center gap-3" aria-label="El Descargador, inicio">
          <WaxSeal label="D" size={38} className="shrink-0 transition-transform group-hover:-rotate-6" />
          <span className="min-w-0">
            <span className="block truncate font-display text-xl leading-none text-ink sm:text-2xl">
              El Descargador
            </span>
            <span className="mt-1 hidden font-type text-[8px] uppercase tracking-[0.22em] text-ink/50 sm:block">
              Archivo de medios
            </span>
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Secciones">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-type text-[10px] uppercase tracking-[0.16em] text-ink/60 transition hover:text-wax"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            className="flex h-10 w-10 items-center justify-center border border-ink/15 bg-paper-light/40 text-ink/65 transition hover:border-ink/30 hover:text-wax"
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? 'Desactivar sonido' : 'Activar sonido'}
            title={soundEnabled ? 'Sonido activado' : 'Sonido desactivado'}
          >
            {soundEnabled ? <VolumeOnIcon size={17} /> : <VolumeOffIcon size={17} />}
          </button>

          <a href="#descargador" className="btn btn-primary px-4 py-2.5 text-[10px]">
            <DownloadIcon size={14} />
            <span className="hidden sm:inline">Descargar</span>
          </a>
        </div>
      </div>
    </header>
  );
}
