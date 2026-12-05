import { ORNAMENTS } from '@/shared/ornaments.js';

export default function Ornament({ o, color }) {
  const size = `min(${o.size}px, ${Math.round(o.size / 4.2)}vw)`;
  // x/y 0-100: 0 menempel tepi kiri/atas, 100 tepi kanan/bawah.
  const pos = { left: `${o.x}%`, top: `${o.y}%`, width: size, transform: `translate(${-o.x}%, ${-o.y}%)`, zIndex: o.layer === 'front' ? 3 : -1, opacity: o.opacity, color: o.color || color };
  return (
    <div className="orn" style={pos} aria-hidden="true">
      <div data-parallax>
        <div className={o.animation !== 'none' ? `orn-${o.animation}` : ''}>
          <div style={{ rotate: `${o.rotation}deg` }}>
            {o.src ? <img src={o.src} alt="" loading="lazy" />
              : <div style={{ aspectRatio: '1' }} dangerouslySetInnerHTML={{ __html: ORNAMENTS[o.builtin]?.svg ?? '' /* konstanta bawaan, bukan input pengguna */ }} />}
          </div>
        </div>
      </div>
    </div>
  );
}
