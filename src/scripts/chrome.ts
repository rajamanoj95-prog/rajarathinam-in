// Theme headlight, Route menu, header hide-on-scroll helpers and the resume shortcut.
import { $, root, DQ, reduce, scrollToY } from './core';
import { play } from './sound';
import { stops } from '../content/site';

export function initTheme() {
  const b = $('theme');
  const set = (t: string) => {
    root.dataset.theme = t;
    b.setAttribute('aria-label', t === 'dark' ? 'Headlight on. Switch to day mode' : 'Headlight off. Switch to night mode');
    b.setAttribute('aria-pressed', String(t === 'dark'));
  };
  // always start in light (Raja, Dec 18); the inline head script already set it before paint
  set('light');
  b.addEventListener('click', () => { const n = root.dataset.theme === 'dark' ? 'light' : 'dark'; play(n === 'dark' ? 'nightOn' : 'dayOn'); set(n); });
}

// Full-screen "Route": each section is a stop with its distance down the page; the stop you're at is lit.
export function initMenu(onLayoutChange: () => void) {
  const mb = $('menuBtn'), m = $('menu'), route = $('route');
  const yOf = (id: string) => (id === 'top' ? 0 : ($(id).getBoundingClientRect().top + scrollY));
  function build() {
    const H = document.documentElement.scrollHeight - innerHeight || 1;
    let here = 0;
    const rows = stops.map(([n, id], i) => { const y = yOf(id); if (scrollY + innerHeight * 0.4 >= y) here = i; return { n, id, km: (Math.min(1, y / H) * 10).toFixed(1) }; });
    route.innerHTML = rows.map((r, i) => `<li class="${i === here ? 'here' : i < here ? 'past' : ''}" style="animation-delay:${0.12 + i * 0.06}s"><a href="#${r.id}"${i === here ? ' aria-current="location"' : ''}><span class="km">${r.km}</span><span class="rn">${r.n}</span>${i === here ? '<span class="here-tag">You are here</span>' : ''}</a></li>`).join('');
    $('mLoc').textContent = (scrollY / H * 10).toFixed(1) + ' of 10.0';
  }
  function setOpen(open: boolean) {
    m.hidden = !open; root.classList.toggle('menu-open', open);
    mb.setAttribute('aria-expanded', String(open)); mb.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) { build(); root.classList.remove('hide'); (route.querySelector('a') as HTMLElement | null)?.focus(); }
    play(open ? 'menuOpen' : 'menuClose');
  }
  mb.addEventListener('click', () => setOpen(m.hidden));
  route.addEventListener('click', (e) => {
    const a = (e.target as Element).closest('a'); if (!a) return;
    e.preventDefault(); const id = a.getAttribute('href')!.slice(1); play('tick'); setOpen(false); mb.focus();
    scrollToY(yOf(id));
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) { setOpen(false); mb.focus(); } });
  DQ.addEventListener('change', () => { if (DQ.matches && !m.hidden) setOpen(false); onLayoutChange(); });
}

export function initResumeShortcut() {
  $('resume').addEventListener('click', (e) => {
    e.preventDefault();
    const b = $('resumeBox');
    scrollTo({ top: b.getBoundingClientRect().top + scrollY - 120, behavior: reduce.matches ? 'auto' : 'smooth' });
    play('tick');
  });
}

// Bottom dock (phones): four section links; the accent bar slides under the section you are in.
export function initDock() {
  const d = $('dock'), links = [...d.querySelectorAll<HTMLAnchorElement>('a')], bar = d.querySelector('.dk-i') as HTMLElement;
  const el = (id: string) => document.getElementById(id);
  const tops = () => links.map((a) => { const e = el(a.dataset.id!); return e ? e.getBoundingClientRect().top + scrollY : 1e9; });
  let cur = -1;
  function upd() {
    const t = tops(), y = scrollY + innerHeight * 0.5; let k = -1;
    // the resume row sits inside Contact; the footer counts as it too
    t.forEach((v, i) => { if (y >= v) k = i; });
    if (k === cur) return; cur = k;
    links.forEach((a, i) => { a.classList.toggle('on', i === k); a.toggleAttribute('aria-current', i === k); });
    bar.style.opacity = k < 0 ? '0' : '1'; if (k >= 0) bar.style.transform = `translateX(${k * 100}%)`;
  }
  links.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault(); const id = a.dataset.id!, t = el(id); if (!t) return;
    play('tick');
    scrollTo({ top: t.getBoundingClientRect().top + scrollY - (id === 'resumeBox' ? 120 : 0), behavior: reduce.matches ? 'auto' : 'smooth' });
  }));
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  // a poster in the hero opens its trip: jump to Selected work, then to that trip
  document.querySelectorAll<HTMLElement>('.posters a').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault(); const i = +a.dataset.trip!, w = el('work'); if (!w) return;
    play('tick'); scrollTo({ top: w.getBoundingClientRect().top + scrollY + 2, behavior: 'auto' });
    setTimeout(() => (w.querySelectorAll<HTMLElement>('.wk-h')[i])?.click(), 250);
  }));
}
