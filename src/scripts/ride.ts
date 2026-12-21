// Pit stop, 3D: an endless hairpin road drawn in hairlines. Hold the left or right side of the box (or press the arrow keys) to lean;
// stay on the tarmac, grab the chai cups. three.js is only fetched when the section is near the screen. Falls back to the 2D game.
import { $, reduce } from './core';
import { play } from './sound';

export function initRide(fallback: () => void) {
  const box = $('rideBox'), cv = $<HTMLCanvasElement>('rideCv'), go = $('rideGo'), mEl = $('rideM'), cEl = $('rideC'), bestEl = $('pitBest'), hint = $('rideHint');
  let started = false, best = 0;
  try { best = +(localStorage.getItem('rm-ride') || 0); } catch (_) {}
  bestEl.textContent = String(best);
  const bail = () => { box.hidden = true; $('pitBox').hidden = false; $('pitSub').textContent = 'Tap to jump the potholes.'; fallback(); };
  const load = async () => {
    if (started) return; started = true;
    try { const T = await import('three'); boot(T); } catch (e) { console.warn('ride:', e); bail(); }
  };
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { io.disconnect(); load(); } }, { rootMargin: '600px 0px' }).observe(box);

  function boot(T: typeof import('three')) {
    const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#888';
    let renderer: import('three').WebGLRenderer;
    try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'low-power' }); } catch (e) { console.warn('ride webgl:', e); bail(); return; }
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(58, 1, 0.1, 200);
    const mk = (c: string, o = 1) => new T.LineBasicMaterial({ color: c, transparent: o < 1, opacity: o });
    const mats = { ink: mk('#000'), soft: mk('#000', 0.35), acc: mk('#0074E8') };
    const solid = new T.MeshBasicMaterial({ color: '#0074E8' });
    const beamM = new T.MeshBasicMaterial({ color: '#0074E8', transparent: true, opacity: 0.1, depthWrite: false });
    const theme = () => {
      const bg = css('--chip'), ink = css('--ink'), acc = css('--acc');
      scene.background = new T.Color(bg); scene.fog = new T.Fog(bg, 25, 115);
      mats.ink.color.set(ink); mats.soft.color.set(ink); mats.acc.color.set(acc); solid.color.set(acc); beamM.color.set(acc);
    };
    theme();

    // road: both rails, a dashed centre line and guard posts, rebuilt each frame from the centreline
    const HW = 3.9, N = 64, STEP = 2;
    const centre = (d: number) => { const a = 8 + Math.min(4, d / 250); return a * Math.sin(d / 19) + a * 0.45 * Math.sin(d / 8.3 + 1.3); };
    const railG = [new T.BufferGeometry(), new T.BufferGeometry()], railP = [new Float32Array(N * 3), new Float32Array(N * 3)];
    railG.forEach((g, i) => g.setAttribute('position', new T.BufferAttribute(railP[i], 3)));
    const rails = railG.map((g) => { const l = new T.Line(g, mats.ink); l.frustumCulled = false; scene.add(l); return l; });
    const dashG = new T.BufferGeometry(), dashP = new Float32Array((N / 2) * 6); dashG.setAttribute('position', new T.BufferAttribute(dashP, 3));
    const dash = new T.LineSegments(dashG, mats.soft); dash.frustumCulled = false; scene.add(dash);
    const postG = new T.BufferGeometry(), postP = new Float32Array(22 * 2 * 6); postG.setAttribute('position', new T.BufferAttribute(postP, 3));
    const posts = new T.LineSegments(postG, mats.soft); posts.frustumCulled = false; scene.add(posts);

    // bike: hairline wheels and frame, an accent rider, a soft headlight cone
    const bike = new T.Group(), lean = new T.Group(); bike.add(lean);
    const circle = (r: number) => { const pts: number[] = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; pts.push(0, Math.sin(a) * r, Math.cos(a) * r); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); return g; };
    const wheels = [0.8, -0.8].map((z) => { const w = new T.Group(); w.position.set(0, 0.45, z); w.add(new T.Line(circle(0.45), mats.ink)); const sp = new T.LineSegments(new T.BufferGeometry().setFromPoints([new T.Vector3(0, 0, -0.45), new T.Vector3(0, 0, 0.45), new T.Vector3(0, -0.45, 0), new T.Vector3(0, 0.45, 0)]), mats.soft); w.add(sp); lean.add(w); return w; });
    const fr = new T.BufferGeometry().setFromPoints([[0, .45, .8], [0, .9, .35], [0, .95, -.3], [0, .45, -.8], [0, .9, .35], [0, .45, .8], [0, 1.25, .5], [0, 1.3, .6], [0, .95, -.3], [0, .45, -.2]].flatMap((p, i, a) => i % 2 === 0 && i + 1 < a.length ? [new T.Vector3(...(p as [number, number, number])), new T.Vector3(...(a[i + 1] as [number, number, number]))] : []));
    lean.add(new T.LineSegments(fr, mats.ink));
    const rider = new T.Group(); rider.position.set(0, 0, -0.05);
    const head = new T.Mesh(new T.SphereGeometry(0.2, 10, 8), solid); head.position.set(0, 1.85, 0.1); rider.add(head);
    rider.add(new T.LineSegments(new T.BufferGeometry().setFromPoints([new T.Vector3(0, 1.65, 0.05), new T.Vector3(0, 1.0, -0.3), new T.Vector3(0, 1.55, 0.1), new T.Vector3(0.3, 1.3, 0.55), new T.Vector3(0, 1.55, 0.1), new T.Vector3(-0.3, 1.3, 0.55)]), mats.acc));
    lean.add(rider);
    const beam = new T.Mesh(new T.ConeGeometry(1.6, 7, 14, 1, true), beamM); beam.rotation.x = Math.PI / 2; beam.position.set(0, 1.1, -4.4); lean.add(beam);
    scene.add(bike);

    // optional real models: if /models/bike.glb exists (generated in Scenario, see the build notes) it replaces the hairline bike.
    // Nothing is fetched until the file is confirmed, so the hairline version stays as the fallback and costs no request when absent.
    fetch('/models/bike.glb', { method: 'HEAD' }).then(async (r) => {
      if (!r.ok || !(r.headers.get('content-type') || '').match(/gltf|octet/)) return;
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
      const g = await new GLTFLoader().loadAsync('/models/bike.glb');
      lean.clear(); g.scene.rotation.y = Math.PI; lean.add(g.scene);
    }).catch(() => {});

    // chai cups
    const cups: { m: import('three').Mesh; d: number; x: number }[] = [];
    const cupG = new T.CylinderGeometry(0.34, 0.24, 0.5, 9);
    for (let i = 0; i < 6; i++) { const m = new T.Mesh(cupG, solid); m.visible = false; scene.add(m); cups.push({ m, d: -1, x: 0 }); }

    // state
    let state: 'idle' | 'run' | 'over' = 'idle', d = 0, x = centre(0), vx = 0, steer = 0, chai = 0, nextCup = 30, spin = 0, onScreen = false, raf = 0, last = 0, fr2 = 0, t = 0;
    const keys = { l: false, r: false }; let hold = 0;
    const speed = () => 15 + Math.min(7, d / 200);
    const hudM = () => { mEl.textContent = Math.floor(d) + ' m'; cEl.textContent = 'chai ' + chai; };
    function size() { const w = box.clientWidth, h = box.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    new ResizeObserver(size).observe(box); size();

    function begin() {
      state = 'run'; d = 0; x = centre(0); vx = 0; chai = 0; nextCup = 30; cups.forEach((c) => { c.d = -1; c.m.visible = false; });
      go.hidden = true; hint.classList.add('on'); setTimeout(() => hint.classList.remove('on'), 3200); hudM(); play('tick');
    }
    function crash() {
      state = 'over'; play('detent');
      const m = Math.floor(d); if (m > best) { best = m; bestEl.textContent = String(m); try { localStorage.setItem('rm-ride', String(m)); } catch (_) {} }
      go.textContent = `${m} m · chai ${chai}. Ride again`; go.hidden = false;
    }
    go.addEventListener('click', (e) => { e.stopPropagation(); begin(); });
    const setHold = (e: PointerEvent) => { const r = box.getBoundingClientRect(), u = (e.clientX - r.left) / r.width; hold = u < 0.5 ? -1 : 1; };
    box.addEventListener('pointerdown', (e) => { if (e.target === go) return; setHold(e); try { box.setPointerCapture(e.pointerId); } catch (_) {} });
    box.addEventListener('pointermove', (e) => { if (hold !== 0) setHold(e); });
    const rel = () => { hold = 0; };
    box.addEventListener('pointerup', rel); box.addEventListener('pointercancel', rel); box.addEventListener('lostpointercapture', rel);
    addEventListener('keydown', (e) => { if (!onScreen) return; if (e.key === 'ArrowLeft' || e.key === 'a') { keys.l = true; e.preventDefault(); } if (e.key === 'ArrowRight' || e.key === 'd') { keys.r = true; e.preventDefault(); } if ((e.key === ' ' || e.key === 'Enter') && state !== 'run' && document.activeElement === box) { e.preventDefault(); begin(); } });
    addEventListener('keyup', (e) => { if (e.key === 'ArrowLeft' || e.key === 'a') keys.l = false; if (e.key === 'ArrowRight' || e.key === 'd') keys.r = false; });

    function frame(now: number) {
      raf = 0; const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60; last = now; t += dt;
      if (++fr2 % 40 === 0) theme();
      if (state === 'run') {
        const want = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) || hold;
        steer += (want - steer) * (1 - Math.exp(-dt / 0.09));
        d += speed() * dt; vx += (steer * 30 - vx) * (1 - Math.exp(-dt / 0.1)); x += vx * dt;
        if (Math.abs(x - centre(d)) > HW - 0.35) crash();
        nextCup -= speed() * dt;
        if (nextCup <= 0) { const c = cups.find((q) => q.d < d - 4); if (c) { c.d = d + 90; c.x = centre(c.d) + (Math.random() * 2 - 1) * (HW - 1.2); c.m.visible = true; } nextCup = 22 + Math.random() * 22; }
        cups.forEach((c) => { if (c.d > 0 && Math.abs(c.d - d) < 1.1 && Math.abs(c.x - x) < 1.2 && c.m.visible) { c.m.visible = false; chai++; play('lamp'); } });
        if (++fr2 % 6 === 0) hudM();
      } else if (state === 'idle') {
        // attract mode: the bike rides itself down the middle
        d += 12 * dt; const e = centre(d) - x; x += e * Math.min(1, dt * 6); steer = Math.max(-1, Math.min(1, e));
      } else { steer *= 0.9; }
      if (state !== 'over') spin += speed() * dt / 0.45;
      // road geometry from the centreline
      const d0 = Math.floor(d / STEP) * STEP - 6;
      for (let i = 0; i < N; i++) { const dd = d0 + i * STEP, c = centre(dd); [-1, 1].forEach((s, k) => { railP[k][i * 3] = c + s * HW; railP[k][i * 3 + 1] = 0; railP[k][i * 3 + 2] = -dd; }); }
      railG.forEach((g) => { g.attributes.position.needsUpdate = true; });
      for (let i = 0; i < N / 2; i++) { const a = d0 + i * STEP * 2, b = a + STEP, ca = centre(a), cb = centre(b); dashP.set([ca, 0.01, -a, cb, 0.01, -b], i * 6); }
      dashG.attributes.position.needsUpdate = true;
      for (let i = 0; i < 22; i++) { const a = Math.floor(d0 / 6) * 6 + i * 6, c = centre(a); [-1, 1].forEach((s, k) => postP.set([c + s * (HW + 0.5), 0, -a, c + s * (HW + 0.5), 0.7, -a], (i * 2 + k) * 6)); }
      postG.attributes.position.needsUpdate = true;
      bike.position.set(x, 0, -d); bike.rotation.y = -Math.atan2(vx, speed()) * 0.8; lean.rotation.z = -steer * 0.45 * (state === 'over' ? 2 : 1);
      wheels.forEach((w) => { w.rotation.x = -spin; });
      cups.forEach((c) => { if (c.m.visible) { c.m.position.set(c.x, 0.75 + Math.sin(t * 3 + c.d) * 0.08, -c.d); c.m.rotation.y = t * 2; } });
      const lookX = x + (centre(d + 14) - x) * 0.5;
      cam.position.set(x * 0.8 + centre(d - 8) * 0.2, 3.0, -d + 6.2); cam.lookAt(lookX, 1.2, -d - 12);
      cam.rotation.z = -steer * 0.05;
      renderer.render(scene, cam);
      if (onScreen && (!reduce.matches || state === 'run')) raf = requestAnimationFrame(frame);
    }
    new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen && !raf) { last = 0; raf = requestAnimationFrame(frame); } }).observe(box);
    frame(performance.now());
  }
}
