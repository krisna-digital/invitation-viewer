import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Copy } from 'lucide-react';

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const t = Object.assign(document.createElement('textarea'), { value: text });
    document.body.appendChild(t); t.select();
    const ok = document.execCommand('copy'); t.remove(); return ok;
  }
}
export default function Gift({ data }) {
  const [done, setDone] = useState(null);
  return <div className="grid w-full gap-4">{data.accounts.filter((a) => a.number).map((a) => (
    <article data-reveal key={a.id} className="card">
      <p className="txt text-sm uppercase tracking-widest opacity-80">{a.bank}</p>
      <p className="txt mt-2 text-2xl tabular-nums" style={{ fontFamily: 'var(--font-heading)', color: 'var(--heading)' }}>{a.number}</p>
      <p className="txt mt-1 text-sm">{a.name}</p>
      <motion.button type="button" whileTap={{ scale: 0.96 }} className="btn btn-outline mt-4" aria-live="polite"
        onClick={async () => { if (await copyText(a.number)) { setDone(a.id); setTimeout(() => setDone(null), 2000); } }}>
        {done === a.id ? <Check size={16} /> : <Copy size={16} />}{done === a.id ? data.copiedLabel : data.copyLabel}</motion.button>
    </article>))}</div>;
}
