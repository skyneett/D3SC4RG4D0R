import { asset } from '../lib/assets.js';
import { ArrowRightIcon, BookOpenIcon } from './Icons.jsx';
import { FrameCorners } from './Ornaments.jsx';
import WaxSeal from './WaxSeal.jsx';

export default function FinalCTA() {
  return (
    <section id="empezar" className="section px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-[960px]">
        <div className="relative overflow-hidden rounded-[4px] border border-gold/50 shadow-book" data-reveal>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-center opacity-25"
            style={{ backgroundImage: `url("${asset('cover.png')}")` }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#6B4423]/95 via-[#57351D]/95 to-[#3A2414]/95"
          />
          <FrameCorners size={58} className="opacity-70" />

          <div className="relative px-6 py-10 text-center sm:px-10 sm:py-12">
            <WaxSeal label="D" size={84} animate className="mx-auto" />

            <p className="label label-on-dark mt-5">Capítulo final · El sello</p>
            <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl leading-[1.05] text-paper sm:text-5xl">
              Tu próximo archivo
              <br />
              <span className="italic text-gold-soft">empieza con un enlace.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-paper/70">
              Abre el libro, elige el formato y deja que la tinta haga el resto. Sin cuentas, sin
              anuncios y sin archivos que se queden.
            </p>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <a href="#descargador" className="btn btn-gold w-full px-6 py-4 sm:w-auto">
                Abrir el descargador
                <ArrowRightIcon size={18} />
              </a>
              <a href="#como-funciona" className="btn btn-on-dark w-full px-6 py-4 sm:w-auto">
                <BookOpenIcon size={17} />
                Ver cómo funciona
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
