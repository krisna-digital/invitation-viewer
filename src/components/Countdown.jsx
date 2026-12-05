import { useEffect, useState } from 'react';
export default function Countdown({ data }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const target = Date.parse(data.target);
  if (Number.isNaN(target)) return null;
  const s = Math.floor((target - now) / 1000);
  if (s <= 0) return <p data-reveal className="txt">{data.doneText}</p>;
  const parts = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
  return <div data-reveal className="grid w-full grid-cols-4 gap-2" role="timer">{parts.map((v, i) => (
    <div key={i} className="card !px-1 !py-4 text-center">
      <div className="tabular-nums" style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(26px, 8vw, 46px)', color: 'var(--heading)' }}>{String(v).padStart(2, '0')}</div>
      <div className="text-[10px] uppercase tracking-widest sm:text-xs">{data.labels[i]}</div>
    </div>))}</div>;
}
