// Header follows the section under it: tinted (alternate) sections get a tinted header, so no white band shows.
import { root } from './core';

export function initTint() {
  const secs = [...document.querySelectorAll<HTMLElement>('.intro,.ms2,.notes,.plate')];
  const header = document.querySelector<HTMLElement>('header');
  if (!header || !secs.length) return;
  let raf = 0, on = false;
  const check = () => {
    raf = 0;
    const y = header.offsetHeight / 2;
    const now = secs.some(s => { const r = s.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    if (now !== on) { on = now; root.classList.toggle('on-tint', on); }
  };
  const q = () => { if (!raf) raf = requestAnimationFrame(check); };
  addEventListener('scroll', q, { passive: true });
  addEventListener('resize', q);
  check();
}
