/* ==========================================================================
   LAACTIVA — 3D scenes
   1. The 25 kg product container, modelled and labelled procedurally
   2. The lactic acid molecule, ball and stick
   ========================================================================== */
import * as THREE from 'three';

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const DEEP = 0x03361a;
const LEAF = 0x4e9207;

/* --------------------------------------------------------------------------
   Shared helpers
   -------------------------------------------------------------------------- */

function makeRenderer(el) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(el.clientWidth, el.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  el.appendChild(renderer.domElement);
  return renderer;
}

/* A soft studio environment built from a canvas gradient — gives the plastic
   something believable to reflect without loading an HDR file. */
function studioEnv(renderer, top, bottom, band) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, top);
  grad.addColorStop(0.5, band);
  grad.addColorStop(1, bottom);
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 256);
  // two soft key lights
  [[130, 70], [380, 90]].forEach(([x, y]) => {
    const r = g.createRadialGradient(x, y, 0, x, y, 110);
    r.addColorStop(0, 'rgba(255,255,255,.95)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(x - 120, y - 120, 240, 240);
  });
  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(tex).texture;
  pmrem.dispose();
  tex.dispose();
  return env;
}

/* Drag-to-rotate with inertia, shared by both scenes. */
function dragControls(el, state, opts = {}) {
  const speed = opts.speed || 0.006;
  const clampX = opts.clampX !== undefined ? opts.clampX : 0.85;
  let down = false, lx = 0, ly = 0;

  const start = (x, y) => { down = true; lx = x; ly = y; state.idle = 0; el.classList.add('is-touched'); };
  const move = (x, y) => {
    if (!down) return;
    state.vy += (x - lx) * speed;
    state.vx += (y - ly) * speed;
    lx = x; ly = y;
    state.idle = 0;
    state.manual = true;
  };
  const end = () => { down = false; };

  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); start(e.clientX, e.clientY); });
  el.addEventListener('pointermove', e => { if (down) { e.preventDefault(); move(e.clientX, e.clientY); } });
  window.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);

  state.step = () => {
    state.ry += state.vy;
    state.rx = Math.max(-clampX, Math.min(clampX, state.rx + state.vx));
    state.vy *= 0.92;
    state.vx *= 0.92;
    if (state.target) {
      state.ry += (state.target.ry - state.ry) * 0.07;
      state.rx += (state.target.rx - state.rx) * 0.07;
      if (Math.abs(state.target.ry - state.ry) < 0.01) state.target = null;
    }
  };
  return state;
}

