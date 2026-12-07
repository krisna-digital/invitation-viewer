import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { useSmoothScroll } from '@/animations/scroll.js';
import { loadFonts, themeVars } from '@/utils/style.js';
import Section from './Section.jsx';
import Opening from './Opening.jsx';
import Music from './Music.jsx';
import Nav from './Nav.jsx';
import Wishes from './Wishes.jsx';

export default function Invitation({ config, guest, slug, preview, selectedId, onSelect, showOpening = true, wishes = [], onWish }) {
  const [opened, setOpened] = useState(!showOpening || !config.opening.enabled);
  const music = useRef(null);
  const name = guest || config.opening.guestFallback;
  const sections = config.sections.filter((s) => s.visible);
  useEffect(() => { loadFonts(config); const v = themeVars(config.theme); for (const k in v) document.documentElement.style.setProperty(k, v[k]); }, [config]);
  useSmoothScroll(config.settings.smoothScroll && !preview, !opened);
  const open = () => { window.scrollTo(0, 0); setOpened(true); if (config.music.autoplay) music.current?.play(); };
  return (
    <MotionConfig reducedMotion="user">
      <div className="inv" style={themeVars(config.theme)}>
        <main inert={!opened} style={{ paddingBottom: config.settings.nav ? 76 : 0 }}>
          {sections.map((s, i) => <Section key={s.id} section={s} index={i} active={opened && !preview} guest={name} slug={slug} preview={preview} onWish={onWish}
            selected={preview && selectedId === s.id} onSelect={onSelect ? (e) => { const el = e.target.closest('[data-el]'); onSelect(s.id, el?.dataset.el ?? null); } : undefined} />)}
          <Wishes wishes={wishes} />
        </main>
        <AnimatePresence>{!opened && <Opening opening={config.opening} guest={name} onOpen={open} />}</AnimatePresence>
        <Music ref={music} music={config.music} />
        {opened && config.settings.nav && <Nav sections={sections} />}
      </div>
    </MotionConfig>
  );
}
