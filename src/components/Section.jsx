import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { MapPin } from 'lucide-react';
import { useSectionAnimation } from '@/animations/scroll.js';
import Element from './Elements.jsx';
import Ornament from './Ornament.jsx';
import Countdown from './Countdown.jsx';
import LazyVideo from './LazyVideo.jsx';
import Gift from './Gift.jsx';
import Udb2Body, { Udb2Closing, Udb2Hero } from './Udb2.jsx';
import TanpafotoBody, { TanpafotoClosing, TanpafotoHero } from './Tanpafoto.jsx';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const Gallery = lazy(() => import('./Gallery.jsx'));
const Rsvp = lazy(() => import('./Rsvp.jsx'));
function Mounted({ onReady, children }) {
  useEffect(() => { onReady(); ScrollTrigger.refresh(); }, []);
  return <div className="w-full min-w-0">{children}</div>;
}
const Loaded = ({ onReady, children }) => <Suspense fallback={<div className="h-40" />}><Mounted onReady={onReady}>{children}</Mounted></Suspense>;

function Body({ section, onReady, ...ctx }) {
  const d = section.data;
  switch (section.type) {
    case 'gallery': return <Loaded onReady={onReady}><Gallery data={d} /></Loaded>;
    case 'video': return d.src ? <div data-reveal className="w-full"><LazyVideo {...d} /></div> : null;
    case 'countdown': return <Countdown data={d} />;
    case 'gift': return <Gift data={d} />;
    case 'rsvp': return <Loaded onReady={onReady}><Rsvp data={d} {...ctx} /></Loaded>;
    case 'event': return <div className="grid w-full gap-4">{(d.items || []).map((i, idx) => (
      <article data-reveal key={i.id} className="card">
        <h3 className="txt text-2xl" style={{ fontFamily: 'var(--font-heading)', color: 'var(--heading)' }}>{i.title}</h3>
        <p className="txt mt-3">{i.date}</p><p className="txt">{i.time}</p>
        <p className="txt mt-3 font-semibold">{i.venue}</p><p className="txt text-sm opacity-80">{i.address}</p>
        {idx === 0 && Array.isArray(d.events) && d.events.some((e) => e && (e.title || e.person)) && (
          <div className="event-extras">
            {d.events.filter((e) => e && (e.title || e.person)).map((e, k) => (
              <div className="event-extra" key={e.id || k}>
                {e.title && <div className="event-extra-title">{e.title}</div>}
                {e.person && <p className="event-extra-person">{e.person}</p>}
              </div>
            ))}
          </div>
        )}
      </article>))}</div>;
    case 'location': return (
      <div data-reveal className="card w-full">
        <MapPin className="mx-auto mb-3" style={{ color: 'var(--accent)' }} />
        <p className="txt text-xl font-semibold">{d.venue}</p><p className="txt mt-1 opacity-80">{d.address}</p>
        {/^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/.test(d.embedUrl) && <iframe title="Peta lokasi" src={d.embedUrl} loading="lazy" className="mt-4 h-64 w-full rounded-xl border-0" />}
        {d.mapUrl && <a className="btn btn-solid mt-5" href={d.mapUrl} target="_blank" rel="noopener noreferrer">{d.buttonText}</a>}
      </div>);
    default: return null;
  }
}

