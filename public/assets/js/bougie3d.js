// 3D «De Bougie» — процедурная свеча зажигания (three r170, всё кодом: Lathe/Cylinder/Torus/Tube, canvas-текстуры). Механика сцены — по образцу may-anne schaar3d.js
// (renderer + PMREM RoomEnvironment + UnrealBloom + свой grade-пасс, поза = чистая функция от p, выноски DOM через Vector3.project, mobile без postFX).
// Своё: 7 частей (Aansluitmoer, Isolator с 5 рёбрами и печатью, Zeskant 16 mm, Afdichtring, Schroefdraad-спираль, Middenelektrode, Massa-elektrode) → разлёт по оси,
// ось наклоняется по диагонали экрана (desktop), выноски колонкой, тур DEEL 0X/07 = 7 шагов записи, сборка с щелчком, искра Sein в зазоре «het gaatje klopt».
// ?p=0..1 — стоп-кадр (часы стоят, без дрейфа/hover). prefers-reduced-motion — без дрейфа и пружин.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const s5 = x => { x = clamp(x); return x * x * x * (x * (x * 6 - 15) + 10); };
const seg = (p, a, b) => s5((p - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const MOB = matchMedia('(max-width: 760px)').matches, RM = matchMedia('(prefers-reduced-motion: reduce)').matches, FINE = matchMedia('(pointer: fine)').matches;
const OLIE = new THREE.Color('#231D19'), HB = new THREE.Color('#B4865A'), SEIN = new THREE.Color('#C8102E'), TL = new THREE.Color('#F3F0D6');
const QP = new URLSearchParams(location.search);

function cnv(w, h, f, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function boardTex() {   // hardboard в дырочку (задник)
  const t = cnv(512, 512, (x, w, h) => {
    x.fillStyle = '#5b4229'; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 2600; k++) { x.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,220,170'},${Math.random() * .05})`; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1); }
    for (let yy = 16; yy < h; yy += 32) for (let xx = 16; xx < w; xx += 32) { x.fillStyle = '#120d09'; x.beginPath(); x.arc(xx, yy, 5, 0, 6.283); x.fill(); x.strokeStyle = 'rgba(255,220,170,.12)'; x.beginPath(); x.arc(xx, yy + 1, 6, 0, 3.14); x.stroke(); }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 6); return t;
}
function haloTex() { return cnv(128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,190,190,.7)'); g.addColorStop(1, 'rgba(200,16,46,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }); }
function shadowTex() { return cnv(128, 128, (x, w, h) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }); }

// ---------- геометрия «как на заводе» (единицы ≈ см) ----------
const ISO = (() => {   // профиль изолятора снизу вверх: нос → гладкий пояс с печатью → 5 рёбер → вершина
  const p = [[0, -1.55], [.1, -1.55], [.16, -1.3], [.2, -.9], [.25, .1], [.3, 1.05], [.46, 1.12], [.46, 1.2], [.46, 2.3]];
  const band = [6, 8];
  for (let k = 0; k < 5; k++) { const y = 2.36 + k * .2; p.push([.47, y], [.53, y + .05], [.53, y + .11], [.47, y + .16]); }
  p.push([.44, 3.36], [.34, 3.44], [.14, 3.46], [0, 3.46]);
  return { pts: p.map(([r, y]) => new THREE.Vector2(r, y)), band };
})();
function isoTex(n) {   // печать на гладком поясе изолятора
  const v0 = ISO.band[0] / (n - 1), v1 = ISO.band[1] / (n - 1);
  return cnv(1024, 512, (x, w, h) => {
    x.fillStyle = '#f2efe8'; x.fillRect(0, 0, w, h);
    const y0 = (1 - v1) * h, y1 = (1 - v0) * h, cy = (y0 + y1) / 2, fs = Math.max(14, (y1 - y0) * .32);
    x.fillStyle = '#C8102E'; x.font = `700 ${fs}px "League Gothic", Impact, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let k = 0; k < 2; k++) { x.fillText('BONTENBAL', w * (.25 + k * .5), cy - fs * .35); x.font = `600 ${fs * .55}px "Stick No Bills", monospace`; x.fillText('GAATJE 0,8', w * (.25 + k * .5), cy + fs * .55); x.font = `700 ${fs}px "League Gothic", Impact, sans-serif`; }
    x.fillStyle = 'rgba(0,0,0,.05)'; for (let k = 0; k < 60; k++) x.fillRect(0, Math.random() * h, w, 1);
  });
}
function parts(q) {
  const segR = q ? 96 : 48;
  const M = {
    nickel: new THREE.MeshPhysicalMaterial({ color: '#b9b6ae', metalness: 1, roughness: .28, clearcoat: .2 }),
    steel: new THREE.MeshPhysicalMaterial({ color: '#a4a8ad', metalness: 1, roughness: .3, envMapIntensity: 1.3 }),
    zinc: new THREE.MeshPhysicalMaterial({ color: '#66707a', metalness: 1, roughness: .22, clearcoat: .35, clearcoatRoughness: .25, envMapIntensity: 1.6 }),
    copper: new THREE.MeshPhysicalMaterial({ color: '#c47a46', metalness: 1, roughness: .32 }),
    iso: new THREE.MeshPhysicalMaterial({ color: '#e9e5dc', roughness: .3, clearcoat: 1, clearcoatRoughness: .12, sheen: .3, sheenColor: new THREE.Color('#fff6e8') }),
  };
  M.iso.map = isoTex(ISO.pts.length);
  const out = [];
  // 1 Aansluitmoer: гайка с канавками + шпилька
  { const pr = [[0, 3.42], [.12, 3.42], [.12, 3.62], [.26, 3.64], [.3, 3.7], [.3, 3.76], [.24, 3.8], [.3, 3.84], [.3, 3.92], [.24, 3.96], [.3, 4.0], [.3, 4.08], [.22, 4.14], [0, 4.15]].map(([r, y]) => new THREE.Vector2(r, y));
    out.push(new THREE.Mesh(new THREE.LatheGeometry(pr, segR), M.nickel)); }
  // 2 Isolator
  out.push(new THREE.Mesh(new THREE.LatheGeometry(ISO.pts, segR), M.iso));
  // 3 Zeskant: шестигранник 16 mm + корпус + обжим
  { const hex = new THREE.CylinderGeometry(.82, .82, .62, 6, 1); hex.translate(0, .76, 0);
    const body = new THREE.LatheGeometry([[.36, 1.36], [.42, 1.3], [.56, 1.16], [.62, 1.07], [.62, .45], [.64, .44], [.64, .12], [.5, .1], [.48, .08]].map(([r, y]) => new THREE.Vector2(r, y)), segR);
    const g = mergeGeometries([hex.toNonIndexed(), body.toNonIndexed()]); g.computeVertexNormals();
    out.push(new THREE.Mesh(g, M.zinc)); }
  // 4 Afdichtring
  { const g = new THREE.TorusGeometry(.6, .065, 14, segR); g.rotateX(Math.PI / 2); g.translate(0, .04, 0); out.push(new THREE.Mesh(g, M.copper)); }
  // 5 Schroefdraad: гильза + спираль резьбы
  { const core = new THREE.CylinderGeometry(.455, .455, 1.95, segR, 1, false); core.translate(0, -.98, 0);   // r9: сплошной стальной стержень под резьбой
    const pts = []; const turns = 12; for (let k = 0; k <= turns * 24; k++) { const a = k / 24 * 6.283, y = -1.9 + k / (turns * 24) * 1.85; pts.push(new THREE.Vector3(Math.cos(a) * .47, y, Math.sin(a) * .47)); }
    const helix = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 40, .05, 8, false);   // r9: виток наполовину утоплен в стержень — читается как резьба, не пружина
    const lip = new THREE.LatheGeometry([[.47, -1.96], [.42, -1.99], [.3, -1.99]].map(([r, y]) => new THREE.Vector2(r, y)), segR);
    const g = mergeGeometries([core.toNonIndexed(), helix.toNonIndexed(), lip.toNonIndexed()]); out.push(new THREE.Mesh(g, M.steel)); }
  // 6 Middenelektrode
  { const rod = new THREE.CylinderGeometry(.08, .08, .7, 20); rod.translate(0, -1.86, 0); const tip = new THREE.SphereGeometry(.085, 16, 10); tip.translate(0, -2.21, 0);
    out.push(new THREE.Mesh(mergeGeometries([rod.toNonIndexed(), tip.toNonIndexed()]), M.nickel)); }
  // 7 Massa-elektrode — r10: явный Г-образный крючок-полоса (лапка вниз от гильзы + носок под центральным электродом), толще и с бортиком; щель «het gaatje» .065
  { const t = .13, xo = .5, yt = -1.95, yb = -2.49, xf = -.13, sh = new THREE.Shape();
    sh.moveTo(xo - t, yt); sh.lineTo(xo, yt); sh.lineTo(xo, yb + .09); sh.quadraticCurveTo(xo, yb, xo - .09, yb); sh.lineTo(xf, yb); sh.lineTo(xf, yb + t);
    sh.lineTo(xo - t - .05, yb + t); sh.quadraticCurveTo(xo - t, yb + t, xo - t, yb + t + .05); sh.lineTo(xo - t, yt);
    const g = new THREE.ExtrudeGeometry(sh, { depth: .2, bevelEnabled: true, bevelThickness: .02, bevelSize: .018, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -.1); g.computeVertexNormals();
    out.push(new THREE.Mesh(g, M.nickel)); }
  out.forEach(m => { m.material = m.material.clone(); m.geometry.computeBoundingBox(); });
  return { meshes: out, M };
}
const GAP = new THREE.Vector3(0, -2.3, 0);

function stackLayout(meshes) {   // разлёт: каждая часть по оси со щелью, без пересечений (в локальных координатах свечи)
  const order = meshes.map((m, i) => i);
  const boxes = meshes.map(m => m.geometry.boundingBox);
  const gap = .42; let y = 0; const off = [];
  const H = boxes.reduce((s, b) => s + (b.max.y - b.min.y), 0) + gap * (meshes.length - 1);
  y = H / 2;
  for (const i of order) { const b = boxes[i], h = b.max.y - b.min.y, cy = y - h / 2; off[i] = new THREE.Vector3((i % 2 ? .22 : -.22), cy - (b.min.y + b.max.y) / 2, 0); y -= h + gap; }
  return off;
}

// grade: виньетка + зерно (едва заметное, .011) + тёплый тон
const GradeShader = { uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFlash: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT; uniform float uFlash; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))+uT)*43758.5453); }
    void main(){ vec4 c=texture2D(tDiffuse,vUv); vec2 q=vUv-.5; float v=smoothstep(.85,.2,length(q*vec2(1.1,1.)));
      c.rgb*=mix(.62,1.,v); c.rgb+= (h(vUv*800.)-.5)*.011; c.rgb=mix(c.rgb, c.rgb*vec3(1.04,1.,.94), .6); c.rgb+=vec3(.9,.25,.3)*uFlash*.08*(1.-length(q)); gl_FragColor=c; }` };

function baseScene(cv, q, tr = false) {
  const R = new THREE.WebGLRenderer({ canvas: cv, antialias: !MOB, alpha: tr, powerPreference: 'high-performance' });
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .82; R.outputColorSpace = THREE.SRGBColorSpace; R.setClearColor(OLIE, tr ? 0 : 1);
  const S = new THREE.Scene(); if (!tr) { S.background = OLIE.clone(); S.fog = new THREE.Fog(OLIE, 26, 90); }
  const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .5;
  const key = new THREE.DirectionalLight(TL, 2.4); key.position.set(2, 8, 5); S.add(key);
  const rim = new THREE.DirectionalLight(HB, 2.2); rim.position.set(-5, 1, -4); S.add(rim);
  S.add(new THREE.HemisphereLight('#f3f0d6', '#231d19', .35));
  const board = new THREE.Mesh(new THREE.PlaneGeometry(60, 36), new THREE.MeshStandardMaterial({ map: boardTex(), roughness: .9, color: '#8a6a4c' })); board.position.set(0, 0, -9); if (!tr) S.add(board);
  return { R, S, key, board };
}

function sparkSprite() {
  const m = new THREE.SpriteMaterial({ map: haloTex(), color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  const s = new THREE.Sprite(m); s.scale.setScalar(.9); return s;
}

export function initBougie(sec, D = {}) {
  const cv = sec.querySelector('.b3-cv');
  const q = !MOB;
  const { R, S, board } = baseScene(cv, q);
  const C = new THREE.PerspectiveCamera(32, 1, .1, 140);
  const plug = new THREE.Group(); S.add(plug);
  const pivot = new THREE.Group(); plug.add(pivot);
  const { meshes } = parts(q);
  const base = meshes.map(m => m.position.clone());
  if (MOB) meshes.forEach(m => { m.material.transparent = true; });
  const C0 = meshes.map(m => [m.material.color.clone(), m.material.envMapIntensity ?? 1]), DK = new THREE.Color('#141110');   // r10: desktop — соседи в туре темнеют (непрозрачно: прозрачный металл показывал изнанку)
  meshes.forEach(m => pivot.add(m));
  const OFF = stackLayout(meshes);
  const centers = meshes.map(m => { const b = m.geometry.boundingBox; return new THREE.Vector3(b.max.x * .9, (b.min.y + b.max.y) / 2, 0); });
  const spark = sparkSprite(); pivot.add(spark); spark.position.copy(GAP);
  const sparkL = new THREE.PointLight('#ff4060', 0, 3); pivot.add(sparkL); sparkL.position.copy(GAP);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = -3.4; S.add(shadow);
  let composer = null, grade = null, bloom = null;
  const labs = [...sec.querySelectorAll('[data-lab]')], tourEl = sec.querySelector('.b3-tour'), tourN = sec.querySelector('[data-b3-tour]'), tourName = sec.querySelector('[data-b3-name]'), tourSvc = sec.querySelector('[data-b3-svc]');
  const stepEl = sec.querySelector('[data-b3-step]'), dots = [...sec.querySelectorAll('.b3-dots i')], panel = sec.querySelector('.b3-panel'), endEl = sec.querySelector('.b3-end'), hint = sec.querySelector('.b3-hint'), ovEl = sec.querySelector('.b3-ov');
  const PARTS = D.parts || [], STEPS = D.steps || [];
  let W = 1, Hh = 1, dprS = 1;
  function size() { W = cv.clientWidth || innerWidth; Hh = cv.clientHeight || innerHeight; const d = Math.min(devicePixelRatio || 1, MOB ? 1.5 : 1.75) * dprS;
    R.setPixelRatio(d); R.setSize(W, Hh, false); C.aspect = W / Hh; C.updateProjectionMatrix(); if (composer) { composer.setPixelRatio(d); composer.setSize(W, Hh); } }
  addEventListener('resize', size);
  const ready = (async () => {
    await null;   // дать объявиться всем let ниже
    if (!MOB) {
      const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { ShaderPass }, { OutputPass }] = await Promise.all([
        import('three/addons/postprocessing/EffectComposer.js'), import('three/addons/postprocessing/RenderPass.js'), import('three/addons/postprocessing/UnrealBloomPass.js'),
        import('three/addons/postprocessing/ShaderPass.js'), import('three/addons/postprocessing/OutputPass.js')]);
      composer = new EffectComposer(R, new THREE.WebGLRenderTarget(2, 2, { type: THREE.HalfFloatType, samples: MOB ? 0 : 4 })); composer.addPass(new RenderPass(S, C));
      bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), .24, .45, 1.08);   // r9: меньше ореола, изолятор не пересвечен composer.addPass(bloom);
      grade = new ShaderPass(GradeShader); composer.addPass(grade); composer.addPass(new OutputPass());
    }
    size(); R.compile(S, C);
    await new Promise(r => { let n = 0; const t0 = performance.now(); (function f() { frame(performance.now()); n++; if (n > 20 || performance.now() - t0 > 3500) r(); else requestAnimationFrame(f); })(); });
  })();
  // ---------- курсор: наклон + hover-пружина детали ----------
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(-9, -9); let mx = 0, my = 0, tx = 0, ty = 0, vx = 0, vy = 0, hot = -1;
  const hov = meshes.map(() => ({ v: 0, x: 0 }));
  if (FINE && !RM) cv.closest('.b3-stick').addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse.x = (e.clientX - r.left) / r.width * 2 - 1; mouse.y = -(e.clientY - r.top) / r.height * 2 + 1; mx = mouse.x; my = mouse.y; }, { passive: true });
  const STOP = QP.has('p');
  // ---------- поза = функция p ----------
  const tmp = new THREE.Vector3(), tmp2 = new THREE.Vector3(), q0 = new THREE.Quaternion(), eu = new THREE.Euler();
  const T0 = .36, T1 = .8, NT = meshes.length;
  function info(p) {
    const ex = seg(p, .18, .34) * (1 - seg(p, .8, .9));
    const tt = clamp((p - T0) / (T1 - T0)) * NT; const ti = Math.min(NT - 1, Math.floor(tt)), tf = tt - ti;
    const tour = p > T0 && p < T1 ? 1 : 0;
    const focus = tour ? Math.sin(Math.PI * clamp(tf * 1.15)) : 0;
    const tilt = MOB ? lerp(lerp(lerp(-1.05, -.4, seg(p, .12, .26)), -.82, seg(p, .35, .39)), -Math.PI / 2, seg(p, .82, .92)) : -(1.02 + .1 * ex) * seg(p, .16, .32) * (1 - seg(p, .8, .9));   // r9: в разлёте чуть положе — заполняет кадр по ширине   // mobile: диагональ → лёжа поперёк экрана (60–78% ширины)
    const step = p < T0 ? Math.min(Math.floor(seg(p, .12, T0) * 1), 0) : p < T1 ? ti : NT - 1;
    return { ex, ti, tf, tour, focus, tilt, step, end: seg(p, .9, .96) };
  }
  function pose(p, I, now) {
    const tm = STOP || RM ? 0 : now / 1000;
    plug.rotation.set(0, 0, I.tilt);
    const spin = p < .2 ? lerp(.35, 1.4, seg(p, 0, .2)) + tm * .12 * (1 - seg(p, .1, .2)) : lerp(1.4, 6.283 * 1.25, seg(p, .2, .36)) * (1 - seg(p, .8, .95)) + seg(p, .8, .95) * 6.283;
    pivot.rotation.set(Math.sin(tm * .4) * .03 + vy * .25, spin + vx * .35, 0);
    const tw0 = I.tour ? s5(clamp((p - T0) / .03)) * (1 - s5(clamp((p - (T1 - .03)) / .03))) : 0;   // вес тура (телефон: соседи приглушены)
    for (let i = 0; i < NT; i++) {
      const m = meshes[i], f = I.tour && i === I.ti ? I.focus : 0, o = OFF[i];
      tmp.copy(base[i]).addScaledVector(o, I.ex);
      tmp.z += f * .9; tmp.x += f * .15 + hov[i].x * .25;
      m.position.copy(tmp);
      m.rotation.set(0, (i % 2 ? .25 : -.25) * I.ex + f * .8 * Math.sin(tm * .6 + i), 0);
      const sc = 1 + f * .14; m.scale.setScalar(sc);
      if (MOB) { m.material.opacity = I.tour && i !== I.ti ? 1 - .7 * tw0 : 1; m.material.depthWrite = m.material.opacity > .99; }
      else { const d = I.tour && i !== I.ti ? .82 * tw0 : 0; m.material.color.copy(C0[i][0]).lerp(DK, d); m.material.envMapIntensity = C0[i][1] * (1 - .8 * d); }
      const mat = m.material; if (mat.emissive) { mat.emissive.copy(i === I.ti && I.tour ? HB : SEIN).multiplyScalar(i === I.ti && I.tour ? f * .35 : 0); }
    }
    // искра: в конце (собрано) и в hero — ритм; во время разлёта нет
    const assembled = 1 - I.ex, beat = Math.pow(Math.max(0, Math.sin(tm * 2.6)), 18);
    const sp = assembled > .98 ? (I.end > 0 ? Math.max(I.end * (1 - seg(p, .985, 1) * .4), beat) : beat * (p < .16 ? 1 : 0)) : 0;
    spark.material.opacity = sp; spark.scale.setScalar(.35 + sp * .7); sparkL.intensity = sp * 6;
    if (grade) grade.uniforms.uFlash.value = sp * I.end;
    shadow.material.opacity = .8 * assembled; shadow.position.y = -3.4;
  }
  // телефон: подгонка кадра по реальным экранным границам деталей (разлёт не уходит за край, занимает ~92% ширины, центр по вертикали)
  const bbv = new THREE.Vector3();
  function placeM(tx, ty, tz, dist, az, el) {
    tmp2.set(tx, ty, tz); C.position.set(tx + Math.sin(az) * Math.cos(el) * dist, ty + Math.sin(el) * dist, tz + Math.cos(az) * Math.cos(el) * dist); C.lookAt(tmp2); C.updateMatrixWorld(true);
  }
  function measureM(list = meshes) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const m of list) { m.updateWorldMatrix(true, false); const b = m.geometry.boundingBox;
      for (let k = 0; k < 8; k++) { bbv.set(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z); m.localToWorld(bbv); bbv.project(C);
        const X = (bbv.x * .5 + .5) * W, Y = (-bbv.y * .5 + .5) * Hh; if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; } }
    return [x0, x1, y0, y1];
  }
  function fitM(P, k, yc) {   // P = {tx,ty,tz,dist,az,el}; k = вес (0..1); yc = желаемый центр по вертикали (доля высоты)
    if (k < .01 || !W || !Hh) return P;
    placeM(P.tx, P.ty, P.tz, P.dist, P.az, P.el);
    const [x0, x1, y0, y1] = measureM(), span = Math.max(40, x1 - x0), spanY = Math.max(40, y1 - y0), tgt = W * .84, tgtY = Hh * .68;
    const vh = 2 * Math.tan(16 * Math.PI / 180) * P.dist, vw = vh * (W / Hh);
    const dx = ((x0 + x1) / 2 - W / 2) / W * vw * k, dy = (Hh * yc - (y0 + y1) / 2) / Hh * vh * k;
    const rx = new THREE.Vector3().setFromMatrixColumn(C.matrixWorld, 0), ux = new THREE.Vector3().setFromMatrixColumn(C.matrixWorld, 1);
    const s = lerp(1, clamp(Math.min(tgt / span, tgtY / spanY), .6, 1.8), k);   // диагональ: вписываем и по ширине, и по высоте
    return { tx: P.tx + rx.x * dx + ux.x * dy, ty: P.ty + rx.y * dx + ux.y * dy, tz: P.tz + rx.z * dx + ux.z * dy, dist: P.dist / s, az: P.az, el: P.el };
  }
  function cameraM(p, I) {   // телефон: свеча поперёк экрана, дистанция считается от доли ширины
    const A = Math.min(Math.max(.4, W / Hh), 1.2), T = 2 * Math.tan(16 * Math.PI / 180), fit = (L, f) => L / (f * T * A), vis = d => d * T;
    const th = plug.rotation.z, cyL = .9 * (1 - I.ex), cx = -cyL * Math.sin(th), cy = cyL * Math.cos(th);
    let dist = fit(6.3, .7), ty = cy + .14 * vis(dist), tx = cx, tz = 0, az = .2, el = .1;
    const dE = fit(13.4, .88); dist = lerp(dist, dE, I.ex); ty = lerp(ty, cy - .09 * vis(dE), I.ex); el = lerp(el, .05, I.ex);
    if (I.ex > .01) { const F = fitM({ tx, ty, tz, dist, az, el }, I.ex * (1 - seg(p, .35, .39)), .46); tx = F.tx; ty = F.ty; tz = F.tz; dist = F.dist; }
    if (I.tour) { const w = s5(clamp((p - T0) / .03)) * (1 - s5(clamp((p - (T1 - .03)) / .03)));
      meshes[I.ti].updateWorldMatrix(true, false); const pc = centers[I.ti].clone(); pc.x = 0; meshes[I.ti].localToWorld(pc);
      const dT = fit(5.4, .8); dist = lerp(dist, dT, w); tx = lerp(tx, pc.x, w * .95); ty = lerp(ty, pc.y + .1 * vis(dT), w * .95); tz *= 1 - w; az = lerp(az, .2 + Math.sin(I.ti) * .08, w); }
    const e = seg(p, .9, 1), dN = fit(6.8, .74); dist = lerp(dist, dN, e); tx = lerp(tx, cx, e); ty = lerp(ty, cy - .2 * vis(dN), e); tz *= 1 - e; el = lerp(el, .06, e);
    placeM(tx, ty, tz, dist, az, el);
    if (I.tour && tourEl) {   // r8: тур на телефоне — активная деталь крупно в центре полосы между шапкой и подписью (раньше прижималась вниз и была мелкой)
      const w = s5(clamp((p - T0) / .03)) * (1 - s5(clamp((p - (T1 - .03)) / .03))), hd = document.querySelector('.hd');
      const top = (hd ? hd.getBoundingClientRect().bottom : 62) + 64, bot = tourEl.getBoundingClientRect().top - 70, band = Math.max(120, bot - top);
      let [x0, x1, y0, y1] = measureM([meshes[I.ti]]);
      const span = Math.max(20, x1 - x0, (y1 - y0) * 1.15), tgt = Math.min(W * .66, band * .7);
      dist *= lerp(1, clamp(span / tgt, .3, 1.6), w); placeM(tx, ty, tz, dist, az, el);
      for (let k = 0; k < 2; k++) {
        [x0, x1, y0, y1] = measureM([meshes[I.ti]]);
        const vh = vis(dist), vw = vh * W / Hh, dyp = ((top + bot) / 2 - (y0 + y1) / 2) * w, dxp = ((x0 + x1) / 2 - W / 2) * w;
        const up = tmp.setFromMatrixColumn(C.matrixWorld, 1).multiplyScalar(dyp / Hh * vh), rt = bbv.setFromMatrixColumn(C.matrixWorld, 0).multiplyScalar(dxp / W * vw);
        tx += up.x + rt.x; ty += up.y + rt.y; tz += up.z + rt.z; placeM(tx, ty, tz, dist, az, el);
      }
    }
    board.position.x = -C.position.x * .15;
  }
  function camera(p, I) {
    if (MOB) return cameraM(p, I);
    const asp = Math.max(.45, W / Hh), far = asp < 1 ? Math.min(2.1, 1.1 / asp) : 1;
    let az = lerp(.45, 1.0, seg(p, .06, .18)), el = lerp(.12, .22, seg(p, .06, .18)), dist = lerp(14, 11.5, seg(p, .06, .18)) * far;
    tmp2.set(MOB ? 0 : -2.2 * (1 - seg(p, .08, .2)), MOB ? lerp(2.6, .4, seg(p, .08, .2)) : .8, 0);
    const exD = (MOB ? 24 : 16.9) * far;   // r9: desktop разлёт крупнее (было 18.4)
    az = lerp(az, .18, I.ex); el = lerp(el, .06, I.ex); dist = lerp(dist, exD, I.ex);
    let tw = 0;
    if (!MOB) tmp2.lerp(tmp.set(1.6, .05, 0), I.ex);   // r9: разлёт по центру кадра (было 2.05,.3 — сборка уезжала влево)
    if (I.tour) { const w = tw = s5(clamp((p - T0) / .03)) * (1 - s5(clamp((p - (T1 - .03)) / .03)));
      meshes[I.ti].updateWorldMatrix(true, false); const pc = centers[I.ti].clone(); pc.x = 0; meshes[I.ti].localToWorld(pc);
      tmp2.lerp(pc, w * .85); dist = lerp(dist, (MOB ? 12 : 10.6) * far, w * .9); az = lerp(az, .3 + Math.sin(I.ti) * .25, w); }
    else if (MOB) { tmp2.lerp(tmp.set(0, .3, 0), I.ex); }
    const e = seg(p, .9, 1); az = lerp(az, 0, e); el = lerp(el, .05, e); dist = lerp(dist, 20 * far, e); tmp2.lerp(tmp.set(0, MOB ? -2.4 : -1.4, 0), e);
    C.position.set(tmp2.x + Math.sin(az) * Math.cos(el) * dist + mx * .3, tmp2.y + Math.sin(el) * dist + my * .2, tmp2.z + Math.cos(az) * Math.cos(el) * dist);
    C.lookAt(tmp2);
    if (tw > .01 && W && Hh) {   // r10: тур desktop — как на телефоне: активная деталь крупно (≈min(36% ширины, 66% полосы)) и в центре полосы между шапкой и подписью тура
      C.updateMatrixWorld(true); const hd = document.querySelector('.hd');
      const top = (hd ? hd.getBoundingClientRect().bottom : 72) + 40, bot = (tourEl ? tourEl.getBoundingClientRect().top : Hh - 120) - 30, band = Math.max(160, bot - top);
      let [x0, x1, y0, y1] = measureM([meshes[I.ti]]);
      const span = Math.max(20, x1 - x0, (y1 - y0) * 1.1), tgt = Math.min(W * .38, band * .72), z = lerp(1, clamp(span / tgt, .3, 1.6), tw);
      C.position.sub(tmp2).multiplyScalar(z).add(tmp2); C.lookAt(tmp2); C.updateMatrixWorld(true);
      for (let k = 0; k < 3; k++) {
        [x0, x1, y0, y1] = measureM([meshes[I.ti]]);
        const vh = 2 * Math.tan(16 * Math.PI / 180) * C.position.distanceTo(tmp2), vw = vh * W / Hh, dyp = ((top + bot) / 2 - (y0 + y1) / 2) * tw, dxp = ((x0 + x1) / 2 - W / 2) * tw;
        const mv = tmp.setFromMatrixColumn(C.matrixWorld, 1).multiplyScalar(dyp / Hh * vh).add(bbv.setFromMatrixColumn(C.matrixWorld, 0).multiplyScalar(dxp / W * vw));
        C.position.add(mv); tmp2.add(mv); C.lookAt(tmp2); C.updateMatrixWorld(true);
      }
    }
    board.position.x = -C.position.x * .15;
  }
  // ---------- DOM: выноски, тур, шаги ----------
  let lastStep = -1, lastTi = -1;
  // телефон: выноски сверху/снизу от лежащей свечи, вертикальные отводы, ряды без наложений, не залезают под шапку и нижнюю панель
  const LS = labs.map(el => ({ lt: el.querySelector('.b3-lt'), w: 0, h: 0 })); addEventListener('resize', () => LS.forEach(o => o.w = 0));
  const RAD = meshes.map(m => m.geometry.boundingBox.max.x), o0 = new THREE.Vector3(), o1 = new THREE.Vector3();
  function labsM(I) {
    const P = (v) => { v.project(C); return [(v.x * .5 + .5) * W, (-v.y * .5 + .5) * Hh]; };
    pivot.updateWorldMatrix(true, false); const a = P(pivot.localToWorld(o0.set(0, 0, 0))), b = P(pivot.localToWorld(o1.set(0, 1, 0))), ppu = Math.hypot(a[0] - b[0], a[1] - b[1]);
    const pts = meshes.map((m, i) => { m.updateWorldMatrix(true, false); const v = centers[i].clone(); v.x = 0; m.localToWorld(v); return P(v); });
    const top = (document.querySelector('.hd') || { getBoundingClientRect: () => ({ bottom: 64 }) }).getBoundingClientRect().bottom + 10;
    const bot = (I.tour && tourEl ? tourEl.getBoundingClientRect().top : (stepEl ? stepEl.getBoundingClientRect().top : Hh - 50)) - 12;
    LS.forEach(o => { if (!o.w) { o.w = o.lt.offsetWidth; o.h = o.lt.offsetHeight; } });
    const placed = [], order = pts.map((q, i) => i).sort((u, v) => Math.abs(pts[u][0] - W / 2) - Math.abs(pts[v][0] - W / 2));   // от центра к краям: «лесенка», отводы не режут бирки
    order.forEach(i => {
      const el = labs[i], o = LS[i], [x, y] = pts[i], vis1 = I.tour && i === I.ti;   // телефон: в обзоре разлёта без бирок (не ложатся на детали), в туре — бирка активной детали
      el.classList.toggle('on', vis1); el.classList.toggle('hot', I.tour && i === I.ti); if (!vis1) return;
      const gap = RAD[i] * ppu * (meshes[i].scale.x || 1) + 16, left = clamp(x < W / 2 ? x - 9 : x - o.w + 9, 10, W - 10 - o.w);
      let side = i % 2 ? 'dn' : 'up', lv = 0, dy;
      const fits = (sd, l) => { const d = sd === 'up' ? -(gap + l * (o.h + 8)) : gap + l * (o.h + 8); const t = sd === 'up' ? y + d - o.h : y + d; return t >= top && t + o.h <= bot; };
      const R = left + o.w, free = (sd, l) => placed.every(q => q.sd !== sd || (q.l === l ? (q.r + 6 <= left || R + 6 <= q.left) : q.l < l ? (x < q.left - 5 || x > q.r + 5) : (q.x < left - 5 || q.x > R + 5)));
      let ok = false;
      const tOf = (sd, l) => sd === 'up' ? y - (gap + l * (o.h + 8)) - o.h : y + gap + l * (o.h + 8), clear = (sd, l) => { const t = tOf(sd, l); return placed.every(q => R + 6 <= q.left || left >= q.r + 6 || t + o.h + 4 <= q.t || t >= q.t + q.h + 4); };   // бирки не перекрывают друг друга (прямоугольники)
      for (let l = 0; l < 5 && !ok; l++) for (const sd of [side, side === 'up' ? 'dn' : 'up']) if (free(sd, l) && fits(sd, l) && clear(sd, l)) { side = sd; lv = l; ok = true; break; }
      if (!ok) { el.classList.remove('on'); return; }
      placed.push({ sd: side, l: lv, left, r: R, x, t: tOf(side, lv), h: o.h });
      dy = side === 'up' ? -(gap + lv * (o.h + 8)) : gap + lv * (o.h + 8);
      el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      el.style.setProperty('--lx', (left - x).toFixed(1) + 'px'); el.style.setProperty('--ly', (side === 'up' ? dy - o.h : dy).toFixed(1) + 'px');
      el.style.setProperty('--lt', (side === 'up' ? dy : 0).toFixed(1) + 'px'); el.style.setProperty('--lh', Math.abs(dy).toFixed(1) + 'px');
    });
  }
  function dom(p, I) {
    const show = I.ex > .7;
    if (show && MOB) labsM(I);
    else if (show) {   // desktop: бирка у своей детали (справа-снизу от оси), прямая выноска ≤ ~300px; бирки не заходят на детали (капсулы деталей на экране) и друг на друга
      const P = (v) => { v.project(C); return [(v.x * .5 + .5) * W, (-v.y * .5 + .5) * Hh]; };
      pivot.updateWorldMatrix(true, false); const a = P(pivot.localToWorld(o0.set(0, 0, 0))), b = P(pivot.localToWorld(o1.set(0, 1, 0))), ppu = Math.hypot(a[0] - b[0], a[1] - b[1]);
      const caps = [], pts = meshes.map((m, i) => { m.updateWorldMatrix(true, false); const bb = m.geometry.boundingBox, r = RAD[i] * ppu * (m.scale.x || 1);
        for (let k = 0; k <= 4; k++) { const [cx, cy] = P(m.localToWorld(o0.set(0, lerp(bb.min.y, bb.max.y, k / 4), 0))); caps.push([cx, cy, r]); }
        const v = centers[i].clone(); v.x = 0; m.localToWorld(v); return P(v); });
      const LW = (LS[0] && LS[0].lt.offsetWidth) || 250, LH = (LS[0] && LS[0].lt.offsetHeight) || 79, G = 10, M = 16, yMin = 72 + 46 + LH / 2, yMax = I.tour ? Hh - 290 : Hh - 56 - LH / 2;
      const hit = (yc, f) => { const t = yc - LH / 2 - M, bt = yc + LH / 2 + M; for (const [cx, cy, r] of caps) { const d = cy < t ? t - cy : cy > bt ? cy - bt : 0; if (d < r) f(cx, Math.sqrt(r * r - d * d)); } };
      const posR = (x, yc) => { let L = x + 30; for (let k = 0; k < 3; k++) hit(yc, (cx, rr) => { if (cx - rr < L + LW + M && cx + rr + M > L) L = cx + rr + M; }); return Math.min(L, W - 24 - LW); };
      const posL = (x, yc) => { let R = x - 30; for (let k = 0; k < 3; k++) hit(yc, (cx, rr) => { if (cx + rr > R - LW - M && cx - rr - M < R) R = cx - rr - M; }); return R - LW; };
      const vis = pts.map((q, i) => !I.tour || i === I.ti);
      // стороны: чётные детали — справа-снизу от оси, нечётные — слева-сверху (пустая левая треть), если там хватает места
      const side = pts.map(([x, y], i) => !I.tour && i % 2 && posL(x, Math.max(yMin, y - LH * .42)) >= 16 ? -1 : 1);
      [1, -1].forEach(sd => {
        const ys = pts.map((q, i) => [q[1], i]).filter(([, i]) => vis[i] && side[i] === sd).sort((u, v) => u[0] - v[0]);
        let prev = -1e9; ys.forEach(([y, i]) => { const yy = Math.max(y + sd * LH * .42, prev + LH + G, yMin); pts[i][2] = yy; prev = yy; });
        let next = 1e9; ys.slice().reverse().forEach(([, i]) => { const yy = Math.min(pts[i][2], next - LH - G, yMax); pts[i][2] = yy; next = yy; });
      });
      const done = pts.map((q, i) => [side[i], q[2], i]).filter(q => vis[q[2]]);
      labs.forEach((el, i) => {
        el.classList.toggle('on', vis[i]); el.classList.toggle('hot', I.tour && i === I.ti); el.classList.remove('up'); if (!vis[i]) return;
        const [x, y] = pts[i], own = caps.slice(i * 5, i * 5 + 5);
        const cut = (yc) => { const L = side[i] > 0 ? posR(x, yc) : posL(x, yc), ex = side[i] > 0 ? L : L + LW, dx = ex - x, dy = yc - y, l2 = dx * dx + dy * dy || 1;
          return [L, caps.some(c => { if (own.includes(c)) return false; const u = clamp(((c[0] - x) * dx + (c[1] - y) * dy) / l2), qx = x + dx * u - c[0], qy = y + dy * u - c[1]; return qx * qx + qy * qy < c[2] * c[2] * .8; })]; };
        let yc = pts[i][2], [L, bad] = cut(yc);
        for (let k = 0; k < 10 && bad; k++) { const y2 = yc + (side[i] < 0 ? -12 : 12); if (y2 < yMin || y2 > yMax || done.some(q => q[0] === side[i] && Math.abs(q[1] - y2) < LH + G && q[2] !== i)) break; yc = y2; [L, bad] = cut(yc); }
        done.forEach(q => { if (q[2] === i) q[1] = yc; });
        const ex = side[i] > 0 ? L : L + LW, lx = ex - x, ly = yc - y;
        el.classList.toggle('lf', side[i] < 0);
        el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; el.style.setProperty('--lead', (L - x).toFixed(0) + 'px'); el.style.setProperty('--dy', ly.toFixed(0) + 'px');
        el.style.setProperty('--len', Math.hypot(lx, ly).toFixed(0) + 'px'); el.style.setProperty('--ang', Math.atan2(ly, lx).toFixed(4) + 'rad');
      });
    } else labs.forEach(el => el.classList.remove('on'));
    if (panel) panel.classList.toggle('off', p > .1);
    if (hint) hint.style.opacity = p > .02 ? 0 : .8;
    if (ovEl) ovEl.classList.toggle('on', I.ex > .7 && !I.tour && p < T0);   // телефон: подпись обзора разлёта
    if (tourEl) tourEl.classList.toggle('on', !!I.tour);
    if (I.tour && I.ti !== lastTi) { lastTi = I.ti; const P = PARTS[I.ti] || ['', ''], St = STEPS[I.ti] || ['', ''];
      if (tourN) tourN.textContent = `${D.part || 'DEEL'} ${String(I.ti + 1).padStart(2, '0')}/07 · ${P[0]}`; if (tourName) tourName.textContent = St[0]; if (tourSvc) tourSvc.textContent = St[1]; }
    const st = p < T0 ? 0 : p < T1 ? I.ti : 6;
    if (st !== lastStep) { lastStep = st; if (stepEl) stepEl.textContent = `${String(st + 1).padStart(2, '0')}/07 · ${(STEPS[st] || [''])[0]}`; dots.forEach((d, k) => { d.classList.toggle('on', k < st); d.classList.toggle('now', k === st); }); D.onStep && D.onStep(st); }
    if (endEl) endEl.classList.toggle('on', I.end > .5);
  }
  function progress() { const r = sec.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); }
  let ps = QP.has('p') ? +QP.get('p') : 0, last = performance.now(), vis = true, slow = 0, fast = 0, lastR = 0;
  var idle = false;   // кадры в покое (30 fps throttle) не считаем «медленными» для адаптивного DPR
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { rootMargin: '50% 0px' }).observe(sec);
  function frame(now) {
    const dt = Math.min(.1, (now - last) / 1000); last = now;
    const target = STOP ? +QP.get('p') : progress();
    ps += (target - ps) * (RM || STOP ? 1 : 1 - Math.exp(-5 * dt));
    if (Math.abs(target - ps) < 1e-4) ps = target;
    // пружины курсора
    if (!STOP && !RM) { tx = mx * .25; ty = -my * .15; vx += ((tx - vx) * 38 - 0) * dt * .2; vy += ((ty - vy) * 38) * dt * .2; }
    const I = info(ps);
    if (FINE && !STOP && !RM && I.ex > .5) { ray.setFromCamera(mouse, C); const hit = ray.intersectObjects(meshes, false)[0]; hot = hit ? meshes.indexOf(hit.object) : -1; cv.style.cursor = hot >= 0 ? 'pointer' : ''; } else hot = -1;
    hov.forEach((h, i) => { const t = i === hot ? 1 : 0; const a = 190 * (t - h.x) - 19 * h.v; h.v += a * dt; h.x += h.v * dt; });
    pose(ps, I, now); camera(ps, I); dom(ps, I);
    if (grade) grade.uniforms.uT.value = (now / 1000) % 100;
    if (composer) composer.render(); else R.render(S, C);
    // адаптивный DPR
    if (dt > .045 && !idle) { slow += dt; fast = 0; if (slow > 1 && dprS > .6) { dprS -= .12; size(); slow = 0; } else if (slow > 2.5 && dprS <= .62 && composer) { composer = null; grade = null; size(); slow = 0; } }   // на самом слабом GPU: без bloom/grade (как на телефоне)
    else if (!idle) { fast += dt; slow = 0; if (fast > 4 && dprS < 1) { dprS = Math.min(1, dprS + .06); size(); fast = 0; } }
  }
  (function loop(now) { requestAnimationFrame(loop); if (!vis || document.hidden) { last = now; return; } const still = Math.abs(progress() - ps) < 1e-4 && hot < 0; if (still && now - lastR < 32) return; idle = still && now - lastR < 60; lastR = now; frame(now); })(performance.now());
  window.__b3 = { get p() { return ps; }, info: () => info(ps) };
  return { ready };
}

