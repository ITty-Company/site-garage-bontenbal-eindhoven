// Фильм «Een dag aan de muur» (08:00 → 17:00): 7 кадров k1–k7 (sfeerbeeld) + 6 переходов LTX c1–c6 — только годные куски (_notes/clips_plan.py, QC — _notes/clips_qc.md),
// скраб по скроллу, H.264 all-intra. Механика — копия may-anne-eindhoven/film.js; живой слой свой (холодный свет из ворот + пыль, TL-трубки загораются с миганием, блики стали на стене,
// искра на свече, лампа под машиной, золотой луч по ящику, вечером TL + тёплые окна через улицу) + HUD «агенда» 08–17 (текущий час горит Sein) + GAATJE 0X/07.
// Стыки закрывают 6 разных швов в канвасе (SEAMS): «Kuilplanken» c1 (доски крышки ямы смыкаются и расходятся), «Gaatjes» c2 (hardboard: дырочки сжимаются и раскрываются),
// «Olie» c3 (масляная капля растекается и стекает), «Klok» c4 (стрелка-сектор как циферблат), «TL» c5 (мигание трубки — вспышка), «Rolluik» c6 (секционные ворота вниз-вверх).
// ?fp=0..1 — стоп-кадр. reduced-motion — без наездов и живого слоя.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const lerp = (a, b, t) => a + (b - a) * t;
const ANCHM = [[.27, .55],   // r8: k1 на мобиле — к стене с gaatjesbord, не к домам
   [.5, .5], [.55, .7], [.6, .4], [.35, .6], [.4, .58], [.6, .55]];
const ANCH0 = [[.5, .5], [.5, .5], [.5, .6], [.55, .45], [.45, .55], [.45, .55], [.5, .5]];
const ZOOM = [1, 1.03, 1.03, 1.04, 1.05, 1.04, 1.02];
const GRADE = [['rgba(200,215,235,A)', 'soft-light', .22], ['rgba(243,240,214,A)', 'soft-light', .08], ['rgba(243,230,200,A)', 'soft-light', .1], ['rgba(230,236,240,A)', 'soft-light', .08],
  ['rgba(255,190,120,A)', 'soft-light', .12], ['rgba(255,170,90,A)', 'soft-light', .2], ['rgba(40,60,120,A)', 'soft-light', .24]];
const OLIE = '#231D19', OL = '35,29,25', TL = '243,240,214', HB = '180,134,90', SEIN = '200,16,46';

