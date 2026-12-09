import { CalendarHeart, Gift, Clock, Home, Image, MailCheck, MapPin, Users, Video } from 'lucide-react';
import { motion } from 'motion/react';
import { scrollToSection } from '@/animations/scroll.js';
const ICONS = { hero: Home, couple: Users, event: CalendarHeart, countdown: Clock, location: MapPin, gallery: Image, video: Video, rsvp: MailCheck, gift: Gift };
export default function Nav({ sections }) {
  const items = sections.filter((s) => ICONS[s.type]);
  if (items.length < 2) return null;
  return <nav aria-label="Navigasi undangan" className="fixed inset-x-0 z-30 flex justify-center px-3" style={{ bottom: 'calc(10px + env(safe-area-inset-bottom))' }}>
    <div className="flex max-w-full gap-1 overflow-x-auto rounded-full p-1.5 shadow-xl backdrop-blur" style={{ background: 'color-mix(in srgb, var(--primary) 90%, transparent)', color: 'var(--bg)' }}>
      {items.map((s) => { const I = ICONS[s.type]; return <motion.button type="button" whileTap={{ scale: 0.85 }} key={s.id} onClick={() => scrollToSection(s.id)} className="grid h-11 w-11 shrink-0 place-items-center rounded-full" aria-label={s.name} title={s.name}><I size={18} /></motion.button>; })}
    </div>
  </nav>;
}
