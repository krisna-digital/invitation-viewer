import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import LazyVideo from './LazyVideo.jsx';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

function useDrag(ref) {
  const moved = useRef(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let start = null;
    const down = (e) => { moved.current = false; if (e.pointerType === 'mouse' && e.button === 0) start = { x: e.clientX, left: el.scrollLeft }; };
    const move = (e) => { if (!start) return; const dx = e.clientX - start.x; if (Math.abs(dx) > 5) { moved.current = true; el.classList.add('dragging'); el.scrollLeft = start.left - dx; } };
    const up = () => { start = null; el.classList.remove('dragging'); };
    el.addEventListener('pointerdown', down); window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
    return () => { el.removeEventListener('pointerdown', down); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
  });
  return moved;
}

function Slider({ items, onOpen, full, thumbs }) {
  const ref = useRef(null);
  const [index, setIndex] = useState(0);
  const moved = useDrag(ref);
  const go = (i) => { const el = ref.current, child = el.children[Math.max(0, Math.min(items.length - 1, i))]; el.scrollTo({ left: child.offsetLeft - el.offsetLeft - (el.clientWidth - child.clientWidth) / 2, behavior: 'smooth' }); };
  const onScroll = () => {
    const el = ref.current, mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0, dist = Infinity;
    [...el.children].forEach((c, i) => { const d = Math.abs(c.offsetLeft - el.offsetLeft + c.clientWidth / 2 - mid); if (d < dist) { dist = d; best = i; } });
    setIndex(best);
  };
  return (
    <div>
      <div ref={ref} className={`rail ${full ? 'full' : ''}`} onScroll={onScroll}>
        {items.map((m, i) => (
          <div key={i}>
            {m.video ? <LazyVideo src={m.src} poster={m.poster} /> : (
              <button type="button" className="ph" style={{ aspectRatio: full ? '3/4' : '4/5', maxHeight: full ? '80svh' : undefined }} onClick={() => !moved.current && onOpen(i)} aria-label={`Perbesar foto ${i + 1}`}>
                <img src={m.src} alt={m.alt || ''} loading="lazy" decoding="async" draggable="false" />
              </button>)}
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-center gap-4">
        <button type="button" className="icon-btn" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Sebelumnya"><ChevronLeft size={20} /></button>
        <span className="min-w-16 text-center text-sm tabular-nums" aria-live="polite">{index + 1} / {items.length}</span>
        <button type="button" className="icon-btn" onClick={() => go(index + 1)} disabled={index === items.length - 1} aria-label="Berikutnya"><ChevronRight size={20} /></button>
      </div>
      {thumbs && <div className="mt-3 flex gap-2 overflow-x-auto pb-1">{items.map((m, i) => (
        <button type="button" key={i} onClick={() => go(i)} className="ph shrink-0" style={{ width: 56, height: 56, opacity: i === index ? 1 : 0.5 }} aria-label={`Foto ${i + 1}`}>
          {(m.poster || !m.video) && <img src={m.video ? m.poster : m.src} alt="" loading="lazy" />}
        </button>))}</div>}
    </div>
  );
}

function Lightbox({ items, index, setIndex }) {
  const n = items.length;
  const step = (d) => setIndex((index + d + n) % n);
  useEffect(() => {
    const key = (e) => { if (e.key === 'Escape') setIndex(null); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    window.addEventListener('keydown', key); return () => window.removeEventListener('keydown', key);
  });
  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 text-white" role="dialog" aria-modal="true" data-lenis-prevent
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.img key={index} src={items[index].src} alt={items[index].alt || ''} className="max-h-[82svh] max-w-[94vw] touch-pan-y object-contain"
        drag="x" dragConstraints={{ left: 0, right: 0 }} onDragEnd={(_, i) => { if (i.offset.x < -60) step(1); if (i.offset.x > 60) step(-1); }}
        initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} />
      <button type="button" className="icon-btn absolute right-4 top-4" onClick={() => setIndex(null)} aria-label="Tutup"><X /></button>
      <button type="button" className="icon-btn absolute bottom-5 left-5" onClick={() => step(-1)} aria-label="Sebelumnya"><ChevronLeft /></button>
      <button type="button" className="icon-btn absolute bottom-5 right-5" onClick={() => step(1)} aria-label="Berikutnya"><ChevronRight /></button>
    </motion.div>
  );
}

export default function Gallery({ data }) {
  const [open, setOpen] = useState(null);
  // Foto baru mengubah tinggi section; segarkan ScrollTrigger agar animasi
  // section di bawah galeri tetap mengikuti posisi terbaru di preview.
  const signature = `${data.layout}|${(data.images || []).length}|${data.videoSrc || ''}`;
  useEffect(() => { ScrollTrigger.refresh(); }, [signature]);
  const photos = (Array.isArray(data.images) ? data.images : []).filter((i) => i?.src);
  const video = data.videoSrc ? [{ video: true, src: data.videoSrc, poster: data.videoPoster }] : [];
  const items = [...photos, ...video];
  if (!items.length) return null;
  const tile = (m, i, style) => (
    <button type="button" key={i} className="ph mb-3 break-inside-avoid" style={style} onClick={() => setOpen(i)} aria-label={`Perbesar foto ${i + 1}`}>
      <img src={m.src} alt={m.alt || ''} loading="lazy" decoding="async" />
    </button>);
  return (
    <div data-reveal>
      {data.layout === 'grid' && <div className="grid grid-cols-2 gap-x-3 sm:grid-cols-3">{photos.map((m, i) => tile(m, i, { aspectRatio: '1' }))}</div>}
      {data.layout === 'masonry' && <div className="columns-2 gap-3 sm:columns-3">{photos.map((m, i) => tile(m, i))}</div>}
      {(data.layout === 'grid' || data.layout === 'masonry') && video.length > 0 && <LazyVideo src={data.videoSrc} poster={data.videoPoster} />}
      {['slider', 'fullscreen', 'carousel'].includes(data.layout) && <Slider items={items} onOpen={setOpen} full={data.layout !== 'slider'} thumbs={data.layout === 'carousel'} />}
      <AnimatePresence>{open !== null && photos[open] && <Lightbox items={photos} index={open} setIndex={setOpen} />}</AnimatePresence>
    </div>
  );
}
