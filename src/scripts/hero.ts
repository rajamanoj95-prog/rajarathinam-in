// Hero: one screen. The dial sits at its first per-breakpoint placement; the needle cycles the four readings
// (auto every 3.2 s while on screen, tap to step, paused on hover/focus, off with reduced motion).
import { $, root, ns, reduce, TQ, PQ, isD, isT, isP, S0, SW, pt, sector } from './core';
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

export function initHero() {
  heroFrame();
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

  const menu = $('menu'), dial = $('dial'), needle = $('needle'), seg = $('seg'), pod = $('pod');
  const R = JSON.parse($('readings').textContent!) as { lcd: string; value: string; unit: string; sub: string; f: number }[];
  const lcd = $('podL'), rv = $('rv'), ru = $('ru'), rs = $('rs'), pips = [...pod.querySelectorAll('.pips i')];
  let cur = 0, shown = R[0].f, target = R[0].f, running = false, lastT = 0;

  // the dial keeps its first placement; only the needle moves, reading by reading
  function place() {
    const A = heroQ()[0];
    dial.setAttribute('transform', `translate(${A.x} ${A.y}) rotate(${A.r}) scale(${A.s})`);
  }
  function needleTo(f: number) {
    const na = S0 + SW * f;
    needle.setAttribute('transform', `rotate(${na})`);
    seg.setAttribute('d', sector(S0, Math.max(na, S0 + 0.5), 226, 260));
  }
  function tick(now: number) {
    const dt = lastT ? Math.min(0.05, (now - lastT) / 1000) : 1 / 60; lastT = now;
    shown += (target - shown) * (reduce.matches ? 1 : 1 - Math.exp(-dt / 0.22));
    if (Math.abs(target - shown) < 0.0004) shown = target;
    needleTo(shown);
    if (shown !== target) requestAnimationFrame(tick); else { running = false; lastT = 0; }
  }
  function show(i: number, byHand = false) {
    cur = (i + R.length) % R.length; const r = R[cur];
    pod.classList.add('roll');
    setTimeout(() => {
      lcd.textContent = r.lcd; rv.textContent = r.value; ru.textContent = r.unit; rs.textContent = r.sub;
      pips.forEach((p, k) => p.classList.toggle('on', k === cur));
      pod.classList.remove('roll');
    }, reduce.matches ? 0 : 180);
    pod.setAttribute('aria-label', `Reading ${cur + 1} of ${R.length}: ${r.value} ${r.unit}, ${r.sub}. Show the next reading`);
    // sweep down a little, then up to the value, like a real needle settling
    target = r.f;
    if (!running) { running = true; requestAnimationFrame(tick); }
    if (byHand) play('reading');
  }

  // auto-cycle while the hero is on screen and nobody is interacting; never with reduced motion
  let auto = 0, onScreen = true, paused = false;
  const schedule = () => { clearTimeout(auto); if (!reduce.matches && onScreen && !paused && !document.hidden) auto = window.setTimeout(() => { show(cur + 1); schedule(); }, 3200); };
  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; schedule(); }).observe(pod);
  document.addEventListener('visibilitychange', schedule);
  pod.addEventListener('click', () => { show(cur + 1, true); schedule(); });
  pod.addEventListener('pointerenter', () => { paused = true; clearTimeout(auto); });
  pod.addEventListener('pointerleave', () => { paused = false; schedule(); });
  pod.addEventListener('focus', () => { paused = true; clearTimeout(auto); });
  pod.addEventListener('blur', () => { paused = false; schedule(); });

  let idle = 0;
  function onScroll() {
    root.classList.toggle('rolled', scrollY > 40);
    // header hides while scrolling on phones (CSS ignores .hide from 1024 up), returns when scrolling stops
    if (menu.hidden) {
      if (scrollY > 4) { root.classList.add('hide'); clearTimeout(idle); idle = window.setTimeout(() => root.classList.remove('hide'), 280); }
      else root.classList.remove('hide');
    }
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { place(); needleTo(shown); });

  return {
    relayout,
    start() { place(); needleTo(shown); onScroll(); schedule(); },
  };
}
