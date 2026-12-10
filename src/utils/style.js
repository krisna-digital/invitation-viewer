import { FONTS } from '@/shared/config.js';
export const fontStack = (f) => `"${f}", ${/Garamond|Playfair|Lora|Cardo|Gilda Display/.test(f) ? 'serif' : /Great Vibes|Georgina/.test(f) ? 'cursive' : 'sans-serif'}`;
// Font statis hanya punya bobot tertentu; meminta bobot yang tidak ada membuat
// seluruh stylesheet Google Fonts gagal dimuat.
const STATIC_WEIGHTS = { 'Cardo': '400;700', 'Didact Gothic': '400', 'Gilda Display': '400', 'Great Vibes': '400', 'Alice': '400' };
export function loadFonts(config) {
  const used = new Set([config.theme.headingFont, config.theme.bodyFont]);
  config.sections.forEach((s) => s.elements.forEach((e) => e.style.font && used.add(e.style.font)));
  const q = [...used].filter((f) => FONTS.includes(f)).map((f) => 'family=' + f.replace(/ /g, '+') + ':wght@' + (STATIC_WEIGHTS[f] || '300;400;500;600;700')).join('&');
  if (!q) return;
  let link = document.getElementById('gf');
  if (!link) { link = Object.assign(document.createElement('link'), { id: 'gf', rel: 'stylesheet' }); document.head.appendChild(link); }
  const href = `https://fonts.googleapis.com/css2?${q}&display=swap`;
  if (link.href !== href) link.href = href;
}
export const themeVars = (t) => ({ '--primary': t.primary, '--accent': t.accent, '--bg': t.background, '--text': t.text, '--font-heading': fontStack(t.headingFont), '--font-body': fontStack(t.bodyFont) });
/** Ukuran font cair antara 320px dan 900px agar tidak terpotong di ponsel. */
export const fluid = (min, max) => max <= min ? `${min}px` : `clamp(${min}px, calc(${min}px + ${max - min} * (100vw - 320px) / 580), ${max}px)`;
export function textStyle(el) {
  const s = el.style, h = el.role === 'heading';
  return {
    fontFamily: s.font ? fontStack(s.font) : h ? 'var(--font-heading)' : 'var(--font-body)',
    fontSize: fluid(s.sizeMin, s.sizeMax), fontWeight: s.weight, lineHeight: s.lineHeight,
    letterSpacing: s.letterSpacing ? `${s.letterSpacing}px` : undefined, textAlign: s.align || undefined,
    color: s.color || (h ? 'var(--heading)' : undefined), textTransform: s.transform,
    textShadow: s.shadow ? '0 2px 14px rgba(0,0,0,.35)' : undefined, opacity: s.opacity,
    marginTop: s.marginTop || undefined, position: 'relative', left: s.offsetX || undefined, top: s.offsetY || undefined,
  };
}