export function initFilm(sec, D) {
  const F = D.film || { k: [], c: [] };
  const mob = matchMedia('(max-width: 760px)').matches, RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ANCH = mob ? ANCHM : ANCH0;
  const NK = F.k.length, HOLD = 1.45, TAIL = .7, UNITS = NK * HOLD + (NK - 1) + TAIL;
  const cv = sec.querySelector('.film-cv'), ctx = cv.getContext('2d', { alpha: false });
  const caps = [...sec.querySelectorAll('.cap')], chn = sec.querySelector('[data-chn]'), clock = sec.querySelector('[data-clock]'), hint = sec.querySelector('.film-hint');
  const slots = [...sec.querySelectorAll('.fh-sl i')], veil = sec.querySelector('.film-veil'), poster = sec.querySelector('.film-poster');
  let WK = 0, WK0 = -1, dirty = true;
  const CLOCK = D.clock || [];
  const mkImg = src => { const im = new Image(); im.decoding = 'async'; im.src = src; im._ok = false; im.onload = () => { im._ok = true; dirty = true; }; return im; };
  const imgs = F.k.map(k => mkImg(mob && k.s ? k.s : k.d));
  const ready = new Promise(res => { const f = imgs[0]; if (!f) return res(); if (f.complete && f.naturalWidth) return res(); f.addEventListener('load', res); f.addEventListener('error', res); setTimeout(res, 5000); });
  const vids = F.c.map(c => c ? ({ src: mob ? c.m : c.mp4, a: c.a || 0, b: c.b == null ? 1 : c.b, wipe: !!c.wipe, j: c.j || .5, el: null, ok: false }) : ({ src: null, a: 0, b: 1, wipe: false, j: .5, el: null, ok: false }));
  function loadClip(i) {
    const v = vids[i]; if (!v || v.el || !v.src) return;
    const el = v.el = document.createElement('video');
    el.muted = true; el.playsInline = true; el.preload = 'auto'; el.setAttribute('muted', ''); el.setAttribute('playsinline', '');
    el.addEventListener('loadeddata', () => { v.ok = true; dirty = true; });
    el.addEventListener('seeked', () => { dirty = true; });
    el.addEventListener('error', () => { v.ok = false; });
    el.src = v.src; el.load();
  }
  let dpr = 1, ps = 0, vis = true, last = performance.now(), TS = 0, lastLife = 0, LAST = null;
  function size() { dpr = Math.min(devicePixelRatio || 1, mob ? 1.5 : 1.3); cv.width = Math.round(cv.clientWidth * dpr); cv.height = Math.round(cv.clientHeight * dpr); dirty = true; }
  addEventListener('resize', size); size();
  let MX = 0, MY = 0, mxs = 0, mys = 0;
  if (!mob && !RM) addEventListener('pointermove', e => { MX = e.clientX / innerWidth - .5; MY = e.clientY / innerHeight - .5; }, { passive: true });
  function place(sw, sh, sc, fx, fy) {
    const cw = cv.width, ch = cv.height;
    const r0 = Math.max(cw / sw, ch / sh), x0 = (cw - sw * r0) / 2, y0 = (ch - sh * r0) * .5;
    const ax = x0 + fx * sw * r0, ay = y0 + fy * sh * r0, r = r0 * sc;
    if (mob) { const dw = sw * r, dh = sh * r; return { x: cw / 2 - fx * dw, y: ch * .5 - fy * dh, dw, dh }; }
    return { x: ax - fx * sw * r - mxs * cw * .012, y: ay - fy * sh * r - mys * ch * .01, dw: sw * r, dh: sh * r };
  }
  function shot(src, sw, sh, sc, fx, fy, alpha) {
    if (!sw || !sh || alpha <= 0) return;
    const P = place(sw, sh, sc, fx, fy);
    ctx.globalAlpha = alpha; ctx.drawImage(src, P.x, P.y, P.dw, P.dh); ctx.globalAlpha = 1;
    if (alpha >= .5 || !LAST) LAST = P;
  }
  function still(i, sc, a, fx, fy) { const im = imgs[i]; if (!im || !im._ok) return; const dr = RM ? 0 : 1; shot(im, im.naturalWidth, im.naturalHeight, sc + dr * (.018 + .012 * Math.sin(TS * .21 + i)), fx + dr * .01 * Math.sin(TS * .13 + i * 2), fy + dr * .008 * Math.cos(TS * .17 + i), a); }
  function seg(p) {
    let u = clamp(p) * UNITS;
    for (let i = 0; i < NK; i++) {
      if (u <= HOLD) return { i, t: 0, hold: true, h: u / HOLD };
      u -= HOLD;
      if (i < NK - 1) { if (u <= 1) return { i, t: u, hold: false }; u -= 1; }
    }
    return { i: NK - 1, tail: clamp(u / TAIL), hold: true, h: 1 };
  }
  // ---------- живой слой ----------
  function glow(px, py, R, col, amt) {
    if (!LAST || amt <= .02) return; const { x, y, dw } = LAST, cx = x + px * dw, cy = y + py * LAST.dh, rr = R * dw;
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, col.replace('A', amt.toFixed(3))); g.addColorStop(1, col.replace('A', '0'));
    ctx.fillStyle = g; ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); ctx.restore();
  }
  const MOTES = Array.from({ length: mob ? 24 : 54 }, (_, i) => ({ x: (i * .618) % 1, y: (i * .377) % 1, s: .4 + ((i * 29) % 7) / 7, o: ((i * 53) % 11) / 11 }));
  function dust(x0, x1, y0, y1, amt, tilt = .25) {
    if (!LAST || amt <= .02) return; const { x, y, dw, dh } = LAST;
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    for (const m of MOTES) {
      const u = (m.y + TS * .012 * m.s) % 1, px = x + dw * (lerp(x0, x1, m.x) + u * tilt * .1 + Math.sin(TS * .5 + m.o * 6) * .004), py = y + dh * lerp(y0, y1, u);
      const a = amt * .5 * Math.sin(Math.PI * u) * (.5 + .5 * Math.sin(TS * 1.7 + m.o * 9)), r = (1 + m.s * 1.5) * dpr;
      ctx.fillStyle = `rgba(255,248,232,${a.toFixed(3)})`; ctx.beginPath(); ctx.arc(px, py, r, 0, 6.283); ctx.fill();
    }
    ctx.restore();
  }
  function beam(x0, x1, x2, x3, amt, col = '255,246,226') {
    if (!LAST || amt <= .02) return; const { x, y, dw, dh } = LAST;
    ctx.save(); ctx.globalCompositeOperation = 'screen';
    // r8: без жёстких краёв — 6 вложенных трапеций с расширением (мягкое перо), слабее у пола
    for (let k = 0; k < 6; k++) {
      const e = (k - 2.5) * .022, w = amt * .16 / 6;
      const g = ctx.createLinearGradient(x + dw * x0, y, x + dw * x3, y + dh);
      g.addColorStop(0, `rgba(${col},${w.toFixed(4)})`); g.addColorStop(.75, `rgba(${col},${(w * .25).toFixed(4)})`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + dw * (x0 - e), y); ctx.lineTo(x + dw * (x1 + e), y); ctx.lineTo(x + dw * (x3 + e * 1.6), y + dh); ctx.lineTo(x + dw * (x2 - e * 1.6), y + dh); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  function spark(px, py, amt, ph) {   // блик стали / искра
    if (!LAST || amt <= .02) return; const { x, y, dw, dh } = LAST, k = Math.max(0, Math.sin(TS * 1.3 + ph)) ** 10;
    if (k < .02) return; const cx = x + px * dw, cy = y + py * dh, r = dw * .012 * k;
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.strokeStyle = `rgba(255,244,214,${(amt * .85 * k).toFixed(3)})`; ctx.lineWidth = 1.2 * dpr;
    ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke(); ctx.restore();
  }
  function tube(px0, px1, py, amt, ph) {   // TL-трубка: свечение с редким миганием при «включении»
    if (!LAST || amt <= .02) return; const { x, y, dw, dh } = LAST, fl = .82 + .18 * Math.sin(TS * 13 + ph) * Math.sin(TS * 3.1 + ph * 2);
    const yy = y + dh * py, g = ctx.createLinearGradient(0, yy - dh * .08, 0, yy + dh * .08);
    g.addColorStop(0, `rgba(${TL},0)`); g.addColorStop(.5, `rgba(${TL},${(amt * .3 * fl).toFixed(3)})`); g.addColorStop(1, `rgba(${TL},0)`);
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(x + dw * px0, yy - dh * .08, dw * (px1 - px0), dh * .16); ctx.restore();
  }
  function plugSpark(px, py, amt) {   // искра в зазоре свечи на верстаке (k3)
    if (!LAST || amt <= .02) return; const k = Math.max(0, Math.sin(TS * 2.2)) ** 16; if (k < .05) return;
    glow(px, py, .03, `rgba(${SEIN},A)`, amt * k * .9); glow(px, py, .012, 'rgba(255,255,255,A)', amt * k);
  }
  function life(i, j, mix) {
    if (!LAST || RM) return;
    const fa = k => (i === j ? (i === k ? 1 : 0) : mix < .5 ? (k === i ? 1 - ss(mix * 2) : 0) : (k === j ? ss(mix * 2 - 1) : 0));
    glow(.66, .42, .32, 'rgba(210,225,245,A)', fa(0) * .1);   // r8: косой клин из ворот убран — мягкий холодный свет от проёма
    dust(.5, .9, .1, .85, fa(0)); spark(.12, .34, fa(0) * .6, .3);
    tube(.32, .45, .04, fa(1) * 1.2, .2); tube(.58, .72, .06, fa(1), 1.4); for (let k = 0; k < 5; k++) spark(.3 + k * .07, .28 + (k % 2) * .05, fa(1), k * 1.3); dust(.3, .8, .1, .8, fa(1) * .5);
    plugSpark(.6, .78, fa(2)); spark(.58, .74, fa(2) * .8, .9); tube(.3, .48, .03, fa(2) * .8, 2.1);
    glow(.68, .3, .2, 'rgba(255,236,200,A)', fa(3) * .14); spark(.75, .2, fa(3) * .7, 1.5); dust(.2, .7, .3, .95, fa(3) * .4);
    spark(.2, .6, fa(4) * .8, .4); spark(.28, .66, fa(4) * .6, 2.2); glow(.1, .7, .25, 'rgba(255,190,120,A)', fa(4) * .12);
    beam(.6, .85, .2, .55, fa(5) * 1.7, '255,205,140'); for (let k = 0; k < 6; k++) spark(.27 + k * .03, .5, fa(5) * .9, k * 1.1); dust(.2, .7, .2, .9, fa(5) * .8);
    const e = fa(6); tube(.56, .7, .37, e * 1.4, .5); glow(.24, .62, .08, 'rgba(255,200,120,A)', e * (.3 + .05 * Math.sin(TS * 4))); glow(.05, .58, .06, 'rgba(255,200,120,A)', e * .22); glow(.2, .3, .3, 'rgba(70,100,200,A)', e * .2);
  }
  // ---------- 6 швов в канвасе ----------
  let ZI = 0;
  function seamLabel(lit, dark) {
    if (lit <= 0) return; const cw = cv.width, ch = cv.height;
    const cs = getComputedStyle(document.documentElement), FM = cs.getPropertyValue('--f-m').trim() || 'monospace', FH = cs.getPropertyValue('--f-h').trim() || 'sans-serif';
    const cx = cw / 2, cy = ch / 2, f1 = Math.round(Math.max(12 * dpr, Math.min(cw * .011, ch * .02))), f2 = Math.round(Math.min(cw * .06, ch * .1));
    ctx.save(); ctx.globalAlpha = lit; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    { const bw = f2 * 4.4, bh = f2 * 2.1; ctx.fillStyle = dark ? `rgba(${TL},.94)` : `rgba(${OL},.9)`; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(cx - bw / 2, cy - bh * .6, bw, bh, 6 * dpr); else ctx.rect(cx - bw / 2, cy - bh * .6, bw, bh); ctx.fill(); }
    ctx.font = `700 ${f1}px ${FM}`; ctx.fillStyle = dark ? '#6E4A2A' : `rgb(${HB})`; ctx.fillText(`${D.deel || 'GAATJE'} ${String(ZI + 1).padStart(2, '0')} → ${String(ZI + 2).padStart(2, '0')}`, cx, cy - f2 * .62);
    ctx.font = `400 ${f2}px ${FH}`; ctx.fillStyle = dark ? '#16120F' : `rgb(${TL})`;
    ctx.fillText((CLOCK[ZI] || '') + ' → ' + (CLOCK[ZI + 1] || ''), cx, cy + f2 * .2); ctx.restore();
  }
  const io = (t, j, w = .1) => [ss((t - (j - w - .01)) / w), ss((t - (j + .01)) / w)];
  function kuilplanken(t, j) {   // 6 досок въезжают по очереди слева/справа, смыкаются, расходятся вниз
    const cw = cv.width, ch = cv.height, [inn, out] = io(t, j, .11); if (inn <= 0 || out >= 1) return; WK = inn * (1 - out);
    const h = ch / 6;
    for (let k = 0; k < 6; k++) {
      const a = ss(inn * 1.5 - k * .1), dir = k % 2 ? 1 : -1, x = (1 - a) * cw * 1.05 * dir, y = out * ch * (1.1 + k * .08);
      ctx.save(); ctx.translate(x, y + k * h);
      const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2c241f'); g.addColorStop(.45, OLIE); g.addColorStop(1, '#1b1612'); ctx.fillStyle = g; ctx.fillRect(-2, 0, cw + 4, h + 1);
      ctx.fillStyle = `rgba(${HB},.8)`; ctx.fillRect(dir > 0 ? 0 : cw - 14 * dpr, 0, 14 * dpr, h);
      ctx.fillStyle = 'rgba(180,134,90,.3)'; ctx.fillRect(0, 0, cw, 2 * dpr); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, h - 3 * dpr, cw, 3 * dpr); ctx.restore();
    }
    seamLabel(clamp((inn - .85) / .15) * (1 - ss(out / .3)), true);
  }
  let GC = null;
  function gaatjes(t, j) {   // hardboard: дырочки сжимаются (доска закрывает), затем растут (открывают)
    const cw = cv.width, ch = cv.height, [inn, out] = io(t, j, .12); if (inn <= 0 || out >= 1) return; WK = inn * (1 - out);
    const step = Math.max(18, Math.round(Math.min(cw, ch) / 26)), R = step * .74;
    GC = GC || document.createElement('canvas'); if (GC.width !== cw || GC.height !== ch) { GC.width = cw; GC.height = ch; } const gx = GC.getContext('2d');
    gx.globalCompositeOperation = 'source-over'; gx.fillStyle = `rgb(${HB})`; gx.fillRect(0, 0, cw, ch); gx.beginPath();
    for (let yy = step / 2; yy < ch + step; yy += step) for (let xx = step / 2; xx < cw + step; xx += step) {
      const d = Math.hypot(xx - cw / 2, yy - ch / 2) / Math.hypot(cw / 2, ch / 2);
      const rIn = R * (1 - ss(inn * 1.4 - (1 - d) * .4)), rOut = R * ss(out * 1.4 - d * .4), r = out > 0 ? Math.max(step * .12, rOut) : Math.max(step * .12, rIn);
      gx.moveTo(xx + r, yy); gx.arc(xx, yy, r, 0, 6.283);
    }
    gx.globalCompositeOperation = 'destination-out'; gx.fill(); gx.globalCompositeOperation = 'source-over'; ctx.drawImage(GC, 0, 0);
    seamLabel(clamp((inn - .8) / .2) * (1 - ss(out / .3)), true);
  }
  function olie(t, j) {   // масляная капля растекается из центра, потом стекает вниз
    const cw = cv.width, ch = cv.height, [inn, out] = io(t, j, .11); if (inn <= 0 || out >= 1) return; WK = inn * (1 - out);
    const R = Math.hypot(cw, ch) * .6 * ss(inn), cx = cw * .5, cy = ch * .5 + out * ch * 1.3;
    ctx.save(); ctx.beginPath();
    for (let s = 0; s <= 48; s++) { const a = s / 48 * 6.283, w = 1 + .06 * Math.sin(a * 5 + TS * 2) + .04 * Math.sin(a * 9 - TS * 3), rr = R * w, xx = cx + Math.cos(a) * rr, yy = cy + Math.sin(a) * rr * (1 + out * .4); s ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.closePath(); const g = ctx.createRadialGradient(cx - R * .3, cy - R * .4, R * .05, cx, cy, R); g.addColorStop(0, '#3a2f28'); g.addColorStop(.5, '#1d1714'); g.addColorStop(1, '#0d0a08'); ctx.fillStyle = g; ctx.fill();
    ctx.globalCompositeOperation = 'screen'; const hl = ctx.createRadialGradient(cx - R * .25, cy - R * .35, 0, cx - R * .25, cy - R * .35, R * .4); hl.addColorStop(0, 'rgba(120,140,200,.18)'); hl.addColorStop(.5, 'rgba(200,120,160,.08)'); hl.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = hl; ctx.fill();
    ctx.restore(); seamLabel(clamp((inn - .8) / .2) * (1 - ss(out / .25)), false);
  }
  function klok(t, j) {   // сектор-циферблат: тёмный сектор заполняет круг по часовой, затем уходит дальше
    const cw = cv.width, ch = cv.height, [inn, out] = io(t, j, .11); if (inn <= 0 || out >= 1) return; WK = inn * (1 - out);
    const cx = cw / 2, cy = ch / 2, R = Math.hypot(cw, ch), a0 = -Math.PI / 2 + out * 6.283, a1 = -Math.PI / 2 + inn * 6.283;
    ctx.save(); ctx.fillStyle = `rgba(${OL},.6)`; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, a0, Math.max(a0 + .0001, a1)); ctx.closePath(); ctx.fill();
    // r9: вместо одинокой тонкой линии через весь кадр (читалась как артефакт) — циферблат: кольцо, 12 рисок и толстая стрелка внутри него
    const r0 = Math.min(cw, ch) * .3, vz = clamp(inn / .12) * (1 - ss(out / .5)), ah = inn < 1 ? a1 : a0;
    ctx.globalAlpha = vz; ctx.strokeStyle = `rgba(${HB},.95)`; ctx.lineWidth = 3 * dpr; ctx.beginPath(); ctx.arc(cx, cy, r0, 0, 6.283); ctx.stroke();
    for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, l = k % 3 ? .06 : .12; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r0 * (1 - l), cy + Math.sin(a) * r0 * (1 - l)); ctx.lineTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.stroke(); }
    ctx.lineWidth = 7 * dpr; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ah) * r0 * .86, cy + Math.sin(ah) * r0 * .86); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = `rgb(${SEIN})`; ctx.beginPath(); ctx.arc(cx, cy, 8 * dpr, 0, 6.283); ctx.fill(); ctx.restore();
    seamLabel(clamp((inn - .85) / .15) * (1 - ss(out / .3)), false);
  }
  function tlFlash(t, j) {   // TL-трубка мигает: вспышки, кадр выбеливается, затем остывает
    const cw = cv.width, ch = cv.height, [inn, out] = io(t, j, .1); if (inn <= 0 || out >= 1) return; WK = inn * (1 - out);
    const fl = inn < 1 ? (Math.sin(inn * 40) > 0 ? 1 : .35) * inn : 1, a = clamp(fl * (1 - out));
    ctx.save(); ctx.fillStyle = `rgba(${TL},${(a * .96).toFixed(3)})`; ctx.fillRect(0, 0, cw, ch);
    const g = ctx.createLinearGradient(0, ch * .06, 0, ch * .2); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(cw * .2, ch * .04, cw * .6, ch * .18);
    ctx.restore(); seamLabel(clamp((inn - .8) / .2) * (1 - ss(out / .3)), true);
  }
  function rolluik(t, j) {   // секционные ворота опускаются панелями, затем уезжают вверх
    const cw = cv.width, ch = cv.height, [inn, out] = io(t, j, .12); if (inn <= 0 || out >= 1) return; WK = inn * (1 - out);
    const n = 8, h = ch / n, bottom = ch * ss(inn) - out * ch;
    ctx.save();
    for (let k = 0; k < n; k++) { const y = bottom - (k + 1) * h; if (y + h < 0 || y > ch) continue;
      const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#c9cbc4'); g.addColorStop(.85, '#aeb1aa'); g.addColorStop(1, '#7d807a'); ctx.fillStyle = g; ctx.fillRect(0, y, cw, h);
      ctx.fillStyle = 'rgba(0,0,0,.08)'; for (let r = 0; r < 4; r++) ctx.fillRect(0, y + h * (.2 + r * .18), cw, 1.5 * dpr); }
    ctx.fillStyle = `rgb(${OL})`; ctx.fillRect(cw * .47, bottom - h * .55, cw * .06, h * .18);
    ctx.restore(); seamLabel(clamp((inn - .85) / .15) * (1 - ss(out / .3)), false);
  }
  const SEAMS = [kuilplanken, gaatjes, olie, klok, tlFlash, rolluik];
  const GRAIN = (() => { try { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), d = x.createImageData(128, 128);
    for (let k = 0; k < d.data.length; k += 4) { const v = Math.random() * 255 | 0; d.data[k] = d.data[k + 1] = d.data[k + 2] = v; d.data[k + 3] = 255; } x.putImageData(d, 0, 0); return ctx.createPattern(c, 'repeat'); } catch (e) { return null; } })();
  function bg() { ctx.fillStyle = OLIE; ctx.fillRect(0, 0, cv.width, cv.height); }
  const PUSH = .06;
  function draw(p) {
    const s = seg(p); bg(); WK = 0; let ZT = -1, ZJ = .5;
    if (s.hold) {
      const [fx, fy] = ANCH[s.i];
      if (s.tail != null) { const z = RM ? 0 : ss(s.tail); still(NK - 1, ZOOM[NK - 1] + PUSH + z * .08, 1, fx, fy); life(NK - 1, NK - 1, 0); }
      else { still(s.i, ZOOM[s.i] + (RM ? 0 : PUSH * ss(s.h)), 1, fx, fy); life(s.i, s.i, 0); }
    } else {
      loadClip(s.i); loadClip(s.i + 1);
      const v = vids[s.i], t = s.t, i = s.i;
      const fx = lerp(ANCH[i][0], ANCH[i + 1][0], ss(t)), fy = lerp(ANCH[i][1], ANCH[i + 1][1], ss(t));
      const sc = lerp(ZOOM[i], ZOOM[i + 1], ss(t)) + (RM ? 0 : PUSH * (1 - Math.sin(Math.PI * t) * .4) + .04 * ss(t));
      if (v && v.a > 0 && t < v.a) { still(i, sc, 1, fx, fy); }   // cutwipe2: до шва — ken-burns кадра, клип только после шва
      else if (v && v.ok && v.el && v.el.duration) {
        still(t < (v.j || .5) ? i : i + 1, sc, 1, fx, fy);
        const A = v.a, B = v.b, u = clamp((t - A) / Math.max(.001, B - A));
        if (t <= B + .001) {
          const target = u * (v.el.duration - .05);
          if (!v.el.seeking && Math.abs(v.el.currentTime - target) > 1 / 60) { try { v.el.currentTime = target; } catch (e) {} }
          if (v.el.readyState >= 2) shot(v.el, v.el.videoWidth, v.el.videoHeight, sc, fx, fy, 1);
        }
        const a0 = v.a > 0 ? 0 : 1 - ss(t / .1), a1 = ss((t - .9) / .1);
        if (a0 > 0) still(i, sc, a0, fx, fy);
        if (a1 > 0) still(i + 1, sc, a1, fx, fy);
      } else { still(i, sc, 1, fx, fy); const a = ss((t - .42) / .16); if (a > 0) still(i + 1, sc, a, fx, fy); }
      life(i, i + 1, t);
      if (v && v.wipe && !RM) { ZT = t; ZJ = v.j; ZI = i; }
    }
    { const a = s.i, b = s.hold ? s.i : s.i + 1, m = s.hold ? 0 : ss(s.t);
      const tint = (k, w) => { if (w <= .01) return; const [c, mode, amt] = GRADE[k]; ctx.save(); ctx.globalCompositeOperation = mode; ctx.fillStyle = c.replace('A', (amt * w).toFixed(3)); ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); };
      tint(a, 1 - m); if (b !== a) tint(b, m); }
    { const cw = cv.width, ch = cv.height, vg = ctx.createRadialGradient(cw * .5, ch * .48, Math.min(cw, ch) * .35, cw * .5, ch * .5, Math.max(cw, ch) * .78);
      vg.addColorStop(0, 'rgba(22,18,15,0)'); vg.addColorStop(1, 'rgba(22,18,15,.36)'); ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = vg; ctx.fillRect(0, 0, cw, ch);
      if (GRAIN && !RM) { ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = .05; ctx.fillStyle = GRAIN; const o = (TS * 997 | 0) % 128; ctx.translate(-o, -(o * 1.7 | 0) % 128); ctx.fillRect(0, 0, cw + 256, ch + 256); }
      ctx.restore(); }
    if (ZT >= 0) SEAMS[ZI % SEAMS.length](ZT, ZJ);
    if (Math.abs(WK - WK0) > .01) { if (veil) veil.style.setProperty('--wk', (1 - WK).toFixed(2)); sec.classList.toggle('wiping', WK > .35); WK0 = WK; }
    if (poster && LAST && !poster._gone) { poster._gone = 1; poster.style.opacity = 0; }
    return s;
  }
  const VPOS = [['22%', '76%'], ['78%', '26%'], ['22%', '26%'], ['78%', '76%'], ['22%', '42%'], ['78%', '40%'], ['50%', '50%']];
  let cur = -1;
  function chapter(i) {
    if (i === cur) return;
    const jump = cur < 0 || Math.abs(i - cur) > 1;
    caps.forEach((c, k) => { if (k !== i && c.classList.contains('is-on')) c.classList.remove('is-on'); c.classList.toggle('no-tr', jump); });
    const next = caps[i]; if (next) { next.classList.add('is-on'); if (cur >= 0 && D.cIn) D.cIn(next.querySelector('.cap-h')); }
    if (jump) requestAnimationFrame(() => requestAnimationFrame(() => caps.forEach(c => c.classList.remove('no-tr'))));
    if (chn) chn.textContent = String(i + 1).padStart(2, '0');
    sec.style.setProperty('--veil', i === 0 ? 1.1 : i === 6 ? .95 : .8); sec.style.setProperty('--vx', VPOS[i][0]); sec.style.setProperty('--vy', VPOS[i][1]);
    const hr = parseInt(CLOCK[i] || '8', 10) - 8;
    slots.forEach((e, k) => { e.classList.toggle('done', k < hr); e.classList.toggle('now', k === hr); });
    if (clock && CLOCK[i]) { if (jump || !window.gsap || RM) clock.textContent = CLOCK[i]; else { const tx = CLOCK[i]; gsap.killTweensOf(clock); gsap.to(clock, { duration: .6, scrambleText: { text: tx, chars: '0123456789', speed: .6 } }); } }
    D.onChapter && D.onChapter(i);
    cur = i;
  }
  const chIdx = s => s.tail != null ? NK - 1 : s.hold ? s.i : (s.t >= (vids[s.i] && vids[s.i].src ? vids[s.i].j : .5) ? s.i + 1 : s.i);   // r9: подпись главы меняется на шве клипа (j), а не на середине перехода — иначе «Onder de motorkap» висела над кадром подъёмника
  function hud(p, s) { chapter(chIdx(s)); if (hint) hint.style.opacity = p > .015 ? 0 : 1; D.onP && D.onP(p); }
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) loadClip(0); }, { rootMargin: '100% 0px' }).observe(sec);
  function progress() { const r = sec.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); }
  const QP = new URLSearchParams(location.search), FP = QP.get('fp');
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.max(0, Math.min(.1, (now - last) / 1000)); last = now;
    if (!vis || document.hidden) return;
    const p = FP != null ? +FP : progress();
    const k = RM ? 1 : 1 - Math.exp(-9 * dt), np = ps + (p - ps) * k;
    TS = now / 1000; mxs += (MX - mxs) * .06; mys += (MY - mys) * .06;
    const moving = Math.abs(np - ps) > 1e-5 || dirty;
    if (moving || (!RM && now - lastLife > 33)) { lastLife = now; ps = Math.abs(p - np) < 1e-4 ? p : np; const s = draw(ps); hud(ps, s); dirty = false; }
  }
  window.__film = { ok: () => imgs.map(im => im._ok), vids: () => vids.map(v => [v.ok, v.el ? v.el.readyState : -1]), last: () => LAST };
  requestAnimationFrame(loop);
  return { ready, get p() { return ps; } };
}
