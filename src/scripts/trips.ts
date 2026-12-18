// Selected work: pinned like How I work. The page never changes height; the scroll position picks the open trip and the
// switch animates inside the fixed panel. Each open trip has a live isometric model: drag (or arrow keys) to turn it,
// tap (or Enter) to pull its layers apart, and scrolling through the trip turns it slowly.
import { $, reduce, isD, ease, scrollToY } from './core';
import { play } from './sound';
import { mk, draw, type Iso } from './iso';

const G = [-34, 0, 34], R = (i: number, j: number) => (i + j) % 3 === 2;
type Scene = (g: Iso, t: number, e: number) => string;
const SCENE: Record<string, Scene> = {
  // board travels from source to partner: allowed cells pass the filter, restricted cells stop at it
  share(g, t, e) {
    const gap = 14 + e * 22, z0 = 0, z1 = 8 + gap, z2 = z1 + 2 + gap, o: { k: number; s: string }[] = [];
    o.push({ k: z0, s: g.box(0, 0, z0, 120, 120, 8) });
    G.forEach((x, i) => G.forEach((y, j) => o.push({ k: z0 + 8.01, s: g.tile(x, y, z0 + 8, 26, 26, R(i, j) ? 'r' : '') })));
    o.push({ k: z1, s: g.box(0, 0, z1, 134, 134, 2, 'glass') });
    o.push({ k: z2, s: g.box(0, 0, z2, 120, 120, 6) });
    G.forEach((x, i) => G.forEach((y, j) => { const ph = ((t / 2.6) + (i * 3 + j) * 0.13) % 1, lit = !R(i, j) && ph > 0.86; o.push({ k: z2 + 6.01, s: g.tile(x, y, z2 + 6, 26, 26, R(i, j) ? 'x' : lit ? 'a' : '') }); }));
    if (e > 0.25) G.forEach((x, i) => G.forEach((y, j) => {
      const ph = ((t / 2.6) + (i * 3 + j) * 0.13) % 1; let z: number, sz = 8;
      if (R(i, j)) { z = 8 + ph / 0.6 * (z1 - 16); if (ph > 0.6) { z = z1 - 8; sz = 8 * (1 - (ph - 0.6) / 0.4); } } else z = 8 + ph / 0.86 * (z2 - 8);
      if (sz > 1 && ph < 0.86 + (R(i, j) ? 0.14 : 0)) o.push({ k: z + 0.005 + g.depth(x, y) * 1e-5, s: g.box(x, y, z, sz, sz, sz, 'pk') });
    }));
    return draw(o) + g.label(120, 120, z2 + 6, 'Partner view', e) + g.label(134, 134, z1 + 2, 'Access filter', e) + g.label(120, 120, z0 + 8, 'Source board', e);
  },
  // schedule ticks, the matching agent runs, the report fills and the action lights
  agent(g, t, e) {
    const gap = 16 + e * 26, z0 = 0, z1 = 8 + gap, z2 = z1 + 6 + gap, o: { k: number; s: string }[] = [], cyc = t / 1.1, day = Math.floor(cyc) % 7, fr = cyc % 1, ag = Math.floor(cyc) % 4;
    o.push({ k: z0, s: g.box(0, 0, z0, 124, 124, 8) });
    for (let k = 0; k < 7; k++) o.push({ k: z0 + 8.01, s: g.tile(-48 + k * 16, 0, z0 + 8, 11, 30, k === day ? 'a' : '') });
    o.push({ k: z1, s: g.box(0, 0, z1, 124, 124, 6) });
    [[-26, -26], [26, -26], [-26, 26], [26, 26]].forEach(([x, y], k) => { const on = k === ag, h = on ? 12 + Math.sin(fr * Math.PI) * 14 : 12; o.push({ k: z1 + 6.02 + g.depth(x, y) * 1e-4, s: g.box(x, y, z1 + 6, 34, 34, h, on ? 'hot' : '') }); });
    o.push({ k: z2, s: g.box(0, 0, z2, 124, 124, 6) });
    [0, 1, 2].forEach((b) => { const w = b < ag ? 84 : b === ag ? 84 * fr : 0; o.push({ k: z2 + 6.01, s: g.tile(-8, -42 + b * 22, z2 + 6, 84, 14, '') }); if (w > 2) o.push({ k: z2 + 6.02, s: g.tile(-50 + w / 2, -42 + b * 22, z2 + 6, w, 14, 'a') }); });
    o.push({ k: z2 + 6.03, s: g.tile(-8, 30, z2 + 6, 84, 22, ag === 3 && fr > 0.5 ? 'a' : '') });
    return draw(o) + g.label(124, 124, z2 + 6, 'Report + action', e) + g.label(124, 124, z1 + 6, 'Agents', e) + g.label(124, 124, z0 + 8, 'Schedule', e);
  },
};

