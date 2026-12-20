// Theme switch (plain "Dark"/"Light" label), phone menu, header shadow, in-page links that clear the fixed header.
import { $, root, behavior } from './core';

export function initTheme() {
  const b = $('theme'), l = $('themeL');
  const set = (t: string) => {
    root.dataset.theme = t;
    const dark = t === 'dark';
    l.textContent = dark ? 'Light' : 'Dark';
    b.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
    b.setAttribute('aria-pressed', String(dark));
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#060708' : '#ffffff');
  };
  // always start in light (Raja, Dec 18); the inline head script already set it before paint
  set('light');
  b.addEventListener('click', () => set(root.dataset.theme === 'dark' ? 'light' : 'dark'));
}

export function initMenu() {
  const mb = $('menuBtn'), m = $('menu');
  const setOpen = (open: boolean) => {
    m.hidden = !open; root.classList.toggle('menu-open', open);
    mb.setAttribute('aria-expanded', String(open)); mb.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (open) m.querySelector<HTMLElement>('a')?.focus();
  };
  mb.addEventListener('click', () => setOpen(m.hidden));
  m.addEventListener('click', (e) => { if ((e.target as Element).closest('a')) setOpen(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !m.hidden) { setOpen(false); mb.focus(); } });
  matchMedia('(min-width:900px)').addEventListener('change', (q) => { if (q.matches) setOpen(false); });
}

/** In-page links scroll with the header's height accounted for (CSS scroll-margin does the offset). */
export function initLinks() {
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!a || e.defaultPrevented) return;
    const id = a.getAttribute('href')!.slice(1);
    const el = id === 'top' ? document.body : document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    if (id === 'top') scrollTo({ top: 0, behavior: behavior() });
    else el.scrollIntoView({ behavior: behavior(), block: 'start' });
    history.replaceState(null, '', id === 'top' ? location.pathname : '#' + id);
  });
  const hd = document.querySelector('.hd')!;
  const s = () => hd.classList.toggle('sh', scrollY > 8);
  addEventListener('scroll', s, { passive: true }); s();
}
