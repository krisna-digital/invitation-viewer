import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Music2, Pause } from 'lucide-react';

const Music = forwardRef(function Music({ music }, handle) {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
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
      className="fixed z-30 grid h-12 w-12 place-items-center rounded-full shadow-lg" aria-label={playing ? 'Jeda musik' : 'Putar musik'}
      style={{ background: 'var(--primary)', color: 'var(--bg)', bottom: 'calc(76px + env(safe-area-inset-bottom))', [music.position === 'left' ? 'left' : 'right']: 14 }}>
      {playing ? <Pause size={18} /> : <Music2 size={18} />}</motion.button>}
  </>);
});
export default Music;
