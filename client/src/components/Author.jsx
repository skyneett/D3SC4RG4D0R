import { asset } from '../lib/assets.js';
import { BookOpenIcon, ClockIcon, ShieldIcon } from './Icons.jsx';
import { Divider, Fleuron } from './Ornaments.jsx';
import WaxSeal from './WaxSeal.jsx';

const NOTES = [
  {
    Icon: ShieldIcon,
    title: 'Sin cuentas ni rastreo',
    text: 'No hay registro, cookies de publicidad ni historial de enlaces.',
  },
  {
    Icon: ClockIcon,
    title: 'Archivos que no se quedan',
    text: 'El servidor borra cada descarga temporal a los 10 minutos.',
  },
  {
    Icon: BookOpenIcon,
    title: 'Tu propio archivo',
    text: 'El resultado vive en tu equipo, no en una nube ajena.',
  },
];

export default function Author() {
  return (
    <section id="autor" className="section px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-book">
        <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16" data-reveal>
          <div className="relative mx-auto w-full max-w-xs sm:max-w-sm">
            <div className="absolute -inset-3 rounded-full border border-gold/25" aria-hidden="true" />
            <div className="relative rounded-full border border-gold/60 bg-paper-deep/40 p-2 shadow-paper">
              <div className="overflow-hidden rounded-full border border-ink/20">
                <img
                  src={asset('portrait.png')}
                  alt="Retrato ilustrado de El Bibliotecario, con auriculares y gafas"
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>

            <div className="absolute -bottom-3 -right-3 sm:-right-5">
              <WaxSeal label="D" size={76} />
            </div>

            <div className="absolute -top-2 left-1/2 -translate-x-1/2 border border-gold/40 bg-gradient-to-b from-[#7a4f2b] to-[#4a2e18] px-4 py-1 font-type text-[9px] uppercase tracking-[0.2em] text-gold-soft shadow-md">
              Vol. I
            </div>
          </div>

          <div>
            <p className="label">Capítulo III · El bibliotecario</p>
            <h2 className="mt-3 font-display text-4xl leading-[1.05] text-paper sm:text-5xl">
              Hecho para conservar
              <br />
              <span className="italic text-gold-soft">lo que importa.</span>
            </h2>

            <Divider tone="dark" className="my-6 max-w-sm" />

            <p className="drop-cap text-lg leading-relaxed text-paper/75">
              Este proyecto nació de una idea simple: un enlace no debería ser lo único que queda
              de una conversación, una clase o una canción. El Bibliotecario toma prestadas las
              herramientas de yt-dlp y ffmpeg y las viste de libro antiguo para que guardar un
              archivo se sienta como hojear una página, no como pelear con un formulario.
            </p>

            <p className="mt-4 text-lg leading-relaxed text-paper/70">
              No hay anuncios, no hay cuentas y no hay una biblioteca secreta con tus datos. Solo
              un servidor que convierte, entrega y olvida.
            </p>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {NOTES.map(({ Icon, title, text }) => (
                <div key={title} className="border border-paper/15 bg-wood-deep/25 p-4">
                  <Icon size={20} className="text-gold-soft" />
                  <h3 className="mt-2 font-display text-lg leading-tight text-paper">{title}</h3>
                  <p className="mt-1 text-sm leading-snug text-paper/55">{text}</p>
                </div>
              ))}
            </div>

            <p className="mt-7 flex items-center gap-2 font-display text-xl italic text-gold-soft/80">
              <Fleuron size={40} />
              — El Bibliotecario
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
