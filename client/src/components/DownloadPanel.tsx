import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { DownloadFormat, DownloadQuality, JobState, MediaInfo, Phase } from '../types/media';
import { fileUrl } from '../lib/api';
import { asset } from '../lib/assets';
import { formatBytes, formatDuration } from '../lib/format';
import {
  AlertIcon,
  ArrowRightIcon,
  CheckIcon,
  DownloadIcon,
  FilmIcon,
  MusicIcon,
  YoutubeIcon,
} from './Icons';
import InkProgress from './InkProgress';
import { Divider, Fleuron, InkDrop } from './Ornaments';
import WaxSeal from './WaxSeal';

function qualityLabel(format: DownloadFormat, quality: DownloadQuality): string {
  if (format === 'mp3') {
    return quality === '320K' ? '320 kbps' : quality.replace('K', ' kbps');
  }
  return quality === 'best' ? 'Mejor disponible' : `${quality}p`;
}

interface PreviewProps {
  info: MediaInfo | null;
  format: DownloadFormat;
  quality: DownloadQuality;
  compact?: boolean;
}

function Preview({ info, format, quality, compact = false }: PreviewProps) {
  const title = info?.title || 'Video';
  const uploader = info?.uploader || 'Autor';
  const duration = formatDuration(info?.duration);
  const FormatIcon = format === 'mp3' ? MusicIcon : FilmIcon;
  const thumbnail = info?.thumbnail || asset('cover.png');

  return (
    <article className="overflow-hidden border border-ink/20 bg-paper-light/35">
      <div className={`relative overflow-hidden bg-wood-deep ${compact ? 'aspect-[16/7]' : 'aspect-video'}`}>
        <img
          src={thumbnail}
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover"
          style={{ filter: 'sepia(0.22) contrast(0.96) saturate(0.88)' }}
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = asset('cover.png');
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-wood-deep/80 via-wood-deep/10 to-transparent" />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 border border-gold-soft/40 bg-wood-deep/70 px-2 py-1 font-type text-[9px] uppercase tracking-[0.16em] text-paper backdrop-blur-sm">
          <FormatIcon size={12} className="text-gold-soft" />
          {format === 'mp3' ? 'Audio' : 'Video'}
        </span>
        <span className="absolute bottom-3 right-3 border border-paper/25 bg-wood-deep/70 px-2 py-1 font-type text-[10px] text-paper/90 backdrop-blur-sm">
          {duration}
        </span>
      </div>

      <div className={compact ? 'p-4' : 'p-4 sm:p-5'}>
        <h3 className={`font-display leading-tight text-ink ${compact ? 'text-xl' : 'text-2xl'}`}>
          {title}
        </h3>
        <p className="mt-1 flex items-center gap-1.5 font-type text-[10px] uppercase tracking-[0.12em] text-ink-soft">
          <YoutubeIcon size={13} className="text-wax" />
          {uploader}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-soft">
          <span className="font-type text-[11px] uppercase tracking-[0.06em]">
            {format.toUpperCase()} · {qualityLabel(format, quality)}
          </span>
          <span>{duration}</span>
        </div>
      </div>
    </article>
  );
}

function IdlePanel() {
  const steps = [
    'Pega el enlace en la página izquierda.',
    'Elige MP3 para escuchar o MP4 para conservar la imagen.',
    'Pulsa «Sellar y descargar» y observa cómo corre la tinta.',
  ];

  return (
    <div className="flex h-full flex-col justify-between gap-7">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="label">Ex Libris</p>
          <h2 className="mt-3 font-display text-4xl leading-[1.05] text-ink">
            Tu enlace,
            <br />
            <span className="italic text-leather">encuadernado.</span>
          </h2>
        </div>
        <div className="shrink-0 rounded-full border border-gold/40 px-3 py-2 text-center">
          <p className="font-type text-[8px] uppercase tracking-[0.14em] text-ink/45">Vol.</p>
          <p className="font-display text-2xl leading-none text-leather">I</p>
        </div>
      </div>

      <Divider />

      <ol className="space-y-4">
        {steps.map((step, index) => (
          <li key={step} className="flex gap-3">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-leather/35 font-display text-sm text-leather">
              {index + 1}
            </span>
            <p className="text-ink-soft">{step}</p>
          </li>
        ))}
      </ol>

      <div className="border-l-2 border-gold/50 pl-4">
        <p className="font-display text-xl italic text-ink/80">
          «Un archivo propio vale más que una pestaña abierta.»
        </p>
        <p className="mt-2 font-type text-[10px] uppercase tracking-[0.16em] text-ink/45">
          El Bibliotecario
        </p>
      </div>

      <p className="flex items-center gap-2 text-sm text-ink/50">
        <InkDrop />
        El progreso se escribe en vivo, sin recargar la página.
      </p>
    </div>
  );
}

