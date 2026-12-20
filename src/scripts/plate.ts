// How it's made: the build plate catches light as you move over it, and visitors punch stamps into it (kept on this device only).
import { $, reduce, scrollToY } from './core';
import { play } from './sound';

type Stamp = { x: number; y: number; r: number; d: string };

export function initPlate() {
  const v = document.querySelector('.vin') as HTMLElement, z = $('stz'), K = 'rm-stamps', N = $('stN'), M = $('stMsg');
  let die = 'helm', S: Stamp[] = [];
  try { S = JSON.parse(localStorage.getItem(K) || '[]'); } catch (_) {}

  v.addEventListener('pointermove', (e) => { const r = v.getBoundingClientRect(); v.style.setProperty('--sx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); });
  // the sheen follows the scroll while the plate is on screen
  if (!reduce.matches) {
    const f = () => { const r = v.getBoundingClientRect(), k = 1 - (r.top + r.height / 2) / innerHeight; v.style.setProperty('--sx', (20 + k * 90).toFixed(1) + '%'); };
    new IntersectionObserver((es) => {
      if (es[0].isIntersecting) { addEventListener('scroll', f, { passive: true }); f(); } else removeEventListener('scroll', f);
    }).observe(v);
  }

  const drawStamp = (st: Stamp, isNew = false) => {
    const d = document.createElement('div');
    d.className = 'stamp' + (isNew ? ' new' : ''); d.style.left = st.x + '%'; d.style.top = st.y + '%'; d.style.transform = isNew ? '' : 'rotate(' + st.r + 'deg)';
    d.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${st.r}deg)"><use class="hi" href="#die-${st.d}"/><use class="lo" href="#die-${st.d}"/></svg>`;
    z.appendChild(d); z.classList.add('has');
  };
  const count = () => { N.textContent = String(S.length); };
  S.forEach((st) => drawStamp(st)); count();

  const dies = [...document.querySelectorAll<HTMLButtonElement>('.dies button')];
  dies.forEach((b) => b.addEventListener('click', () => { die = b.dataset.d!; dies.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); play('tick'); }));

  // mouse only: a faint ghost of the chosen die follows the cursor over the punch strip
  const g = document.createElement('span'); g.className = 'ghost'; g.setAttribute('aria-hidden', 'true'); z.appendChild(g);
  let gd = '';
  z.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (gd !== die) { gd = die; g.innerHTML = `<svg viewBox="0 0 24 24"><use href="#die-${die}"/></svg>`; }
    const r = z.getBoundingClientRect(); g.style.left = (e.clientX - r.left) + 'px'; g.style.top = (e.clientY - r.top) + 'px';
  });

  const punch = (x: number, y: number) => {
    const st: Stamp = { x: +x.toFixed(1), y: +y.toFixed(1), r: Math.round(Math.random() * 24 - 12), d: die };
    S.push(st);
    if (S.length > 40) { S.shift(); z.querySelector('.stamp')?.remove(); }
    drawStamp(st, true); count();
    try { localStorage.setItem(K, JSON.stringify(S)); } catch (_) {}
    v.classList.remove('hit'); void v.offsetWidth; v.classList.add('hit'); play('punch');
    M.textContent = S.length === 1 ? 'First mark on the plate. Thanks for stopping by.' : S.length + ' marks so far. Stamped, not stored online.';
  };
  z.addEventListener('click', (e) => { const r = z.getBoundingClientRect(); punch(Math.min(92, Math.max(8, (e.clientX - r.left) / r.width * 100)), Math.min(84, Math.max(16, (e.clientY - r.top) / r.height * 100))); });
  z.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); punch(10 + Math.random() * 80, 20 + Math.random() * 60); } });
  $('stClr').addEventListener('click', () => { S = []; z.querySelectorAll('.stamp').forEach((n) => n.remove()); z.classList.remove('has'); count(); try { localStorage.removeItem(K); } catch (_) {} M.textContent = 'Plate polished clean.'; play('tick'); });

  $('again').addEventListener('click', () => { play('tick'); scrollToY(0); $('menuBtn').focus({ preventScroll: true }); });
}
