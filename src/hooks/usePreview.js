
import { useEffect, useState } from 'react';
import { validateConfig } from '@/shared/config.js';

const EDITOR =
  import.meta.env.VITE_EDITOR_ORIGIN ||
  (import.meta.env.DEV
    ? 'http://localhost:5174'
    : window.location.origin);

export function usePreview(enabled) {
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (!enabled || window.parent === window) return;

    const on = (e) => {
      console.log('[KD PREVIEW] Pesan masuk:', {
        origin: e.origin,
        expectedOrigin: EDITOR,
        correctSource: e.source === window.parent,
        type: e.data?.type,
      });

      if (e.origin !== EDITOR) {
        console.warn('[KD PREVIEW] Ditolak: origin tidak cocok');
        return;
      }

      if (e.source !== window.parent) {
        console.warn('[KD PREVIEW] Ditolak: source bukan parent');
        return;
      }

      if (e.data?.type !== 'kd:config') return;

      const errors = validateConfig(e.data.config);

      console.log('[KD PREVIEW] Hasil validasi:', errors);

      if (errors.length) {
        console.error('[KD PREVIEW] KONFIGURASI DITOLAK:', errors);
        return;
      }

      console.log('[KD PREVIEW] KONFIGURASI DITERIMA');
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

  return { msg, select };
}
