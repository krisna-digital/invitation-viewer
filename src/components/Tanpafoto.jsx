import { useEffect, useRef, useState } from 'react';
import { submitRsvp } from '@/services/invitation.js';
import { scrollToSection } from '@/animations/scroll.js';

const txt = (v, guest) => String(v ?? '').split('{tamu}').join(guest ?? '');
const isText = (el) => el?.type === 'text';

function textNodes(elements, guest, headingClass = 'tf-heading-title', bodyClass = 'tf-paragraph') {
  return (elements || []).filter(isText).map((el) => (el.role === 'heading'
    ? <h2 key={el.id} className={headingClass} data-reveal>{txt(el.content, guest)}</h2>
    : <p key={el.id} className={bodyClass} data-reveal>{txt(el.content, guest)}</p>));
}

function GateButtons({ elements, guest, onGate }) {
  return (elements || []).filter((el) => el.type === 'button' && el.url).map((el) => {
    const anchor = el.url.startsWith('#');
    const run = onGate && onGate.id === el.id ? onGate.run : null;
    return <a key={el.id} className="tf-btn-modal" href={el.url} data-reveal
      onClick={anchor ? (e) => { e.preventDefault(); if (run) run(); else scrollToSection(el.url.slice(1)); } : undefined}
      {...(anchor ? {} : { target: '_blank', rel: 'noopener noreferrer' })}>{el.label}</a>;
  });
}

/* ============================== SAMPUL ============================== */
export function TanpafotoHero({ section, guest, onGate }) {
  const els = section.elements || [];
  const texts = els.filter(isText);
  const heading = texts.find((el) => el.role === 'heading');
  const bodies = texts.filter((el) => el.role !== 'heading');
  const [date, guestLabel] = bodies;
  return (
    <div className="tf-hero">
      <div className="tf-floating tf-hero-floral tf-hero-floral-right" aria-hidden="true" />
      <div className="tf-floating tf-hero-floral tf-hero-floral-left" aria-hidden="true" />
      <div className="tf-hero-text">
        <div className="tf-hero-content">
          {heading && <h1 className="tf-hero-title" data-reveal>{txt(heading.content, guest)}</h1>}
          {date && <p className="tf-hero-date" data-reveal>{txt(date.content, guest)}</p>}
          {guestLabel && <p className="tf-hero-guest-label" data-reveal>{txt(guestLabel.content, guest)}</p>}
          {guest && <h2 className="tf-hero-guest" data-reveal>{guest}</h2>}
          <GateButtons elements={els} guest={guest} onGate={onGate} />
        </div>
      </div>
    </div>
  );
}

/* ============================== MEMPELAI ============================== */
function Person({ person, bride }) {
  if (!person) return null;
  const display = person.name || person.nickname;
  return (
    <div className={`tf-person${bride ? ' tf-person--bride' : ''}`}>
      {display && <div className="tf-person-name" data-reveal>{display}</div>}
      {person.detail && <div className="tf-person-detail" data-reveal>{person.detail}</div>}
      {person.parents && <div className="tf-person-parents" data-reveal>{person.parents}</div>}
      {person.address && <div className="tf-person-address" data-reveal>{person.address}</div>}
    </div>
  );
}

export function TanpafotoCouple({ section, guest }) {
  const d = section.data || {};
  return (
    <div className="tf-intro">
      <div className="tf-floating tf-intro-floral tf-intro-floral-right" aria-hidden="true" />
      <div className="tf-floating tf-intro-floral tf-intro-floral-left" aria-hidden="true" />
      <div className="tf-intro-inner">
        {textNodes(section.elements, guest, 'tf-heading-title tf-intro-title', 'tf-paragraph tf-intro-paragraph')}
        <div className="tf-couple">
          <Person person={d.groom} />
          <div className="tf-dan" aria-hidden="true">&amp;</div>
          <Person person={d.bride} bride />
        </div>
      </div>
    </div>
  );
}

/* ============================== KUTIPAN ============================== */
export function TanpafotoQuote({ section }) {
  const d = section.data || {};
  return (
    <div className="tf-quote-wrap">
      <div className="tf-quote-inner" data-reveal>
        {d.quote && <p className="tf-quote-text">{d.quote}</p>}
        {d.source && <p className="tf-quote-text">{d.source}</p>}
        {d.translation && <p className="tf-quote-text tf-quote-translation">{d.translation}</p>}
      </div>
    </div>
  );
}

