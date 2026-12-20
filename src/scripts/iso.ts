// Hairline isometric models shared by Selected work, About and AI Playground.
// mk(theta) returns drawing helpers for a scene turned by theta radians; scenes return SVG strings.
const C = 0.866, S = 0.5, OX = 140, OY = 104;
type Pt = [string, string];
const pp = (pts: Pt[]) => pts.map((p) => p.join(',')).join(' ');

export type Iso = ReturnType<typeof mk>;

export function mk(th: number) {
  const co = Math.cos(th), si = Math.sin(th);
  const rot = (x: number, y: number): [number, number] => [x * co - y * si, x * si + y * co];
  const P = (x: number, y: number, z: number): Pt => { const [a, b] = rot(x, y); return [(OX + (a - b) * C).toFixed(1), (OY + (a + b) * S - z).toFixed(1)]; };
  const depth = (x: number, y: number) => { const [a, b] = rot(x, y); return a + b; };
  function box(cx: number, cy: number, z: number, w: number, d: number, h: number, cls = '') {
    const c: [number, number][] = [[cx - w / 2, cy - d / 2], [cx + w / 2, cy - d / 2], [cx + w / 2, cy + d / 2], [cx - w / 2, cy + d / 2]];
    const N: [number, number][] = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    let sides = '';
    for (let i = 0; i < 4; i++) {
      const [nx, ny] = rot(...N[i]); if (nx + ny <= 0) continue;
      const a = c[i], b = c[(i + 1) % 4];
      sides += `<polygon class="face ${nx > ny ? 'fr' : 'fl'}" points="${pp([P(a[0], a[1], z + h), P(b[0], b[1], z + h), P(b[0], b[1], z), P(a[0], a[1], z)])}"/>`;
    }
    return `<g class="${cls}">${sides}<polygon class="face ft" points="${pp(c.map((q) => P(q[0], q[1], z + h)))}"/></g>`;
  }
  const tile = (cx: number, cy: number, z: number, w: number, d: number, cls = '') =>
    `<polygon class="tile ${cls}" points="${pp(([[cx - w / 2, cy - d / 2], [cx + w / 2, cy - d / 2], [cx + w / 2, cy + d / 2], [cx - w / 2, cy + d / 2]] as [number, number][]).map((q) => P(q[0], q[1], z)))}"/>`;
  function label(w: number, d: number, z: number, txt: string, o: number) {
    let best: Pt | null = null;
    ([[w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2], [-w / 2, -d / 2]] as [number, number][]).forEach((q) => { const p = P(q[0], q[1], z); if (!best || +p[0] > +best[0]) best = p; });
    const b = best as unknown as Pt;
    return `<g opacity="${o}"><line class="lead" x1="${b[0]}" y1="${b[1]}" x2="${(+b[0] + 14).toFixed(1)}" y2="${b[1]}"/><text class="lbl" x="${(+b[0] + 18).toFixed(1)}" y="${(+b[1] + 2.5).toFixed(1)}">${txt}</text></g>`;
  }
  return { box, tile, label, depth };
}

/** z-sorted draw list -> SVG string */
export const draw = (o: { k: number; s: string }[]) => o.sort((a, b) => a.k - b.k).map((q) => q.s).join('');

/** Run fn on animation frames only while el is on screen (and motion is allowed). */
export function loopWhileVisible(el: Element, fn: (t: number) => void) {
  let raf = 0, vis = false;
  const t0 = performance.now();
  const frame = (now: number) => { raf = 0; fn((now - t0) / 1000); if (vis && !matchMedia('(prefers-reduced-motion: reduce)').matches) raf = requestAnimationFrame(frame); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis) kick(); }).observe(el);
  return kick;
}
