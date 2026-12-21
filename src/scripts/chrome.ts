// Theme switch and the resume shortcut. Section navigation lives in nav.ts (the dial navigator).
import { $, root, reduce } from './core';
import { play } from './sound';

export function initTheme() {
  const b = $('theme');
  const set = (t: string) => {
    root.dataset.theme = t;
    b.setAttribute('aria-label', t === 'dark' ? 'Switch to day (light) mode' : 'Switch to night (dark) mode');
    b.setAttribute('aria-pressed', String(t === 'dark'));
    // plain word next to the headlight (friend's review: the icon alone wasn't read as a theme switch)
    $('themeL').textContent = t === 'dark' ? 'Day' : 'Night';
  };
  // always start in light (Raja, Dec 18); the inline head script already set it before paint
  set('light');
  b.addEventListener('click', () => { const n = root.dataset.theme === 'dark' ? 'light' : 'dark'; play(n === 'dark' ? 'nightOn' : 'dayOn'); set(n); });
}

export function initResumeShortcut() {
  $('resume').addEventListener('click', (e) => {
    e.preventDefault();
    const b = $('resumeBox');
    scrollTo({ top: b.getBoundingClientRect().top + scrollY - 120, behavior: reduce.matches ? 'auto' : 'smooth' });
    play('tick');
  });
}