/* Only render while the canvas is actually on screen. */
function whenVisible(el, onFrame) {
  let live = false;
  new IntersectionObserver(entries => {
    entries.forEach(e => {
      live = e.isIntersecting;
      if (live) loop();
    });
  }, { threshold: 0.01 }).observe(el);

  let running = false;
  function loop() {
    if (running) return;
    running = true;
    const tick = () => {
      if (!live) { running = false; return; }
      onFrame();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

/* --------------------------------------------------------------------------
   Label artwork — drawn to a canvas, used as the container's front label
   -------------------------------------------------------------------------- */
function labelTexture() {
  const W = 620, H = 800;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');

  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, W, H);

  // faint molecular watermark
  g.save();
  g.globalAlpha = 0.05;
  g.strokeStyle = '#4E9207';
  g.lineWidth = 10;
  for (let i = 0; i < 7; i++) {
    const x = 90 + (i % 3) * 190, y = 120 + Math.floor(i / 3) * 230;
    g.beginPath(); g.arc(x, y, 26, 0, Math.PI * 2); g.stroke();
  }
  g.restore();

  // frame
  g.strokeStyle = '#03361A';
  g.lineWidth = 5;
  g.strokeRect(26, 26, W - 52, H - 52);

  // brand mark — the lactic acid skeleton from the logo
  const ox = W / 2 - 60, oy = 120, s = 0.30;
  const P = (x, y) => [ox + (x - 398) * s, oy + (y - 330) * s];
  g.strokeStyle = '#03361A';
  g.lineWidth = 9;
  g.lineCap = 'round';
  const seg = (a, b, c2, d) => { g.beginPath(); g.moveTo(...P(a, b)); g.lineTo(...P(c2, d)); g.stroke(); };
  seg(398, 527, 512, 597);
  seg(512, 597, 645, 520);
  seg(633, 512, 633, 372);
  seg(657, 512, 657, 372);
  seg(512, 605, 512, 703);
  seg(645, 520, 757, 578);
  const ring = (x, y, col) => {
    g.beginPath(); g.strokeStyle = col; g.lineWidth = 9;
    g.arc(...P(x, y), 34 * s, 0, Math.PI * 2); g.stroke();
  };
  ring(645, 330, '#03361A');
  ring(512, 745, '#4E9207');
  ring(795, 597, '#4E9207');

  // wordmark
  g.fillStyle = '#03361A';
  g.textAlign = 'center';
  g.font = '300 46px Georgia, serif';
  g.letterSpacing = '14px';
  g.fillText('LACTIVA', W / 2, 300);

  // rule
  g.strokeStyle = '#DDD2BD'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(70, 340); g.lineTo(W - 70, 340); g.stroke();

  // product name
  g.fillStyle = '#03361A';
  g.font = '700 54px Georgia, serif';
  g.letterSpacing = '0px';
  g.fillText('L(+)-LACTIC ACID', W / 2, 402);
  g.fillStyle = '#8A7862';
  g.font = '400 26px Helvetica, Arial, sans-serif';
  g.fillText('Technical Grade', W / 2, 442);

  g.strokeStyle = '#DDD2BD';
  g.beginPath(); g.moveTo(70, 476); g.lineTo(W - 70, 476); g.stroke();

  // net weight
  g.fillStyle = '#8A7862';
  g.font = '400 24px Helvetica, Arial, sans-serif';
  g.fillText('Net Weight:', W / 2, 516);
  g.fillStyle = '#1B1913';
  g.font = '700 76px Helvetica, Arial, sans-serif';
  g.fillText('25 kg', W / 2, 594);

  // green pill
  const pw = 400, ph = 44, px = (W - pw) / 2, py = 626;
  g.fillStyle = '#EAF3DE';
  g.beginPath();
  g.roundRect(px, py, pw, ph, 22);
  g.fill();
  g.fillStyle = '#3B6D11';
  g.font = '600 21px Helvetica, Arial, sans-serif';
  g.fillText('From Food Waste Fermentation', W / 2, py + 29);

  // three trust marks
  const marks = ['BIO-BASED', 'CIRCULAR', 'QUALITY'];
  marks.forEach((m, i) => {
    const cx = W / 2 + (i - 1) * 150, cy = 715;
    g.strokeStyle = '#03361A'; g.lineWidth = 2;
    g.beginPath(); g.arc(cx, cy, 27, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#4E9207'; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath();
    if (i === 0) { g.moveTo(cx - 9, cy + 6); g.quadraticCurveTo(cx, cy - 14, cx + 9, cy + 4); }
    else if (i === 1) { g.arc(cx, cy, 12, 0.5, 5.6); }
    else { g.moveTo(cx - 9, cy); g.lineTo(cx - 2, cy + 8); g.lineTo(cx + 10, cy - 8); }
    g.stroke();
    g.fillStyle = '#6B5A46';
    g.font = '600 13px Helvetica, Arial, sans-serif';
    g.fillText(m, cx, cy + 50);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/* --------------------------------------------------------------------------
   Scene 1 — the 25 kg container
   -------------------------------------------------------------------------- */
function buildProduct() {
  const el = document.getElementById('productStage');
  if (!el) return;
  const renderer = makeRenderer(el);
  if (!renderer) return;
  el.classList.add('has-3d');

  const scene = new THREE.Scene();
  scene.environment = studioEnv(renderer, '#ffffff', '#d9d2c4', '#f3efe6');

  const camera = new THREE.PerspectiveCamera(30, el.clientWidth / el.clientHeight, 0.1, 100);
  camera.position.set(0, 0.35, 8.2);
  camera.lookAt(0, 0.05, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xc9c2b2, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 1.9);
  key.position.set(3, 5, 4);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xbfe08a, 0.8);
  rim.position.set(-4, 2, -3);
  scene.add(rim);

  const can = new THREE.Group();
  scene.add(can);

  const plastic = new THREE.MeshPhysicalMaterial({
    color: 0xf4f3ee, roughness: 0.34, metalness: 0.0,
    clearcoat: 0.7, clearcoatRoughness: 0.28, envMapIntensity: 0.9
  });
  const capMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a3a1d, roughness: 0.38, metalness: 0.05, clearcoat: 0.5, envMapIntensity: 0.8
  });

  /* rounded rectangle helper */
  function roundedRect(w, h, r) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  function slab(w, h, d, r, bevel) {
    const geo = new THREE.ExtrudeGeometry(roundedRect(w, h, r), {
      depth: d, bevelEnabled: true, bevelThickness: bevel,
      bevelSize: bevel, bevelSegments: 4, curveSegments: 10
    });
    geo.center();
    return geo;
  }

  // main body
  const body = new THREE.Mesh(slab(1.28, 1.72, 0.62, 0.16, 0.07), plastic);
  body.position.y = -0.06;
  can.add(body);

  // shoulder deck
  const deck = new THREE.Mesh(slab(1.2, 0.22, 0.56, 0.1, 0.05), plastic);
  deck.position.y = 0.9;
  can.add(deck);

  // handle — a ring extruded across the depth of the can
  const hOuter = roundedRect(0.68, 0.4, 0.14);
  hOuter.holes.push(roundedRect(0.46, 0.19, 0.08));
  const handle = new THREE.Mesh(
    new THREE.ExtrudeGeometry(hOuter, {
      depth: 0.2, bevelEnabled: true, bevelThickness: 0.035,
      bevelSize: 0.035, bevelSegments: 3, curveSegments: 12
    }),
    plastic
  );
  handle.geometry.center();
  handle.rotation.y = Math.PI / 2;
  handle.position.set(-0.33, 1.16, 0);
  can.add(handle);

  // neck + cap
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.14, 28), plastic);
  neck.position.set(0.34, 1.03, 0);
  can.add(neck);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.2, 32), capMat);
  cap.position.set(0.34, 1.16, 0);
  can.add(cap);

  // cap ribs
  const ribGeo = new THREE.BoxGeometry(0.016, 0.19, 0.03);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const rib = new THREE.Mesh(ribGeo, capMat);
    rib.position.set(0.34 + Math.cos(a) * 0.213, 1.16, Math.sin(a) * 0.213);
    rib.rotation.y = -a;
    can.add(rib);
  }

  /* The extrude bevel puts the real front surface at depth/2 + bevelThickness,
     so the label has to sit out there — not at depth/2. */
  const FRONT = 0.62 / 2 + 0.07;
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.98, 1.26),
    new THREE.MeshPhysicalMaterial({
      map: labelTexture(), roughness: 0.5, clearcoat: 0.4, envMapIntensity: 0.45
    })
  );
  label.position.set(0, -0.05, FRONT + 0.006);
  can.add(label);

  // side placard (the handling panel on the real pack)
  const side = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 1.06),
    new THREE.MeshPhysicalMaterial({ color: 0xfbfbf8, roughness: 0.6, envMapIntensity: 0.4 })
  );
  side.rotation.y = Math.PI / 2;
  side.position.set(0.645, -0.05, 0);
  can.add(side);

  // contact shadow
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 256;
  const sg = shadowCanvas.getContext('2d');
  const rg = sg.createRadialGradient(128, 128, 4, 128, 128, 124);
  rg.addColorStop(0, 'rgba(74,64,48,.4)');
  rg.addColorStop(1, 'rgba(74,64,48,0)');
  sg.fillStyle = rg;
  sg.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 1.5),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.42;
  scene.add(shadow);

  can.scale.setScalar(1.15);
  can.position.y = -0.25;

  const state = dragControls(el, { rx: 0.04, ry: -0.5, vx: 0, vy: 0, idle: 0, manual: false, target: null });

  // view buttons
  const views = {
    front: { ry: -0.5, rx: 0.04 },
    label: { ry: 0, rx: 0 },
    side:  { ry: -Math.PI / 2, rx: 0.05 },
    spin:  null
  };
  document.querySelectorAll('.hot').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.hot').forEach(b => b.classList.remove('is-on'));
      btn.classList.add('is-on');
      const v = btn.getAttribute('data-view');
      if (v === 'spin') { state.manual = false; state.idle = 999; state.target = null; state.vy = 0.02; }
      else {
        state.manual = true;
        state.target = { ry: views[v].ry + Math.round(state.ry / (Math.PI * 2)) * Math.PI * 2, rx: views[v].rx };
        state.vy = state.vx = 0;
      }
      el.classList.add('is-touched');
    });
  });

  function resize() {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);
  resize();

  let t = 0;
  whenVisible(el, () => {
    t += 0.01;
    state.step();
    state.idle++;
    if (!state.manual && state.idle > 90 && !reduce) state.ry += 0.0035;
    can.rotation.y = state.ry;
    can.rotation.x = state.rx;
    can.position.y = Math.sin(t) * 0.035;
    renderer.render(scene, camera);
  });
}

