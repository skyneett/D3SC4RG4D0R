import { motion, useReducedMotion } from 'framer-motion';
import type { ComponentType } from 'react';
import type { DownloadFormat, DownloadQuality, Mp3Quality, Mp4Quality } from '../types/media';
import { FilmIcon, MusicIcon } from './Icons';

type QualityOption<T extends string> = { value: T; label: string };
type IconComponent = ComponentType<{ size?: number; className?: string }>;

export const MP3_QUALITIES: ReadonlyArray<QualityOption<Mp3Quality>> = [
  { value: '320K', label: '320 kbps · alta' },
  { value: '192K', label: '192 kbps · media' },
  { value: '128K', label: '128 kbps · ligera' },
];

export const MP4_QUALITIES: ReadonlyArray<QualityOption<Mp4Quality>> = [
  { value: 'best', label: 'Mejor disponible' },
  { value: '1080', label: '1080p · full' },
  { value: '720', label: '720p · nítida' },
  { value: '480', label: '480p · ligera' },
];

const TABS: ReadonlyArray<{
  id: DownloadFormat;
  label: string;
  hint: string;
  Icon: IconComponent;
}> = [
  { id: 'mp3', label: 'MP3', hint: 'solo audio', Icon: MusicIcon },
  { id: 'mp4', label: 'MP4', hint: 'audio + video', Icon: FilmIcon },
];

interface FormatToggleProps {
  format: DownloadFormat;
  onFormat: (format: DownloadFormat) => void;
  quality: DownloadQuality;
  onQuality: (quality: DownloadQuality) => void;
  disabled?: boolean;
}

export default function FormatToggle({
  format,
  onFormat,
  quality,
  onQuality,
  disabled = false,
}: FormatToggleProps) {
  const reduced = useReducedMotion();
  const options: ReadonlyArray<QualityOption<DownloadQuality>> =
    format === 'mp3' ? MP3_QUALITIES : MP4_QUALITIES;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <span className="label">Formato</span>
        <span className="font-type text-[10px] uppercase tracking-[0.16em] text-ink/40">
          {format === 'mp3' ? 'audio · mp3' : 'video · mp4'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Formato de descarga">
        {TABS.map(({ id, label, hint, Icon }) => {
          const active = format === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onFormat(id)}
              disabled={disabled}
              className={`relative overflow-hidden border px-3 py-3 text-left transition ${
                active
                  ? 'border-leather text-paper'
                  : 'border-ink/20 bg-paper-light/30 text-ink hover:border-ink/40'
              } disabled:cursor-not-allowed disabled:opacity-55`}
            >
              {active && (
                <motion.span
                  layoutId="format-tab-fill"
                  className="absolute inset-0 bg-gradient-to-b from-[#7a4f2b] to-[#4a2e18]"
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 420, damping: 34 }
                  }
                />
              )}
              <span className="relative z-10 flex items-center gap-2.5">
                <Icon size={20} className={active ? 'text-gold-soft' : 'text-leather'} />
                <span className="flex flex-col">
                  <span className="font-display text-xl leading-none">{label}</span>
                  <span
                    className={`mt-0.5 font-type text-[9px] uppercase tracking-[0.12em] ${
                      active ? 'text-paper/65' : 'text-ink/45'
                    }`}
                  >
                    {hint}
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <label htmlFor="quality" className="label shrink-0">
          Calidad
        </label>
        <select
          id="quality"
          value={quality}
          onChange={(event) => onQuality(event.target.value as DownloadQuality)}
          disabled={disabled}
          className="select-vintage"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
