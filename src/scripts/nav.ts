// Dial navigator (friend's review, Dec 21: "make the speedometer the navigation").
// The scale of a half-dial reads section names instead of speeds. A small one docks at the right edge and its needle
// follows the scroll; tapping it (or the menu icon) opens the big one: tap a name, or drag the needle onto one, to go there.
// No drag on the page itself, so it never fights a phone scroll.
import { $, root, ns, reduce, DQ } from './core';
import { play } from './sound';
import { stops } from '../content/site';

const N = stops.length;
const SPAN = 60; // sections sit from -SPAN to +SPAN degrees around "pointing left"; 0 = left, + = down
const PAD = 12; // scale runs a little past the first and last section
const phiOf = (x: number) => -SPAN + (2 * SPAN * x) / (N - 1);
const rad = (d: number) => (d * Math.PI) / 180;
/** point on a half-dial centred on (cx, cy), opening to the left */
const at = (cx: number, cy: number, r: number, phi: number): [number, number] => [cx - r * Math.cos(rad(phi)), cy + r * Math.sin(rad(phi))];
const arc = (cx: number, cy: number, r: number, a: number, b: number) => {
  const [x1, y1] = at(cx, cy, r, a), [x2, y2] = at(cx, cy, r, b);
  return `M${x1} ${y1} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${x2} ${y2}`;
};
const band = (cx: number, cy: number, r1: number, r2: number, a: number, b: number) => {
  const [x1, y1] = at(cx, cy, r2, a), [x2, y2] = at(cx, cy, r2, b), [x3, y3] = at(cx, cy, r1, b), [x4, y4] = at(cx, cy, r1, a);
  return `M${x1} ${y1} A${r2} ${r2} 0 0 0 ${x2} ${y2} L${x3} ${y3} A${r1} ${r1} 0 0 1 ${x4} ${y4} Z`;
};
const el = (tag: string, a: Record<string, string | number>) => {
  const e = document.createElementNS(ns, tag);
  for (const k in a) e.setAttribute(k, String(a[k]));
  return e;
};

