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

// Phones: a hairline half-dial docked on the right edge. The needle tracks scroll; tap it to open a full dial with section names.
export function initDial() {
  const SEC: [string, string][] = [['Intro', 'top'], ['Work', 'work'], ['Garage', 'garage'], ['About', 'about'], ['Contact', 'contact']];
  const Q = (a: number, r: number) => [300 - r * Math.cos(a * Math.PI / 180), 300 + r * Math.sin(a * Math.PI / 180)];
  let s = '<svg viewBox="0 0 300 600"><path class="face" d="M300-45A345 345 0 0 0 300 645Z"/>';
  [270, 232, 190, 120, 60].forEach((r, i) => { s += `<path class="rg" d="M300 ${300 - r}A${r} ${r} 0 0 0 300 ${300 + r}" stroke-opacity="${[0.08, 0.32, 0.72, 0.1, 0.08][i]}" stroke-width="${i === 1 ? 1.6 : 1.2}"/>`; });
  for (let a = -66; a <= 66; a += 3) { const big = a % 15 === 0, [x1, y1] = Q(a, 232), [x2, y2] = Q(a, 232 - (big ? 18 : 9)); s += `<line class="tk" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-opacity="${big ? 0.6 : 0.28}" stroke-width="${big ? 1.6 : 1}"/>`; }
  s += '<path class="seg" d=""/><g class="ndl"><line class="nl" x1="300" y1="300" x2="96" y2="300"/><circle class="nt" cx="96" cy="300" r="8"/><path class="nt" d="M64 294L64 306L48 300Z"/></g><circle class="hub" cx="300" cy="300" r="14"/><circle class="hd2" cx="300" cy="300" r="4.5"/></svg>';
  const d = document.createElement('div'); d.className = 'nav-dial'; d.setAttribute('aria-label', 'Site navigation');
  d.innerHTML = s + SEC.map(([n], i) => { const [x, y] = Q(-60 + i * 30, 246); return `<button type="button" data-i="${i}" style="left:${x}px;top:${y}px">${n}</button>`; }).join('');
  const scrim = document.createElement('div'); scrim.className = 'nav-scrim';
  document.body.append(scrim, d);
  const svg = d.querySelector('svg')!, ndl = d.querySelector('.ndl')!, seg = d.querySelector('.seg')!, btns = [...d.querySelectorAll('button')];
  const tops = () => SEC.map(([, id]) => { const e = document.getElementById(id); return id === 'top' || !e ? 0 : e.getBoundingClientRect().top + scrollY; });
  const open = (v: boolean) => { d.classList.toggle('open', v); scrim.classList.toggle('on', v); if (v) play('menuOpen'); };
  scrim.addEventListener('click', () => open(false));
  const go = (i: number) => { play('tick'); scrollToY(tops()[i]); };
  let dr = false, dragged = false;
  svg.addEventListener('click', () => { if (dragged) { dragged = false; return; } open(!d.classList.contains('open')); });
  d.addEventListener('click', (e) => { const b = (e.target as Element).closest('button'); if (b) { go(+b.dataset.i!); setTimeout(() => open(false), 350); } });
  const at = (e: PointerEvent) => { const r = d.getBoundingClientRect(), k = r.width / 300, a = Math.atan2(e.clientY - (r.top + 300 * k), r.right - e.clientX) * 180 / Math.PI; go(Math.max(0, Math.min(4, Math.round((a + 60) / 30)))); };
  svg.addEventListener('pointerdown', (e) => { if (!d.classList.contains('open')) return; const r = d.getBoundingClientRect(); if (Math.hypot(r.right - e.clientX, r.top + 300 - e.clientY) < 40) return; dr = true; svg.setPointerCapture(e.pointerId); at(e); });
  svg.addEventListener('pointermove', (e) => { if (dr) { dragged = true; at(e); } });
  svg.addEventListener('pointerup', () => { dr = false; });
  let T = tops();
  function upd() {
    const y = scrollY + innerHeight * 0.3; let k = 0;
    T.forEach((v, i) => { if (y >= v) k = i; });
    const p = k >= 4 ? 4 : k + Math.min(1, (y - T[k]) / Math.max(1, T[k + 1] - T[k]));
    const a = -60 + p * 30, [x1, y1] = Q(-60, 232), [x2, y2] = Q(a, 232);
    ndl.setAttribute('transform', `rotate(${-a} 300 300)`);
    seg.setAttribute('d', `M300 300L${x1} ${y1}A232 232 0 0 0 ${x2} ${y2}Z`);
    btns.forEach((b, i) => b.classList.toggle('on', i === Math.round(p)));
    const show = scrollY > innerHeight * 0.6; d.classList.toggle('show', show); if (!show && d.classList.contains('open')) open(false);
  }
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', () => { T = tops(); upd(); }); addEventListener('load', () => { T = tops(); upd(); });
  setTimeout(() => { T = tops(); upd(); }, 1200);
  upd();
}
