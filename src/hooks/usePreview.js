
import { useEffect, useState } from 'react';
import { validateConfig } from '@/shared/config.js';

const EDITOR =
  import.meta.env.VITE_EDITOR_ORIGIN ||
  (import.meta.env.DEV
    ? 'http://localhost:5174'
    : window.location.origin);

export function usePreview(enabled) {
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!enabled || window.parent === window) return;

    const on = (e) => {
      console.log('[KD PREVIEW] Pesan masuk:', {
        origin: e.origin,
        expectedOrigin: EDITOR,
        correctSource: e.source === window.parent,
        type: e.data?.type,
      });

      // Abaikan pesan dari origin lain (mis. ekstensi browser), tapi jangan diam jika
      // pesan jelas dari parent/editor dengan tipe yang kita kenal.
      if (e.source !== window.parent) return;
      if (e.data?.type !== 'kd:config') return;
      if (e.origin !== EDITOR) {
        const err = `Origin editor tidak cocok (${e.origin} != ${EDITOR}). Set VITE_EDITOR_ORIGIN.`;
        console.warn('[KD PREVIEW] Ditolak:', err);
        setError(err);
        return;
      }

      const errors = validateConfig(e.data.config);

      console.log('[KD PREVIEW] Hasil validasi:', errors);

      if (errors.length) {
        console.error('[KD PREVIEW] KONFIGURASI DITOLAK:', errors);
        setError(`Konfigurasi tidak valid: ${errors[0]}`);
        return;
      }

      console.log('[KD PREVIEW] KONFIGURASI DITERIMA');
      setError('');
      setMsg(e.data);
    };

    window.addEventListener('message', on);
    window.parent.postMessage({ type: 'kd:ready' }, EDITOR);

    return () => window.removeEventListener('message', on);
  }, [enabled]);

  useEffect(() => {
    if (msg?.selectedId && msg.scroll) {
      document
        .getElementById(msg.selectedId)
        ?.scrollIntoView({ block: 'start' });
    }
  }, [msg?.selectedId, msg?.scroll]);

  const select = (sectionId, elementId) =>
    window.parent.postMessage(
      { type: 'kd:select', sectionId, elementId },
      EDITOR
    );

  return { msg, error, select };
}
