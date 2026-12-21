// Hero: four readings on a pinned 400svh track. The hairline dial glides between per-breakpoint placements,
// the needle reads each value on a relabelled scale, and a directional snap carries you to the next reading.
import { $, root, ns, reduce, scrollToY, TQ, PQ, isD, isT, isP, S0, SW, pt, sector, ease, lerp } from './core';
import { play } from './sound';

type Place = { x: number; y: number; r: number; s: number; f: number };
/** phone: 393 x 659 viewBox */
export const P: Place[] = [
  { x: 340, y: 756, r: 0, s: 1, f: 3 / 6 },
  { x: 374, y: 60, r: 180, s: 1, f: 5 / 8 },
  { x: 206, y: 222, r: -18, s: 0.6, f: 15 / 30 },
  { x: 192, y: 668, r: -38, s: 1, f: 140 / 160 },
];
/** desktop >= 1280: square 800 x 800 frame in the right 60% of the stage */
const PD: Place[] = [{ x: 470, y: 430, r: 0, s: 1.12, f: 3 / 6 }, { x: 540, y: 330, r: 180, s: 1.02, f: 5 / 8 }, { x: 430, y: 440, r: -18, s: 0.74, f: 15 / 30 }, { x: 600, y: 500, r: -38, s: 1.3, f: 140 / 160 }];
/** tablet landscape 1024-1279: whole stage, 1180 x 820, dial moves edge to edge and is cropped like the phone hero */
const PT: Place[] = [{ x: 1010, y: 900, r: 0, s: 1.35, f: 3 / 6 }, { x: 1000, y: 150, r: 180, s: 1.1, f: 5 / 8 }, { x: 860, y: 400, r: -18, s: 0.6, f: 15 / 30 }, { x: 1190, y: 430, r: -90, s: 1.3, f: 140 / 160 }];
/** tablet portrait 600-1023: the phone choreography on a taller, wider stage, 834 x 1112 */
const PP: Place[] = [{ x: 640, y: 1060, r: 0, s: 1.25, f: 3 / 6 }, { x: 760, y: 110, r: 180, s: 1.2, f: 5 / 8 }, { x: 417, y: 400, r: -18, s: 0.8, f: 15 / 30 }, { x: 417, y: 1080, r: -38, s: 1.3, f: 140 / 160 }];

export const heroQ = () => (isT() ? PT : isD() ? PD : isP() ? PP : P);
export const heroSvg = () => document.querySelector('.stage>svg') as SVGSVGElement;
export function heroFrame() {
  heroSvg().setAttribute('viewBox', isT() ? '0 0 1180 820' : isD() ? '0 0 800 800' : isP() ? '0 0 834 1112' : '0 0 393 659');
}

/** Phones: one-screen hero. A hairline pod in the first screen steps through the four readings on tap. */
const PH = matchMedia('(max-width:599px)');
const READS: [string, string, number][] = [['3+', 'years designing', 3 / 8], ['5+', 'projects shipped', 0.5], ['15 of 30', 'top global grocery retailers', 0.5], ['140K+', 'stores reached', 140 / 160]];
function initPod() {
  const b0 = $('b0'), anchor = b0.querySelector('.posters');
  const cx = 174, cy = 115, at = (a: number, r: number) => [cx + r * Math.sin(a * Math.PI / 180), cy - r * Math.cos(a * Math.PI / 180)];
  let t = '';
  for (let a = -135; a <= 135; a += 9) { const big = (a + 135) % 45 === 0, [x1, y1] = at(a, 104), [x2, y2] = at(a, 104 - (big ? 14 : 7)); t += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--ink)" stroke-opacity="${big ? 0.6 : 0.28}" stroke-width="${big ? 1.6 : 1}"/>`; }
  const pod = document.createElement('div'); pod.className = 'pod'; pod.setAttribute('role', 'button'); pod.tabIndex = 0; pod.setAttribute('aria-label', 'Tap to see the next number');
  pod.innerHTML = `<svg viewBox="0 0 349 230" aria-hidden="true"><g fill="none" stroke="var(--ink)"><circle cx="${cx}" cy="${cy}" r="104" stroke-opacity=".16"/><circle cx="${cx}" cy="${cy}" r="82" stroke-opacity=".5"/><circle cx="${cx}" cy="${cy}" r="56" stroke-opacity=".1"/></g>${t}<g class="pnd"><line x1="${cx}" y1="${cy - 58}" x2="${cx}" y2="${cy - 82}" stroke="var(--acc)" stroke-width="1.6"/><circle cx="${cx}" cy="${cy - 82}" r="4.5" fill="var(--acc)"/><path d="M${cx - 6} ${cy - 112}L${cx + 6} ${cy - 112}L${cx} ${cy - 100}Z" fill="var(--acc)"/></g></svg><div class="rd"><b></b><span></span></div><div class="dots">${READS.map(() => '<i></i>').join('')}<em>Tap</em></div>`;
  b0.insertBefore(pod, anchor);
  const nd = pod.querySelector('.pnd') as SVGGElement, rb = pod.querySelector('.rd b')!, rl = pod.querySelector('.rd span')!, dots = [...pod.querySelectorAll('.dots i')];
  let k = 0;
  const show = () => { rb.textContent = READS[k][0]; rl.textContent = READS[k][1]; nd.style.transform = `rotate(${-135 + READS[k][2] * 270}deg)`; dots.forEach((d, i) => d.classList.toggle('on', i === k)); };
  pod.addEventListener('click', () => { k = (k + 1) % READS.length; play('reading'); show(); });
  pod.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pod.click(); } });
  show();
}

