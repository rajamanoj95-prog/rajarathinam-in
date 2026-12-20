// Work loops (play only while on screen, never with reduced motion), testimonial dialogs, copy buttons.
import { reduce } from './core';

export function initLoops() {
  const vids = [...document.querySelectorAll<HTMLVideoElement>('video.loop')];
  if (!vids.length) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target as HTMLVideoElement;
    if (e.isIntersecting && !reduce.matches) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.4 });
  vids.forEach((v) => io.observe(v));
  reduce.addEventListener('change', () => { if (reduce.matches) vids.forEach((v) => v.pause()); });
}

export function initNoteDialogs() {
  document.querySelectorAll<HTMLButtonElement>('[data-d]').forEach((b) => {
    const d = document.getElementById(b.dataset.d!) as HTMLDialogElement | null;
    if (!d) return;
    b.addEventListener('click', () => { d.showModal(); document.documentElement.style.overflow = 'hidden'; });
    d.querySelector('.nt-x')?.addEventListener('click', () => d.close());
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
    d.addEventListener('close', () => { document.documentElement.style.overflow = ''; b.focus(); });
  });
}

export function initCopy() {
  document.querySelectorAll<HTMLButtonElement>('.ct-cp').forEach((b) => {
    b.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(b.dataset.c!); b.textContent = 'Copied'; } catch { b.textContent = 'Press and hold to copy'; }
      setTimeout(() => { b.textContent = 'Copy'; }, 1600);
    });
  });
}
