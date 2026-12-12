import { useEffect, useState } from 'react';
import { fetchToolStatus, updateYtdlp } from '../lib/api';
import { AlertIcon, ArrowRightIcon, CheckIcon } from './Icons';

export default function ToolUpdater() {
  const [version, setVersion] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    fetchToolStatus(controller.signal)
      .then((data) => {
        if (data?.version) setVersion(data.version);
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  async function handleUpdate() {
    setBusy(true);
    setMessage('');
    setError('');

    try {
      const data = await updateYtdlp();
      if (data?.version) setVersion(data.version);
      setMessage(data?.message || 'yt-dlp actualizado.');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'No se pudo actualizar yt-dlp.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 border-t border-gold/15 pt-3" aria-live="polite">
      <div className="flex items-center justify-between gap-3">
        <p className="font-type text-[9px] uppercase tracking-[0.14em] text-paper/35">Herramienta</p>
        <span className="font-type text-[9px] uppercase tracking-[0.12em] text-paper/45">
          yt-dlp {version || '—'}
        </span>
      </div>

      <button
        type="button"
        onClick={handleUpdate}
        disabled={busy}
        className="mt-2 inline-flex items-center gap-2 font-type text-[10px] uppercase tracking-[0.14em] text-gold-soft/75 transition hover:text-gold-soft disabled:cursor-wait disabled:opacity-50"
      >
        {busy ? 'Actualizando…' : 'Actualizar yt-dlp'}
        <ArrowRightIcon size={14} />
      </button>

      {message && (
        <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-paper/55">
          <CheckIcon size={13} className="mt-0.5 shrink-0 text-gold-soft" />
          {message}
        </p>
      )}

      {error && (
        <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-paper/55">
          <AlertIcon size={13} className="mt-0.5 shrink-0 text-wax" />
          {error}
        </p>
      )}
    </div>
  );
}