/* ============================== LOKASI ============================== */
export function TanpafotoLocation({ section, guest }) {
  const d = section.data || {};
  const texts = (section.elements || []).filter(isText);
  const heading = texts.find((el) => el.role === 'heading');
  const extras = (Array.isArray(d.events) ? d.events : []).filter((e) => e && (e.title || e.person));
  return (
    <div className="tf-location">
      <div className="tf-floating tf-location-floral tf-location-floral-right" aria-hidden="true" />
      <div className="tf-floating tf-location-floral tf-location-floral-left" aria-hidden="true" />
      <div className="tf-location-inner">
        {heading && <h2 className="tf-heading-title" data-reveal>{txt(heading.content, guest)}</h2>}
        <div className="tf-acara">
          {d.day && <h2 className="tf-acara-head tf-acara-first" data-reveal>{txt(d.day, guest)}</h2>}
          {d.date && <p className="tf-acara-detail" data-reveal>{txt(d.date, guest)}</p>}
          {d.time && <h2 className="tf-acara-head" data-reveal>{txt(d.timeLabel || 'Pukul', guest)}</h2>}
          {d.time && <p className="tf-acara-detail" data-reveal>{txt(d.time, guest)}</p>}
          {(d.venueLabel || d.venue) && (
            <>
              {d.venueLabel && <p className="tf-acara-detail tf-acara-di" data-reveal>{txt(d.venueLabel, guest)}</p>}
              {d.venue && <p className="tf-acara-alamat" data-reveal>{txt(d.venue, guest)}</p>}
            </>
          )}
          {extras.length > 0 && (
            <div className="tf-acara-extras">
              {extras.map((e, i) => (
                <div className="tf-acara-extra" key={e.id || i}>
                  {e.title && <div className="tf-acara-extra-title">{e.title}</div>}
                  {e.person && <div className="tf-acara-extra-person">{e.person}</div>}
                </div>
              ))}
            </div>
          )}
          {d.mapUrl && <div className="tf-acara-map" data-reveal><a className="tf-btn-map" href={d.mapUrl} target="_blank" rel="noopener noreferrer">{d.buttonText || 'Map Lokasi Acara'}</a></div>}
          {d.note1 && <p className="tf-italic tf-acara-note1" data-reveal>{txt(d.note1, guest)}</p>}
          {d.note2 && <p className="tf-italic tf-acara-note2" data-reveal>{txt(d.note2, guest)}</p>}
          {d.shanti && <h2 className="tf-penutup" data-reveal>{txt(d.shanti, guest)}</h2>}
          {d.familiesLabel && <p className="tf-keluarga tf-keluarga-label" data-reveal>{txt(d.familiesLabel, guest)}</p>}
          {d.families && <p className="tf-keluarga" data-reveal>{txt(d.families, guest)}</p>}
        </div>
      </div>
    </div>
  );
}

