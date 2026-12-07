import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import Invitation from '@/components/Invitation.jsx';
import { getInvitation } from '@/services/invitation.js';
import { usePreview } from '@/hooks/usePreview.js';
import { validateConfig } from '@/shared/config.js';

const params = new URLSearchParams(window.location.search);
const slug = params.get('event')?.trim() ?? '';
const guest = (params.get('to') ?? '').trim().slice(0, 100);
const isPreview = params.get('preview') === '1';

// Normalisasi ringan agar konfigurasi lama/tidak lengkap tetap bisa dirender.
function normalizeConfig(c) {
  if (!c || typeof c !== 'object') return c;
  const sections = Array.isArray(c.sections) ? c.sections.map((s) => ({
    ...s,
    style: s?.style && typeof s.style === 'object' ? s.style : {},
    data: s?.data && typeof s.data === 'object' ? s.data : {},
    animation: s?.animation && typeof s.animation === 'object' ? s.animation : { type: 'none', duration: 1, delay: 0, stagger: 0 },
    elements: Array.isArray(s?.elements) ? s.elements : [],
    ornaments: Array.isArray(s?.ornaments) ? s.ornaments : [],
  })) : [];
  return {
    ...c,
    theme: c.theme && typeof c.theme === 'object' ? c.theme : {},
    opening: c.opening && typeof c.opening === 'object' ? c.opening : {},
    music: c.music && typeof c.music === 'object' ? c.music : {},
    settings: c.settings && typeof c.settings === 'object' ? c.settings : {},
    sections,
  };
}

const Notice = ({ title, text, retry }) => (
  <main className="grid min-h-svh place-items-center px-6 text-center text-stone-700">
    <div><h1 className="font-serif text-3xl">{title}</h1><p className="mt-3 text-sm">{text}</p>{retry && <button className="btn btn-outline mt-6" onClick={retry}>Coba lagi</button>}</div>
  </main>);

function Public() {
  const [state, setState] = useState({ loading: true });
  const [wishes, setWishes] = useState([]);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!slug) return;
    const ac = new AbortController();
    setState({ loading: true });
    getInvitation(slug, ac.signal).then((d) => {
      const errors = validateConfig(d.config);
      if (errors.length) throw new Error(errors[0] || 'Data undangan tidak valid');
      document.title = d.title;
      setWishes(Array.isArray(d.wishes) ? d.wishes : []);
      setState({ data: { ...d, config: normalizeConfig(d.config) } });
    }).catch((e) => e.name !== 'AbortError' && setState({ error: e }));
    return () => ac.abort();
  }, [attempt]);
  if (!slug) return <Notice title="Krisna Digital Invitation" text="Buka tautan undangan yang Anda terima." />;
  if (state.error) return state.error.status === 404 ? <Notice title="Undangan tidak ditemukan" text="Periksa kembali tautan Anda atau hubungi pengundang." />
    : <Notice title="Gagal memuat" text={state.error.message} retry={() => setAttempt((a) => a + 1)} />;
  if (state.loading) return <main className="grid min-h-svh place-items-center" aria-busy="true"><Loader2 className="animate-spin text-stone-500" aria-label="Memuat" /></main>;
  return <Invitation config={state.data.config} guest={guest} slug={slug} wishes={wishes}
    onWish={(w) => setWishes((p) => [w, ...p].slice(0, 50))} />;
}

function Preview() {
  const { msg, error, select } = usePreview(true);
  if (!msg) return <Notice title="Preview" text={error || 'Menunggu data dari Editor…'} />;
  return <Invitation key={msg.nonce} config={normalizeConfig(msg.config)} guest={msg.guest} preview={!msg.live} showOpening={msg.live} selectedId={msg.selectedId} onSelect={msg.live ? undefined : select} />;
}
export default function App() { return isPreview ? <Preview /> : <Public />; }
