// "Ride into the evening": the page background travels through the time of day as you scroll.
// Light mode: noon white -> afternoon -> golden hour -> sunset -> dusk -> blue hour.
// Night mode: the same ride after dark, very low-chroma city-light tints.
// One colour per section; neighbours blend across the section boundary.
import { root } from './core';

const SKY: Record<string, string[]> = {
  light: ['#FFFFFF', '#FCF8F1', '#FDF3E7', '#FDF0E9', '#FAEFF3', '#F3F0FA', '#EDF1FA', '#E9EFF9'],
  dark:  ['#060708', '#08090D', '#0B0D16', '#110C14', '#130D12', '#0D0C19', '#08101B', '#060B14'],
};
const SEL = ['.stage', '#intro', '.trips', '.ms2', '.garage', '.notes', '#contact', '.plate'];

const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

export function initSky() {
  const meta = document.querySelector('meta[name=theme-color]');
  // outermost block of each section (pinned sections sit inside a tall track)
  const blocks = SEL.map(s => {
    let el = document.querySelector<HTMLElement>(s);
    while (el && el.parentElement && el.parentElement !== document.body && el.parentElement.tagName !== 'MAIN') el = el.parentElement;
    return el;
  });
  let tops: number[] = [];
  const measure = () => { tops = blocks.map(b => b ? b.getBoundingClientRect().top + scrollY : Infinity); };
  let last = '';
  const paint = () => {
    const pal = SKY[root.dataset.theme === 'dark' ? 'dark' : 'light'];
    const vh = innerHeight, y = scrollY + vh * 0.5, band = vh * 0.45;
    let i = 0;
    while (i < tops.length - 1 && y >= tops[i + 1]) i++;
    let c = pal[i];
    const next = tops[i + 1], prev = tops[i];
    if (i < pal.length - 1 && next - y < band) c = mix(pal[i], pal[i + 1], 0.5 - (next - y) / band / 2);
    else if (i > 0 && y - prev < band) c = mix(pal[i - 1], pal[i], 0.5 + (y - prev) / band / 2);
    if (c !== last) { last = c; root.style.setProperty('--bg', c); meta?.setAttribute('content', c); }
  };
  let raf = 0;
  const q = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; paint(); }); };
  measure(); paint();
  addEventListener('scroll', q, { passive: true });
  addEventListener('resize', () => { measure(); q(); });
  addEventListener('load', () => { measure(); q(); });
  new MutationObserver(() => { last = ''; paint(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
}