// which model layer each impact row lights (index into the labels, top to bottom)
const ROWMAP = [[0, 1, 1], [0, 1, 1]];

export function initTrips() {
  const ttr = $('work'), tpan = document.querySelector('.trips') as HTMLElement;
  const cards = [...document.querySelectorAll<HTMLElement>('.wk')];
  const state = cards.map(() => ({ th: 0, drag: null as null | { x: number; th: number }, lock: false, e: 0, used: false, hl: -1, det: 0 }));
  let tex = 0; // extra px when the open card is taller than the screen
  const tgeo = () => ({ top: ttr.getBoundingClientRect().top + scrollY + tex, span: ttr.offsetHeight - innerHeight - tex });

  // ---- model drawing: only while an open card's figure is on screen
  let raf = 0; const t0 = performance.now();
  function frame(now: number) {
    raf = 0; const t = (now - t0) / 1000, vh = innerHeight; let any = false;
    cards.forEach((c, i) => {
      if (!c.classList.contains('open')) return;
      const f = c.querySelector('.fig') as HTMLElement, r = f.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      any = true; const st = state[i];
      const mid = r.top + r.height / 2, v = Math.max(0, 1 - Math.abs(mid - vh * 0.45) / (vh * 0.6)), te = st.lock ? 1 : ease(Math.min(1, v * 1.2));
      st.e += (te - st.e) * 0.12;
      const sway = st.drag ? 0 : Math.sin(t * 0.45) * 0.22;
      // scrolling through a trip slowly turns its model; a highlighted result pulls the layers apart and lights its layer
      const g = tgeo(), seg = g.span / cards.length, u = Math.min(1, Math.max(0, (scrollY - g.top - i * seg) / seg));
      c.style.setProperty('--tp', u.toFixed(3));
      const th = st.th + (reduce.matches ? 0 : sway + (u - 0.5) * 0.9), sv = f.querySelector('svg')!;
      sv.innerHTML = SCENE[c.dataset.fig!](mk(th), reduce.matches ? 0 : t, st.hl >= 0 ? Math.max(st.e, 1) : st.e);
      sv.classList.toggle('hl', st.hl >= 0);
      if (st.hl >= 0) { const L = sv.querySelectorAll('text.lbl'); if (L[st.hl]) (L[st.hl].parentNode as Element).classList.add('on'); }
    });
    if (any && !reduce.matches) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };

  cards.forEach((c, i) => {
    const st = state[i], f = c.querySelector('.fig') as HTMLElement;
    c.querySelector('.wk-h')!.addEventListener('click', () => goStep(i));
    let moved = false;
    const turnTo = (th: number) => { st.th = th; const dt = Math.round(st.th / 0.26); if (dt !== st.det) { st.det = dt; play('detent'); } if (!st.used) { st.used = true; f.classList.add('used'); } kick(); };
    f.addEventListener('pointerdown', (e) => { st.drag = { x: e.clientX, th: st.th }; moved = false; f.classList.add('drag'); try { f.setPointerCapture(e.pointerId); } catch (_) {} });
    f.addEventListener('pointermove', (e) => { if (!st.drag) return; const dx = e.clientX - st.drag.x; if (Math.abs(dx) > 4) moved = true; turnTo(st.drag.th + dx * 0.012); });
    const end = () => { if (!st.drag) return; st.drag = null; f.classList.remove('drag'); if (!moved) { st.lock = !st.lock; play('lamp'); } kick(); };
    f.addEventListener('pointerup', end);
    f.addEventListener('pointercancel', () => { st.drag = null; f.classList.remove('drag'); });
    f.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); turnTo(st.th + (e.key === 'ArrowRight' ? 0.26 : -0.26)); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); st.lock = !st.lock; play('lamp'); kick(); }
    });
    const rows = [...c.querySelectorAll<HTMLElement>('.imp li')];
    const setHl = (k: number) => { st.hl = k < 0 ? -1 : ROWMAP[i][k]; rows.forEach((o, j) => o.classList.toggle('hi', j === k)); kick(); };
    // tap pins a result (tap again to let go); a mouse hover previews one while nothing is pinned
    let pin = -1;
    rows.forEach((li, k) => {
      const toggle = () => { pin = pin === k ? -1 : k; setHl(pin); rows.forEach((o, j) => o.querySelector('button')?.setAttribute('aria-pressed', String(pin === j))); play('tick'); };
      li.addEventListener('click', toggle);
      li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && pin < 0) setHl(k); });
      li.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && pin < 0) setHl(-1); });
    });
    c.querySelector('.cta2')!.addEventListener('click', () => play('tick'));
  });

  // ---- pinned stepping
  let cur = -1; let ty = scrollY, tdir = 1, tt = 0;
  // mobile crops tight to the model; desktop/tablet landscape leaves room left of the model for the labels on its right
  const vbx = () => tpan.querySelectorAll('.fig svg').forEach((v) => v.setAttribute('viewBox', isD() ? '-30 -52 360 236' : '40 -54 250 236'));
  const figCap = () => Math.max(140, Math.min(210, innerHeight * 0.26));
  // every figure uses the shared 3D container size; if the open card is taller than the screen, the panel grows and pins by its
  // bottom edge (sticky top goes negative) and the track grows by the same amount, so the scroll steps stay equal
  function fit() {
    vbx();
    if (isD()) { tex = 0; tpan.style.minHeight = ''; tpan.style.top = ''; ttr.style.height = `calc(100svh + ${cards.length} * 60svh)`; return; }
    const cs = getComputedStyle(tpan), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), th = tpan.querySelector('.tr-head') as HTMLElement;
    let fixed = th.offsetHeight + parseFloat(getComputedStyle(th).marginBottom || '0'), mb = 0;
    cards.forEach((c) => { fixed += c.offsetHeight - (c.querySelector('.wk-body') as HTMLElement).offsetHeight + parseFloat(getComputedStyle(c).marginBottom || '0'); });
    cards.forEach((c) => {
      const b = c.querySelector('.wk-body') as HTMLElement, sv = c.querySelector('.fig svg') as SVGElement;
      sv.style.setProperty('--fh', Math.round(figCap()) + 'px'); mb = Math.max(mb, b.scrollHeight);
      if (c.classList.contains('open')) b.style.height = b.scrollHeight + 'px';
    });
    tex = Math.max(0, Math.ceil(pad + fixed + mb + 4 - innerHeight));
    tpan.style.minHeight = (innerHeight + tex) + 'px'; tpan.style.top = (-tex) + 'px';
    ttr.style.height = `calc(100svh + ${cards.length} * 60svh + ${tex}px)`;
  }
  function setOpen(c: HTMLElement, open: boolean) {
    const b = c.querySelector('.wk-body') as HTMLElement;
    c.classList.toggle('open', open); c.querySelector('.wk-h')!.setAttribute('aria-expanded', String(open));
    b.style.height = (open ? b.scrollHeight : 0) + 'px';
    // closed bodies are out of the tab order and the accessibility tree
    b.inert = !open;
  }
  function show(n: number) {
    if (n === cur) return;
    const first = cur === -1; cur = n;
    cards.forEach((c, k) => setOpen(c, k === n));
    $('trStep').textContent = '0' + (n + 1) + ' / 0' + cards.length;
    if (!first) play('shift');
    kick();
  }
  function tupd() { const { top, span } = tgeo(), p = Math.min(1, Math.max(0, (scrollY - top) / span)); show(Math.min(cards.length - 1, Math.floor(p * cards.length * 0.999))); }
  function tsettle() {
    const { top, span } = tgeo(), y = scrollY - top; if (y <= 0 || y >= span) return;
    const N = cards.length, seg = span / N, f = y / seg, fr = f - Math.floor(f); if (fr < 0.04 || fr > 0.96) return;
    const to = tdir > 0 ? Math.ceil(f) : Math.floor(f);
    scrollToY(Math.round(top + Math.min(N - 1, to) * seg + (to >= N ? seg : 0) + 2));
  }
  function goStep(k: number) { const { top, span } = tgeo(); scrollToY(Math.round(top + span / cards.length * k + 2)); play('tick'); }
  addEventListener('scroll', () => { if (scrollY !== ty) { tdir = scrollY > ty ? 1 : -1; ty = scrollY; } tupd(); clearTimeout(tt); tt = window.setTimeout(tsettle, 170); }, { passive: true });
  addEventListener('resize', fit);
  document.fonts?.ready.then(fit);
  fit(); tupd();
  addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); kick();

  // close the gap under How I work: Selected work slides up into the empty bottom of the pinned panel
  const intro = $('intro');
  function gapFix() {
    const lis = [...intro.querySelectorAll<HTMLElement>('.rules li')], ib = intro.getBoundingClientRect();
    let mb = 0;
    lis.forEach((l) => { const r = l.getBoundingClientRect(); mb = Math.max(mb, r.top - ib.top + l.offsetHeight); });
    document.documentElement.style.setProperty('--gap', Math.max(40, intro.clientHeight - mb - 36) + 'px');
  }
  gapFix(); addEventListener('resize', gapFix); document.fonts?.ready.then(gapFix);
}