function InspectingPanel() {
  return (
    <div className="flex h-full flex-col gap-5" aria-busy="true" aria-live="polite">
      <div className="flex items-center justify-between">
        <p className="label">Consultando la carátula</p>
        <InkDrop />
      </div>
      <div className="relative flex aspect-video items-center justify-center overflow-hidden border border-ink/15 bg-paper-deep/40">
        <div className="absolute inset-0 opacity-40 skeleton-line" style={{ height: '100%' }} />
        <div className="relative flex flex-col items-center gap-3">
          <InkDrop />
          <p className="font-type text-[10px] uppercase tracking-[0.16em] text-ink-soft">
            Leyendo el enlace…
          </p>
        </div>
      </div>
      <div className="space-y-3">
        <div className="skeleton-line w-4/5" />
        <div className="skeleton-line w-3/5" />
        <div className="skeleton-line w-2/5" />
      </div>
      <p className="mt-auto text-sm text-ink/50">
        Estamos leyendo el título, la duración y la miniatura.
      </p>
    </div>
  );
}

interface PreviewPanelProps {
  info: MediaInfo | null;
  format: DownloadFormat;
  quality: DownloadQuality;
}

function ReadyPanel({ info, format, quality }: PreviewPanelProps) {
  return (
    <div className="flex h-full flex-col gap-5">
      <div className="flex items-center justify-between">
        <p className="label">Vista previa</p>
        <span className="inline-flex items-center gap-1.5 font-type text-[10px] uppercase tracking-[0.12em] text-leather">
          <CheckIcon size={14} /> Listo
        </span>
      </div>

      <Preview info={info} format={format} quality={quality} />

      <Divider />

      <div className="space-y-2">
        <p className="font-display text-2xl text-ink">Todo listo para el sello.</p>
        <p className="text-ink-soft">
          El formato y la calidad están elegidos. Pulsa el botón de la página izquierda para
          empezar la descarga.
        </p>
      </div>

      <div className="mt-auto flex items-center gap-2 text-sm text-ink/50">
        <MusicIcon size={16} className="text-leather" />
        <span>{qualityLabel(format, quality)}</span>
        <span className="text-ink/25">·</span>
        <span>MP3 o MP4, tú decides.</span>
      </div>
    </div>
  );
}

function StartingPanel({ info, format, quality }: PreviewPanelProps) {
  return (
    <div className="flex h-full flex-col gap-5">
      <div className="flex items-center justify-between">
        <p className="label">Sellando el enlace</p>
        <InkDrop />
      </div>
      <Preview info={info} format={format} quality={quality} compact />
      <div className="flex items-center gap-2 font-type text-[10px] uppercase tracking-[0.14em] text-ink-soft">
        <InkDrop />
        Preparando la descarga…
      </div>
      <p className="mt-auto text-sm text-ink/50">
        En unos segundos verás el porcentaje, la velocidad y el tiempo restante.
      </p>
    </div>
  );
}

interface DownloadingPanelProps extends PreviewPanelProps {
  job: JobState | null;
}

function DownloadingPanel({ info, job, format, quality }: DownloadingPanelProps) {
  return (
    <div className="flex h-full flex-col gap-5">
      <div className="flex items-center justify-between">
        <p className="label">La tinta corre</p>
        <span className="inline-flex items-center gap-1.5 font-type text-[10px] uppercase tracking-[0.12em] text-leather">
          <DownloadIcon size={14} /> En curso
        </span>
      </div>

      <Preview info={info} format={format} quality={quality} compact />

      <InkProgress job={job || { id: '', status: 'queued', progress: 0 }} />
    </div>
  );
}

interface DonePanelProps extends PreviewPanelProps {
  job: JobState | null;
  onReset: () => void;
}

