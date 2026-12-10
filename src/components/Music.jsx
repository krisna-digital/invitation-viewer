import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Music2, Pause, Volume2, VolumeX } from 'lucide-react';

const Music = forwardRef(function Music({ music, preset }, handle) {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const udb2 = preset === 'udb2';
  const tanpafoto = preset === 'tanpafoto';
  const themed = udb2 || tanpafoto;
  const [visible, setVisible] = useState(!themed);
  useEffect(() => {
    if (!themed) { setVisible(true); return; }
    const threshold = tanpafoto ? 150 : 90;
    const on = () => setVisible(window.scrollY > threshold);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [themed, tanpafoto]);
  const play = () => { const a = audio.current; if (!a) return; a.volume = music.volume; a.play().catch(() => setPlaying(false)); };
  useImperativeHandle(handle, () => ({ play }));
  useEffect(() => { if (audio.current) audio.current.volume = music.volume; }, [music.volume]);
  useEffect(() => {
    const pause = () => audio.current?.pause();
    const hidden = () => document.hidden && pause();
    window.addEventListener('kd:video-play', pause); document.addEventListener('visibilitychange', hidden);
    return () => { window.removeEventListener('kd:video-play', pause); document.removeEventListener('visibilitychange', hidden); };
  }, []);
  if (!music.src) return null;
  return (<>
    <audio ref={audio} src={music.src} loop={music.loop} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
    {music.showButton && <motion.button type="button" whileTap={{ scale: 0.9 }} onClick={() => (playing ? audio.current.pause() : play())}
      className="fixed z-30 grid place-items-center rounded-full shadow-lg" aria-label={playing ? 'Jeda musik' : 'Putar musik'}
      style={tanpafoto
        ? { background: '#6b7d69', color: '#fff', width: 40, height: 40, borderRadius: 30, bottom: 70, [music.position === 'left' ? 'left' : 'right']: 30, opacity: visible ? 1 : 0, pointerEvents: visible ? 'auto' : 'none', transition: 'opacity .15s ease' }
        : udb2
        ? { background: 'linear-gradient(135deg, #cdb87c 0%, #C2AB68 100%)', color: '#fff', width: 42, height: 43, borderRadius: 30, bottom: 20, [music.position === 'left' ? 'left' : 'right']: 20, opacity: visible ? 1 : 0, pointerEvents: visible ? 'auto' : 'none', transition: 'opacity .15s ease' }
        : { background: 'var(--primary)', color: 'var(--bg)', bottom: 'calc(76px + env(safe-area-inset-bottom))', width: 48, height: 48, [music.position === 'left' ? 'left' : 'right']: 14 }}>
      {themed
        ? (playing ? <Volume2 size={20} /> : <VolumeX size={20} />)
        : (playing ? <Pause size={18} /> : <Music2 size={18} />)}</motion.button>}
  </>);
});
export default Music;
