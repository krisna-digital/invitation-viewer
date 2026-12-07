import { motion } from 'motion/react';
import { textStyle } from '@/utils/style.js';
import { scrollToSection } from '@/animations/scroll.js';

export default function Element({ el, guest, heroTitle, onGate }) {
  let node;
  if (el.type === 'text') {
    const Tag = el.role === 'heading' ? (heroTitle ? 'h1' : 'h2') : 'p';
    // {tamu} diganti sebagai teks biasa; React meng-escape seluruh isi.
    node = <Tag className="txt" style={textStyle(el)}>{el.content.split('{tamu}').join(guest)}</Tag>;
  } else if (el.type === 'image') {
    if (!el.src) return null;
    const s = el.style;
    node = <div style={{ width: `${s.width}%`, marginTop: s.marginTop || undefined, opacity: s.opacity, display: 'inline-block' }}>
      <img src={el.src} alt={el.alt} loading="lazy" decoding="async" style={{ width: '100%', aspectRatio: s.aspect, objectFit: 'cover', borderRadius: s.radius, display: 'block' }} />
    </div>;
  } else {
    if (!el.url) return null;
    const anchor = el.url.startsWith('#');
    node = <div style={{ marginTop: el.style.marginTop || undefined }}>
      <motion.a whileTap={{ scale: 0.96 }} className={`btn btn-${el.style.variant}`} href={el.url}
        {...(anchor ? { onClick: (e) => { e.preventDefault(); if (onGate) onGate(); else scrollToSection(el.url.slice(1)); } } : { target: '_blank', rel: 'noopener noreferrer' })}>{el.label}</motion.a>
    </div>;
  }
  return <div data-reveal data-el={el.id}>{node}</div>;
}
