// Shared helpers and breakpoint queries. Geometry that differs by layout reads these; the layout itself is CSS only.
export const $ = <T extends Element = HTMLElement>(id: string) => document.getElementById(id) as unknown as T;
export const root = document.documentElement;
export const ns = 'http://www.w3.org/2000/svg';

export const reduce = matchMedia('(prefers-reduced-motion: reduce)');
/** desktop + tablet landscape */
export const DQ = matchMedia('(min-width:1024px)');
/** tablet landscape / small laptop */
export const TQ = matchMedia('(min-width:1024px) and (max-width:1279px)');
/** tablet portrait */
export const PQ = matchMedia('(min-width:600px) and (max-width:1023px)');
export const isD = () => DQ.matches;
export const isT = () => TQ.matches;
export const isP = () => PQ.matches;

export const behavior = (): ScrollBehavior => (reduce.matches ? 'auto' : 'smooth');
/** Finger on the glass (phones/tablets). Snaps wait until it lifts so they never fight a swipe or iOS momentum. */
export const touch = { down: false };
addEventListener('touchstart', () => { touch.down = true; }, { passive: true, capture: true });
const lift = () => { touch.down = false; setTimeout(() => dispatchEvent(new Event('scroll')), 0); };
addEventListener('touchend', lift, { passive: true, capture: true });
addEventListener('touchcancel', lift, { passive: true, capture: true });

/** Snap scroll used by every pinned section's settle. */
export const scrollToY = (top: number) => { if (touch.down) return; scrollTo({ top, behavior: behavior() }); };

export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

// dial geometry: angles in degrees, 0 = up
export const S0 = -100, SW = 200;
export const pt = (a: number, r: number): [number, number] => {
  const t = ((a - 90) * Math.PI) / 180;
  return [r * Math.cos(t), r * Math.sin(t)];
};
export const sector = (a1: number, a2: number, r1: number, r2: number) => {
  const [a, b] = pt(a1, r2), [c, d] = pt(a2, r2), [e, f] = pt(a2, r1), [g, h] = pt(a1, r1), L = a2 - a1 > 180 ? 1 : 0;
  return `M${a} ${b} A${r2} ${r2} 0 ${L} 1 ${c} ${d} L${e} ${f} A${r1} ${r1} 0 ${L} 0 ${g} ${h} Z`;
};

/** Track scroll direction (1 down, -1 up) for directional snaps. */
export function direction() {
  let y = scrollY, dir = 1;
  return {
    update() { if (scrollY !== y) { dir = scrollY > y ? 1 : -1; y = scrollY; } },
    get dir() { return dir; },
  };
}

/** Pinned-track geometry: page y where the track starts, and how far it scrolls while pinned. */
export const trackGeo = (el: HTMLElement) => ({ top: el.getBoundingClientRect().top + scrollY, span: el.offsetHeight - innerHeight });

/** Directional settle for a pinned track with N evenly spaced steps (steps = N - 1 gaps). */
export function settleSteps(top: number, span: number, steps: number, dir: number, edge = 0.05, extra = 0) {
  const y = scrollY - top;
  if (y <= 0 || y >= span) return;
  const seg = span / steps, f = y / seg, fr = f - Math.floor(f);
  if (fr < edge || fr > 1 - edge) return;
  const to = dir > 0 ? Math.ceil(f) : Math.floor(f);
  scrollToY(Math.round(top + to * seg + extra));
}