export function initNav(onLayoutChange: () => void) {
  const menu = $('menu'), isClosed = () => menu.hidden === true, mb = $('menuBtn'), dock = $('dock'), dockSvg = $<SVGSVGElement>('dockSvg');
  const svg = $<SVGSVGElement>('dnSvg'), list = $('dnList');
  const yOf = (id: string) => (id === 'top' ? 0 : $(id).getBoundingClientRect().top + scrollY);

  /** where the reader is, as a float 0..N-1 between section tops */
  function pos() {
    const s = scrollY + innerHeight * 0.4, ys = stops.map(([, id]) => yOf(id));
    const end = document.documentElement.scrollHeight - innerHeight * 0.6;
    for (let k = N - 1; k >= 0; k--) if (s >= ys[k]) {
      const next = k < N - 1 ? ys[k + 1] : end;
      return k === N - 1 ? Math.min(N - 1 + 0.12, k + (0.12 * (s - ys[k])) / Math.max(1, next - ys[k])) : k + Math.min(1, (s - ys[k]) / Math.max(1, next - ys[k]));
    }
    return 0;
  }
  const here = (x: number) => Math.min(N - 1, Math.floor(x + 0.0001));

  // ---- docked mini dial ----
  const D = { cx: 48, cy: 48, r: 43 };
  const dk = { needle: el('g', {}), seg: el('path', { class: 'd-seg' }), dots: [] as SVGCircleElement[] };
  dockSvg.append(el('path', { class: 'd-face', d: `M48 ${48 - 46} A46 46 0 0 0 48 ${48 + 46} Z` }));
  for (let a = -SPAN - PAD; a <= SPAN + PAD + 0.1; a += 6) {
    const [x1, y1] = at(D.cx, D.cy, D.r, a), [x2, y2] = at(D.cx, D.cy, D.r - 4, a);
    dockSvg.append(el('line', { class: 'd-tk', x1, y1, x2, y2 }));
  }
  dockSvg.append(dk.seg);
  stops.forEach((_, k) => { const [x, y] = at(D.cx, D.cy, D.r - 9, phiOf(k)); const c = el('circle', { class: 'd-dot', cx: x, cy: y, r: 1.6 }) as SVGCircleElement; dk.dots.push(c); dockSvg.append(c); });
  dk.needle.append(el('line', { x1: 48, y1: 48, x2: 13, y2: 48 }), el('circle', { cx: 13, cy: 48, r: 2 }));
  dockSvg.append(dk.needle, el('circle', { class: 'd-hub', cx: 48, cy: 48, r: 5 }));

  // ---- big dial (drawn per open, sized to the screen) ----
  let G = { cx: 0, cy: 0, r: 0 };
  const big = { needle: null as SVGGElement | null, seg: null as SVGPathElement | null, btns: [] as HTMLButtonElement[], tks: [] as SVGLineElement[] };
  function drawBig() {
    const W = innerWidth, H = innerHeight, wide = DQ.matches;
    // fit the labels between the "Where to?" line and the hint + footer
    const top = wide ? 140 : 112, bot = H - (wide ? 140 : 150), sin = Math.sin(rad(SPAN));
    const r = Math.max(120, Math.min(wide ? 340 : W * 0.6, (bot - top) / 2 / sin - 34, 300));
    G = { cx: wide ? W * 0.5 + r * 0.55 : W, cy: (top + bot) / 2, r };
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.replaceChildren();
    const { cx, cy } = G;
    svg.append(el('path', { class: 'g-face', d: band(cx, cy, 0, r + 26, -90, 90) }));
    svg.append(el('path', { class: 'g-rim', d: arc(cx, cy, r, -SPAN - PAD, SPAN + PAD) }));
    svg.append(el('path', { class: 'g-in', d: arc(cx, cy, r * 0.62, -SPAN - PAD, SPAN + PAD) }));
    big.tks = [];
    for (let a = -SPAN - PAD; a <= SPAN + PAD + 0.1; a += 3) {
      const maj = stops.some((_, k) => Math.abs(phiOf(k) - a) < 0.1);
      const [x1, y1] = at(cx, cy, r, a), [x2, y2] = at(cx, cy, r - (maj ? 18 : 8), a);
      const l = el('line', { class: maj ? 'g-tk maj' : 'g-tk', x1, y1, x2, y2 }) as SVGLineElement;
      (l as any).phi = a; big.tks.push(l); svg.append(l);
    }
    big.seg = el('path', { class: 'g-seg' }) as SVGPathElement; svg.append(big.seg);
    const n = el('g', { class: 'g-needle' }) as SVGGElement;
    n.append(el('line', { x1: cx - 18, y1: cy, x2: cx - r + 24, y2: cy }), el('circle', { cx: cx - r + 24, cy, r: 4 }), el('path', { d: `M${cx - r - 8} ${cy - 6} L${cx - r - 8} ${cy + 6} L${cx - r + 4} ${cy} Z` }));
    big.needle = n; svg.append(n, el('circle', { class: 'g-hub', cx, cy, r: 10 }), el('circle', { class: 'g-pin', cx, cy, r: 3 }));
    // section names sit just outside the scale, like the numbers on a speedometer
    list.innerHTML = stops.map(([name], k) => {
      const [x, y] = at(cx, cy, r + 22, phiOf(k));
      return `<li style="left:${x}px;top:${y}px;animation-delay:${0.08 + k * 0.05}s"><button type="button" data-k="${k}"><small>${String(k + 1).padStart(2, '0')}</small><span>${name}</span></button></li>`;
    }).join('');
    big.btns = [...list.querySelectorAll('button')];
  }

  // ---- needle state: shown eases toward target, in dial units (0..N-1) ----
  let shown = pos(), target = shown, raf = 0, last = 0, preview = -1;
  function paint() {
    const phi = phiOf(shown);
    dk.needle.setAttribute('transform', `rotate(${-phi} 48 48)`);
    dk.seg.setAttribute('d', band(D.cx, D.cy, D.r - 4, D.r, -SPAN - PAD, Math.max(-SPAN - PAD + 0.5, phi)));
    const h = here(shown);
    dk.dots.forEach((c, k) => c.classList.toggle('on', k <= h));
    if (!menu.hidden && big.needle && big.seg) {
      const { cx, cy, r } = G;
      big.needle.setAttribute('transform', `rotate(${-phi} ${cx} ${cy})`);
      big.seg.setAttribute('d', band(cx, cy, r - 8, r, -SPAN - PAD, Math.max(-SPAN - PAD + 0.5, phi)));
      big.tks.forEach((t) => t.classList.toggle('lit', (t as any).phi <= phi + 0.01));
      const k = preview >= 0 ? preview : h;
      big.btns.forEach((b, i) => { b.classList.toggle('hot', i === k); b.classList.toggle('past', i < h); });
    }
  }
  function loop(now: number) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
    shown += (target - shown) * (reduce.matches ? 1 : 1 - Math.exp(-dt / 0.16));
    if (Math.abs(target - shown) < 0.002) shown = target;
    paint();
    if (shown !== target) raf = requestAnimationFrame(loop); else { raf = 0; last = 0; }
  }
  const aim = (x: number) => { target = x; if (!raf) raf = requestAnimationFrame(loop); };

  function setDock() {
    const hn = here(pos());
    dock.classList.toggle('on', scrollY > innerHeight * 0.55 && isClosed());
    dock.setAttribute('aria-label', `Sections. You are at ${stops[hn][0]}. Open the dial to jump`);
  }
  addEventListener('scroll', () => { if (menu.hidden) aim(pos()); setDock(); }, { passive: true });
  addEventListener('resize', () => { if (!menu.hidden) { drawBig(); paint(); } aim(pos()); setDock(); });

  // ---- open / close ----
  function setOpen(open: boolean, focusBack = true) {
    menu.hidden = !open; root.classList.toggle('menu-open', open);
    [mb, dock].forEach((b) => b.setAttribute('aria-expanded', String(open)));
    mb.setAttribute('aria-label', open ? 'Close sections' : 'Open sections');
    if (open) {
      drawBig(); preview = -1; shown = target = pos(); paint(); root.classList.remove('hide');
      big.btns[here(shown)]?.focus({ preventScroll: true });
    } else if (focusBack) mb.focus({ preventScroll: true });
    setDock();
    play(open ? 'menuOpen' : 'menuClose');
  }
  function go(k: number) {
    preview = k; aim(k); play('tick');
    const id = stops[k][1];
    setTimeout(() => {
      setOpen(false, false);
      scrollTo({ top: Math.max(0, yOf(id) - (id === 'top' ? 0 : 8)), behavior: reduce.matches ? 'auto' : 'smooth' });
    }, reduce.matches ? 0 : 280);
  }
  mb.addEventListener('click', () => setOpen(isClosed()));
  dock.addEventListener('click', () => setOpen(true));
  list.addEventListener('click', (e) => {
    if (dragged) { dragged = false; return; }
    const b = (e.target as Element).closest('button'); if (b) go(+b.dataset.k!);
  });
  list.addEventListener('keydown', (e) => {
    const i = big.btns.indexOf(document.activeElement as HTMLButtonElement); if (i < 0) return;
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { e.preventDefault(); const j = Math.max(0, Math.min(N - 1, i + d)); big.btns[j].focus(); preview = j; aim(j); play('tick'); }
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setOpen(false); });

  // ---- drag the needle (inside the open dial only, so the page scroll is never touched) ----
  let dragging = false, dragged = false, sx = 0, sy = 0;
  const unitAt = (x: number, y: number) => {
    const phi = Math.max(-SPAN - PAD, Math.min(SPAN + PAD, (Math.atan2(y - G.cy, G.cx - x) * 180) / Math.PI));
    return Math.max(0, Math.min(N - 1, ((phi + SPAN) / (2 * SPAN)) * (N - 1)));
  };
  menu.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('.m-foot')) return;
    dragging = true; dragged = false; sx = e.clientX; sy = e.clientY;
  });
  menu.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    if (!dragged && Math.hypot(e.clientX - sx, e.clientY - sy) < 8) return;
    if (!dragged) { dragged = true; try { menu.setPointerCapture(e.pointerId); } catch (_) {} }
    const u = unitAt(e.clientX, e.clientY), k = Math.round(u);
    if (k !== preview) { preview = k; play('tick'); }
    target = shown = u; paint();
  });
  const end = (e: PointerEvent) => {
    if (!dragging) return; dragging = false;
    if (dragged) { go(Math.round(unitAt(e.clientX, e.clientY))); return; }
    if ((e.target as Element).closest('button,a')) return;
    // a plain tap: near the scale picks the closest section, anywhere else closes
    const d = Math.hypot(e.clientX - G.cx, e.clientY - G.cy);
    if (d > G.r * 0.35 && d < G.r + 40) go(Math.round(unitAt(e.clientX, e.clientY))); else setOpen(false);
  };
  menu.addEventListener('pointerup', end);
  menu.addEventListener('pointercancel', () => { dragging = false; dragged = false; preview = -1; aim(pos()); });

  DQ.addEventListener('change', () => { if (!menu.hidden) { drawBig(); paint(); } onLayoutChange(); });
  paint(); setDock();
}
