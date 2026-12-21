// About: odometer drum. Scroll position rolls a continuous index; rows ride a cylinder and the one in the window is in focus.
// One hairline isometric object per stop rises into place on each change.
import { $, reduce, direction, trackGeo, settleSteps, scrollToY } from './core';
import { play } from './sound';
import { mk, draw, type Iso } from './iso';

type Sc = (g: Iso, t: number, r: number) => string;
const SC: Sc[] = [
  // Now: signpost
  (g, t, r) => draw([{ k: 0, s: g.tile(0, 0, 0, 70, 70, '') }, { k: 1, s: g.box(0, 0, 0, 6, 6, 96 * r) }, { k: 60 * r + 0.1, s: g.box(10, 0, 60 * r, 52, 5, 16, 'pk') }, { k: 36 * r + 0.1, s: g.box(-12, 0, 36 * r, 44, 5, 14) }, { k: 0.5, s: g.tile(0, 0, 0.5, 22, 22, 'a') }]),
  // Product Designer: stacked screens + AI cube
  (g, t, r) => { const o = [{ k: 0, s: g.box(0, 0, 0, 120, 86, 6) }]; [1, 2, 3].forEach((i) => { const z = 6 + i * 16 * r; o.push({ k: z, s: g.box(0, 0, z, 104 - i * 8, 72 - i * 6, 3, i === 3 ? 'glass' : '') }); }); const z = 6 + 3 * 16 * r + 3; [-24, 0, 24].forEach((x, i) => o.push({ k: z + 0.01, s: g.tile(x, -6, z, 20, 30, i === 1 ? 'a' : '') })); o.push({ k: z + 30, s: g.box(34, -26, z + 22 * r + Math.sin(t * 1.6) * 4, 12, 12, 12, 'pk') }); return draw(o); },
  // Design intern: component blocks dropping
  (g, t, r) => { const o = [{ k: 0, s: g.box(0, 0, 0, 120, 86, 6) }], ph = (t / 1.8) % 1; [[-36, -18], [0, -18], [36, -18], [-36, 18], [0, 18]].forEach(([x, y]) => o.push({ k: 6 + (x + y) * 0.001, s: g.box(x, y, 6, 28, 28, 10 * r) })); o.push({ k: 6 + (36 + 18) * 0.001 + 0.5, s: g.box(36, 18, 6 + Math.max(0, (1 - ph * 1.6)) * 48 * r, 28, 28, 10, 'pk') }); return draw(o); },
  // HT Media: upright phone + app cubes
  (g, t, r) => { const o = [{ k: 0, s: g.tile(0, 0, 0, 90, 70, '') }]; o.push({ k: 1, s: g.box(-8, 0, 0, 44, 8, 84 * r) }); o.push({ k: 1.2, s: g.box(-8, -5, 6 * r, 38, 1, 72 * r, 'glass') }); [[30, -16, 0], [34, 10, 1], [22, 26, 2]].forEach(([x, y, i]) => { const z = (14 + i * 22) * r + Math.sin(t * 1.4 + i) * 3; o.push({ k: z + 2, s: g.box(x, y, z, 12, 12, 12, i === 0 ? 'pk' : '') }); }); return draw(o); },
  // Afterconcept: browser layout
  (g, t, r) => { const o = [{ k: 0, s: g.box(0, 0, 0, 128, 96, 4) }]; const z = 4 + 8 * r; o.push({ k: z, s: g.box(0, -40, z, 128, 14, 3) }); const z2 = 4 + 6 * r; [[-30, -12, 52, 22], [30, -12, 52, 22], [-30, 18, 52, 26], [30, 18, 52, 26]].forEach(([x, y, w, d]) => o.push({ k: z2 + 0.01, s: g.tile(x, y, z2, w, d, '') })); o.push({ k: z2 + 18 * r, s: g.box(-30, -12, z2 + 18 * r, 52, 22, 3, 'pk') }); return draw(o); },
  // NIFT: drafting grid + pencil
  (g, t, r) => { const o = [{ k: 0, s: g.box(0, 0, 0, 124, 92, 4) }]; [-45, -15, 15, 45].forEach((x) => [-30, 0, 30].forEach((y) => o.push({ k: 4.01, s: g.tile(x, y, 4, 26, 26, 'x') }))); o.push({ k: 4.5, s: g.tile(-15, 0, 4.2, 56, 26, 'a') }); const z = 4 + 14 * r + Math.sin(t * 1.2) * 2; o.push({ k: z, s: g.box(10, 26, z, 96, 6, 6, 'pk') }); return draw(o); },
  // Chheda: factory + conveyor
  (g, t, r) => { const o = [{ k: 0, s: g.box(0, 0, 0, 136, 76, 6) }]; o.push({ k: 6.1, s: g.box(-36, -12, 6, 40, 40, 40 * r) }); o.push({ k: 46 * r + 6.2, s: g.box(-46, -22, 6 + 40 * r, 8, 8, 20 * r) }); o.push({ k: 6.05, s: g.box(26, 14, 6, 70, 16, 4) }); const ph = (t / 2.4) % 1; [0, 1, 2].forEach((i) => { const x = -6 + ((ph + i / 3) % 1) * 64; o.push({ k: 10.1 + x * 0.001, s: g.box(x, 14, 10, 10, 10, 10 * r, i === 0 ? 'pk' : '') }); }); return draw(o); },
  // GCT: book stack
  (g, t, r) => { const o: { k: number; s: string }[] = []; ([[0, 0, ''], [5, -4, ''], [-4, 3, 'pk']] as [number, number, string][]).forEach(([x, y, c], i) => { const z = i * 12 * r; o.push({ k: z, s: g.box(x, y, z, 84, 58, 10, c) }); }); o.push({ k: 40, s: g.box(0, 0, 36 * r, 14, 14, 4) }); return draw(o); },
];

