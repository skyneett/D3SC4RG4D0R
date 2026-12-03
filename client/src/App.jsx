import { useCallback, useLayoutEffect, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from 'framer-motion';
import { useSound } from './hooks/useSound.js';
import Author from './components/Author.jsx';
import BookCover from './components/BookCover.jsx';
import FinalCTA from './components/FinalCTA.jsx';
import Footer from './components/Footer.jsx';
import Hero from './components/Hero.jsx';
import HowItWorks from './components/HowItWorks.jsx';
import Navbar from './components/Navbar.jsx';
import Testimonials from './components/Testimonials.jsx';

gsap.registerPlugin(ScrollTrigger);

const COVER_KEY = 'eldescargador:opened';

function hasOpened() {
  if (typeof window === 'undefined') return false;
  try {
    return window.sessionStorage.getItem(COVER_KEY) === '1';
  } catch {
    return false;
  }
}

export default function App() {
  const [opened, setOpened] = useState(hasOpened);
  const sound = useSound();
  const reduced = useReducedMotion();

  const handleOpened = useCallback(() => {
    setOpened(true);
    try {
      window.sessionStorage.setItem(COVER_KEY, '1');
    } catch {
      // Sin sesión, la portada vuelve a mostrarse al recargar.
    }
  }, []);

  const showCover = useCallback(() => {
    try {
      window.sessionStorage.removeItem(COVER_KEY);
    } catch {
      // Sin persistencia.
    }
    setOpened(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useLayoutEffect(() => {
    if (!opened || reduced || typeof window === 'undefined') return undefined;

    const context = gsap.context(() => {
      gsap.utils.toArray('[data-reveal]').forEach((element) => {
        gsap.fromTo(
          element,
          { autoAlpha: 0, y: 34 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: element,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });
    });

    const refresh = window.setTimeout(() => ScrollTrigger.refresh(), 120);

    return () => {
      window.clearTimeout(refresh);
      context.revert();
    };
  }, [opened, reduced]);

  return (
    <>
      {!opened && (
        <BookCover onOpened={handleOpened} playSound={sound.play} />
      )}

      <div
        aria-hidden={!opened}
        inert={opened ? undefined : ''}
        className={opened ? '' : 'pointer-events-none'}
      >
        <a
          href="#descargador"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:border focus:border-ink/20 focus:bg-paper focus:px-4 focus:py-2 focus:font-type focus:text-xs focus:text-ink"
        >
          Saltar al descargador
        </a>

        <div id="top" />
        <Navbar soundEnabled={sound.enabled} onToggleSound={sound.toggle} />

        <main>
          <Hero playSound={sound.play} />
          <HowItWorks />
          <Author />
          <Testimonials />
          <FinalCTA />
        </main>

        <Footer onShowCover={showCover} />
      </div>
    </>
  );
}
