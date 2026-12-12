import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { SoundKind } from '../hooks/useSound';
import { KeyIcon } from './Icons';
import { Fleuron } from './Ornaments';
import WaxSeal from './WaxSeal';

interface BookCoverProps {
  onOpened: () => void;
  playSound?: (kind?: SoundKind) => void;
}

export default function BookCover({ onOpened, playSound }: BookCoverProps) {
  const [opening, setOpening] = useState(false);
  const openButtonRef = useRef<HTMLButtonElement | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    openButtonRef.current?.focus();
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onOpened();
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onOpened]);

  function openBook() {
    if (opening) return;
    setOpening(true);
    playSound?.('open');

    if (reduced) {
      onOpened();
      return;
    }

    window.setTimeout(onOpened, 1250);
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-wood-deep px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Portada de El Descargador"
      initial={{ opacity: 1 }}
      animate={opening ? { opacity: 0 } : { opacity: 1 }}
      transition={{ delay: opening ? 0.55 : 0, duration: 0.6, ease: 'easeInOut' }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(139,90,48,0.35),transparent_55%),radial-gradient(ellipse_at_50%_100%,rgba(0,0,0,0.7),transparent_60%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30 [background-image:radial-gradient(rgba(255,255,255,0.08)_0.7px,transparent_0.7px)] [background-size:4px_4px]"
      />

      <div className="relative" style={{ perspective: '1800px' }}>
        <motion.div
          className="book-cover-intro h-[min(62vh,560px)] w-[min(78vw,400px)]"
          animate={opening ? { rotateY: -112, x: 28 } : { rotateY: 0, x: 0 }}
          transition={
            reduced
              ? { duration: 0 }
              : { duration: 1.05, ease: [0.22, 1, 0.36, 1] }
          }
          style={{ transformOrigin: 'left center' }}
        >
          <div className="relative z-10 flex h-full flex-col items-center justify-between p-7 text-center sm:p-9">
            <p className="font-type text-[9px] uppercase tracking-[0.32em] text-gold-soft/80">
              Archivo personal · Vol. I
            </p>

            <div className="flex flex-col items-center">
              <Fleuron className="text-gold-soft/80" size={62} />
              <h1 className="mt-4 font-display text-[2.7rem] leading-[0.88] text-paper sm:text-5xl">
                El
                <br />
                <span className="italic">Descargador</span>
              </h1>
              <p className="mt-4 border-y border-gold-soft/25 bg-wood-deep/55 px-3 py-1.5 font-type text-[9px] uppercase tracking-[0.24em] text-gold-soft/80">
                Audio &amp; video de YouTube, Instagram y X
              </p>
            </div>

            <div className="flex flex-col items-center gap-2">
              <WaxSeal label="D" size={62} />
              <p className="font-type text-[9px] uppercase tracking-[0.28em] text-gold-soft/55">
                MMXXVI
              </p>
            </div>
          </div>
        </motion.div>

        <div
          aria-hidden="true"
          className="absolute -bottom-6 left-1/2 h-10 w-[105%] -translate-x-1/2 rounded-[50%] bg-black/55 blur-xl"
        />
      </div>

      <motion.div
        className="relative mt-10 flex flex-col items-center gap-3"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        <button
          ref={openButtonRef}
          type="button"
          onClick={openBook}
          className="btn btn-gold px-7 py-4 text-sm"
          aria-label="Abrir el libro"
        >
          <KeyIcon size={18} />
          Abrir el libro
        </button>
        <button
          type="button"
          onClick={() => {
            playSound?.('tap');
            onOpened();
          }}
          className="font-type text-[10px] uppercase tracking-[0.18em] text-paper/45 transition hover:text-paper/80"
        >
          Entrar sin animación
        </button>
      </motion.div>

      <p className="relative mt-6 max-w-xs text-center font-body text-sm text-paper/35">
        Se recomienda sonido. Nada se reproduce hasta que abras el libro.
      </p>
    </motion.div>
  );
}
