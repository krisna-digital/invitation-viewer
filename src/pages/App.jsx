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

const Notice = ({ title, text, retry }) => (
  <main className="grid min-h-svh place-items-center px-6 text-center text-stone-700">
    <div><h1 className="font-serif text-3xl">{title}</h1><p className="mt-3 text-sm">{text}</p>{retry && <button className="btn btn-outline mt-6" onClick={retry}>Coba lagi</button>}</div>
  </main>);

function Public() {
  const [state, setState] = useState({ loading: true });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!slug) return;
    const ac = new AbortController();
    setState({ loading: true });
    getInvitation(slug, ac.signal).then((d) => {
      if (validateConfig(d.config).length) throw new Error('Data undangan tidak valid');
      document.title = d.title; setState({ data: d });
    }).catch((e) => e.name !== 'AbortError' && setState({ error: e }));
    return () => ac.abort();
  }, [attempt]);
  if (!slug) return <Notice title="Krisna Digital Invitation" text="Buka tautan undangan yang Anda terima." />;
  if (state.error) return state.error.status === 404 ? <Notice title="Undangan tidak ditemukan" text="Periksa kembali tautan Anda atau hubungi pengundang." />
    : <Notice title="Gagal memuat" text={state.error.message} retry={() => setAttempt((a) => a + 1)} />;
  if (state.loading) return <main className="grid min-h-svh place-items-center" aria-busy="true"><Loader2 className="animate-spin text-stone-500" aria-label="Memuat" /></main>;
  return <Invitation config={state.data.config} guest={guest} slug={slug} />;
}

function Preview() {
  const { msg, select } = usePreview(true);
  if (!msg) return <Notice title="Preview" text="Menunggu data dari Editor…" />;
  return <Invitation key={msg.nonce} config={msg.config} guest={msg.guest} preview={!msg.live} showOpening={msg.live} selectedId={msg.selectedId} onSelect={msg.live ? undefined : select} />;
}
export default function App() { return isPreview ? <Preview /> : <Public />; }
