import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { useSmoothScroll, scrollToSection } from '@/animations/scroll.js';
import { loadFonts, themeVars } from '@/utils/style.js';
import Section from './Section.jsx';
import Opening from './Opening.jsx';
import Music from './Music.jsx';
import Nav from './Nav.jsx';

export default function Invitation({ config, guest, slug, preview, selectedId, onSelect, showOpening = true, wishes = [], onWish }) {
  const sections = config.sections.filter((s) => s.visible);
  const preset = config.theme.preset || '';
  const themeClass = preset === 'udb2' ? ' theme-udb2' : preset === 'tanpafoto' ? ' theme-tanpafoto' : '';
  // "Buka Undangan" bisa berupa halaman pembuka terpisah, atau tombol di dalam sampul
  // yang mengarah ke section berikutnya (mis. Pawiwahan Tema 3).
  const hero = sections[0];
  const gate = !config.opening.enabled
    ? hero?.elements?.find((el) => el.type === 'button' && typeof el.url === 'string' && el.url.startsWith('#') && /buka/i.test(el.label || ''))
    : null;
  const overlay = showOpening && Boolean(config.opening.enabled);
  const [opened, setOpened] = useState(() => !showOpening || !(config.opening.enabled || gate));
  const music = useRef(null);
  const pending = useRef(undefined);
  const name = guest || config.opening.guestFallback;
  useEffect(() => { loadFonts(config); const v = themeVars(config.theme); for (const k in v) document.documentElement.style.setProperty(k, v[k]); }, [config]);
  useSmoothScroll(config.settings.smoothScroll && !preview, !opened);
  // Scroll baru dibuka setelah tombol ditekan, lalu otomatis menuju section tujuan.
  const open = (target) => {
    if (opened) { if (target) scrollToSection(target); else window.scrollTo(0, 0); return; }
    pending.current = target || '';
    setOpened(true);
    if (config.music.autoplay) music.current?.play();
  };
  useEffect(() => {
    if (!opened || pending.current === undefined) return;
    const target = pending.current;
    pending.current = undefined;
    const t = setTimeout(() => { if (target) scrollToSection(target); else window.scrollTo(0, 0); }, 80);
    return () => clearTimeout(t);
  }, [opened]);
  return (
    <MotionConfig reducedMotion="user">
      <div className={`inv${themeClass}`} style={themeVars(config.theme)}>
        <main inert={!opened && Boolean(config.opening.enabled)} style={{ paddingBottom: config.settings.nav ? 76 : 0 }}>
          {sections.map((s, i) => <Section key={s.id} section={s} index={i} active={opened && !preview} guest={name} slug={slug} preview={preview} preset={preset} onWish={onWish} wishes={wishes}
            onGate={i === 0 && gate && !preview ? { id: gate.id, run: () => open(gate.url.slice(1)) } : undefined}
            selected={preview && selectedId === s.id} onSelect={onSelect ? (e) => { const el = e.target.closest('[data-el]'); onSelect(s.id, el?.dataset.el ?? null); } : undefined} />)}
        </main>
        <AnimatePresence>{!opened && overlay && <Opening opening={config.opening} guest={name} preset={preset} onOpen={() => open()} />}</AnimatePresence>
        <Music ref={music} music={config.music} preset={preset} />
        {opened && config.settings.nav && <Nav sections={sections} />}
      </div>
    </MotionConfig>
  );
}