export function initAbout() {
  const tr = $('about'), li = [...tr.querySelectorAll<HTMLElement>('.drum li')], N = li.length, T = $('msT'), M = $('msM'), st = $('msStep');
  const FS = tr.querySelector('.ms-fig svg') as SVGSVGElement;
  let si = -1, rise = 1, rt0 = 0, fr = 0; const t0 = performance.now();
  const vis = () => { const b = tr.getBoundingClientRect(); return b.top < innerHeight && b.bottom > 0; };
  function drawFig(now: number) {
    fr = 0; const t = (now - t0) / 1000;
    if (rise < 1) rise = Math.min(1, (now - rt0) / (reduce.matches ? 1 : 650));
    const e = 1 - Math.pow(1 - rise, 3);
    if (si >= 0) FS.innerHTML = SC[si](mk(0.3 + (reduce.matches ? 0 : Math.sin(t * 0.4) * 0.18)), reduce.matches ? 0 : t, e);
    // keep animating only while the section is on screen
    if (vis() && (!reduce.matches || rise < 1)) fr = requestAnimationFrame(drawFig);
  }
  const go = () => { if (!fr && vis()) fr = requestAnimationFrame(drawFig); };
  function scene(n: number) { if (n === si) return; si = n; rise = 0; rt0 = performance.now(); go(); }
  addEventListener('scroll', go, { passive: true });

  let cur = -1, q = 0, tt = 0; const d = direction();
  function upd() {
    q = 0;
    const { top, span } = trackGeo(tr), p = span > 0 ? Math.min(1, Math.max(0, (scrollY - top) / span)) : 0, f = p * (N - 1);
    li.forEach((l, i) => {
      const dd = i - f, a = Math.min(80, Math.abs(dd) * 24) * Math.sign(dd);
      l.style.transform = `translateY(${(dd * 56).toFixed(1)}px) rotateX(${(-a * 1.3).toFixed(1)}deg)`;
      l.style.opacity = Math.max(0, 1 - Math.abs(dd) * 0.55).toFixed(2);
    });
    const n = Math.round(f);
    if (n !== cur) {
      const first = cur < 0; cur = n;
      li.forEach((l, i) => { l.classList.toggle('c', i === n); l.setAttribute('aria-current', i === n ? 'step' : 'false'); });
      scene(n); st.textContent = '0' + (n + 1) + ' / 0' + N;
      const setM = () => { M.innerHTML = li[cur].dataset.r + [li[cur].dataset.l, li[cur].dataset.p].filter(Boolean).map((x) => ' <span>· ' + x + '</span>').join(''); };
      if (first) { T.textContent = li[n].dataset.t!; setM(); }
      else { T.classList.add('sw'); setTimeout(() => { T.textContent = li[cur].dataset.t!; setM(); T.classList.remove('sw'); }, 140); play('detent'); }
    }
  }
  const jump = (i: number) => { const { top, span } = trackGeo(tr); scrollToY(Math.round(top + span / (N - 1) * i)); play('tick'); };
  li.forEach((l, i) => {
    l.addEventListener('click', () => jump(i));
    l.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(i); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const k = Math.max(0, Math.min(N - 1, i + (e.key === 'ArrowDown' ? 1 : -1))); li[k].focus({ preventScroll: true }); jump(k); }
    });
  });
  addEventListener('scroll', () => { d.update(); if (!q) q = requestAnimationFrame(upd); clearTimeout(tt); tt = window.setTimeout(() => { const { top, span } = trackGeo(tr); settleSteps(top, span, N - 1, d.dir, 0.06); }, 170); }, { passive: true });
  addEventListener('resize', upd);
  upd();
}
