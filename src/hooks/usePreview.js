import { useEffect, useState } from 'react';
import { validateConfig } from '@/shared/config.js';

const EDITOR = import.meta.env.VITE_EDITOR_ORIGIN || (import.meta.env.DEV ? 'http://localhost:5174' : window.location.origin);
/** Menerima konfigurasi draft dari Editor lewat postMessage (hanya dari origin Editor). */
export function usePreview(enabled) {
  const [msg, setMsg] = useState(null);
  useEffect(() => {
    if (!enabled || window.parent === window) return;
    const on = (e) => {
      if (e.origin !== EDITOR || e.source !== window.parent || e.data?.type !== 'kd:config' || validateConfig(e.data.config).length) return;
      setMsg(e.data);
    };
    window.addEventListener('message', on);
    window.parent.postMessage({ type: 'kd:ready' }, EDITOR);
    return () => window.removeEventListener('message', on);
  }, [enabled]);
  useEffect(() => { if (msg?.selectedId && msg.scroll) document.getElementById(msg.selectedId)?.scrollIntoView({ block: 'start' }); }, [msg?.selectedId, msg?.scroll]);
  const select = (sectionId, elementId) => window.parent.postMessage({ type: 'kd:select', sectionId, elementId }, EDITOR);
  return { msg, select };
}
