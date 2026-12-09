import { ClockIcon, DownloadIcon, LinkIcon, MusicIcon } from './Icons.jsx';
import { Divider, FrameCorners } from './Ornaments.jsx';

const STEPS = [
  {
    numeral: 'I',
    title: 'Pega el enlace',
    text: 'Copia la URL de un video individual de YouTube, Instagram o X y déjala caer en la primera página del libro.',
    Icon: LinkIcon,
  },
  {
    numeral: 'II',
    title: 'Elige el formato',
    text: 'MP3 si quieres escuchar la voz. MP4 si quieres conservar también la imagen y el movimiento.',
    Icon: MusicIcon,
  },
  {
    numeral: 'III',
    title: 'Observa la tinta',
    text: 'El progreso se escribe en vivo: porcentaje, velocidad, tiempo restante y tamaño del archivo.',
    Icon: ClockIcon,
  },
  {
    numeral: 'IV',
    title: 'Guarda el archivo',
    text: 'El libro sella la descarga y te entrega el archivo. El servidor lo borra a los 10 minutos.',
    Icon: DownloadIcon,
  },
];

export default function HowItWorks() {
  return (
    <section id="como-funciona" className="section px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-book">
        <div className="paper-sheet relative overflow-hidden p-7 sm:p-10 lg:p-14" data-reveal>
          <FrameCorners size={48} />

          <div className="relative mx-auto max-w-2xl text-center">
            <p className="label">Capítulo II · El método</p>
            <h2 className="mt-3 font-display text-4xl leading-[1.05] text-ink sm:text-5xl">
              Cuatro pasos.
              <br />
              <span className="italic text-leather">Ninguna cuenta.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-ink-soft">
              Este libro no guarda tu historial ni te pide registro. Solo toma un enlace, lo
              convierte y te devuelve un archivo.
            </p>
          </div>

          <Divider className="mx-auto my-8 max-w-md" />

          <div className="relative grid gap-4 sm:grid-cols-2">
            {STEPS.map(({ numeral, title, text, Icon }) => (
              <article
                key={numeral}
                className="group relative border border-ink/15 bg-paper-light/30 p-5 transition duration-300 hover:-translate-y-1 hover:border-leather/40 hover:shadow-lift sm:p-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="font-display text-4xl leading-none text-leather/35 transition group-hover:text-leather/60">
                    {numeral}
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-full border border-leather/30 bg-paper/60 text-leather">
                    <Icon size={19} />
                  </span>
                </div>
                <h3 className="mt-4 font-display text-2xl text-ink">{title}</h3>
                <p className="mt-2 text-ink-soft">{text}</p>
              </article>
            ))}
          </div>

          <p className="relative mt-7 flex items-center justify-center gap-2 text-center text-sm text-ink/50">
            <ClockIcon size={15} />
            Los archivos temporales se borran solos a los 10 minutos.
          </p>
        </div>
      </div>
    </section>
  );
}
