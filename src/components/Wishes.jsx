const LABEL = { hadir: 'Hadir', tidak: 'Tidak hadir', ragu: 'Masih ragu' };

/** Daftar ucapan tamu, tampil di bawah tombol kirim pada section Doa Restu. */
export default function Wishes({ wishes }) {
  const items = (Array.isArray(wishes) ? wishes : [])
    .filter((w) => w?.message && w?.name)
    .slice(0, 50);
  if (!items.length) return null;
  return (
    <div className="mt-2 grid w-full gap-2 text-left" aria-label="Ucapan doa restu dari tamu">
      <h3 className="txt text-xs uppercase tracking-widest opacity-80">Ucapan tamu ({items.length})</h3>
      <div className="grid gap-2" style={{ maxHeight: 240, overflowY: 'auto', overscrollBehavior: 'contain', paddingRight: 4 }}>
        {items.map((w, i) => (
          <article key={`${w.name}-${i}`} className="card !px-4 !py-3">
            <p className="txt text-sm font-semibold">{w.name}</p>
            <p className="txt mt-1 whitespace-pre-wrap break-words text-sm">{w.message}</p>
            <p className="txt mt-2 text-xs opacity-60">
              {LABEL[w.response] || ''}{w.response && w.created_at ? ' · ' : ''}
              {w.created_at ? new Date(w.created_at).toLocaleDateString('id-ID') : ''}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
