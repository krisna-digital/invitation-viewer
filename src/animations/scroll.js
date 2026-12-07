import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
gsap.registerPlugin(ScrollTrigger);

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let lenis = null;
export function scrollToSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.2 });
  else el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' });
}

/** Lenis + ScrollTrigger memakai satu ticker. Sentuhan tetap native (syncTouch: false). */
export function useSmoothScroll(enabled, locked) {
  useEffect(() => {
    if (!enabled || reducedMotion()) return;
    const instance = new Lenis({ lerp: 0.1, syncTouch: false, anchors: true });
    lenis = instance;
    instance.on('scroll', ScrollTrigger.update);
    const tick = (t) => instance.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); instance.destroy(); if (lenis === instance) lenis = null; };
  }, [enabled]);
  useEffect(() => {
    document.documentElement.style.overflow = locked ? 'hidden' : '';
    document.body.style.overflow = locked ? 'hidden' : '';
    if (locked) lenis?.stop(); else { lenis?.start(); ScrollTrigger.refresh(); }
    return () => { document.documentElement.style.overflow = ''; document.body.style.overflow = ''; };
  }, [locked, enabled]);
}

const FROM = {
  fade: {}, 'fade-up': { y: 36 }, 'fade-down': { y: -36 }, 'slide-left': { x: -48 }, 'slide-right': { x: 48 },
  scale: { scale: 0.9 }, blur: { filter: 'blur(12px)' }, mask: { clipPath: 'inset(0 0 100% 0)' },
};
/** Elemen hanya disembunyikan lewat JS, jadi konten tetap terbaca bila animasi nonaktif. */
export function useSectionAnimation(ref, section, active, ready) {
  const key = JSON.stringify([section.animation, section.style.parallax, section.elements.length, section.ornaments.length, section.data]);
  useEffect(() => {
    if (!active || reducedMotion() || !ref.current) return;
    const ctx = gsap.context((self) => {
      const { type, duration, delay, stagger } = section.animation;
      const items = self.selector('[data-reveal]');
      if (type !== 'none' && items.length) {
        const from = { opacity: 0, ...FROM[type] };
        const to = { opacity: 1, x: 0, y: 0, scale: 1, duration, delay, stagger, ease: 'power3.out', scrollTrigger: { trigger: ref.current, start: 'top 78%', once: true } };
        if (from.filter) to.filter = 'blur(0px)';
        if (from.clipPath) to.clipPath = 'inset(0 0 0% 0)';
        to.clearProps = 'transform,filter,clipPath';
        gsap.fromTo(items, from, to);
      }
      const wide = window.matchMedia('(min-width: 768px)').matches;
      const scrub = { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true };
      if (section.style.parallax) self.selector('.sec-bg').forEach((n) => gsap.fromTo(n, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: scrub }));
      if (section.style.parallax) self.selector('[data-parallax]').forEach((n, i) => { const d = (wide ? 40 : 18) * (i % 2 ? -1 : 1); gsap.fromTo(n, { y: d }, { y: -d, ease: 'none', scrollTrigger: scrub }); });
    }, ref);
    return () => ctx.revert();
  }, [active, key, ready]);
}
