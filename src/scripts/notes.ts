// Testimonials. Phones: pinned; scrolling down slides the notes sideways, one per step, with a directional settle.
// From 600 up the notes sit side by side (CSS overrides the transform). The full note opens in a <dialog>.
import { $, direction, trackGeo, settleSteps, scrollToY, isD, isP } from './core';
import { play } from './sound';

export function initNotes() {
  const tr = $('notes'), strip = $('ntStrip'), ns = [...strip.querySelectorAll<HTMLElement>('.nt')], N = ns.length;
  const dots = [...tr.querySelectorAll<HTMLElement>('.nt-dots i')], st = $('ntStep');
  let cur = -1, q = 0, tt = 0; const d = direction();
  function upd() {
    q = 0;
    const { top: y0, span } = trackGeo(tr), p = span > 0 ? Math.min(1, Math.max(0, (scrollY - y0) / span)) : 0, f = p * (N - 1), stepW = ns[1] ? ns[1].offsetLeft - ns[0].offsetLeft : 0;
    strip.style.transform = `translateX(${(-f * stepW).toFixed(1)}px)`;
    ns.forEach((n, i) => { n.style.opacity = (1 - Math.min(1, Math.abs(i - f)) * 0.45).toFixed(2); });
    const best = Math.round(f);
    if (best !== cur) {
      const first = cur < 0; cur = best;
      ns.forEach((n, i) => n.classList.toggle('cur', i === best)); dots.forEach((x, i) => x.classList.toggle('on', i === best));
      st.textContent = '0' + (best + 1) + ' / 0' + N;
      if (!first) play('detent');
    }
  }
  addEventListener('scroll', () => { d.update(); if (!q) q = requestAnimationFrame(upd); clearTimeout(tt); tt = window.setTimeout(() => { const { top, span } = trackGeo(tr); settleSteps(top, span, N - 1, d.dir); }, 170); }, { passive: true });
  addEventListener('resize', upd);
  upd();

  // Phones: the notes look like a swipe rail, so a sideways swipe also moves one note (it scrolls the page to that step).
  const rail = $('ntRail'); let sx = 0, sy = 0;
  rail.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  rail.addEventListener('touchend', (e) => {
    if (isD() || isP()) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    const to = Math.min(N - 1, Math.max(0, cur + (dx < 0 ? 1 : -1)));
    const { top, span } = trackGeo(tr);
    setTimeout(() => scrollToY(Math.round(top + (span * to) / (N - 1))), 10);
  }, { passive: true });

  document.querySelectorAll<HTMLButtonElement>('.nt-more[data-d]').forEach((b) => {
    const dlg = $(b.dataset.d!) as HTMLDialogElement;
    b.addEventListener('click', () => { dlg.showModal(); document.documentElement.style.overflow = 'hidden'; play('menuOpen'); });
    dlg.querySelector('.nt-x')!.addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { document.documentElement.style.overflow = ''; play('menuClose'); b.focus(); });
  });
}

// One faint breath as each section heading comes into view (sound only; once per arrival).
export function initArrivals() {
  const seen = new Set<Element>();
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting && !seen.has(e.target)) { seen.add(e.target); play('enter'); }
    else if (!e.isIntersecting) seen.delete(e.target);
  }), { threshold: 1 });
  ['tr-h', 'ab-h', 'gg-h', 'nt-h', 'ct-h'].forEach((id) => { const h = $(id); if (h) io.observe(h); });
}
