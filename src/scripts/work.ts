// Trip cards: loops play only while on screen (never with reduced motion); odometer cells roll in once per card.
import { reduce } from './core';

export function initLoops() {
  const vids = [...document.querySelectorAll<HTMLVideoElement>('video.loop')];
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target as HTMLVideoElement;
    if (e.isIntersecting && !reduce.matches) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
  }), { threshold: 0.4 });
  vids.forEach((v) => io.observe(v));
  reduce.addEventListener('change', () => { if (reduce.matches) vids.forEach((v) => v.pause()); });
}

export function initOdo() {
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: 0.6 });
  document.querySelectorAll('.odo').forEach((o) => io.observe(o));
}
