import { useCallback, useEffect, useRef, useState } from 'react';
import type { PolySynth } from 'tone';

const STORAGE_KEY = 'eldescargador:sound';
export type SoundKind = 'tap' | 'success' | 'error' | 'open';
let tonePromise: Promise<typeof import('tone')> | null = null;

function loadTone(): Promise<typeof import('tone')> {
  if (!tonePromise) tonePromise = import('tone');
  return tonePromise;
}

function readPreference() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function useSound() {
  const [enabled, setEnabled] = useState(readPreference);
  const synthRef = useRef<PolySynth | null>(null);

  useEffect(() => {
    return () => {
      synthRef.current?.dispose();
      synthRef.current = null;
    };
  }, []);

  const getSynth = useCallback(async () => {
    const Tone = await loadTone();
    if (!synthRef.current) {
      synthRef.current = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: {
          attack: 0.008,
          decay: 0.18,
          sustain: 0.08,
          release: 0.5,
        },
      }).toDestination();
      synthRef.current.maxPolyphony = 4;
    }
    return synthRef.current;
  }, []);

  const play = useCallback(async (kind: SoundKind = 'tap') => {
    if (!enabled) return;

    try {
      const Tone = await loadTone();
      if (Tone.getContext().state !== 'running') {
        await Tone.start();
      }

      const synth = await getSynth();
      synth.volume.value = -20;
      const now = Tone.now() + 0.01;

      if (kind === 'success') {
        synth.triggerAttackRelease('C4', '16n', now);
        synth.triggerAttackRelease('E4', '16n', now + 0.11);
        synth.triggerAttackRelease('G4', '8n', now + 0.22);
        return;
      }

      if (kind === 'error') {
        synth.triggerAttackRelease('A3', '16n', now);
        synth.triggerAttackRelease('F3', '8n', now + 0.13);
        return;
      }

      if (kind === 'open') {
        synth.triggerAttackRelease('D3', '16n', now);
        synth.triggerAttackRelease('A3', '8n', now + 0.1);
        return;
      }

      synth.triggerAttackRelease('D4', '32n', now);
    } catch {
      // El audio es opcional: si el navegador lo bloquea, seguimos sin sonido.
    }
  }, [enabled, getSynth]);

  const toggle = useCallback(async () => {
    if (enabled) {
      setEnabled(false);
      try {
        localStorage.setItem(STORAGE_KEY, 'off');
      } catch {
        // Sin persistencia.
      }
      return;
    }

    try {
      const Tone = await loadTone();
      await Tone.start();
    } catch {
      // El navegador puede bloquearlo hasta un gesto; el clic ya es un gesto.
    }

    setEnabled(true);
    try {
      localStorage.setItem(STORAGE_KEY, 'on');
    } catch {
      // Sin persistencia.
    }
  }, [enabled]);

  return { enabled, play, toggle };
}
