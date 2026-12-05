import { useEffect, useRef, useState } from 'react';

/** Sumber video baru dipasang saat mendekati layar; autoplay selalu muted. */
export default function LazyVideo({ src, poster, autoplay, loop, muted }) {
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setNear(true);
      const v = ref.current;
      if (v && !e.isIntersecting) v.pause();
      else if (v && autoplay) v.play().catch(() => {});
    }, { rootMargin: '200px' });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [src, autoplay]);
  return <video ref={ref} className="w-full rounded-2xl bg-black" style={{ aspectRatio: '16/9' }} src={near ? src : undefined} poster={poster || undefined}
    preload={near ? 'metadata' : 'none'} controls playsInline loop={loop} muted={muted || autoplay} autoPlay={near && autoplay}
    onPlay={(e) => { if (!e.currentTarget.muted) window.dispatchEvent(new Event('kd:video-play')); }} />;
}
