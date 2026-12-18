// While the blue Selected work field is under the header, the header takes the field's colours (no white band over blue).
import { root } from './core';

export function initBlock() {
  const panel = document.querySelector<HTMLElement>('.trips');
  const header = document.querySelector<HTMLElement>('header');
  if (!panel || !header) return;
  let raf = 0, on = false;
  const check = () => {
    raf = 0;
    const r = panel.getBoundingClientRect(), y = header.offsetHeight / 2;
    const now = r.top <= y && r.bottom > y;
    if (now !== on) { on = now; root.classList.toggle('on-block', on); }
  };
  const q = () => { if (!raf) raf = requestAnimationFrame(check); };
  addEventListener('scroll', q, { passive: true });
  addEventListener('resize', q);
  check();
}