/* --------------------------------------------------------------------------
   Scene 2 — lactic acid, C3H6O3
   -------------------------------------------------------------------------- */
function buildMolecule() {
  const el = document.getElementById('moleculeStage');
  if (!el) return;
  const renderer = makeRenderer(el);
  if (!renderer) return;

  const scene = new THREE.Scene();
  scene.environment = studioEnv(renderer, '#20402c', '#04150c', '#3c6b45');

  const camera = new THREE.PerspectiveCamera(34, el.clientWidth / el.clientHeight, 0.1, 100);
  camera.position.set(0, 0, 12.5);

  scene.add(new THREE.HemisphereLight(0xdfffd0, 0x03200f, 0.8));
  const key = new THREE.DirectionalLight(0xffffff, 2.0);
  key.position.set(4, 6, 6);
  scene.add(key);
  const fill = new THREE.PointLight(LEAF, 40, 26);
  fill.position.set(-5, -3, 4);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0x9fdc5c, 1.0);
  rim.position.set(-4, 2, -6);
  scene.add(rim);

  const group = new THREE.Group();
  scene.add(group);

  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const ATOMS = [
    { e: 'C', p: V( 0.00,  0.00,  0.00) },  // 0 carboxyl carbon
    { e: 'O', p: V( 1.15,  0.66,  0.10) },  // 1 carbonyl oxygen
    { e: 'O', p: V(-0.30, -1.24, -0.10) },  // 2 hydroxyl of COOH
    { e: 'H', p: V(-1.22, -1.44,  0.16) },  // 3
    { e: 'C', p: V(-1.02,  1.08,  0.05) },  // 4 alpha carbon
    { e: 'O', p: V(-0.56,  2.34, -0.36) },  // 5 alpha hydroxyl
    { e: 'H', p: V(-1.32,  2.96, -0.30) },  // 6
    { e: 'H', p: V(-1.28,  1.28,  1.10) },  // 7
    { e: 'C', p: V(-2.42,  0.72, -0.64) },  // 8 methyl carbon
    { e: 'H', p: V(-3.16,  1.52, -0.54) },  // 9
    { e: 'H', p: V(-2.26,  0.60, -1.72) },  // 10
    { e: 'H', p: V(-2.82, -0.22, -0.26) }   // 11
  ];
  const BONDS = [
    [0, 1, 2], [0, 2, 1], [2, 3, 1], [0, 4, 1],
    [4, 5, 1], [5, 6, 1], [4, 7, 1], [4, 8, 1],
    [8, 9, 1], [8, 10, 1], [8, 11, 1]
  ];

  const MAT = {
    C: new THREE.MeshPhysicalMaterial({ color: 0x3e6b4f, roughness: 0.32, metalness: 0.1, clearcoat: 0.7 }),
    O: new THREE.MeshPhysicalMaterial({ color: LEAF, roughness: 0.26, metalness: 0.15, clearcoat: 0.8, emissive: 0x1c3a02, emissiveIntensity: 0.5 }),
    H: new THREE.MeshPhysicalMaterial({ color: 0xe8e2d4, roughness: 0.4, metalness: 0.0, clearcoat: 0.5 })
  };
  const R = { C: 0.42, O: 0.40, H: 0.24 };

  const centre = ATOMS.reduce((a, x) => a.add(x.p), new THREE.Vector3()).multiplyScalar(1 / ATOMS.length);

  const sphere = new THREE.SphereGeometry(1, 40, 28);
  ATOMS.forEach(a => {
    const m = new THREE.Mesh(sphere, MAT[a.e]);
    m.position.copy(a.p).sub(centre);
    m.scale.setScalar(R[a.e]);
    group.add(m);
    if (a.e === 'O') {
      const glow = new THREE.Mesh(
        sphere,
        new THREE.MeshBasicMaterial({ color: LEAF, transparent: true, opacity: 0.09, depthWrite: false })
      );
      glow.position.copy(m.position);
      glow.scale.setScalar(R.O * 1.85);
      group.add(glow);
    }
  });

  const bondMat = new THREE.MeshPhysicalMaterial({ color: 0xcfd8c8, roughness: 0.45, metalness: 0.1 });
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 16, 1, true);
  const UP = new THREE.Vector3(0, 1, 0);

  function bond(a, b, radius, offset) {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const m = new THREE.Mesh(cyl, bondMat);
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5).sub(centre);
    if (offset) mid.add(offset);
    m.position.copy(mid);
    m.quaternion.setFromUnitVectors(UP, dir.clone().normalize());
    m.scale.set(radius, len, radius);
    group.add(m);
  }

  BONDS.forEach(([i, j, order]) => {
    const a = ATOMS[i].p, b = ATOMS[j].p;
    if (order === 2) {
      const dir = new THREE.Vector3().subVectors(b, a).normalize();
      const perp = new THREE.Vector3().crossVectors(dir, V(0, 0, 1)).normalize().multiplyScalar(0.13);
      bond(a, b, 0.075, perp);
      bond(a, b, 0.075, perp.clone().negate());
    } else {
      bond(a, b, 0.085, null);
    }
  });

  // faint orbit ring for depth cueing
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(3.9, 0.006, 8, 128),
    new THREE.MeshBasicMaterial({ color: LEAF, transparent: true, opacity: 0.3 })
  );
  ring.rotation.x = Math.PI / 2.2;
  group.add(ring);
  const ring2 = ring.clone();
  ring2.rotation.set(Math.PI / 1.7, 0.5, 0.3);
  group.add(ring2);

  const state = dragControls(el, { rx: 0.15, ry: 0.4, vx: 0, vy: 0, idle: 0, manual: false, target: null }, { clampX: 1.2 });

  function resize() {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', resize);
  resize();

  let t = 0;
  whenVisible(el, () => {
    t += 0.008;
    state.step();
    state.idle++;
    if (state.idle > 60 && !reduce) state.ry += 0.0035;
    group.rotation.y = state.ry;
    group.rotation.x = state.rx + Math.sin(t) * 0.05;
    ring.rotation.z += 0.002;
    ring2.rotation.z -= 0.0015;
    renderer.render(scene, camera);
  });
}

/* -------------------------------------------------------------------------- */
try { buildProduct(); } catch (e) { console.warn('product scene unavailable', e); }
try { buildMolecule(); } catch (e) { console.warn('molecule scene unavailable', e); }
