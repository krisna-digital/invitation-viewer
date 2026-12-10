import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, MessageCircle, X } from 'lucide-react';
import { submitRsvp } from '@/services/invitation.js';
import { scrollToSection } from '@/animations/scroll.js';
import { textStyle } from '@/utils/style.js';
import LazyVideo from './LazyVideo.jsx';

const txt = (v, guest) => String(v ?? '').split('{tamu}').join(guest ?? '');
const isText = (el) => el?.type === 'text';

function textNodes(elements, guest, headingClass = 'udb2-script-title', bodyClass = 'udb2-italic') {
  return (elements || []).filter(isText).map((el) => (el.role === 'heading'
    ? <h2 key={el.id} className={`${headingClass} udb2-center`} data-reveal>{txt(el.content, guest)}</h2>
    : <p key={el.id} className={bodyClass} data-reveal style={el.style?.align ? textStyle(el) : undefined}>{txt(el.content, guest)}</p>));
}

function Buttons({ elements, guest, onGate }) {
  return (elements || []).filter((el) => el.type === 'button' && el.url).map((el) => {
    const anchor = el.url.startsWith('#');
    const run = onGate && onGate.id === el.id ? onGate.run : null;
    return <a key={el.id} className="udb2-btn-modal" href={el.url} data-reveal
      onClick={anchor ? (e) => { e.preventDefault(); if (run) run(); else scrollToSection(el.url.slice(1)); } : undefined}
      {...(anchor ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>{el.label}</a>;
  });
}

const WAVE = 'M473,67.3c-203.9,88.3-263.1-34-320.3,0C66,119.1,0,59.7,0,59.7V0h1000v59.7 c0,0-62.1,26.1-94.9,29.3c-32.8,3.3-62.8-12.3-75.8-22.1C806,49.6,745.3,8.7,694.9,4.7S492.4,59,473,67.3z';
const WAVE2 = 'M734,67.3c-45.5,0-77.2-23.2-129.1-39.1c-28.6-8.7-150.3-10.1-254,39.1 s-91.7-34.4-149.2,0C115.7,118.3,0,39.8,0,39.8V0h1000v36.5c0,0-28.2-18.5-92.1-18.5C810.2,18.1,775.7,67.3,734,67.3z';
const WAVE3 = 'M766.1,28.9c-200-57.5-266,65.5-395.1,19.5C242,1.8,242,5.4,184.8,20.6C128,35.8,132.3,44.9,89.9,52.5C28.6,63.7,0,0,0,0 h1000c0,0-9.9,40.9-83.6,48.1S829.6,47,766.1,28.9z';

/* ============================== SAMPUL ============================== */
export function Udb2Hero({ section, active, guest, onGate }) {
  const d = section.data || {};
  const slides = [section.style?.bgImage, d.bgImage2].filter(Boolean);
  const [index, setIndex] = useState(0);
  useEffect(() => { setIndex((i) => (i < slides.length ? i : 0)); }, [slides.length]);
  useEffect(() => {
    if (!active || slides.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 2000);
    return () => clearInterval(t);
  }, [active, slides.length]);
  return (
    <div className="udb2-hero">
      <div className="udb2-hero-slider">
        {slides.map((src, i) => <div key={i} className={`udb2-hero-slide${i === index ? ' is-active' : ''}`} style={{ backgroundImage: `url(${JSON.stringify(src)})` }} aria-hidden="true" />)}
        {!slides.length && <div className="udb2-hero-slide is-active" />}
        <div className="udb2-shape" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 100" preserveAspectRatio="none">
            <path className="udb2-shape-fill" opacity="0.33" d={WAVE} />
            <path className="udb2-shape-fill" opacity="0.66" d={WAVE2} />
            <path className="udb2-shape-fill" d={WAVE3} />
          </svg>
        </div>
      </div>
      <div className="udb2-hero-body" data-reveal>
        {section.elements.filter(isText).map((el) => (el.role === 'heading'
          ? <h1 key={el.id} className="udb2-hero-title font-script">{txt(el.content, guest)}</h1>
          : <p key={el.id} className="udb2-hero-date">{txt(el.content, guest)}</p>))}
        <Buttons elements={section.elements} guest={guest} onGate={onGate} />
      </div>
    </div>
  );
}

/* ============================== MEMPELAI ============================== */
function Person({ person }) {
  if (!person) return null;
  return (
    <div className="udb2-mempelai">
      <div className="udb2-mempelai-foto">
        {person.photo && <img className="udb2-frame" src={person.photo} alt={person.name || person.nickname || ''} loading="lazy" />}
      </div>
      <div className="udb2-mempelai-panggilan font-script">{person.nickname}</div>
      <div className="udb2-mempelai-nama">{person.name}</div>
      {person.detail && <div className="udb2-mempelai-detail udb2-italic">{person.detail}</div>}
      {person.parents && <div className="udb2-mempelai-ortu">{person.parents}</div>}
      {person.address && <div className="udb2-mempelai-alamat">{person.address}</div>}
    </div>
  );
}
export function Udb2Couple({ section, guest }) {
  const d = section.data || {};
  return (
    <div className="udb2-intro">
      {textNodes(section.elements, guest, 'udb2-intro-title', 'udb2-intro-text')}
      <div className="udb2-row">
        <Person person={d.groom} />
        <Person person={d.bride} />
      </div>
    </div>
  );
}

/* ============================== LOKASI ============================== */
export function Udb2Location({ section, guest }) {
  const d = section.data || {};
  const events = (Array.isArray(d.events) ? d.events : []).filter((e) => e && (e.title || e.person));
  return (
    <div className="udb2-location">
      {d.bgImage && <div className="udb2-location-overlay" style={{ backgroundImage: `linear-gradient(180deg, rgba(242,236,222,.4) 40%, #f3eddf 100%), url(${JSON.stringify(d.bgImage)})` }} aria-hidden="true" />}
      <div className="udb2-acara-wrap">
        <div className="udb2-acara-box" data-reveal>
          {d.icon && <div className="udb2-acara-icon"><img src={d.icon} alt="" loading="lazy" /></div>}
          {d.title && <div className="udb2-acara-title">{d.title}</div>}
          {d.date && <div className="udb2-acara-detail">{d.date}</div>}
          {d.time && <div className="udb2-acara-detail">{d.time}</div>}
          {(d.venue || d.venueLabel) && <div className="udb2-acara-alamat">{d.venueLabel && <span>{d.venueLabel}<br /></span>}{d.venue}</div>}
          {events.length > 0 && (
            <div className="udb2-acara-extras">
              {events.map((e, i) => (
                <div className="udb2-acara-extra" key={e.id || i}>
                  {e.title && <div className="udb2-acara-extra-title">{e.title}</div>}
                  {e.person && <div className="udb2-acara-extra-person">{e.person}</div>}
                </div>
              ))}
            </div>
          )}
          {d.mapUrl && <><div className="udb2-acara-gap" /><a className="udb2-btn-map" href={d.mapUrl} target="_blank" rel="noopener noreferrer">{d.buttonText || 'Buka Peta'}</a></>}
        </div>
      </div>
      <div className="udb2-location-notes">
        {d.note1 && <p className="udb2-italic" data-reveal>{txt(d.note1, guest)}</p>}
        {d.note2 && <p className="udb2-italic" data-reveal>{txt(d.note2, guest)}</p>}
        {d.familiesLabel && <p className="udb2-keluarga" data-reveal>{txt(d.familiesLabel, guest)}</p>}
        {d.families && <p className="udb2-keluarga" data-reveal>{txt(d.families, guest)}</p>}
      </div>
    </div>
  );
}

/* ============================== HITUNG MUNDUR ============================== */
export function Udb2Countdown({ section, guest }) {
  const data = section.data || {};
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const target = Date.parse(data.target);
  let parts = [0, 0, 0, 0];
  if (!Number.isNaN(target)) {
    const s = Math.max(0, Math.floor((target - now) / 1000));
    parts = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
  }
  const labels = data.labels?.length === 4 ? data.labels : ['Hari', 'Jam', 'Menit', 'Detik'];
  return (
    <div className="udb2-countdown">
      {textNodes(section.elements, guest)}
      <div className="udb2-counter-list" role="timer" aria-label="Hitung mundur acara">
        {parts.map((v, i) => (
          <div className="udb2-counter-item" key={i}>
            <div className="udb2-counter-box">
              <div className="udb2-counting">{String(v).padStart(2, '0')}</div>
              <p>{labels[i]}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================== KUTIPAN ============================== */
export function Udb2Quote({ section }) {
  const d = section.data || {};
  return (
    <div className="udb2-quote-wrap">
      <div className="udb2-quote-box" data-reveal>
        {d.image && <img className="udb2-quote-img" src={d.image} alt="" loading="lazy" />}
        <div className="udb2-quote-divider" />
        <div className="udb2-quote-overlay" aria-hidden="true" />
        <div className="udb2-quote-inner">
          {d.quote && <div className="udb2-quote-text">{d.quote}</div>}
          {d.source && <div className="udb2-quote-name">{d.source}</div>}
          {d.translation && <div className="udb2-quote-text">{d.translation}</div>}
        </div>
      </div>
    </div>
  );
}

/* ============================== GALERI ============================== */
function Lightbox({ items, index, setIndex }) {
  const n = items.length;
  const step = (dir) => setIndex((index + dir + n) % n);
  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape') setIndex(null); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  return createPortal(
    <motion.div className="udb2-lightbox" role="dialog" aria-modal="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.img key={index} src={items[index].src} alt={items[index].alt || ''} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
        drag="x" dragConstraints={{ left: 0, right: 0 }} onDragEnd={(_, i) => { if (i.offset.x < -60) step(1); if (i.offset.x > 60) step(-1); }} />
      <button type="button" className="udb2-light-close" onClick={() => setIndex(null)} aria-label="Tutup"><X /></button>
      <button type="button" className="udb2-light-nav udb2-light-prev" onClick={() => step(-1)} aria-label="Sebelumnya"><ChevronLeft /></button>
      <button type="button" className="udb2-light-nav udb2-light-next" onClick={() => step(1)} aria-label="Berikutnya"><ChevronRight /></button>
    </motion.div>, document.body);
}

export function Udb2Gallery({ section, guest, active }) {
  const data = section.data || {};
  const items = (Array.isArray(data.images) ? data.images : []).filter((i) => i?.src);
  const rail = useRef(null);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(null);
  const moved = useRef(false);
  const go = (i, smooth = true) => {
    const el = rail.current; const child = el?.children?.[i];
    if (!el || !child) return;
    el.scrollTo({ left: child.offsetLeft - el.offsetLeft - (el.clientWidth - child.clientWidth) / 2, behavior: smooth ? 'smooth' : 'auto' });
  };
  useEffect(() => { const t = setTimeout(() => go(0, false), 60); return () => clearTimeout(t); }, [items.length]);
  useEffect(() => {
    if (!active || items.length < 2 || open !== null) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % items.length), Math.max(700, Number(data.autoplaySpeed) || 1800));
    return () => clearInterval(t);
  }, [active, items.length, data.autoplaySpeed, open]);
  useEffect(() => { if (index > 0) go(index); }, [index]);
  const onScroll = () => {
    const el = rail.current; if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0, dist = Infinity;
    [...el.children].forEach((c, i) => { const d = Math.abs(c.offsetLeft - el.offsetLeft + c.clientWidth / 2 - mid); if (d < dist) { dist = d; best = i; } });
    setIndex(best);
  };
  return (
    <div className="udb2-stories">
      {textNodes(section.elements, guest)}
      {items.length > 0 && <>
        <div className="udb2-gallery" data-reveal>
          <div className="udb2-gallery-rail" ref={rail} onScroll={onScroll}>
            {items.map((m, i) => (
              <div key={m.id || i} className={`udb2-gallery-item${i === index ? ' is-center' : ''}`}>
                <button type="button" onClick={() => { if (!moved.current) setOpen(i); }} aria-label={`Perbesar foto ${i + 1}`}>
                  <img src={m.src} alt={m.alt || ''} loading="lazy" decoding="async" draggable="false" />
                </button>
              </div>
            ))}
          </div>
        </div>
        <AnimatePresence>{open !== null && items[open] && <Lightbox items={items} index={open} setIndex={setOpen} />}</AnimatePresence>
      </>}
    </div>
  );
}

/* ============================== VIDEO ============================== */
export function Udb2Video({ section, guest }) {
  const d = section.data || {};
  return (
    <div className="udb2-video">
      {textNodes(section.elements, guest)}
      {d.src && <div className="udb2-video-frame" data-reveal><LazyVideo src={d.src.includes('#') ? d.src : `${d.src}#t=0.1`} poster={d.poster} /></div>}
    </div>
  );
}

/* ============================== RSVP / UCAPAN ============================== */
const CODE = { yes: 'hadir', no: 'tidak', maybe: 'ragu' };
const LABEL = { hadir: 'Saya akan hadir', tidak: 'Maaf saya berhalangan hadir', ragu: 'Masih ragu' };
function copyText(text) {
  return navigator.clipboard?.writeText(text).then(() => true).catch(() => {
    try {
      const t = Object.assign(document.createElement('textarea'), { value: text });
      document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok;
    } catch { return false; }
  }) ?? Promise.resolve(false);
}

function Udb2Wishes({ wishes, title }) {
  const items = (Array.isArray(wishes) ? wishes : []).filter((w) => w?.message && w?.name).slice(0, 50);
  return (
    <div className="udb2-wishes-wrap">
      <h2 className="udb2-wishes-title udb2-script-title udb2-center">{title || 'Ucapan Doa'}</h2>
      {items.length > 0 && <div className="udb2-wishes-scroll">
        {items.map((w, i) => (
          <div className="udb2-wish" key={`${w.name}-${i}`}>
            <div className="udb2-wish-bubble">{w.message}</div>
            <div className="udb2-wish-pointer" />
            <div className="udb2-wish-name">{w.name}, <span className="udb2-wish-attend">{LABEL[w.response] || ''}</span></div>
          </div>
        ))}
      </div>}
    </div>
  );
}

export function Udb2Rsvp({ section, guest, slug, preview, onWish, wishes }) {
  const data = section.data || {};
  const [f, setF] = useState({ name: '', attending: 'yes', guests: 1, message: '' });
  const [state, setState] = useState({ busy: false, done: false, error: '' });
  const uid = useRef(`rsvp_${Math.random().toString(36).slice(2, 8)}`).current;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function send(e) {
    e.preventDefault();
    if (state.busy) return;
    if (preview) return setState({ busy: false, done: false, error: 'Mode preview: RSVP tidak dikirim.' });
    setState({ busy: true, done: false, error: '' });
    try {
      await submitRsvp({ event: slug, name: f.name, response: CODE[f.attending], guests: Number(f.guests), message: f.message });
      if (f.message.trim()) onWish?.({ name: f.name.trim(), message: f.message.trim(), response: CODE[f.attending], guests: Number(f.guests), created_at: new Date().toISOString() });
      setState({ busy: false, done: true, error: '' });
      setF({ name: '', attending: 'yes', guests: 1, message: '' });
    } catch (err) { setState({ busy: false, done: false, error: err.message }); }
  }
  const options = [['yes', data.yes], ['no', data.no], ...(data.maybe ? [['maybe', data.maybe]] : [])];
  return (
    <div className="udb2-ucapan">
      {textNodes(section.elements, guest)}
      <div className="udb2-rsvp-wrap">
        <form className="udb2-rsvp-form" onSubmit={send} autoComplete="off" data-reveal>
          <div className="udb2-rsvp-field">
            <label htmlFor={`${uid}_name`}>{data.nameLabel || 'Nama'}</label>
            <input id={`${uid}_name`} type="text" required maxLength={100} value={f.name} onChange={set('name')} />
          </div>
          <div className="udb2-rsvp-field">
            <label htmlFor={`${uid}_message`}>{data.messageLabel || 'Ucapan'}</label>
            <textarea id={`${uid}_message`} rows={3} maxLength={500} value={f.message} onChange={set('message')} />
          </div>
          <div className="udb2-rsvp-field">
            <label>{data.attendLabel || 'Kehadiran'}</label>
            <div className="udb2-radio-wrapper">
              {options.map(([value, label]) => (
                <span className="udb2-radio-item" key={value}>
                  <input type="radio" id={`${uid}_${value}`} name={`${uid}_attending`} value={value} checked={f.attending === value} onChange={set('attending')} />
                  <label htmlFor={`${uid}_${value}`}>{label}</label>
                </span>
              ))}
            </div>
          </div>
          {data.showGuests && f.attending === 'yes' && <div className="udb2-rsvp-field">
            <label htmlFor={`${uid}_guests`}>{data.countLabel || 'Jumlah tamu'}</label>
            <select id={`${uid}_guests`} value={f.guests} onChange={set('guests')}>
              {Array.from({ length: Math.min(20, Math.max(1, data.maxGuests || 5)) }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
            </select>
          </div>}
          {state.error && <p className="udb2-rsvp-error" role="alert">{state.error}</p>}
          {state.done && <p className="udb2-rsvp-thanks" role="status">{data.thanks}</p>}
          <button type="submit" className="udb2-rsvp-submit" disabled={state.busy}>{state.busy ? 'Mengirim…' : (data.submit || 'Kirim Ucapan')}</button>
        </form>
      </div>
      <Udb2Wishes wishes={wishes} title={data.wishesTitle || ''} />
    </div>
  );
}

/* ============================== WEDDING GIFT ============================== */
export function Udb2Gift({ section, guest }) {
  const data = section.data || {};
  const [done, setDone] = useState(null);
  const accounts = (Array.isArray(data.accounts) ? data.accounts : []).filter((a) => a?.number);
  return (
    <div className="udb2-amplop">
      <div className="udb2-gift-head">
        {section.elements.filter(isText).map((el) => (el.role === 'heading'
          ? <h2 key={el.id} className="udb2-script-title udb2-center" data-reveal>{txt(el.content, guest)}</h2>
          : <p key={el.id} className="udb2-gift-intro udb2-italic" data-reveal>{txt(el.content, guest)}</p>))}
      </div>
      <div className="udb2-cards">
        {accounts.map((a) => (
          <div className="udb2-atm" key={a.id || a.number} data-reveal>
            <div className="udb2-atm-header">{a.bank}</div>
            <div className="udb2-atm-body">
              <div className="udb2-rek-number">{a.number}</div>
              <div className="udb2-rek-name">{a.name}</div>
            </div>
            <button type="button" className="udb2-btn-salin" onClick={async () => {
              if (await copyText(a.number)) { setDone(a.id || a.number); setTimeout(() => setDone(null), 2000); }
            }}>{done === (a.id || a.number) ? (data.copiedLabel || 'Tersalin') : (data.copyLabel || 'Salin No Rekening')}</button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================== FOOTER ============================== */
function SocialIcon({ name, size = 20 }) {
  if (name === 'whatsapp') return <MessageCircle size={size} />;
  const common = { width: size, height: size, viewBox: '0 0 24 24', 'aria-hidden': 'true' };
  if (name === 'instagram') return (
    <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round">
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.6" cy="6.4" r="1.05" fill="currentColor" stroke="none" />
    </svg>);
  if (name === 'facebook') return (
    <svg {...common} fill="currentColor">
      <path d="M13.6 21v-7.2h2.6l.4-3h-3V8.9c0-.87.3-1.46 1.55-1.46H16.8V4.75c-.33-.04-1.45-.14-2.74-.14-2.7 0-4.55 1.65-4.55 4.68v2.61H7v3h2.51V21h4.09z" />
    </svg>);
  if (name === 'youtube') return (
    <svg {...common} fill="none">
      <rect x="1.6" y="5" width="20.8" height="14" rx="4.2" fill="currentColor" />
      <path d="M10 8.6l6 3.4-6 3.4z" fill="#fff" />
    </svg>);
  return <MessageCircle size={size} />;
}
const SOCIAL = [
  [/instagram\.com/i, 'instagram'],
  [/facebook\.com/i, 'facebook'],
  [/youtube\.com|youtu\.be/i, 'youtube'],
  [/wa\.me|whatsapp/i, 'whatsapp'],
];
export function Udb2Closing({ section, guest }) {
  const texts = section.elements.filter(isText);
  const buttons = section.elements.filter((el) => el.type === 'button' && el.url);
  const headings = texts.filter((el) => el.role === 'heading');
  const copies = texts.filter((el) => el.role !== 'heading');
  return (
    <div className="udb2-footer">
      {headings.map((el) => <h2 key={el.id} className="udb2-script-title" data-reveal>{txt(el.content, guest)}</h2>)}
      {buttons.length > 0 && <ul className="udb2-footer-social">
        {buttons.map((b) => {
          const icon = SOCIAL.find(([re]) => re.test(b.url))?.[1];
          return <li key={b.id}><a href={b.url} target="_blank" rel="noopener noreferrer" aria-label={b.label || 'Sosial media'}>{icon ? <SocialIcon name={icon} /> : b.label}</a></li>;
        })}
      </ul>}
      {copies.map((el) => <p key={el.id} className="udb2-footer-copy" data-reveal>{txt(el.content, guest)}</p>)}
    </div>
  );
}

/* ============================== ROUTER ============================== */
export default function Udb2Body(props) {
  const { section } = props;
  switch (section.type) {
    case 'couple': return <Udb2Couple {...props} />;
    case 'location': return <Udb2Location {...props} />;
    case 'countdown': return <Udb2Countdown {...props} />;
    case 'quote': return <Udb2Quote {...props} />;
    case 'gallery': return <Udb2Gallery {...props} />;
    case 'video': return <Udb2Video {...props} />;
    case 'rsvp': return <Udb2Rsvp {...props} />;
    case 'gift': return <Udb2Gift {...props} />;
    default: return null;
  }
}
