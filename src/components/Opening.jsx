import { motion } from 'motion/react';
import { MailOpen } from 'lucide-react';

export default function Opening({ opening, guest, preset, onOpen }) {
  const exit = { y: '-100%', opacity: 0.4 };
  const transition = { duration: 0.9, ease: [0.76, 0, 0.24, 1] };
  if (preset === 'udb2') {
    return (
      <motion.div className="udb2-opening" exit={exit} transition={transition}>
        {opening.bgImage && <div className="udb2-opening-img" style={{ backgroundImage: `url(${JSON.stringify(opening.bgImage)})` }} aria-hidden="true" />}
        <div className="udb2-opening-dialog">
          <div className="udb2-opening-content">
            <h4 className="udb2-opening-title font-script">{opening.title}</h4>
            <p className="udb2-opening-heading">{opening.eyebrow}</p>
            <p className="udb2-opening-paragraph">{opening.guestLabel}</p>
            <h2 className="udb2-opening-guest" data-testid="guest">{guest}</h2>
            <button type="button" className="udb2-btn-modal" onClick={onOpen}>{opening.buttonText}</button>
          </div>
        </div>
      </motion.div>
    );
  }
  return (
    <motion.div className="fixed inset-0 z-40 flex flex-col items-center justify-center overflow-y-auto px-6 py-10 text-center"
      style={{ background: 'var(--bg)', color: opening.bgImage ? '#fff' : 'var(--text)' }}
      exit={exit} transition={transition}>
      {opening.bgImage && <><img src={opening.bgImage} alt="" className="absolute inset-0 -z-0 h-full w-full object-cover" /><div className="absolute inset-0 bg-black/50" /></>}
      <motion.div className="relative flex w-full max-w-md flex-col items-center" initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.18 } } }}>
        {[
          <p key="e" className="txt text-xs uppercase tracking-[0.35em]">{opening.eyebrow}</p>,
          <h1 key="t" className="txt mt-4" style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(40px, 13vw, 72px)', lineHeight: 1.1 }}>{opening.title}</h1>,
          <p key="l" className="txt mt-10 text-sm opacity-80">{opening.guestLabel}</p>,
          <p key="g" className="txt mt-2 text-2xl font-semibold" data-testid="guest">{guest}</p>,
          <motion.button key="b" type="button" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }} className="btn btn-solid mt-8" onClick={onOpen}><MailOpen size={18} />{opening.buttonText}</motion.button>,
        ].map((n, i) => <motion.div key={i} className="flex w-full justify-center" variants={{ h: { opacity: 0, y: 18 }, s: { opacity: 1, y: 0 } }}>{n}</motion.div>)}
      </motion.div>
    </motion.div>
  );
}
