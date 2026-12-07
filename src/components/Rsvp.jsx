import { useState } from 'react';
import { motion } from 'motion/react';
import { submitRsvp } from '@/services/invitation.js';
import Wishes from './Wishes.jsx';

const CODE = { yes: 'hadir', no: 'tidak', maybe: 'ragu' };
export default function Rsvp({ data, slug, guest, preview, onWish, wishes }) {
  const [f, setF] = useState({ name: guest, attending: 'yes', guests: 1, message: '' });
  const [state, setState] = useState({ busy: false, done: false, error: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function send(e) {
    e.preventDefault();
    if (state.busy) return;
    if (preview) return setState({ busy: false, done: false, error: 'Mode preview: RSVP tidak dikirim.' });
    setState({ busy: true, done: false, error: '' });
    try {
      await submitRsvp({ event: slug, name: f.name, response: CODE[f.attending], guests: Number(f.guests), message: f.message });
      if (f.message.trim()) onWish?.({ name: f.name.trim(), message: f.message.trim(), response: CODE[f.attending], guests: Number(f.guests), created_at: new Date().toISOString() });
      setState({ busy: false, done: true, error: '' });
    } catch (err) { setState({ busy: false, done: false, error: err.message }); }
  }
  const list = <Wishes wishes={wishes} />;
  if (state.done) return (
    <div className="grid w-full gap-3">
      <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="card txt" role="status">{data.thanks}</motion.p>
      {list}
    </div>
  );
  return (
    <div className="grid w-full gap-3">
      <form data-reveal onSubmit={send} className="card grid w-full gap-3 text-left text-sm">
        <label className="grid gap-1">{data.nameLabel}<input className="field" required maxLength={100} value={f.name} onChange={set('name')} /></label>
        <label className="grid gap-1">{data.attendLabel}<select className="field" value={f.attending} onChange={set('attending')}>
          <option value="yes">{data.yes}</option><option value="no">{data.no}</option>{data.maybe && <option value="maybe">{data.maybe}</option>}</select></label>
        {f.attending === 'yes' && <label className="grid gap-1">{data.countLabel}<select className="field" value={f.guests} onChange={set('guests')}>{Array.from({ length: Math.min(20, Math.max(1, data.maxGuests || 5)) }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select></label>}
        <label className="grid gap-1">{data.messageLabel}<textarea className="field" rows={3} maxLength={500} value={f.message} onChange={set('message')} /></label>
        {state.error && <p role="alert" className="text-red-600">{state.error}</p>}
        <motion.button whileTap={{ scale: 0.97 }} className="btn btn-solid" disabled={state.busy}>{state.busy ? 'Mengirim…' : data.submit}</motion.button>
      </form>
      {list}
    </div>
  );
}
