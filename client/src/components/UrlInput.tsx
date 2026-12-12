import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { Phase } from '../types/media';
import { AlertIcon, CheckIcon, LinkIcon, PasteIcon, XIcon } from './Icons';
import { InkDrop } from './Ornaments';

interface UrlInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  disabled?: boolean;
  phase?: Phase;
  valid?: boolean;
  error?: string;
}

export default function UrlInput({
  value,
  onChange,
  onSubmit,
  disabled = false,
  phase = 'idle',
  valid = false,
  error = '',
}: UrlInputProps) {
  const [pasteError, setPasteError] = useState('');
  const [pasting, setPasting] = useState(false);

  const inspecting = phase === 'inspecting';
  const recognized = valid && ['ready', 'starting', 'downloading', 'done'].includes(phase);
  const showError = Boolean(error) || (value.trim().length > 0 && !valid && !inspecting);

  async function pasteFromClipboard() {
    setPasteError('');
    setPasting(true);
    try {
      const text = await navigator.clipboard.readText();
      if (text) onChange(text.trim());
    } catch {
      setPasteError('No pudimos leer el portapapeles. Pega el enlace con Ctrl+V.');
    } finally {
      setPasting(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      if (!disabled) onSubmit?.();
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between gap-3">
        <label htmlFor="media-url" className="label whitespace-nowrap">
          Enlace del video
        </label>
        <span className="hidden font-type text-[10px] uppercase tracking-[0.18em] text-ink/40 sm:inline">
          YouTube · Instagram · X
        </span>
      </div>

      <div className="group relative">
        <LinkIcon
          size={18}
          className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-ink/45"
        />
        <input
          id="media-url"
          type="url"
          inputMode="url"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="https://www.youtube.com/watch?v=..."
          className="input-line pl-8"
          aria-invalid={showError}
          aria-describedby="url-help"
        />

        <div className="absolute right-0 top-1/2 flex -translate-y-1/2 items-center gap-1">
          {value ? (
            <button
              type="button"
              onClick={() => onChange('')}
              disabled={disabled}
              className="rounded p-1.5 text-ink/45 transition hover:bg-ink/5 hover:text-wax disabled:opacity-40"
              aria-label="Borrar enlace"
            >
              <XIcon size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={pasteFromClipboard}
              disabled={disabled || pasting}
              className="rounded p-1.5 text-ink/45 transition hover:bg-ink/5 hover:text-leather disabled:opacity-40"
              aria-label="Pegar enlace del portapapeles"
              title="Pegar"
            >
              <PasteIcon size={16} />
            </button>
          )}
        </div>
      </div>

      <div id="url-help" className="min-h-[1.25rem] text-sm" aria-live="polite">
        {pasteError ? (
          <p className="flex items-center gap-1.5 text-wax">
            <AlertIcon size={14} /> {pasteError}
          </p>
        ) : showError ? (
          <p className="flex items-center gap-1.5 text-wax">
            <AlertIcon size={14} /> {error || 'Pega un enlace válido de YouTube, Instagram o X.'}
          </p>
        ) : inspecting ? (
          <p className="flex items-center gap-2 text-ink-soft">
            <InkDrop /> Leyendo la carátula del video…
          </p>
        ) : recognized ? (
          <p className="flex items-center gap-1.5 text-leather">
            <CheckIcon size={14} /> Enlace reconocido. Revisa el formato y suelta la tinta.
          </p>
        ) : (
          <p className="text-ink/45">
            Acepta videos individuales. Las listas y los canales no se pueden encuadernar.
          </p>
        )}
      </div>
    </div>
  );
}
