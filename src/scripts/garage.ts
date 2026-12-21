// Garage: the roller door rolls up (slats stack at the top), the camera eases in, the lamp lights and three crates become tappable.
import { $, reduce } from './core';
import { play } from './sound';

export function initGarage() {
  const box = $('garBox'), btn = $('garBtn'), more = $('garMore'), svg = $('garSvg'), k = $('garK'), t = $('garT'), p = $('garP');
  const bays = JSON.parse($('garData').textContent!) as { n: string; title: string; text: string; meta: string }[];
  const crates = [...svg.querySelectorAll<SVGGElement>('.crate')];
  let open = false;
  const hint = t.textContent!;
  function set(o: boolean) {
    open = o; box.classList.toggle('open', o); btn.setAttribute('aria-expanded', String(o)); more.hidden = !o;
    btn.firstChild!.textContent = o ? 'Close the door ' : 'Open the garage ';
    (btn.lastElementChild as HTMLElement).textContent = o ? '↓' : '↑';
    svg.setAttribute('aria-label', o ? 'A garage with its door open and three crates inside' : 'A garage with its door closed');
    crates.forEach((c) => { c.setAttribute('tabindex', o ? '0' : '-1'); c.classList.remove('on'); });
    k.textContent = o ? 'On the bench' : bays[0].meta; t.textContent = o ? hint : hint; p.textContent = '';
    play('shutter');
  }
  btn.addEventListener('click', () => set(!open));
  function pick(i: number) {
    if (!open) return;
    crates.forEach((c, j) => c.classList.toggle('on', j === i));
    k.textContent = `Crate ${bays[i].n} · ${bays[i].meta}`; t.textContent = bays[i].title; p.textContent = bays[i].text; play('tick');
  }
  crates.forEach((c, i) => {
    c.addEventListener('click', () => pick(i));
    c.addEventListener('keydown', (e) => { if ((e as KeyboardEvent).key === 'Enter' || (e as KeyboardEvent).key === ' ') { e.preventDefault(); pick(i); } });
  });
  // the door opens by itself the first time the garage is mostly on screen, then waits for you
  if (!reduce.matches) new IntersectionObserver(([e], io) => { if (e.isIntersecting && e.intersectionRatio > 0.7) { io.disconnect(); setTimeout(() => { if (!open) set(true); }, 500); } }, { threshold: [0.7] }).observe(box);
  // open once on first view? only if the visitor hasn't touched it
}

// Switchgear (tool stack): each rocker lights its lamp. One scripted pass the first time the panel is on screen so it reads as switches.
export function initSwitchgear() {
  const rows = [...document.querySelectorAll<HTMLButtonElement>('.sg-r')], n = document.getElementById('tlN');
  if (!rows.length) return;
  const count = () => { if (n) n.textContent = `${rows.filter((r) => r.getAttribute('aria-checked') === 'true').length} of ${rows.length} on`; };
  const flip = (r: HTMLButtonElement, on = r.getAttribute('aria-checked') !== 'true') => { r.setAttribute('aria-checked', String(on)); r.classList.toggle('on', on); count(); };
  rows.forEach((r) => r.addEventListener('click', () => { flip(r); play('rocker'); }));
  if (!reduce.matches) new IntersectionObserver(([e], io) => { if (!e.isIntersecting) return; io.disconnect(); rows.forEach((r, i) => setTimeout(() => { if (!r.classList.contains('on')) { flip(r, true); play('rocker'); } }, 500 + i * 380)); }, { threshold: 0.6 }).observe(rows[0].closest('ul')!);
}
