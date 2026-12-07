const LABEL = { hadir: 'Hadir', tidak: 'Tidak hadir', ragu: 'Masih ragu' };

/** Container ucapan/doa restu tamu. Muncul otomatis bila ada ucapan yang dikirim. */
export default function Wishes({ wishes }) {
  const items = (Array.isArray(wishes) ? wishes : [])
    .filter((w) => w?.message && w?.name)
    .slice(0, 50);
  if (!items.length) return null;
  return (
    <section className="sec" aria-label="Doa restu dari tamu">
      <div className="sec-inner">
        <div data-reveal className="grid w-full gap-2 text-center">
          <h2 className="txt text-3xl" style={{ fontFamily: 'var(--font-heading)', color: 'var(--heading)' }}>Doa Restu</h2>
          <p className="txt text-sm opacity-80">Ucapan dari tamu yang telah mengirim konfirmasi.</p>
        </div>
        <div className="grid w-full gap-3 sm:grid-cols-2">
          {items.map((w, i) => (
            <article data-reveal key={`${w.name}-${i}`} className="card text-left">
              <p className="txt font-semibold">{w.name}</p>
              <p className="txt mt-1 whitespace-pre-wrap break-words">{w.message}</p>
              <p className="txt mt-3 text-xs opacity-60">
                {LABEL[w.response] || ''}{w.response && w.created_at ? ' · ' : ''}
                {w.created_at ? new Date(w.created_at).toLocaleDateString('id-ID') : ''}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
