import { useEffect, useRef } from 'react';
import type { SoundKind } from '../hooks/useSound';
import { useDownload } from '../hooks/useDownload';
import DownloadPanel from './DownloadPanel';
import FormatToggle from './FormatToggle';
import { CheckIcon, DownloadIcon, ShieldIcon } from './Icons';
import { Divider } from './Ornaments';
import PageSpread from './PageSpread';
import UrlInput from './UrlInput';

interface HeroProps {
  playSound?: (kind?: SoundKind) => void;
}

export default function Hero({ playSound }: HeroProps) {
  const download = useDownload();
  const panelRef = useRef<HTMLDivElement | null>(null);

  const {
    url,
    setUrl,
    format,
    setFormat,
    quality,
    setQuality,
    phase,
    info,
    job,
    error,
    busy,
    validUrl,
    canDownload,
    download: startDownload,
    retry,
    reset,
  } = download;

  useEffect(() => {
    if (phase === 'done') playSound?.('success');
    if (phase === 'error') playSound?.('error');
  }, [phase, playSound]);

  useEffect(() => {
    if (!['starting', 'downloading', 'done'].includes(phase)) return;
    if (typeof window === 'undefined' || window.innerWidth >= 1024) return;
    panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [phase]);

  let buttonLabel = 'Sellar y descargar';
  let ButtonIcon = DownloadIcon;

  if (phase === 'inspecting') buttonLabel = 'Leyendo el enlace…';
  else if (phase === 'starting') buttonLabel = 'Sellando…';
  else if (phase === 'downloading') buttonLabel = 'La tinta corre…';
  else if (phase === 'done') {
    buttonLabel = 'Archivo sellado';
    ButtonIcon = CheckIcon;
  }

  const left = (
    <div className="relative flex h-full flex-col gap-5 p-7 sm:p-10 lg:p-12 xl:p-14">
      <div>
        <p className="label">Capítulo I · El enlace</p>
        <h1 className="mt-4 font-display text-[2.9rem] leading-[0.95] text-ink sm:text-6xl">
          Guarda la voz.
          <br />
          <span className="italic text-leather">Conserva la imagen.</span>
        </h1>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-ink-soft">
          Pega un video de YouTube, Instagram o X, elige audio o video y deja que el libro lo convierta en un
          archivo tuyo. Sin cuentas, sin anuncios y sin dejar rastro.
        </p>
      </div>

      <Divider />

      <UrlInput
        value={url}
        onChange={setUrl}
        onSubmit={startDownload}
        disabled={busy}
        phase={phase}
        valid={validUrl}
        error={error}
      />

      <FormatToggle
        format={format}
        onFormat={setFormat}
        quality={quality}
        onQuality={setQuality}
        disabled={busy}
      />

      <div className="mt-auto space-y-3">
        <button
          type="button"
          onClick={startDownload}
          disabled={!canDownload || phase === 'done'}
          className="btn btn-primary w-full py-4 text-[0.82rem]"
        >
          <ButtonIcon size={18} />
          {buttonLabel}
        </button>

        <p className="flex items-center justify-center gap-2 text-center text-sm text-ink/45">
          <ShieldIcon size={15} />
          Sin cuentas ni historial. Los archivos temporales se borran a los 10 minutos.
        </p>
      </div>

      <span
        aria-hidden="true"
        className="absolute bottom-3 left-1/2 -translate-x-1/2 font-type text-[9px] uppercase tracking-[0.2em] text-ink/30"
      >
        01
      </span>
    </div>
  );

  const right = (
    <div
      ref={panelRef}
      className="relative flex h-full scroll-mt-24 flex-col p-7 sm:p-10 lg:p-12 xl:p-14"
    >
      <DownloadPanel
        phase={phase}
        info={info}
        job={job}
        error={error}
        format={format}
        quality={quality}
        onReset={reset}
        onRetry={retry}
      />

      <span
        aria-hidden="true"
        className="absolute bottom-3 left-1/2 -translate-x-1/2 font-type text-[9px] uppercase tracking-[0.2em] text-ink/30"
      >
        02
      </span>
    </div>
  );

  return (
    <section id="descargador" className="section relative px-4 pb-20 pt-28 sm:px-6 sm:pb-24 sm:pt-32">
      <div className="mx-auto max-w-book">
        <div className="mb-8 text-center" data-reveal>
          <p className="label label-on-dark">Archivo personal · audio y video</p>
          <p className="mt-2 font-display text-2xl italic text-paper/80 sm:text-3xl">
            Abre el libro. Pega el enlace. Guarda el archivo.
          </p>
        </div>

        <div className="relative" data-reveal>
          <div
            aria-hidden="true"
            className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 border border-gold/40 bg-gradient-to-b from-[#7a4f2b] to-[#4a2e18] px-4 py-1 font-type text-[9px] uppercase tracking-[0.24em] text-gold-soft shadow-lg"
          >
            MP3 · MP4
          </div>
          <PageSpread left={left} right={right} />
        </div>
      </div>
    </section>
  );
}
