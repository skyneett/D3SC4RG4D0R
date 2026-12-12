import type { JobState } from '../types/media';
import { InkDrop } from './Ornaments';

interface InkProgressProps {
  job?: JobState | null;
}

export default function InkProgress({ job }: InkProgressProps) {
  const progress = Math.max(0, Math.min(100, Number(job?.progress) || 0));
  const display = Math.round(progress);
  const status = job?.status || 'queued';
  const active = status === 'queued' || status === 'downloading' || status === 'processing';

  const stage =
    status === 'queued'
      ? 'En cola, esperando turno…'
      : status === 'processing'
        ? 'Encordernando el archivo…'
        : job?.stage || 'Descargando…';

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-type text-[11px] uppercase tracking-[0.12em] text-ink-soft">
          {active && <InkDrop />}
          {stage}
        </p>
        <p className="font-display text-3xl leading-none text-leather">{display}%</p>
      </div>

      <div
        className="ink-bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={display}
        aria-label="Progreso de la descarga"
      >
        <div className="ink-bar-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="grid grid-cols-3 gap-2 border-t border-ink/15 pt-3 text-center">
        <div>
          <p className="font-type text-[9px] uppercase tracking-[0.14em] text-ink/45">Velocidad</p>
          <p className="mt-1 font-type text-xs text-ink">{job?.speed || '—'}</p>
        </div>
        <div className="border-x border-ink/15">
          <p className="font-type text-[9px] uppercase tracking-[0.14em] text-ink/45">Restante</p>
          <p className="mt-1 font-type text-xs text-ink">{job?.eta || '—'}</p>
        </div>
        <div>
          <p className="font-type text-[9px] uppercase tracking-[0.14em] text-ink/45">Tamaño</p>
          <p className="mt-1 font-type text-xs text-ink">{job?.total || '—'}</p>
        </div>
      </div>

      <p className="text-center text-sm text-ink/50" aria-live="polite">
        La tinta corre. No cierres esta página hasta que el sello aparezca.
      </p>
    </div>
  );
}
