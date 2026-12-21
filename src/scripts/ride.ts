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
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, 0.1, 260);
    const C = (h: string | number) => new T.Color(h as any);

    // ---- world look: golden hour by day, blue dusk by night (follows the site's theme)
    const LOOK = {
      day: { top: '#5b8fd0', mid: '#f4b672', hor: '#fbe0b0', fog: '#f0cfa0', sun: '#fff1cc', road: '#4a4d52', grassL: '#7d8a4a', rock: '#8a6f55', valley: '#5e7a45', far: ['#c9a58a', '#b58f84', '#9c7c80'], amb: 0.85, dir: 1.15, head: 0 },
      night: { top: '#050913', mid: '#16233f', hor: '#3a4d78', fog: '#121c34', sun: '#8fa8ff', road: '#25282d', grassL: '#1f2a24', rock: '#2a2a33', valley: '#16221c', far: ['#25304d', '#1c2640', '#141c33'], amb: 0.55, dir: 0.4, head: 1 },
    };
    let look = LOOK.day;
    const uni = { top: { value: C('#000') }, mid: { value: C('#000') }, hor: { value: C('#000') }, sun: { value: C('#fff') } };
    const sky = new T.Mesh(new T.SphereGeometry(200, 24, 16), new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false, uniforms: uni,
      vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 v;uniform vec3 top,mid,hor,sun;void main(){float h=clamp(v.y,0.,1.);vec3 c=mix(hor,mid,smoothstep(0.,.25,h));c=mix(c,top,smoothstep(.2,.9,h));float s=max(dot(v,normalize(vec3(.25,.16,-1.))),0.);c+=sun*(pow(s,600.)*1.4+pow(s,18.)*.35);gl_FragColor=vec4(c,1.);}',
    }));
    scene.add(sky);
    const hemi = new T.HemisphereLight('#ffe9c4', '#4a3f35', 0.85), sunL = new T.DirectionalLight('#ffd9a0', 1.1); sunL.position.set(-4, 6, -8); scene.add(hemi, sunL, sunL.target);
    const headL = new T.PointLight('#ffeacb', 0, 18, 1.6); scene.add(headL);

    // far mountain layers: jagged silhouettes that follow the camera sideways a little (parallax)
    const farM: import('three').Mesh[] = [];
    [[-150, 26, 1], [-120, 20, 2], [-95, 15, 3]].forEach(([z, hgt, seed]) => {
      const g = new T.PlaneGeometry(420, hgt, 70, 1), pos = g.attributes.position;
      for (let i = 0; i <= 70; i++) { const nx = i / 70 * 9 + seed * 3.1; pos.setY(i, hgt / 2 + (Math.sin(nx * 1.7) * 0.5 + Math.sin(nx * 4.3 + seed) * 0.28 + Math.sin(nx * 9.1) * 0.12) * hgt * 0.55); }
      pos.needsUpdate = true;
      const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#999', fog: false })); m.position.set(0, 0, z); m.renderOrder = -1; m.frustumCulled = false; scene.add(m); farM.push(m);
    });

    // ---- ground: road, edge lines, centre dashes, and a hillside either side, all rebuilt each frame from the centreline
    const HW = 3.9, N = 64, STEP = 2, OFF = [0, 1.5, 4, 8, 14, 24, 40, 64], M = OFF.length;
    const centre = (d: number) => { const a = 8 + Math.min(4, d / 250); return a * Math.sin(d / 19) + a * 0.45 * Math.sin(d / 8.3 + 1.3); };
    const strip = (cols: number, rowsN: number, col?: boolean) => {
      const g = new T.BufferGeometry(), idx: number[] = [];
      for (let r = 0; r < rowsN - 1; r++) for (let c = 0; c < cols - 1; c++) { const a = r * cols + c; idx.push(a, a + cols, a + 1, a + 1, a + cols, a + cols + 1); }
      g.setIndex(idx); g.setAttribute('position', new T.BufferAttribute(new Float32Array(rowsN * cols * 3), 3));
      if (col) g.setAttribute('color', new T.BufferAttribute(new Float32Array(rowsN * cols * 3), 3));
      const m = new T.Mesh(g, col ? new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }) : new T.MeshBasicMaterial({ side: T.DoubleSide })); m.frustumCulled = false; scene.add(m); return m;
    };
    const road = strip(2, N), edgeL = strip(2, N), edgeR = strip(2, N), hillL = strip(M, N, true), hillR = strip(M, N, true);
    const dashM = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({ color: '#f3ead2', side: T.DoubleSide })); dashM.frustumCulled = false; scene.add(dashM);
    const dashP = new Float32Array((N / 2) * 12), dashIdx: number[] = []; for (let i = 0; i < N / 2; i++) dashIdx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
    dashM.geometry.setAttribute('position', new T.BufferAttribute(dashP, 3)); dashM.geometry.setIndex(dashIdx);
    // trees: instanced cones + trunks laid out by absolute slot so they stay put as you ride
    const TN = 46, treeC = new T.InstancedMesh(new T.ConeGeometry(1.1, 3.4, 7), new T.MeshLambertMaterial({ color: '#2f5b34' }), TN), treeT = new T.InstancedMesh(new T.CylinderGeometry(0.14, 0.2, 1, 5), new T.MeshLambertMaterial({ color: '#5b432d' }), TN);
    treeC.frustumCulled = treeT.frustumCulled = false; scene.add(treeC, treeT);
    const post = new T.InstancedMesh(new T.BoxGeometry(0.16, 0.8, 0.16), new T.MeshLambertMaterial({ color: '#eeeeee' }), 44); post.frustumCulled = false; scene.add(post);
    const hash = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    const hillH = (side: number, o: number, dd: number) => { const n = Math.sin(dd * 0.13 + o * 0.25) * 0.5 + Math.sin(dd * 0.31 + o * 0.1) * 0.3; return side < 0 ? Math.pow(o / 64, 1.25) * (34 + n * 14) + n * Math.min(o, 3) * 0.3 : -Math.pow(o / 64, 1.1) * (20 + n * 8) + n * Math.min(o, 2) * 0.2; };
    const tmpC = new T.Color(), tmpM = new T.Matrix4(), tmpV = new T.Vector3(), tmpQ = new T.Quaternion(), tmpS = new T.Vector3();

    function ground(d: number) {
      const d0 = Math.floor(d / STEP) * STEP - 6;
      const rp = road.geometry.attributes.position, lp = edgeL.geometry.attributes.position, ep = edgeR.geometry.attributes.position;
      const hl = hillL.geometry.attributes, hr = hillR.geometry.attributes;
      for (let i = 0; i < N; i++) {
        const dd = d0 + i * STEP, c = centre(dd), z = -dd, fade = Math.min(1, Math.max(0, (dd - d) / 120));
        rp.setXYZ(i * 2, c - HW, 0.01, z); rp.setXYZ(i * 2 + 1, c + HW, 0.01, z);
        lp.setXYZ(i * 2, c - HW + 0.15, 0.02, z); lp.setXYZ(i * 2 + 1, c - HW + 0.33, 0.02, z); ep.setXYZ(i * 2, c + HW - 0.33, 0.02, z); ep.setXYZ(i * 2 + 1, c + HW - 0.15, 0.02, z);
        for (let j = 0; j < M; j++) {
          const k = i * M + j, o = OFF[j];
          const yl = hillH(-1, o, dd), yr = hillH(1, o, dd);
          hl.position.setXYZ(k, c - HW - o, yl, z); hr.position.setXYZ(k, c + HW + o, yr, z);
          const lt = Math.min(1, o / 14), rt = Math.min(1, o / 20), sh = 0.82 + 0.18 * Math.sin(dd * 0.4 + o);
          tmpC.set(look.grassL).lerp(tmpC.set(look.rock), 0.2 + lt * 0.8); hl.color.setXYZ(k, tmpC.r * sh, tmpC.g * sh, tmpC.b * sh);
          tmpC.set(look.valley).multiplyScalar(0.7 + (1 - rt) * 0.4); hr.color.setXYZ(k, tmpC.r * sh, tmpC.g * sh, tmpC.b * sh);
        }
        void fade;
      }
      [rp, lp, ep, hl.position, hr.position, hl.color, hr.color].forEach((a) => { a.needsUpdate = true; });
      for (let i = 0; i < N / 2; i++) { const a = d0 + i * STEP * 2, b = a + 1.3, ca = centre(a), cb = centre(b), w = 0.09; dashP.set([ca - w, 0.03, -a, ca + w, 0.03, -a, cb - w, 0.03, -b, cb + w, 0.03, -b], i * 12); }
      dashM.geometry.attributes.position.needsUpdate = true;
      // trees on both hillsides: slot s sits at distance s * 9 + jitter
      const s0 = Math.floor((d - 8) / 9);
      for (let t = 0; t < TN; t++) {
        const slot = s0 + (t >> 1), side = t & 1 ? 1 : -1, dd = slot * 9 + hash(slot * 2 + (side > 0 ? 1 : 0)) * 7, o = 6 + hash(slot + side * 7) * 26, c = centre(dd), sc = 0.8 + hash(slot * 3 + side) * 1.3;
        const y = hillH(side, o, dd);
        tmpV.set(c + side * (HW + o), y + 0.5 * sc, -dd); tmpS.set(sc, sc, sc); tmpM.compose(tmpV, tmpQ, tmpS); treeT.setMatrixAt(t, tmpM);
        tmpV.set(c + side * (HW + o), y + 2.4 * sc, -dd); treeC.setMatrixAt(t, tmpM.compose(tmpV, tmpQ, tmpS));
      }
      treeC.instanceMatrix.needsUpdate = true; treeT.instanceMatrix.needsUpdate = true;
      const p0 = Math.floor((d - 6) / 6);
      for (let t = 0; t < 44; t++) { const slot = p0 + (t >> 1), side = t & 1 ? 1 : -1, dd = slot * 6, c = centre(dd); tmpV.set(c + side * (HW + 0.7), 0.4, -dd); tmpS.set(1, 1, 1); post.setMatrixAt(t, tmpM.compose(tmpV, tmpQ, tmpS)); }
      post.instanceMatrix.needsUpdate = true;
    }

    const theme = () => {
      const night = css('--bg').replace('#', '').toLowerCase().startsWith('0'); look = night ? LOOK.night : LOOK.day;
      uni.top.value.set(look.top); uni.mid.value.set(look.mid); uni.hor.value.set(look.hor); uni.sun.value.set(look.sun);
      scene.fog = new T.Fog(look.fog, 30, 150);
      (road.material as import('three').MeshBasicMaterial).color.set(look.road); (edgeL.material as import('three').MeshBasicMaterial).color.set('#e9e4d4'); (edgeR.material as import('three').MeshBasicMaterial).color.set('#e9e4d4');
      farM.forEach((m, i) => (m.material as import('three').MeshBasicMaterial).color.set(look.far[i]));
      hemi.intensity = look.amb; sunL.intensity = look.dir; sunL.color.set(night ? '#8fa8ff' : '#ffd9a0'); headL.intensity = look.head ? 2.2 : 0.35;
      (post.material as import('three').MeshLambertMaterial).color.set(night ? '#aab4c8' : '#eeeeee'); (treeC.material as import('three').MeshLambertMaterial).color.set(night ? '#17301f' : '#2f5b34');
    };
    theme();

    // ---- bike (lit primitives): tyres, rims, forks, frame, tank, seat, engine, exhaust, lamp, rider in a jacket and helmet
    const bike = new T.Group(), lean = new T.Group(); bike.add(lean);
    const L = (c: string, r = 0.55, m = 0.1) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
    const black = L('#15161a', 0.8), chrome = L('#c8ccd2', 0.25, 0.9), paint = L('#0074E8', 0.35, 0.3), jacket = L('#2b2f38', 0.7), skin = L('#c68a62'), glow = new T.MeshBasicMaterial({ color: '#fff4d6' }), tail = new T.MeshBasicMaterial({ color: '#ff2a1a' });
    const add = (g: import('three').BufferGeometry, m: import('three').Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, par: import('three').Object3D = lean) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); par.add(o); return o; };
    const wheels = [-0.82, 0.82].map((z) => { const w = new T.Group(); w.position.set(0, 0.42, z); lean.add(w); add(new T.TorusGeometry(0.4, 0.09, 8, 22), black, 0, 0, 0, 0, Math.PI / 2, 0, w); add(new T.TorusGeometry(0.3, 0.02, 6, 20), chrome, 0, 0, 0, 0, Math.PI / 2, 0, w);
      for (let k = 0; k < 6; k++) add(new T.CylinderGeometry(0.008, 0.008, 0.6, 3), chrome, 0, 0, 0, k * Math.PI / 6, 0, 0, w); return w; });
    add(new T.CylinderGeometry(0.035, 0.035, 0.95, 8), chrome, 0.08, 0.95, -0.68, -0.28, 0, 0); add(new T.CylinderGeometry(0.035, 0.035, 0.95, 8), chrome, -0.08, 0.95, -0.68, -0.28, 0, 0);
    add(new T.CylinderGeometry(0.03, 0.03, 0.62, 8), chrome, 0, 1.42, -0.55, 0, 0, Math.PI / 2);
    add(new T.CylinderGeometry(0.045, 0.045, 1.5, 8), black, 0, 0.62, 0.12, 0, 0, 0).rotation.x = Math.PI / 2 - 0.15;
    const tank = add(new T.SphereGeometry(0.34, 14, 10), paint, 0, 1.0, -0.2); tank.scale.set(0.8, 0.85, 1.35);
    add(new T.BoxGeometry(0.3, 0.12, 0.8), black, 0, 0.98, 0.5);
    add(new T.BoxGeometry(0.42, 0.42, 0.5), L('#4b4f57', 0.5, 0.6), 0, 0.5, 0.0);
    add(new T.CylinderGeometry(0.06, 0.07, 1.15, 10), chrome, 0.2, 0.36, 0.5, Math.PI / 2, 0, 0);
    add(new T.SphereGeometry(0.14, 10, 8), glow, 0, 1.22, -0.98); add(new T.BoxGeometry(0.2, 0.08, 0.06), tail, 0, 0.98, 1.1);
    // rider seen from behind: jacket back, helmet, arms to the bars, legs on the pegs
    const tor = add(new T.CapsuleGeometry(0.2, 0.5, 4, 10), jacket, 0, 1.55, 0.45, -0.38); void tor;
    add(new T.SphereGeometry(0.2, 14, 12), paint, 0, 2.08, 0.28); add(new T.SphereGeometry(0.2, 10, 8, 0, Math.PI * 2, 0, 1.2), black, 0, 2.06, 0.18).scale.set(1.01, 0.5, 0.9);
    [-1, 1].forEach((s) => { add(new T.CylinderGeometry(0.06, 0.055, 0.78, 8), jacket, s * 0.26, 1.5, 0.0, -1.0, 0, s * 0.18); add(new T.CylinderGeometry(0.075, 0.065, 0.7, 8), L('#20242b'), s * 0.22, 0.85, 0.5, 0.25, 0, s * 0.12); add(new T.SphereGeometry(0.07, 8, 6), skin, s * 0.31, 1.45, -0.42); });
    const blob = new T.Mesh(new T.CircleGeometry(1.1, 18), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.28, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.03; blob.scale.set(0.55, 1.5, 1); bike.add(blob);
    scene.add(bike);

    // optional real models: /models/bike.glb (Scenario, see the build notes) replaces the built bike when PUBLIC_BIKE_GLB=1 is set at build time
    if ((import.meta as any).env?.PUBLIC_BIKE_GLB) fetch('/models/bike.glb', { method: 'HEAD' }).then(async (r) => {
      if (!r.ok || !(r.headers.get('content-type') || '').match(/gltf|octet/)) return;
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
      const g = await new GLTFLoader().loadAsync('/models/bike.glb');
      lean.clear(); g.scene.rotation.y = Math.PI; lean.add(g.scene);
    }).catch(() => {});

    // chai: a warm glass on a saucer, steam rising
    const cups: { m: import('three').Group; d: number; x: number }[] = [];
    const glassG = new T.CylinderGeometry(0.2, 0.15, 0.4, 12), chaiG = new T.CylinderGeometry(0.18, 0.14, 0.26, 12), sauG = new T.CylinderGeometry(0.34, 0.3, 0.05, 14);
    const glassM = new T.MeshStandardMaterial({ color: '#f2ece0', transparent: true, opacity: 0.55, roughness: 0.1 }), teaM = new T.MeshStandardMaterial({ color: '#b9722e', roughness: 0.6, emissive: '#5a2f0d', emissiveIntensity: 0.4 }), sauM = new T.MeshStandardMaterial({ color: '#f4f0e8', roughness: 0.4 });
    for (let i = 0; i < 6; i++) { const g = new T.Group(); g.add(new T.Mesh(sauG, sauM)); const a = new T.Mesh(glassG, glassM); a.position.y = 0.22; const t = new T.Mesh(chaiG, teaM); t.position.y = 0.18; g.add(a, t); g.visible = false; scene.add(g); cups.push({ m: g, d: -1, x: 0 }); }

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
      ground(d);
      sky.position.copy(cam.position); headL.position.set(x, 1.6, -d - 2.5);
      bike.position.set(x, 0, -d); bike.rotation.y = -Math.atan2(vx, speed()) * 0.8; lean.rotation.z = -steer * 0.45 * (state === 'over' ? 2 : 1);
      wheels.forEach((w) => { w.rotation.x = spin; });
      cups.forEach((c) => { if (c.m.visible) { c.m.position.set(c.x, 0.5 + Math.sin(t * 3 + c.d) * 0.06, -c.d); c.m.rotation.y = t * 1.5; } });
      const lookX = x + (centre(d + 14) - x) * 0.5;
      farM.forEach((m, i) => { m.position.x = cam.position.x * (0.92 - i * 0.02); m.position.y = -2 + i * 1.2; });
      cam.position.set(x * 0.8 + centre(d - 8) * 0.2, 3.0, -d + 6.2); cam.lookAt(lookX, 1.2, -d - 12);
      cam.rotation.z = -steer * 0.05;
      renderer.render(scene, cam);
      if (onScreen && (!reduce.matches || state === 'run')) raf = requestAnimationFrame(frame);
    }
    new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen && !raf) { last = 0; raf = requestAnimationFrame(frame); } }).observe(box);
    frame(performance.now());
  }
}
