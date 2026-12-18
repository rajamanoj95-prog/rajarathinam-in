// Contact: handlebar switch in the hero's hairline style. The top flap is the engine switch: OFF -> RUN -> START (spring-loaded
// back to RUN). START cranks the starter, the single cylinder catches and idles (sound only when sound is on), lamps light and
// the resume downloads. The thumb switch is the hazard toggle. "Download resume anyway" skips the ride.
import { $, reduce } from './core';
import { play, engine, soundLive } from './sound';

type Result = 'ok' | 'missing' | 'err';

export function initContact() {
  const sc = $('sc'), box = $('resumeBox'), flap = $('scFlap'), kn = $('scKnob'), lampBox = $('igLamps');
  const L = [...lampBox.querySelectorAll('i')], hint = $('igHint'), skip = $('igSkip') as HTMLButtonElement;
  const ANG = [0, -24, -46], NM = ['Off', 'Run', 'Start'];
  const href = box.dataset.href!, file = box.dataset.file!;
  let pos = 0, busy = false, haz = false;

  const say = (h: string) => { hint.innerHTML = h; };
  const lit = (n: number) => L.forEach((l, i) => l.classList.toggle('on', i < n));
  const mark = (id: string, c: string, v: boolean) => $(id).classList.toggle(c, v);
  const setAng = (a: number) => { flap.style.transform = 'rotate(' + a.toFixed(1) + 'deg)'; };
  const setPos = (k: number, quiet = false) => {
    if (k !== pos && !quiet) play('flip');
    pos = k; setAng(ANG[k]);
    flap.setAttribute('aria-valuenow', String(k)); flap.setAttribute('aria-valuetext', NM[k]); sc.classList.toggle('run', k > 0);
    mark('icOff', 'on', k === 0); mark('txOff', 'on', k === 0); mark('icRun', 'on', k === 1); mark('txRun', 'on', k === 1); mark('icStart', 'hot', k === 2); mark('txStart', 'hot', k === 2);
    if (!busy && !haz) { say(k === 0 ? 'Off · <b>Push to START</b>' : k === 1 ? 'Run · <b>One more to START</b>' : 'START'); lit(k); }
  };

  // Plain download. Until the final resume is uploaded the file is missing, so say so instead of saving a 404 page.
  async function save(): Promise<Result> {
    try {
      const r = await fetch(href, { method: 'HEAD', cache: 'no-store' });
      if (!r.ok) return 'missing';
    } catch (_) { return 'err'; }
    const a = document.createElement('a'); a.href = href; a.download = file; document.body.appendChild(a); a.click(); a.remove();
    return 'ok';
  }
  const result = (x: Result, pre: string) => x === 'ok' ? pre + ' · <b>Resume saved</b>' : x === 'missing' ? 'Resume · <b>Coming soon</b>' : 'Didn\'t save · <b>Try again</b>';

  function crank() {
    if (busy) return;
    busy = true; setHaz(false); setPos(2); sc.classList.add('live'); say('START · <b>Cranking…</b>');
    let dur = 3.6; if (soundLive()) try { dur = engine(); } catch (_) {}
    lit(0); L.forEach((l, i) => setTimeout(() => l.classList.add('on'), 120 + i * 150));
    setTimeout(() => {
      busy = false; setPos(1, true); busy = true;
      if (!reduce.matches) sc.classList.add('idle');
      say('Engine running · <b>Saving resume…</b>'); lit(5);
      save().then((x) => { say(result(x, 'Engine running')); if (x !== 'ok') lit(1); });
    }, 900);
    setTimeout(() => { sc.classList.remove('idle', 'live'); busy = false; if (/saved/.test(hint.textContent || '')) say('Resume saved · <b>Ride safe</b>'); }, dur * 1000);
  }

  // flap: tap walks it OFF -> RUN -> START; drag left pushes it, drag right pulls it back; START always springs back to RUN
  let d: null | { x: number; a0: number } = null, moved = false;
  flap.addEventListener('pointerdown', (e) => { if (busy) return; d = { x: e.clientX, a0: ANG[pos] }; moved = false; flap.style.transition = 'none'; try { flap.setPointerCapture(e.pointerId); } catch (_) {} });
  flap.addEventListener('pointermove', (e) => {
    if (!d) return; const dx = e.clientX - d.x; if (Math.abs(dx) > 4) moved = true; if (!moved) return;
    const a = Math.max(-46, Math.min(0, d.a0 + dx * 0.45)); const k = a <= -40 ? 2 : a <= -12 ? 1 : 0; if (k !== pos) setPos(k); setAng(a);
  });
  const up = () => { if (!d) return; d = null; flap.style.transition = ''; if (!moved) { if (pos === 0) { setPos(1); setTimeout(crank, 260); } else crank(); return; } if (pos === 2) crank(); else setPos(pos, true); };
  flap.addEventListener('pointerup', up); flap.addEventListener('pointercancel', up);
  flap.addEventListener('keydown', (e) => {
    if (busy) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); if (pos === 1) crank(); else setPos(1); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); if (pos > 0) setPos(0); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); crank(); }
  });

  // thumb switch: hazard lights. Lamps blink, a soft relay tick keeps time
  let ht = 0;
  function setHaz(v: boolean) {
    if (v === haz) return;
    haz = v; kn.classList.toggle('haz', v); kn.setAttribute('aria-checked', String(v)); mark('icHaz', 'hot', v); lampBox.classList.toggle('blink', v); clearInterval(ht);
    if (v) { say('Hazards on · <b>Pulled over for chai?</b>'); ht = window.setInterval(() => play('detent'), 450); play('flip'); }
    else { play('flip'); if (!busy) setPos(pos, true); }
  }
  kn.addEventListener('click', () => { if (!busy) setHaz(!haz); });
  kn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!busy) setHaz(!haz); } });

  // for visitors who'd rather not ride: plain download
  skip.addEventListener('click', () => { play('tick'); skip.disabled = true; say('Saving resume<b>…</b>'); save().then((x) => { say(result(x, 'Done')); skip.disabled = false; }); });
  setPos(0, true);

  document.querySelectorAll<HTMLButtonElement>('.ct-cp').forEach((b) => b.addEventListener('click', () => {
    const done = () => { b.textContent = 'Copied'; b.classList.add('ok'); play('tick'); setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('ok'); }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.c!).then(done, done); else done();
  }));
}
