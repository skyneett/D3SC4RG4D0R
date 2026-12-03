import { StarRow } from './Ornaments.jsx';

const QUOTES = [
  {
    quote:
      'Pegué el enlace de una entrevista que llevaba meses buscando y en dos minutos tenía el audio en mi biblioteca. Se siente como guardar un recorte de periódico.',
    name: 'Mara V.',
    role: 'Periodista',
  },
  {
    quote:
      'Lo uso para bajar clases y charlas. El progreso en vivo es un detalle tonto que en realidad tranquiliza: sabes que la tinta está corriendo.',
    name: 'Diego R.',
    role: 'Estudiante de filosofía',
  },
  {
    quote:
      'No me pidió cuenta, no me llenó de anuncios y el archivo desapareció del servidor a los diez minutos. Exactamente lo que quería.',
    name: 'Lucía P.',
    role: 'Editora independiente',
  },
];

export default function Testimonials() {
  return (
    <section id="testimonios" className="section px-4 py-16 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-book">
        <div className="mx-auto max-w-2xl text-center" data-reveal>
          <p className="label">Capítulo IV · Las voces</p>
          <h2 className="mt-3 font-display text-4xl leading-[1.05] text-paper sm:text-5xl">
            Lo que se dice
            <br />
            <span className="italic text-gold-soft">en la mesa.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-paper/65">
            Lectores, estudiantes y gente que prefiere tener sus archivos a mano.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3 md:gap-5">
          {QUOTES.map(({ quote, name, role }, index) => (
            <figure
              key={name}
              className="paper-sheet relative flex flex-col p-6 sm:p-7"
              data-reveal
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-5 top-2 font-display text-7xl leading-none text-leather/15"
              >
                &ldquo;
              </span>

              <StarRow className="relative" />

              <blockquote className="relative mt-4 flex-1 font-display text-xl leading-snug text-ink/85">
                {quote}
              </blockquote>

              <figcaption className="relative mt-5 border-t border-ink/15 pt-4">
                <p className="font-type text-[11px] uppercase tracking-[0.12em] text-ink">{name}</p>
                <p className="mt-1 text-sm text-ink/50">{role}</p>
              </figcaption>

              <span
                aria-hidden="true"
                className="absolute bottom-4 right-5 font-display text-3xl italic text-leather/20"
              >
                {String(index + 1).padStart(2, '0')}
              </span>
            </figure>
          ))}
        </div>

        <p className="mt-5 text-center font-type text-[9px] uppercase tracking-[0.16em] text-paper/35">
          Testimonios ilustrativos de esta demostración.
        </p>
      </div>
    </section>
  );
}