function DonePanel({ info, job, format, quality, onReset }: DonePanelProps) {
  const title = job?.title || info?.title || 'Tu archivo';
  const size = formatBytes(job?.size);
  const filename = job?.filename || '';
  const href = job?.id ? fileUrl(job.id) : '';

  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
      <WaxSeal label={format === 'mp3' ? 'MP3' : 'MP4'} size={112} animate />

      <div>
        <p className="label">Archivo sellado</p>
        <h2 className="mt-2 font-display text-4xl leading-tight text-ink">La página está lista.</h2>
        <p className="mx-auto mt-3 max-w-sm text-ink-soft">{title}</p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 border-y border-ink/15 px-5 py-3 font-type text-[10px] uppercase tracking-[0.1em] text-ink-soft">
        <span>{format.toUpperCase()}</span>
        <span className="text-ink/25">·</span>
        <span>{qualityLabel(format, quality)}</span>
        <span className="text-ink/25">·</span>
        <span>{size}</span>
      </div>

      <div className="w-full max-w-sm space-y-2">
        {href ? (
          <a href={href} download={filename || undefined} className="btn btn-primary w-full py-4">
            <DownloadIcon size={18} />
            Guardar archivo
          </a>
        ) : (
          <button type="button" disabled className="btn btn-primary w-full py-4">
            <DownloadIcon size={18} />
            Guardar archivo
          </button>
        )}
        <button type="button" onClick={onReset} className="btn btn-ghost w-full">
          Descargar otro
        </button>
      </div>

      {filename && (
        <p className="max-w-full break-all font-type text-[9px] uppercase tracking-[0.08em] text-ink/40">
          {filename}
        </p>
      )}

      <p className="max-w-xs text-sm text-ink/45">
        El archivo se borra del servidor a los 10 minutos. Guárdalo antes de cerrar el libro.
      </p>
    </div>
  );
}

interface ErrorPanelProps {
  error: string;
  onRetry: () => void;
  onReset: () => void;
}

function ErrorPanel({ error, onRetry, onReset }: ErrorPanelProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
      <WaxSeal label="!" tone="error" size={104} animate />

      <div>
        <p className="label text-wax">La tinta se corrió</p>
        <h2 className="mt-2 font-display text-4xl leading-tight text-ink">
          No se pudo completar.
        </h2>
        <p className="mx-auto mt-3 max-w-sm text-ink-soft">{error}</p>
      </div>

      <div className="flex w-full max-w-sm flex-col gap-2">
        <button type="button" onClick={onRetry} className="btn btn-primary w-full">
          <ArrowRightIcon size={16} />
          Intentar de nuevo
        </button>
        <button type="button" onClick={onReset} className="btn btn-ghost w-full">
          Empezar de nuevo
        </button>
      </div>

      <p className="flex items-start gap-2 text-left text-sm text-ink/45">
        <AlertIcon size={16} className="mt-0.5 shrink-0 text-wax" />
        Si el video es privado, tiene restricciones de edad o vive en una lista, prueba con otro
        enlace individual.
      </p>
    </div>
  );
}

interface DownloadPanelProps {
  phase: Phase;
  info: MediaInfo | null;
  job: JobState | null;
  error: string;
  format: DownloadFormat;
  quality: DownloadQuality;
  onReset: () => void;
  onRetry: () => void;
}

export default function DownloadPanel({
  phase,
  info,
  job,
  error,
  format,
  quality,
  onReset,
  onRetry,
}: DownloadPanelProps) {
  const reduced = useReducedMotion();

  let content: ReactNode = null;

  if (phase === 'inspecting') content = <InspectingPanel />;
  else if (phase === 'ready') content = <ReadyPanel info={info} format={format} quality={quality} />;
  else if (phase === 'starting') content = <StartingPanel info={info} format={format} quality={quality} />;
  else if (phase === 'downloading') {
    content = <DownloadingPanel info={info} job={job} format={format} quality={quality} />;
  } else if (phase === 'done') {
    content = (
      <DonePanel info={info} job={job} format={format} quality={quality} onReset={onReset} />
    );
  } else if (phase === 'error') {
    content = <ErrorPanel error={error} onRetry={onRetry} onReset={onReset} />;
  } else {
    content = <IdlePanel />;
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={phase}
        initial={reduced ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduced ? undefined : { opacity: 0, y: -8 }}
        transition={{ duration: reduced ? 0 : 0.24, ease: 'easeOut' }}
        className="h-full"
      >
        {content}
      </motion.div>
    </AnimatePresence>
  );
}