// ---------- idle: собранная свеча вращается, искра, drag (главная — тизер) ----------
export function initIdle(cv, opt = {}) {
  const { R, S } = baseScene(cv, false, true);
  const C = new THREE.PerspectiveCamera(30, 1, .1, 60);
  const g = new THREE.Group(); S.add(g);
  const { meshes } = parts(false); meshes.forEach(m => g.add(m));
  const spark = sparkSprite(); g.add(spark); spark.position.copy(GAP);
  const L = new THREE.PointLight('#ff4060', 0, 3); g.add(L); L.position.copy(GAP);
  g.rotation.z = 0; g.position.y = -.85;
  let W = 1, H = 1; function size() { W = cv.clientWidth; H = cv.clientHeight; if (!W || !H) return; R.setPixelRatio(Math.min(devicePixelRatio || 1, MOB ? 1.5 : 1.75)); R.setSize(W, H, false); C.aspect = W / H; C.updateProjectionMatrix();
    const d = (W / H < 1 ? 15.5 / (W / H) : 15.5); C.position.set(0, .5, d); C.lookAt(0, 0, 0); }
  addEventListener('resize', size); size();
  let rot = .5, vel = 0, drag = false, lx = 0, vis = true;
  cv.addEventListener('pointerdown', e => { drag = true; lx = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) return; vel = (e.clientX - lx) * .01; rot += vel; lx = e.clientX; });
  cv.addEventListener('pointerup', () => { drag = false; });
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; opt.onVis && opt.onVis(vis); }, { threshold: .2 }).observe(cv);
  let last = performance.now();
  (function loop(now) {
    requestAnimationFrame(loop); if (!vis || document.hidden) { last = now; return; }
    const dt = Math.min(.1, (now - last) / 1000); last = now; const t = now / 1000;
    if (!drag) { rot += (RM ? 0 : .35) * dt + vel; vel *= .92; }
    g.rotation.y = rot; g.position.y = -.85 + (RM ? 0 : Math.sin(t * .8) * .08);
    const b = RM ? 0 : Math.pow(Math.max(0, Math.sin(t * 2.4)), 16); spark.material.opacity = b; spark.scale.setScalar(.35 + b * .7); L.intensity = b * 6;
    R.render(S, C);
  })(last);
  return { ok: true };
}
