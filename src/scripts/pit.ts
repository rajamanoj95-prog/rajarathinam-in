// "Pit stop": a one-button endless ride. The bike holds its line, potholes open in the road, tap / click / Space to jump.
// Hairline drawing in the site's own colours; runs only while it is on screen; best distance is kept on this device.
import { $, reduce } from './core';
import { play } from './sound';

export function initPit() {
  const cv = $<HTMLCanvasElement>('pitCv'), box = cv.parentElement as HTMLElement, go = $('pitGo'), sc = $('pitSc'), bestEl = $('pitBest');
  const ctx = cv.getContext('2d')!, W = cv.width, H = cv.height, GY = 230;
  let state: 'idle' | 'run' | 'over' = 'idle', onScreen = false, raf = 0, last = 0;
  let y = 0, vy = 0, dist = 0, speed = 300, roll = 0, holes: { x: number; w: number }[] = [], next = 520, best = 0;
  try { best = +(localStorage.getItem('rm-pit') || 0); } catch (_) {}
  bestEl.textContent = String(best);
  const col = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888';

  function reset() { y = 0; vy = 0; dist = 0; speed = 300; holes = []; next = 520; }
  function jump() { if (y === 0) { vy = 640; play('tick'); } }
  function act() {
    if (state === 'run') jump();
    else { reset(); state = 'run'; go.hidden = true; sc.textContent = '0 m'; last = 0; kick(); }
  }

  function bike(t: number) {
    const ink = col('--ink'), acc = col('--acc'), bg = col('--bg'), by = GY - y, x = 110, ro = roll;
    ctx.save(); ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.translate(0, 0);
    for (const wx of [x - 34, x + 34]) {
      ctx.strokeStyle = ink; ctx.beginPath(); ctx.arc(wx, by - 16, 16, 0, 7); ctx.stroke();
      ctx.lineWidth = 1; ctx.strokeStyle = col('--bd');
      for (let k = 0; k < 4; k++) { const a = ro + k * Math.PI / 2; ctx.beginPath(); ctx.moveTo(wx + Math.cos(a) * 3, by - 16 + Math.sin(a) * 3); ctx.lineTo(wx + Math.cos(a) * 15, by - 16 + Math.sin(a) * 15); ctx.stroke(); }
      ctx.lineWidth = 2;
    }
    ctx.strokeStyle = ink; ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(x - 34, by - 16); ctx.lineTo(x - 12, by - 38); ctx.lineTo(x + 18, by - 38); ctx.lineTo(x + 34, by - 16); ctx.moveTo(x - 4, by - 16); ctx.lineTo(x - 12, by - 38); ctx.moveTo(x + 18, by - 38); ctx.lineTo(x + 24, by - 52); ctx.lineTo(x + 14, by - 54); ctx.stroke();
    // rider
    ctx.strokeStyle = acc; ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(x - 6, by - 82, 8, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 6, by - 74); ctx.lineTo(x - 10, by - 52); ctx.lineTo(x + 8, by - 42); ctx.moveTo(x - 6, by - 70); ctx.lineTo(x + 18, by - 54); ctx.stroke();
    // headlight beam
    ctx.fillStyle = acc; ctx.globalAlpha = 0.14; ctx.beginPath(); ctx.moveTo(x + 40, by - 40); ctx.lineTo(x + 130, by - 56); ctx.lineTo(x + 130, by - 14); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    ctx.restore();
  }

  function draw(t: number) {
    ctx.clearRect(0, 0, W, H);
    const ink = col('--ink'), bd = col('--bd'), acc = col('--acc');
    // road with gaps
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.beginPath(); let px = 0;
    for (const h of [...holes].sort((a, b) => a.x - b.x)) { if (h.x + h.w < 0 || h.x > W) continue; ctx.moveTo(px, GY); ctx.lineTo(Math.max(px, h.x), GY); px = Math.max(px, h.x + h.w); }
    ctx.moveTo(px, GY); ctx.lineTo(W, GY); ctx.stroke();
    holes.forEach((h) => { ctx.strokeStyle = acc; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(h.x, GY); ctx.lineTo(h.x + 6, GY + 26); ctx.lineTo(h.x + h.w - 6, GY + 26); ctx.lineTo(h.x + h.w, GY); ctx.stroke(); });
    // dashed lane under the road, rolling past
    ctx.strokeStyle = bd; ctx.lineWidth = 2; ctx.setLineDash([22, 16]); ctx.lineDashOffset = dist * 1.2; ctx.beginPath(); ctx.moveTo(0, GY + 46); ctx.lineTo(W, GY + 46); ctx.stroke(); ctx.setLineDash([]);
    bike(t);
  }

  function step(now: number) {
    raf = 0;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now;
    if (state === 'run') {
      speed = 300 + Math.min(260, dist / 14); const dx = speed * dt; dist += dx; roll += dx / 16;
      vy -= 1900 * dt; y = Math.max(0, y + vy * dt); if (y === 0) vy = 0;
      holes.forEach((h) => { h.x -= dx; }); holes = holes.filter((h) => h.x + h.w > -10);
      next -= dx; if (next <= 0) { holes.push({ x: W + 20, w: 64 + Math.random() * 40 }); next = 360 + Math.random() * 320 + speed * 0.35; }
      // the bike's wheels are at x = 76..144; it falls only while both are over a gap, so a little overlap is forgiven
      if (y < 4) for (const h of holes) if (h.x < 134 - 8 && h.x + h.w > 86 + 8) { crash(); break; }
      sc.textContent = Math.floor(dist / 10) + ' m';
    } else if (!reduce.matches) { roll += dt * 4; dist += dt * 120; }
    draw(now);
    if (state === 'run' || (!reduce.matches && onScreen)) kick();
  }
  const kick = () => { if (!raf && onScreen) raf = requestAnimationFrame(step); };
  function crash() {
    state = 'over'; play('detent');
    const m = Math.floor(dist / 10);
    if (m > best) { best = m; bestEl.textContent = String(m); try { localStorage.setItem('rm-pit', String(m)); } catch (_) {} }
    go.textContent = `${m} m. Pothole! Tap to ride again`; go.hidden = false; sc.textContent = m + ' m';
  }

  new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) { last = 0; kick(); } }).observe(box);
  box.addEventListener('pointerdown', (e) => { if ((e.target as Element) === go || state === "idle" || true) { e.preventDefault(); act(); } });
  go.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); act(); } });
  addEventListener('keydown', (e) => {
    if (!onScreen || state !== 'run') return;
    if (e.key === ' ' || e.key === 'ArrowUp') { e.preventDefault(); jump(); }
  });
  draw(0);
}
