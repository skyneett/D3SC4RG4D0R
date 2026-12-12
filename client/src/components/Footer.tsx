import { ArrowRightIcon, ClockIcon, ShieldIcon } from './Icons';
import { Divider, Fleuron } from './Ornaments';
import ToolUpdater from './ToolUpdater';
import WaxSeal from './WaxSeal';

interface FooterProps {
  onShowCover: () => void;
}

export default function Footer({ onShowCover }: FooterProps) {
  return (
    <footer className="border-t border-gold/25 bg-wood-deep/55 px-4 pb-8 pt-12 sm:px-6">
      <div className="mx-auto max-w-book">
        <div className="grid gap-8 sm:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <a href="#top" className="group inline-flex items-center gap-3" aria-label="El Descargador, inicio">
              <WaxSeal label="D" size={40} className="transition-transform group-hover:-rotate-6" />
              <span>
                <span className="block font-display text-2xl leading-none text-paper">El Descargador</span>
                <span className="mt-1 block font-type text-[8px] uppercase tracking-[0.22em] text-gold-soft/60">
                  Archivo de medios · Vol. I
                </span>
              </span>
            </a>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-paper/50">
              Un libro abierto para guardar audio y video de YouTube, Instagram y X. Hecho con yt-dlp, ffmpeg y
              tinta.
            </p>
            <p className="mt-4 flex items-center gap-2 font-type text-[9px] uppercase tracking-[0.14em] text-paper/35">
              <ClockIcon size={13} /> Temporales: 10 minutos
              <span className="text-paper/20">·</span>
              <ShieldIcon size={13} /> Sin cuentas
            </p>
          </div>

          <div>
            <p className="label label-on-dark">Índice</p>
            <nav className="mt-3 flex flex-col gap-2 text-sm text-paper/60" aria-label="Enlaces del pie">
              <a href="#descargador" className="transition hover:text-gold-soft">El descargador</a>
              <a href="#como-funciona" className="transition hover:text-gold-soft">Cómo funciona</a>
              <a href="#autor" className="transition hover:text-gold-soft">El bibliotecario</a>
              <a href="#testimonios" className="transition hover:text-gold-soft">Testimonios</a>
            </nav>
          </div>

          <div>
            <p className="label label-on-dark">Colofón</p>
            <p className="mt-3 text-sm leading-relaxed text-paper/50">
              No alojamos contenido. Descarga solo material que tengas derecho a usar.
            </p>
            <ToolUpdater />
            <button
              type="button"
              onClick={onShowCover}
              className="mt-4 inline-flex items-center gap-2 font-type text-[10px] uppercase tracking-[0.14em] text-gold-soft/75 transition hover:text-gold-soft"
            >
              Ver portada
              <ArrowRightIcon size={14} />
            </button>
          </div>
        </div>

        <Divider tone="dark" className="my-7 opacity-60" />

        <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <p className="font-type text-[9px] uppercase tracking-[0.16em] text-paper/35">
            © 2026 El Descargador. Todos los derechos reservados.
          </p>
          <p className="flex items-center gap-2 font-type text-[9px] uppercase tracking-[0.16em] text-paper/30">
            <Fleuron size={34} />
            Hecho para conservar
          </p>
        </div>
      </div>
    </footer>
  );
}
