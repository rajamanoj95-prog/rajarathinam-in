// Hero -> Selected work hand-off (the old "dial becomes the road" move, now landing above Selected work).
import { $, ease, lerp, clamp01, isD, isP } from './core';
import { play } from './sound';
import { P, heroQ, heroSvg } from './hero';

export function initOpener() {
  const tr = $('opener'), intro = $('opSec'), roadEl = $('opRoad'), lane = $('opLane'), stage = document.querySelector('.stage') as HTMLElement;
  const fxDial = $('opDial'), fxRing = $('opRing'), fxDot = $('opDot'), fx = $('opFx'), heroDial = $('dial');
  let landed = false;
  const L = () => innerHeight * 1.4;
  const t0 = () => tr.getBoundingClientRect().top + scrollY;

  function road(q: number) {
    const W = intro.clientWidth, H = intro.clientHeight, sc = Math.max(W / 393, H / 659), ox = (W - 393 * sc) / 2, oy = (H - 659 * sc) / 2;
    const ir = intro.getBoundingClientRect(), rr = roadEl.getBoundingClientRect();
    const lx0 = (rr.left - ir.left - ox) / sc, lx1 = (rr.right - ir.left - ox) / sc, ly = (rr.top - ir.top + rr.height / 2 - oy) / sc;
    const Lt = lx1 - lx0, R = Lt / (2 * Math.PI), cx = (lx0 + lx1) / 2;
    let E = P[3];
    // tablet and desktop: map the hero's last placement from its own viewBox into the hand-off layer's 393 x 659 space
    if (isD() || isP()) {
      const sv = heroSvg(), vb = sv.viewBox.baseVal, hr = sv.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      const hs = Math.max(hr.width / vb.width, hr.height / vb.height), hx = hr.left - sr.left + (hr.width - vb.width * hs) / 2, hy0 = hr.top - sr.top + (hr.height - vb.height * hs) / 2, D = heroQ()[3];
      E = { x: (hx + D.x * hs - ox) / sc, y: (hy0 + D.y * hs - oy) / sc, r: D.r, s: D.s * hs / sc, f: D.f };
    }
    const a = ease(clamp01(q / 0.42)), u = ease(clamp01((q - 0.44) / 0.36)), fin = clamp01((q - 0.84) / 0.1);
    const sd = lerp(E.s, R / 260, a), x = lerp(E.x, cx, a), y = lerp(E.y, ly + R, a), rot = lerp(E.r, E.r + 300, a);
    fxDial.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${rot.toFixed(2)}) scale(${sd.toFixed(4)})`);
    fxDial.style.opacity = (1 - clamp01((q - 0.3) / 0.12)).toFixed(3);
    // rim: an arc of fixed length whose curvature relaxes to zero
    const Rc = 260 * sd, L = 2 * Math.PI * Rc, k = (1 / Rc) * (1 - u), tx = x, ty = y - Rc, S = 120;
    let d = '';
    for (let i = 0; i <= S; i++) {
      const sv = -L / 2 + L * i / S, px = k > 1e-5 ? tx + Math.sin(k * sv) / k : tx + sv, py = k > 1e-5 ? ty + (1 - Math.cos(k * sv)) / k : ty;
      d += (i ? 'L' : 'M') + px.toFixed(2) + ' ' + py.toFixed(2);
    }
    fxRing.setAttribute('d', d); fxRing.style.opacity = clamp01((q - 0.26) / 0.1).toFixed(3);
    fxRing.setAttribute('stroke-width', lerp(sd, 2 / sc, u).toFixed(3)); fxRing.setAttribute('stroke-opacity', lerp(0.8, 0.35, u).toFixed(3));
    fxRing.setAttribute('stroke-dasharray', `${(lerp(4000, 22, u) / sc).toFixed(2)} ${(lerp(0, 16, u) / sc).toFixed(2)}`);
    fxRing.setAttribute('stroke-dashoffset', (-scrollY * 0.35 / sc).toFixed(1));
    const s0 = -L / 2 + 6 / sc, dx = k > 1e-5 ? tx + Math.sin(k * s0) / k : tx + s0, dy = k > 1e-5 ? ty + (1 - Math.cos(k * s0)) / k : ty;
    fxDot.setAttribute('cx', dx.toFixed(2)); fxDot.setAttribute('cy', dy.toFixed(2)); fxDot.setAttribute('r', (4 / sc).toFixed(2)); fxDot.style.opacity = clamp01((q - 0.42) / 0.08).toFixed(3);
    fx.style.opacity = q > 0 ? (1 - fin).toFixed(3) : '0';
    heroDial.style.visibility = q > 0 ? 'hidden' : '';
    roadEl.style.opacity = String(fin);
    if (fin >= 1 && !landed) { landed = true; play('land'); } else if (fin < 0.5) landed = false;
    intro.style.setProperty('--rv', clamp01((q - 0.86) / 0.14).toFixed(3));
    intro.classList.toggle('lead', q < 0.95);
    stage.style.opacity = (1 - clamp01(q / 0.22)).toFixed(3);
  }

  function upd() { road(clamp01((scrollY - t0()) / L())); lane.setAttribute('stroke-dashoffset', (-scrollY * 0.35).toFixed(1)); }
  addEventListener('scroll', upd, { passive: true });
  addEventListener('resize', upd);
  upd();
}
