// "Scroll to ride" on every section after the hero (the hero has its own cue): a small pill, bottom-left, mirroring the
// sound pill. It shows whenever the rider pauses, hides while scrolling, and stays away once the footer plate is in view.
import { $, root } from './core';

export function initCue() {
  const c = $('cueG'), plate = document.querySelector<HTMLElement>('.plate'), menu = $('menu');
  if (!c) return;
  let t = 0, moving = false, atFoot = false;
  // only where the pill lands on empty background, never over text, cards or buttons
  const CARD = 'a,button,input,.tc,.gg-box,.pod,.peek,.trip-sum,.nt,.ign,.cluster,.drum,.ct-list,.blk';
  const ownText = (el: Element) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
  const blocks = (el: Element | null) => !!el && el !== c && !c.contains(el) && (!!el.closest(CARD) || ownText(el));
  const clear = () => {
    const r = c.getBoundingClientRect(), xs = [r.left + 4, r.left + r.width / 2, r.right - 4], ys = [r.top + 2, r.top + r.height / 2, r.bottom - 2];
    return ys.every((y) => xs.every((x) => !blocks(document.elementFromPoint(x, y))));
  };
  const set = () => c.classList.toggle('on', !moving && !atFoot && root.classList.contains('rolled') && menu.hidden && clear());
  if (plate) new IntersectionObserver(([e]) => { atFoot = e.isIntersecting; set(); }, { rootMargin: '0px 0px -15% 0px' }).observe(plate);
  addEventListener('scroll', () => {
    moving = true; set();
    clearTimeout(t); t = window.setTimeout(() => { moving = false; set(); }, 700);
  }, { passive: true });
  new MutationObserver(set).observe(menu, { attributes: true, attributeFilter: ['hidden'] });
}