export default function Section({ section, index, active, selected, onSelect, onGate, preset, ...ctx }) {
  const ref = useRef(null);
  const s = section.style;
  const udb2 = preset === 'udb2';
  const tanpafoto = preset === 'tanpafoto';
  const themed = udb2 || tanpafoto;
  const footer = section.type === 'closing';
  const [ready, setReady] = useState(themed ? 1 : 0);
  useSectionAnimation(ref, section, active, ready);
  const gateFor = (el) => (onGate && onGate.id === el.id ? onGate.run : undefined);
  // Sampul preset ini punya slider latar + gelombang, jadi dirender tanpa pembungkus .sec-inner.
  if (udb2 && section.type === 'hero') {
    return (
      <section ref={ref} id={section.id} className={`sec s-hero udb2-hero-section ${selected ? 'selected' : ''}`} onClickCapture={onSelect} style={{ background: '#000', color: '#fff' }}>
        <Udb2Hero section={section} index={index} active={active || Boolean(ctx.preview)} guest={ctx.guest} onGate={onGate} />
      </section>
    );
  }
  // Sampul "tanpafoto": bunga di sudut + tombol Buka Undangan langsung menuju section pembuka.
  if (tanpafoto && section.type === 'hero') {
    return (
      <section ref={ref} id={section.id} className={`sec s-hero tf-hero-section ${selected ? 'selected' : ''}`} onClickCapture={onSelect} style={{ background: '#fffbf9', color: '#222' }}>
        <TanpafotoHero section={section} index={index} active={active || Boolean(ctx.preview)} guest={ctx.guest} onGate={onGate} />
      </section>
    );
  }
  // Footer (Matur Suksma / Krisna Digital): hitam, teks putih, lebih ringkas.
  // Preset udb2 & tanpafoto memakai footer terang sesuai template aslinya.
  const bg = footer && !themed ? { background: '#000000' }
    : s.bgType === 'color' ? { background: s.bg }
    : s.bgType === 'gradient' ? { background: `linear-gradient(${s.gradientAngle}deg, ${s.gradientFrom}, ${s.gradientTo})` }
    : s.bgType === 'image' && s.bgImage ? { backgroundImage: `url(${JSON.stringify(s.bgImage)})`, backgroundColor: s.bg } : null;
  const darkFooter = footer && !themed;
  return (
    <section ref={ref} id={section.id} className={`sec s-${section.type} ${selected ? 'selected' : ''} ${footer ? 'footer' : ''} ${udb2 ? 'udb2-section' : ''} ${tanpafoto ? 'tanpafoto-section' : ''}`} onClickCapture={onSelect}
      style={{ minHeight: footer ? undefined : (s.minHeight ? `${s.minHeight}svh` : undefined),
        paddingBlock: darkFooter ? Math.min(Number(s.paddingY) || 40, 36) : s.paddingY,
        justifyContent: { top: 'flex-start', center: 'center', bottom: 'flex-end' }[s.vAlign],
        color: darkFooter ? '#ffffff' : (s.textColor || undefined), '--heading': darkFooter ? '#ffffff' : (s.headingColor || 'var(--primary)'),
        border: s.borderWidth ? `${s.borderWidth}px solid ${s.borderColor}` : undefined }}>
      {bg && <div className="sec-bg" style={{ ...bg, opacity: footer ? 1 : s.opacity }} aria-hidden="true" />}
      {s.overlayOpacity > 0 && <div className="sec-overlay" style={{ background: s.overlayColor, opacity: s.overlayOpacity }} aria-hidden="true" />}
      {section.ornaments.map((o) => <Ornament key={o.id} o={o} color={s.ornamentColor || 'var(--accent)'} />)}
      <div className="sec-inner" style={{ gap: darkFooter ? Math.min(Number(s.gap) || 12, 10) : s.gap, textAlign: s.align, alignItems: 'stretch' }}>
        {tanpafoto ? (footer
          ? <TanpafotoClosing section={section} guest={ctx.guest} />
          : <TanpafotoBody section={section} index={index} active={active} guest={ctx.guest} slug={ctx.slug} preview={ctx.preview} onWish={ctx.onWish} wishes={ctx.wishes} />)
          : udb2 ? (footer
          ? <Udb2Closing section={section} guest={ctx.guest} />
          : <Udb2Body section={section} index={index} active={active} guest={ctx.guest} slug={ctx.slug} preview={ctx.preview} onWish={ctx.onWish} wishes={ctx.wishes} />)
          : footer ? <>
            {section.elements.filter((el) => el.type !== 'button').map((el) => <Element key={el.id} el={el} guest={ctx.guest} heroTitle={index === 0} />)}
            <div className="btn-row flex flex-wrap items-center justify-center gap-2">
              {section.elements.filter((el) => el.type === 'button').map((el) => <Element key={el.id} el={el} guest={ctx.guest} onGate={gateFor(el)} />)}
            </div>
          </> : section.elements.map((el) => <Element key={el.id} el={el} guest={ctx.guest} heroTitle={index === 0} onGate={gateFor(el)} />)}
        {!themed && <Body section={section} onReady={() => setReady(1)} {...ctx} />}
      </div>
    </section>
  );
}
