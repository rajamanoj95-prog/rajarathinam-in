// Home page: case-study links open the lock dialog unless this browser already unlocked (rm_unlocked flag cookie,
// set next to the real HttpOnly cookie by middleware.ts; the flag only skips the dialog, the server still checks).
import { $ } from './core';
import { initLock } from './lock';
import { play } from './sound';

export function initGate() {
  const dlg = $('lockDlg') as HTMLDialogElement | null;
  if (!dlg) return;
  let href = '';
  const lock = initLock(() => { location.assign(href); });
  const unlocked = () => /(?:^|;\s*)rm_unlocked=1/.test(document.cookie);
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="/work/"]');
    if (!a || unlocked() || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); href = a.getAttribute('href')!;
    lock.reset(); dlg.showModal(); document.documentElement.style.overflow = 'hidden'; play('menuOpen');
    setTimeout(() => dlg.querySelector<HTMLElement>('.cd')?.focus({ preventScroll: true }), 50);
  });
  $('lockX').addEventListener('click', () => dlg.close());
  $('lockAsk').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', () => { document.documentElement.style.overflow = ''; play('menuClose'); });
}