export function initHero() {
  heroFrame();
  if (PH.matches) {
    initPod();
    const menu = $('menu'); let idle = 0;
    addEventListener('scroll', () => {
      root.classList.toggle('rolled', scrollY > 40);
      if (menu.hidden) { if (scrollY > 4) { root.classList.add('hide'); clearTimeout(idle); idle = window.setTimeout(() => root.classList.remove('hide'), 280); } else root.classList.remove('hide'); }
    }, { passive: true });
    return { relayout() {}, start() {} };
  }
  const relayout = () => { heroFrame(); dispatchEvent(new Event('resize')); };
  TQ.addEventListener('change', relayout);
  PQ.addEventListener('change', relayout);

  // tick marks
  const tk = $('ticks');
  for (let a = 0; a < 360; a += 3) {
    const maj = a % 15 === 0, [x1, y1] = pt(a, 260), [x2, y2] = pt(a, 260 + (maj ? 16 : 8));
    const l = document.createElementNS(ns, 'line');
    l.setAttribute('x1', String(x1)); l.setAttribute('y1', String(y1)); l.setAttribute('x2', String(x2)); l.setAttribute('y2', String(y2));
    l.setAttribute('stroke-width', maj ? '1' : '.7'); l.setAttribute('stroke-opacity', maj ? '.8' : '.45');
    tk.appendChild(l);
  }

  const track = $('track'), menu = $('menu'), dial = $('dial'), needle = $('needle'), seg = $('seg');
  const stage = document.querySelector('.stage') as HTMLElement;
  const blks = [0, 1, 2, 3].map((i) => $('b' + i));
  const reads = [...document.querySelectorAll<HTMLElement>('.reads button')];
  reads.forEach((b, i) => b.addEventListener('click', () => { const max = track.offsetHeight - innerHeight; play('tick'); scrollTo({ top: Math.round(i * max / 3), behavior: reduce.matches ? 'auto' : 'smooth' }); }));
  // tap a reading to step to the next one
  blks.forEach((b, i) => b.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) return; const max = track.offsetHeight - innerHeight; scrollTo({ top: Math.round(((i + 1) % 4) * max / 3), behavior: reduce.matches ? 'auto' : 'smooth' }); }));
  let last = -1, target = 0, shown = 0, running = false;

  const progress = () => { const max = track.offsetHeight - innerHeight; return Math.min(3, Math.max(0, scrollY / max * 3)); };
  function draw(p: number) {
    const Q = heroQ(), i = Math.min(2, Math.floor(p)), t = ease(p - i), A = Q[i], B = Q[i + 1];
    const x = lerp(A.x, B.x, t), y = lerp(A.y, B.y, t), r = lerp(A.r, B.r, t), s = lerp(A.s, B.s, t);
    const f = Math.max(0, lerp(A.f, B.f, t) - Math.sin(Math.PI * (p - i)) * 0.08);
    dial.setAttribute('transform', `translate(${x} ${y}) rotate(${r}) scale(${s})`);
    const na = S0 + SW * f;
    needle.setAttribute('transform', `rotate(${na})`);
    seg.setAttribute('d', sector(S0, Math.max(na, S0 + 0.5), 226, 260));
    blks.forEach((b, k) => {
      const d = p - k, o = Math.max(0, 1 - Math.abs(d) * 2.2), e = 1 - o;
      b.style.opacity = String(o); b.style.transform = `translateY(${-Math.sign(d) * e * e * 28}px)`; b.style.visibility = o < 0.01 ? 'hidden' : 'visible';
    });
    stage.style.setProperty('--now', String(Math.max(0, 1 - p * 4)));
    const n = Math.round(p);
    reads.forEach((b, k) => { b.classList.toggle('on', k === n); b.setAttribute('aria-current', k === n ? 'true' : 'false'); });
    if (n !== last && Math.abs(p - n) < 0.06) { if (last !== -1) play('reading'); last = n; }
  }
  // time-based glide (same feel at 60 Hz and 120 Hz ProMotion): the dial trails the scroll by ~0.18 s
  let lastT = 0;
  function tick(now: number) {
    const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 1 / 60; lastT = now;
    shown += (target - shown) * (reduce.matches ? 1 : 1 - Math.exp(-dt / 0.18));
    if (Math.abs(target - shown) < 0.0004) shown = target;
    draw(shown);
    if (shown !== target) requestAnimationFrame(tick); else { running = false; lastT = 0; }
  }

  // directional snap: when scrolling stops between readings, carry on to the next one in the direction of travel
  let lastY = scrollY, dir = 1, snapT = 0, snapping = false, idle = 0;
  function settle() {
    const max = track.offsetHeight - innerHeight; if (scrollY >= max) return;
    const p = scrollY / max * 3, fr = p - Math.floor(p);
    if (fr < 0.02 || fr > 0.98) return;
    const to = dir > 0 ? Math.ceil(p) : Math.floor(p);
    snapping = true;
    scrollToY(Math.round(to * max / 3));
  }
  function onScroll() {
    root.classList.toggle('rolled', scrollY > 40);
    if (scrollY !== lastY) { dir = scrollY > lastY ? 1 : -1; lastY = scrollY; }
    clearTimeout(snapT); snapT = window.setTimeout(() => { snapping = false; settle(); }, snapping ? 240 : 180);
    // header hides while scrolling on phones (CSS ignores .hide from 1024 up), returns when scrolling stops
    if (menu.hidden) {
      if (scrollY > 4) { root.classList.add('hide'); clearTimeout(idle); idle = window.setTimeout(() => root.classList.remove('hide'), 280); }
      else root.classList.remove('hide');
    }
    target = progress();
    if (!running) { running = true; requestAnimationFrame(tick); }
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);

  return {
    relayout,
    start() { target = shown = progress(); draw(shown); },
  };
}
