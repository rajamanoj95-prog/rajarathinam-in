// AI Playground. Phones and tablet portrait: pinned stack; scroll slides each next bay up over the current one, which settles back
// and dims. From 1024 up: a plain row whose shutters roll up in a stagger when it comes into view.
import { $, reduce, isD, direction, trackGeo, settleSteps } from './core';
import { play } from './sound';
import { mk, type Iso } from './iso';

const SH: ((g: Iso, t: number) => string)[] = [
  (g) => [g.box(0, 0, 0, 90, 90, 6), g.box(-18, -18, 6, 30, 30, 22), g.box(18, -18, 6, 30, 30, 12, 'pk'), g.box(-18, 18, 6, 30, 30, 8), g.box(18, 18, 6, 30, 30, 30)].join(''),
  (g, t) => [g.box(0, 0, 0, 90, 90, 6), g.box(0, 0, 14 + Math.sin(t * 1.4) * 3, 70, 50, 4, 'glass'), g.box(-10, 0, 30 + Math.sin(t * 1.4 + 1) * 3, 46, 30, 4), g.box(12, 0, 44 + Math.sin(t * 1.4 + 2) * 3, 16, 16, 8, 'pk')].join(''),
  (g, t) => { let o = g.box(0, 0, 0, 90, 90, 6); [[-28, -28], [28, -28], [0, 0], [-28, 28], [28, 28]].forEach(([x, y], i) => { o += g.box(x, y, 6, 14, 14, 14 + ((i + Math.floor(t)) % 5 === 0 ? 10 : 0), i === 2 ? 'pk' : ''); }); return o; },
];

export function initGarage() {
  const tr = $('garage'), bays = [...tr.querySelectorAll<HTMLElement>('.bay')], N = bays.length, step = $('ggStep');
  let raf = 0, q = 0, top = -1, tt = 0, rolledAll = false; const t0 = performance.now(), d = direction();
  const inV = () => { const r = tr.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; };
  function drawFigs(now: number) {
    raf = 0; if (!inV()) return;
    const t = (now - t0) / 1000;
    bays.forEach((b, i) => { if (i > top + 1) return; b.querySelector('svg')!.innerHTML = SH[i](mk(0.35 + (reduce.matches ? 0 : Math.sin(t * 0.5 + i) * 0.25)), reduce.matches ? 0 : t); });
    if (!reduce.matches) raf = requestAnimationFrame(drawFigs);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(drawFigs); };
  const open = (b: HTMLElement) => { if (!b.classList.contains('open')) { b.classList.add('open'); play('shutter'); } };

  function upd() {
    q = 0;
    if (isD()) {
      bays.forEach((b) => { b.style.transform = ''; b.style.visibility = 'visible'; b.style.removeProperty('--dim'); });
      if (inV() && !rolledAll) { rolledAll = true; bays.forEach((b, i) => setTimeout(() => open(b), 250 + i * 260)); }
      top = N - 1; step.textContent = '0' + N + ' builds'; kick(); return;
    }
    (tr.querySelector('.bays') as HTMLElement).style.setProperty('--bh', (bays[0].offsetHeight + 16) + 'px');
    const { top: y0, span } = trackGeo(tr), p = span > 0 ? Math.min(1, Math.max(0, (scrollY - y0) / span)) : 0, f = p * (N - 1), H = bays[0].offsetHeight + 24;
    bays.forEach((b, i) => {
      const inn = i === 0 ? 1 : Math.min(1, Math.max(0, f - (i - 1))), e = 1 - Math.pow(1 - inn, 3), over = Math.max(0, Math.min(2, f - i));
      b.style.transform = `translateY(${((1 - e) * H - over * 14).toFixed(1)}px) scale(${(1 - over * 0.05).toFixed(3)})`;
      b.style.setProperty('--dim', (over * 0.35).toFixed(2)); b.style.zIndex = String(i + 1); b.style.visibility = inn > 0 ? 'visible' : 'hidden';
    });
    const n = Math.min(N - 1, Math.floor(f + 0.4));
    if (n !== top) { const first = top < 0; top = n; step.textContent = '0' + (n + 1) + ' / 0' + N; if (!first) play('tick'); }
    bays.forEach((b, i) => { if (i <= n && inV()) open(b); });
    kick();
  }
  bays.forEach((b) => b.querySelector('.bay-a')!.addEventListener('click', (e) => { play('tick'); }));
  addEventListener('scroll', () => { d.update(); if (!q) q = requestAnimationFrame(upd); clearTimeout(tt); tt = window.setTimeout(() => { if (isD()) return; const { top: y0, span } = trackGeo(tr); settleSteps(y0, span, N - 1, d.dir); }, 170); }, { passive: true });
  addEventListener('resize', upd);
  upd();
}