/* ============================== HITUNG MUNDUR ============================== */
export function TanpafotoCountdown({ section, guest }) {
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
  const heading = (section.elements || []).find((el) => isText(el) && el.role === 'heading');
  return (
    <div className="tf-countdown">
      {heading && <h2 className="tf-heading-title" data-reveal>{txt(heading.content, guest)}</h2>}
      <div className="tf-countdown-list" role="timer" aria-label="Hitung mundur acara">
        {parts.map((v, i) => (
          <div className="tf-counter-item" key={i}>
            <div className="tf-counter-box">
              <div className="tf-counting">{String(v).padStart(2, '0')}</div>
              <p>{labels[i]}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================== RSVP / UCAPAN ============================== */
const CODE = { yes: 'hadir', no: 'tidak', maybe: 'ragu' };
const WISH_LABEL = { hadir: 'hadir', tidak: 'tidak hadir', ragu: 'masih ragu' };
function copyText(text) {
  return navigator.clipboard?.writeText(text).then(() => true).catch(() => {
    try {
      const t = Object.assign(document.createElement('textarea'), { value: text });
      document.body.appendChild(t); t.select(); const ok = document.execCommand('copy'); t.remove(); return ok;
    } catch { return false; }
  }) ?? Promise.resolve(false);
}

function TanpafotoWishes({ wishes, title }) {
  const items = (Array.isArray(wishes) ? wishes : []).filter((w) => w?.message && w?.name).slice(0, 50);
  if (!items.length) return null;
  return (
    <div className="tf-wishes">
      <h2 className="tf-heading-title tf-wishes-title">{title || 'Ucapan & Doa'}</h2>
      <div className="tf-wishes-scroll">
        {items.map((w, i) => (
          <div className="tf-wish" key={`${w.name}-${i}`}>
            <div className="tf-wish-bubble">{w.message}</div>
            <div className="tf-wish-pointer" />
            <div className="tf-wish-name">{w.name}, <span className="tf-wish-attend">{WISH_LABEL[w.response] || ''}</span></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function TanpafotoRsvp({ section, guest, slug, preview, onWish, wishes }) {
  const data = section.data || {};
  const [f, setF] = useState({ name: '', attending: 'yes', guests: 1, message: '' });
  const [state, setState] = useState({ busy: false, done: false, error: '' });
  const uid = useRef(`tf_${Math.random().toString(36).slice(2, 8)}`).current;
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
    <div className="tf-ucapan">
      <div className="tf-ucapan-inner">
        {textNodes(section.elements, guest, 'tf-heading-title tf-ucapan-title', 'tf-paragraph')}
        <form className="tf-rsvp-form" onSubmit={send} autoComplete="off" data-reveal>
          <div className="tf-rsvp-field">
            <label htmlFor={`${uid}_name`}>{data.nameLabel || 'Masukan namamu'}</label>
            <input id={`${uid}_name`} type="text" required maxLength={100} value={f.name} onChange={set('name')} />
          </div>
          <div className="tf-rsvp-field">
            <label htmlFor={`${uid}_message`}>{data.messageLabel || 'Berikan ucapanmu'}</label>
            <textarea id={`${uid}_message`} rows={3} maxLength={500} value={f.message} onChange={set('message')} />
          </div>
          <div className="tf-rsvp-field">
            <label>{data.attendLabel || 'Kamu akan hadir?'}</label>
            <div className="tf-radio-wrapper">
              {options.map(([value, label]) => (
                <span className="tf-radio-item" key={value}>
                  <input type="radio" id={`${uid}_${value}`} name={`${uid}_attending`} value={value} checked={f.attending === value} onChange={set('attending')} />
                  <label htmlFor={`${uid}_${value}`}>{label}</label>
                </span>
              ))}
            </div>
          </div>
          {data.showGuests && f.attending === 'yes' && <div className="tf-rsvp-field">
            <label htmlFor={`${uid}_guests`}>{data.countLabel || 'Jumlah tamu'}</label>
            <select id={`${uid}_guests`} value={f.guests} onChange={set('guests')}>
              {Array.from({ length: Math.min(20, Math.max(1, data.maxGuests || 5)) }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}
            </select>
          </div>}
          {state.error && <p className="tf-rsvp-error" role="alert">{state.error}</p>}
          <button type="submit" className="tf-rsvp-submit" disabled={state.busy}>{state.busy ? 'Mengirim…' : (data.submit || 'Kirim Ucapan')}</button>
          {state.done && <p className="tf-rsvp-thanks" role="status">{data.thanks}</p>}
        </form>
      </div>
      <TanpafotoWishes wishes={wishes} title={data.wishesTitle || ''} />
    </div>
  );
}

/* ============================== WEDDING GIFT ============================== */
export function TanpafotoGift({ section, guest }) {
  const data = section.data || {};
  const [done, setDone] = useState(null);
  const accounts = (Array.isArray(data.accounts) ? data.accounts : []).filter((a) => a?.number);
  const texts = (section.elements || []).filter(isText);
  return (
    <div className="tf-amplop">
      <div className="tf-gift-head">
        {texts.map((el) => (el.role === 'heading'
          ? <h2 key={el.id} className="tf-heading-title" data-reveal>{txt(el.content, guest)}</h2>
          : <p key={el.id} className="tf-gift-intro" data-reveal>{txt(el.content, guest)}</p>))}
      </div>
      <div className="tf-cards">
        {accounts.map((a) => (
          <div className="tf-atm" key={a.id || a.number} data-reveal>
            <div className="tf-atm-header">{a.bank}</div>
            <div className="tf-atm-body">
              <div className="tf-rek-number">{a.number}</div>
              <div className="tf-rek-name">{a.name}</div>
            </div>
            <button type="button" className="tf-btn-salin" onClick={async () => {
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
  return (
    <svg {...common} fill="currentColor">
      <path d="M12.04 2.5a9.5 9.5 0 0 0-8.1 14.45L2.5 21.5l4.7-1.37a9.5 9.5 0 1 0 4.84-17.63zm0 17.2a7.7 7.7 0 0 1-3.92-1.07l-.28-.17-2.79.81.83-2.72-.18-.28a7.7 7.7 0 1 1 6.34 3.43zm4.24-5.77c-.23-.12-1.37-.68-1.58-.75-.21-.08-.36-.12-.52.12-.15.23-.59.75-.72.9-.13.15-.27.17-.5.06-.23-.12-.98-.36-1.86-1.15-.69-.61-1.15-1.37-1.29-1.6-.13-.23-.01-.36.1-.47.1-.1.23-.27.35-.4.12-.13.15-.23.23-.38.08-.15.04-.29-.02-.4-.06-.12-.52-1.25-.71-1.71-.19-.45-.38-.39-.52-.4l-.44-.01c-.15 0-.4.06-.6.29-.21.23-.79.77-.79 1.87s.81 2.17.92 2.32c.12.15 1.6 2.44 3.87 3.42.54.23.96.37 1.29.48.54.17 1.03.15 1.42.09.43-.06 1.37-.56 1.56-1.1.19-.54.19-1 .13-1.1-.06-.1-.21-.16-.44-.28z" />
    </svg>);
}
const SOCIAL = [
  [/instagram\.com/i, 'instagram'],
  [/facebook\.com/i, 'facebook'],
  [/youtube\.com|youtu\.be/i, 'youtube'],
  [/wa\.me|whatsapp/i, 'whatsapp'],
];
export function TanpafotoClosing({ section, guest }) {
  const texts = section.elements.filter(isText);
  const buttons = section.elements.filter((el) => el.type === 'button' && el.url);
  const headings = texts.filter((el) => el.role === 'heading');
  const copies = texts.filter((el) => el.role !== 'heading');
  return (
    <div className="tf-footer">
      {headings.map((el) => <h2 key={el.id} className="tf-heading-title" data-reveal>{txt(el.content, guest)}</h2>)}
      {buttons.length > 0 && <ul className="tf-footer-social">
        {buttons.map((b) => {
          const icon = SOCIAL.find(([re]) => re.test(b.url))?.[1];
          return <li key={b.id}><a href={b.url} target="_blank" rel="noopener noreferrer" aria-label={b.label || 'Sosial media'}>{icon ? <SocialIcon name={icon} /> : b.label}</a></li>;
        })}
      </ul>}
      {copies.map((el) => <p key={el.id} className="tf-footer-copy" data-reveal>{txt(el.content, guest)}</p>)}
    </div>
  );
}

/* ============================== ROUTER ============================== */
export default function TanpafotoBody(props) {
  const { section } = props;
  switch (section.type) {
    case 'couple': return <TanpafotoCouple {...props} />;
    case 'location': return <TanpafotoLocation {...props} />;
    case 'countdown': return <TanpafotoCountdown {...props} />;
    case 'quote': return <TanpafotoQuote {...props} />;
    case 'rsvp': return <TanpafotoRsvp {...props} />;
    case 'gift': return <TanpafotoGift {...props} />;
    case 'text': return <div className="tf-text">{textNodes(section.elements, props.guest)}</div>;
    case 'event': {
      const items = Array.isArray(section.data?.items) ? section.data.items : [];
      return <div className="tf-events">{items.map((i) => (
        <div className="tf-event" key={i.id}>
          {i.title && <h3 className="tf-acara-head">{i.title}</h3>}
          {i.date && <p className="tf-acara-detail">{i.date}</p>}
          {i.time && <p className="tf-acara-detail">{i.time}</p>}
          {i.venue && <p className="tf-acara-alamat">{i.venue}</p>}
          {i.address && <p className="tf-acara-detail">{i.address}</p>}
        </div>))}</div>;
    }
    default: return null;
  }
}
