// Combination lock for the case-study gate. Drums roll by drag, wheel, arrow keys or a tap on their top/bottom half;
// the lock opens by itself once the 4 drums show the right code; the field below opens it as soon as the code is typed. Both post to /api/unlock (middleware.ts),
// which sets an HttpOnly cookie on success. The password itself is never in the page.

const ROW = 40; // px per digit row (matches lock.css)
let actx: AudioContext | null = null;
const soundOn = () => { try { return localStorage.getItem('rm-sound') === '1'; } catch { return false; } };
function blip(f: number, d: number, g: number, type: OscillatorType = 'sine', f2?: number) {
  if (!soundOn()) return;
  try {
    actx ||= new AudioContext();
    if (actx.state !== 'running') actx.resume();
    const t = actx.currentTime, o = actx.createOscillator(), v = actx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(v).connect(actx.destination); o.start(t); o.stop(t + d + 0.02);
  } catch { /* no audio */ }
}
const sfx = {
  detent: () => blip(2400, 0.02, 0.03, 'square'),
  wrong: () => { blip(220, 0.12, 0.06, 'triangle', 160); setTimeout(() => blip(200, 0.14, 0.05, 'triangle', 140), 110); },
  open: () => { blip(880, 0.06, 0.05, 'triangle'); setTimeout(() => blip(1320, 0.18, 0.04), 70); },
};

export function initLock(onOpen: () => void) {
  const lock = document.getElementById('lock')!, lcd = document.getElementById('lcd')!;
  const form = document.getElementById('pw') as HTMLFormElement, input = document.getElementById('pwIn') as HTMLInputElement;
  const msg = document.getElementById('pwMsg')!;
  const drums = [...lock.querySelectorAll<HTMLElement>('.cd')];
  const vals = drums.map(() => 0);
  let busy = false, tried = '';
  const touched = new Set<number>();
  let autoT = 0;
  // try the drums once every drum has been set and they rest for a moment (a real lock just opens; a miss stays quiet)
  const queue = () => { clearTimeout(autoT); autoT = window.setTimeout(() => { const c = vals.join(''); if (touched.size === drums.length && c !== tried) attempt(c, 'auto'); }, 650); };

  // strip is [9, 0..9, 0]: index v+1 sits in the window, the extra 9 and 0 let 9->0 and 0->9 roll on instead of rewinding
  const at = (i: number, pos: number, instant = false) => {
    const s = drums[i].querySelector<HTMLElement>('.strip')!;
    if (instant) s.style.transition = 'none';
    s.style.transform = `translateY(${-pos * ROW}px)`;
    if (instant) { void s.offsetHeight; s.style.transition = ''; }
  };
  const paint = (i: number, instant = false) => { at(i, vals[i], instant); drums[i].setAttribute('aria-valuenow', String(vals[i])); };
  const step = (i: number, by: number) => {
    if (busy) return;
    const prev = vals[i];
    vals[i] = (vals[i] + by + 10) % 10;
    if (by === 1 && prev === 9) { at(i, 10); setTimeout(() => at(i, vals[i], true), 230); drums[i].setAttribute('aria-valuenow', '0'); }
    else if (by === -1 && prev === 0) { at(i, -1); setTimeout(() => at(i, vals[i], true), 230); drums[i].setAttribute('aria-valuenow', '9'); }
    else paint(i);
    sfx.detent();
    touched.add(i);
    setState('idle');
    queue();
  };
  drums.forEach((_, i) => paint(i, true));

  function setState(s: 'idle' | 'checking' | 'wrong' | 'open', text?: string) {
    lock.dataset.state = s;
    lcd.textContent = text ?? { idle: 'LOCKED · ENTER CODE', checking: 'CHECKING…', wrong: 'WRONG CODE', open: 'OPEN · RIDE ON' }[s];
  }

  drums.forEach((d, i) => {
    // drag: one digit per ROW of travel; a short tap on the top/bottom half steps once
    let y0 = 0, moved = 0, acc = 0, id = -1;
    d.addEventListener('pointerdown', (e) => { id = e.pointerId; d.setPointerCapture(id); y0 = e.clientY; moved = 0; acc = 0; d.classList.add('grab'); });
    d.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      const dy = e.clientY - y0; y0 = e.clientY; acc += dy; moved += Math.abs(dy);
      while (acc <= -ROW * 0.6) { acc += ROW * 0.6; step(i, 1); }
      while (acc >= ROW * 0.6) { acc -= ROW * 0.6; step(i, -1); }
    });
    const end = (e: PointerEvent) => {
      if (e.pointerId !== id) return; id = -1; d.classList.remove('grab');
      if (moved < 6) { const r = d.getBoundingClientRect(); step(i, e.clientY < r.top + r.height / 2 ? -1 : 1); }
    };
    d.addEventListener('pointerup', end); d.addEventListener('pointercancel', end);
    d.addEventListener('wheel', (e) => { e.preventDefault(); step(i, e.deltaY > 0 ? 1 : -1); }, { passive: false });
    d.addEventListener('keydown', (e) => {
      const k = e.key;
      if (k === 'ArrowUp') { e.preventDefault(); step(i, 1); }
      else if (k === 'ArrowDown') { e.preventDefault(); step(i, -1); }
      else if (/^[0-9]$/.test(k)) { vals[i] = +k; paint(i); sfx.detent(); touched.add(i); setState('idle'); drums[i + 1]?.focus(); queue(); }
      else if (k === 'ArrowRight') drums[i + 1]?.focus();
      else if (k === 'ArrowLeft') drums[i - 1]?.focus();
      else if (k === 'Enter') { e.preventDefault(); clearTimeout(autoT); attempt(vals.join(''), 'drums'); }
    });
  });

  async function attempt(password: string, via: 'drums' | 'field' | 'auto') {
    if (busy || !password) return;
    if (via !== 'field') tried = password;
    busy = true; setState('checking'); msg.textContent = '';
    let ok = false;
    try {
      const r = await fetch('/api/unlock', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password }), credentials: 'same-origin' });
      ok = r.ok;
    } catch { /* offline */ }
    if (ok) {
      setState('open'); sfx.open(); msg.textContent = 'Unlocked. Opening the case study…';
      setTimeout(onOpen, 900);
      return;
    }
    busy = false;
    if (via === 'auto') { setState('idle', 'NOT YET · ROLL ON'); return; }
    setState('wrong'); sfx.wrong();
    lock.classList.remove('shake'); void lock.offsetWidth; lock.classList.add('shake');
    msg.textContent = via === 'field' ? 'That password didn’t work. Try again.' : 'That code didn’t open it. Roll again, or type the password.';
    if (via === 'field') { input.setAttribute('aria-invalid', 'true'); input.select(); }
  }

  form.addEventListener('submit', (e) => { e.preventDefault(); attempt(input.value.trim(), 'field'); });
  input.addEventListener('input', () => {
    input.removeAttribute('aria-invalid'); if (lock.dataset.state === 'wrong') setState('idle');
    // the code is 4 digits: open as soon as the fourth one is typed
    if (/^\d{4}$/.test(input.value.trim())) attempt(input.value.trim(), 'field');
  });
  setState('idle');
  return { reset() { busy = false; tried = ''; touched.clear(); clearTimeout(autoT); input.value = ''; input.removeAttribute('aria-invalid'); msg.textContent = ''; setState('idle'); } };
}
