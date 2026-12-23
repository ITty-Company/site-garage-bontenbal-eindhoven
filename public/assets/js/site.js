// Garage Bontenbal — сквозной JS. Механика (прелоадер с честным счётом, шторка страниц, ?demo=1 / ?fp / ?p / ?at, часы Europe/Amsterdam) — по образцу may-anne-eindhoven/site.js;
// своё: фирменный эффект «Gaatje» (канвас hardboard: дырочки растут волной от курсора/центра и открывают слой под ними; заголовки проявляются сквозь сетку дырочек + League Gothic wdth 75→88),
// шторка «Kuilplanken» (6 досок крышки смотровой ямы смыкаются, бирка страницы, расходятся вниз), курсор «Dopsleutel» (головка-шестигранник, поворачивается на ссылках),
// шапка «Momentsleutel» (шкала динамометрического ключа = прогресс страницы), меню-доска с бирками на крючках, конфигуратор «Zoek je gaatje» → текст для звонка (tel:/копия).
import { MK } from '/assets/vendor/motion-kit.js';
import { initFilm } from '/assets/js/film.js?v=r10';

const D = window.GB0, g = window.gsap, ST = window.ScrollTrigger;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches, MOB = matchMedia('(max-width: 760px)').matches, FINE = matchMedia('(pointer: fine)').matches;
const QP = new URLSearchParams(location.search), DEMO = QP.has('demo'), SKIP = QP.has('skip') || QP.has('fp') || QP.has('p') || QP.has('at') || DEMO;
const page = document.body.dataset.page, html = document.documentElement;
if (window.DrawSVGPlugin) g.registerPlugin(window.DrawSVGPlugin); if (window.ScrambleTextPlugin) g.registerPlugin(window.ScrambleTextPlugin);
function webglOK() { if (QP.has('nogl')) return false; try { const c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; } }
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- «Gaatje»: заголовки сквозь дырочки ----------
function gtPrep(el) { if (!el || el._gt) return; el._gt = 1; }
function gtHide(el) { if (RM || !el) return; gtPrep(el); el.classList.add('gt'); el.style.setProperty('--gr', '0px'); el.style.setProperty('--gw', '75%'); }
function gtIn(el, d = 0) {
  if (!el) return; if (RM) { el.classList.remove('gt'); return; }
  el.classList.add('gt'); g.killTweensOf(el);
  g.fromTo(el, { '--gr': '0px', '--gw': '75%' }, { '--gr': '8px', '--gw': '88%', duration: 1.15, delay: d, ease: 'power3.out', onComplete: () => el.classList.remove('gt') });
}
function gtAuto() {
  $$('[data-gt]').forEach(el => { if (el.closest('.cap') || el.closest('.b3-end')) return; if (RM) return; gtHide(el);
    const pin = el.closest('[data-horizontal]');
    ST.create({ trigger: pin ? pin : el, start: pin ? 'top 70%' : 'top 88%', once: true, onEnter: () => gtIn(el) }); });
}

// ---------- «Gaatje»: канвас hardboard ----------
function gaatje(cv) {
  const mode = cv.dataset.gaatje, col = cv.dataset.c || '#B4865A', x = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, k = 0, intro = 0, mx = -1e4, my = -1e4, dirty = true, done = false, vis = true;
  const cell = () => (MOB ? 22 : 24) * dpr;
  function size() { dpr = Math.min(devicePixelRatio || 1, 1.5); W = cv.width = Math.round(cv.clientWidth * dpr); H = cv.height = Math.round(cv.clientHeight * dpr); dirty = true; }
  size(); addEventListener('resize', size);
  if (FINE && !RM) addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mx = (e.clientX - r.left) * dpr; my = (e.clientY - r.top) * dpr; dirty = true; }, { passive: true });
  new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { rootMargin: '20% 0px' }).observe(cv);
  function draw() {
    const c = cell(), R = c * .74, ox = (W * .5) % c, oy = c / 2;
    x.clearRect(0, 0, W, H);
    if (mode === 'idle') {   // 404: доска, дырочки растут у курсора
      x.fillStyle = col; x.fillRect(0, 0, W, H); x.fillStyle = '#120d09';
      for (let yy = oy; yy < H + c; yy += c) for (let xx = ox; xx < W + c; xx += c) { const d = Math.hypot(xx - mx, yy - my) / (c * 6); const r = c * .12 + c * .3 * Math.max(0, 1 - d) * (1 + .15 * Math.sin(performance.now() / 300 + xx)); x.beginPath(); x.arc(xx, yy, r, 0, 6.283); x.fill(); }
      return;
    }
    if (k >= 1) { if (!done) { done = true; cv.style.visibility = 'hidden'; } return; }
    if (done) { done = false; cv.style.visibility = ''; }
    const cx = mode === 'enter' ? W * .5 : mode === 'load' ? 0 : W * .5, cy = mode === 'enter' ? H : mode === 'load' ? H * .5 : H * .55, maxD = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy));
    x.fillStyle = col; x.fillRect(0, 0, W, H);
    if (mode !== 'hero') { x.fillStyle = 'rgba(0,0,0,.1)'; x.fillRect(0, 0, W, H); }
    const p = new Path2D();
    let zn = null;   // hero: зона подзаголовка + кнопок — дырочки там раскрыты полностью — чистый кадр под текстом (читаемость), к концу интро (k→1) эффект сходит на нет
    if (mode === 'hero') { const cr = cv.getBoundingClientRect(), els = ['.cap:first-child .cap-p', '.cap:first-child .ctas'].map(q => cv.parentElement.querySelector(q)).filter(Boolean);
      if (els.length) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; els.forEach(el => { const r = el.getBoundingClientRect(); if (!r.width) return; x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom); });
        if (x1 > x0) zn = [(x0 - cr.left) * dpr - c * 1.2, (y0 - cr.top) * dpr - c * 1.2, (x1 - cr.left) * dpr + c * 1.2, (y1 - cr.top) * dpr + c * 1.2]; } }
    for (let yy = oy - c; yy < H + c; yy += c) for (let xx = ox - c; xx < W + c; xx += c) {
      const d = Math.hypot(xx - cx, yy - cy) / maxD, dm = Math.hypot(xx - mx, yy - my) / (c * 5);
      let r = c * .11 + R * clamp(k * 1.6 - d * .6) + (mode === 'hero' ? c * .22 * Math.max(0, 1 - dm) * (1 - k) : 0);
      if (zn) { const ddx = Math.max(zn[0] - xx, 0, xx - zn[2]), ddy = Math.max(zn[1] - yy, 0, yy - zn[3]), f = clamp(1 - Math.hypot(ddx, ddy) / (c * 5)) * (1 - k); r += (R * 1.02 - r) * f; }
      r = Math.min(r, R * 1.02); p.moveTo(xx + r, yy); p.arc(xx, yy, r, 0, 6.283);
    }
    x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; x.fill(p); x.globalCompositeOperation = 'source-over';
  }
  (function loop() { requestAnimationFrame(loop); if (!vis) return; if (mode === 'idle' ? FINE : dirty) { draw(); dirty = false; } })();
  const api = { set(v) { v = clamp(v); if (Math.abs(v - k) > .001) { k = v; dirty = true; } }, get k() { return k; }, draw: () => { dirty = true; } };
  if (RM) { api.set(1); return api; }
  if (mode === 'enter') ST.create({ trigger: cv.parentElement, start: 'top 95%', end: 'top 15%', scrub: true, onUpdate: s => api.set(s.progress) });
  if (mode === 'load') { const o = { v: 0 }; cv._go = () => g.to(o, { v: 1, duration: 2.2, ease: 'power2.inOut', delay: .6, onUpdate: () => api.set(o.v) }); }
  if (mode === 'idle') { draw(); }
  return api;
}
const GJ = new Map();
function gaatjes() { $$('canvas[data-gaatje]').forEach(cv => GJ.set(cv, gaatje(cv))); }

// ---------- прелоадер «Gereedschap ophangen» ----------
async function preloader(tasks) {
  const pl = $('[data-pl]'), num = $('[data-pl-n]'), holes = pl ? $$('.pl-board i', pl) : [];
  let seen = false; try { seen = !!sessionStorage.getItem('gb-seen'); } catch (e) {}
  if (!pl || SKIP || seen || RM) { if (pl) pl.remove(); document.body.classList.remove('is-locked'); try { sessionStorage.setItem('gb-seen', '1'); } catch (e) {} return; }
  document.body.classList.add('is-locked');
  let shown = 0, target = 0, done = false, t0 = performance.now(), skip = false;
  const sk = () => { if (performance.now() - t0 > 1000) skip = true; };
  addEventListener('wheel', sk, { passive: true }); addEventListener('touchstart', sk, { passive: true }); addEventListener('keydown', e => { if (e.code === 'Space') sk(); });
  const total = tasks.reduce((s, t) => s + t.w, 0);
  tasks.forEach(t => Promise.resolve(t.p).catch(() => {}).then(() => { target += t.w / total; }));
  Promise.all(tasks.map(t => Promise.resolve(t.p).catch(() => {}))).then(() => { done = true; });
  await new Promise(res => {
    let last = performance.now();
    (function tick(now) {
      const dt = Math.min(1 / 30, (now - last) / 1000); last = now;
      shown = Math.min(target, shown + dt * 1.6);
      if (num) num.textContent = String(Math.round(shown * 100)).padStart(2, '0');
      const n = Math.round(shown * holes.length); holes.forEach((h, i) => { h.classList.toggle('on', i < n); h.classList.toggle('hot', i === n - 1); });
      if ((done && shown >= .999) || skip || now - t0 > 9000) return res();
      requestAnimationFrame(tick);
    })(last);
  });
  try { sessionStorage.setItem('gb-seen', '1'); } catch (e) {}
  await new Promise(r => g.timeline({ onComplete: r }).to($('.pl-in', pl), { y: -30, opacity: 0, duration: .35, ease: 'power2.in' })
    .to(pl, { clipPath: 'inset(0 0 100% 0)', duration: .75, ease: 'power3.inOut' }, '-=.05'));
  pl.remove(); document.body.classList.remove('is-locked');
}

// ---------- шторка «Kuilplanken» ----------
const kp = $('[data-kp]'), planks = kp ? $$('.kp-p', kp) : [], kpTag = kp ? $('.kp-tag', kp) : null;
const pageName = href => { try { const u = new URL(href, location.href); for (let k = 0; k < D.order.length; k++) if (D.paths[D.order[k]].includes(u.pathname)) return [D.names[D.order[k]], k]; } catch (e) {} return ['Bontenbal', 0]; };
let kpOpened;
function kpLabel(nm, no) { $('[data-kp-name]').textContent = nm; $('[data-kp-no]').textContent = `${D.plank} ${String(no + 1).padStart(2, '0')}/06`; }
function kpOpen() {
  kpOpened = new Promise(res => {
    if (!html.classList.contains('kp-in') || !kp) return res();
    let nm = null; try { nm = JSON.parse(sessionStorage.getItem('gb-cur') || 'null'); sessionStorage.removeItem('gb-cur'); } catch (e) {}
    if (nm) kpLabel(nm[0], nm[1]);
    kp.classList.add('on'); g.set(planks, { xPercent: 0, yPercent: 0 }); g.set(kpTag, { '--to': 1 }); html.classList.remove('kp-in');
    if (RM) { kp.classList.remove('on'); return res(); }
    g.timeline({ delay: .12, onComplete: () => { kp.classList.remove('on'); g.set(planks, { clearProps: 'transform' }); g.set(kpTag, { '--to': 0 }); res(); } })
      .to(kpTag, { '--to': 0, duration: .25, ease: 'power2.in' })
      .to(planks, { yPercent: i => 110 + i * 70, duration: .7, ease: 'power3.in', stagger: { each: .05, from: 'end' } }, '<.05');
  });
}
function kpGo(href) {
  const [nm, no] = pageName(href); kpLabel(nm, no);
  try { sessionStorage.setItem('gb-cur', JSON.stringify([nm, no])); } catch (e) {}
  kp.classList.add('on');
  if (RM) { g.set(planks, { xPercent: 0 }); location.href = href; return; }
  g.timeline().fromTo(planks, { xPercent: i => (i % 2 ? 102 : -102), yPercent: 0 }, { xPercent: 0, duration: .55, ease: 'power3.inOut', stagger: .05 })
    .fromTo(kpTag, { '--to': 0 }, { '--to': 1, duration: .25, ease: 'back.out(2)' }, '-=.15')
    .to(planks, { y: 3, duration: .06, yoyo: true, repeat: 1 }, '<')
    .call(() => { location.href = href; }, null, '+=.12');
}
function curtainLinks() {
  $$('a[href]').forEach(a => {
    const h = a.getAttribute('href'); if (!h || h[0] === '#' || /^(https?:|tel:|mailto:|sms:)/.test(h) || a.target) return;
    a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; const u = new URL(h, location.href); if (u.pathname === location.pathname && !u.search) { closeMenu(); if (!u.hash) e.preventDefault(); return; } e.preventDefault(); closeMenu(); kpGo(h); });
  });
  addEventListener('pageshow', e => { if (e.persisted && kp) { kp.classList.remove('on'); g.set(planks, { clearProps: 'transform' }); } });
}

// ---------- курсор «Dopsleutel» ----------
function cursor() {
  const c = $('[data-cur]'); if (!c || !FINE || RM) return; document.body.classList.add('has-cur');
  const x = g.quickTo(c, 'x', { duration: .12, ease: 'power3.out' }), y = g.quickTo(c, 'y', { duration: .12, ease: 'power3.out' });
  let lx = 0, ly = 0, rot = 0;
  addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); c.classList.add('live'); rot += Math.hypot(e.clientX - lx, e.clientY - ly) * .6; lx = e.clientX; ly = e.clientY; c.style.setProperty('--cr', (rot % 360).toFixed(1) + 'deg'); }, { passive: true });
  document.addEventListener('pointerleave', () => c.classList.remove('live'));
  let st = '';
  document.addEventListener('pointerover', e => { const t = e.target;
    c.classList.toggle('dk', !!t.closest('.film,.bt,.fn,.ft,.wsk,.b3,.oc,.chr,.ah,.wb-out,.mq,.band,.pl'));
    const s = t.closest('[data-cta],.btn:not(.btn-o),.pill') ? 'cta' : t.closest('a,button,label,select,input,textarea,summary,[data-tilt],.bt-cv,.cmp') ? 'hot' : '';
    if (s === st) return; st = s; c.classList.remove('hot', 'cta'); if (s) c.classList.add(s); });
}

// ---------- шапка «Momentsleutel» + меню ----------
const DARK = '.film,.bt,.fn,.ft,.wsk,.b3,.oc,.chr,.ah,.band';
function header() {
  const hd = $('[data-hd]'), needle = $('[data-hs]'); if (!hd) return;
  const darks = () => $$(DARK);
  let lastY = scrollY;
  function upd() {
    const y = scrollY, H = document.documentElement.scrollHeight - innerHeight;
    hd.classList.toggle('scrolled', y > 30);
    const probe = 30; let dark = false; for (const s of darks()) { const r = s.getBoundingClientRect(); if (r.top <= probe && r.bottom > probe) { dark = true; break; } }
    if ($('.mm.open')) dark = false;
    hd.classList.toggle('dark', dark);
    hd.style.setProperty('--hp', clamp(y / Math.max(1, H)).toFixed(4));
    lastY = y;
  }
  header.upd = upd;
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  const b = $('[data-burger]'), mm = $('[data-mm]');
  if (b && mm) b.addEventListener('click', () => {
    const open = b.getAttribute('aria-expanded') !== 'true';
    if (open) { mm.hidden = false; requestAnimationFrame(() => mm.classList.add('open')); b.setAttribute('aria-expanded', 'true'); document.body.classList.add('mm-open'); if (MK.lenis) MK.lenis.stop(); upd(); }
    else closeMenu();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
}
function closeMenu() { const b = $('[data-burger]'), mm = $('[data-mm]'); if (!mm || !mm.classList.contains('open')) return; b.setAttribute('aria-expanded', 'false'); mm.classList.remove('open'); document.body.classList.remove('mm-open'); if (MK.lenis) MK.lenis.start(); setTimeout(() => { if (!mm.classList.contains('open')) mm.hidden = true; }, 650); header.upd && header.upd(); }

// ---------- переходы В секцию (все разные) ----------
const enter = (el, from, to, o = {}) => { if (!el || RM) return; g.fromTo(el, from, { ...to, ease: 'none', scrollTrigger: { trigger: el, start: o.start || 'top bottom', end: o.end || 'top top', scrub: true } }); };
function overlay(sec, css) { if (getComputedStyle(sec).position === 'static') sec.style.position = 'relative'; const w = document.createElement('div'); w.setAttribute('aria-hidden', 'true'); w.className = 'ov'; w.style.cssText = 'position:absolute;inset:0;z-index:6;pointer-events:none;' + (css || ''); sec.appendChild(w); return w; }
function slats(sec, color, n = 9) {   // «Lamellen»: полосы предыдущего цвета поворачиваются и исчезают по очереди
  if (RM || !sec) return; const w = overlay(sec, 'display:flex;flex-direction:column;'); for (let k = 0; k < n; k++) { const s = document.createElement('i'); s.style.cssText = `flex:1;background:${color};transform-origin:50% 0;`; w.appendChild(s); }
  g.to(w.children, { scaleY: 0, ease: 'none', stagger: .08, scrollTrigger: { trigger: sec, start: 'top 95%', end: 'top 20%', scrub: true } });
}
function rolluik(sec, color) {   // «Rolluik»: секционные ворота предыдущего цвета уезжают вверх
  if (RM || !sec) return; const w = overlay(sec, `background:${color} repeating-linear-gradient(180deg,rgba(255,255,255,.06) 0 2px,transparent 2px 12.5%);height:100vh;bottom:auto;`);
  g.fromTo(w, { yPercent: 0 }, { yPercent: -102, ease: 'none', scrollTrigger: { trigger: sec, start: 'top 90%', end: 'top 10%', scrub: true } });
}
const diag = sec => enter(sec, { clipPath: 'polygon(0 18%, 100% 0, 100% 100%, 0 100%)' }, { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)' }, { start: 'top bottom', end: 'top 30%' });
const iris = (sec, at = '50% 50%') => enter(sec, { clipPath: `circle(0% at ${at})` }, { clipPath: `circle(150% at ${at})` }, { start: 'top 98%', end: 'top 0%' });
const insetRound = sec => enter(sec, { clipPath: 'inset(16% 12% 16% 12% round 30px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)' }, { start: 'top 95%', end: 'top 5%' });
function swing(sec, sel, mult = 6) {   // бирки качаются от скорости скролла и затухают
  if (!sec || RM) return; const els = $$(sel, sec); if (!els.length) return;
  let sw = 0, t; const set = v => els.forEach((c, i) => c.style.setProperty('--sw', (v * (i % 2 ? -1 : 1) * (.8 + (i % 4) * .12)).toFixed(2) + 'deg'));
  ST.create({ trigger: sec, start: 'top bottom', end: 'bottom top', onUpdate: s => { const v = clamp(s.getVelocity() / 2400, -1, 1) * mult; sw += (v - sw) * .3; set(sw); clearTimeout(t);
    t = setTimeout(() => g.to({ v: sw }, { v: 0, duration: 1.5, ease: 'elastic.out(1,.3)', onUpdate() { sw = this.targets()[0].v; set(sw); } }), 90); } });
}
function hang(el) {   // контур рисуется, инструмент «вешается»
  if (el._h) return; el._h = 1; const o = $('.t-out', el);
  if (RM || !o) { el.classList.add('hung'); return; }
  g.fromTo(o, { drawSVG: '0%' }, { drawSVG: '100%', duration: .9, ease: 'power2.inOut', onComplete: () => el.classList.add('hung') });
}
function scrambleDigits(el) { if (!el || RM) return; const ds = $$('.ph-d', el); ds.forEach((d, i) => { const t = d.textContent; g.to(d, { duration: .8, delay: i * .05, scrambleText: { text: t, chars: '0123456789', speed: .8 } }); }); }
function footer() {
  const ft = $('[data-ft]'); if (!ft) return; const hook = $('.ft-wm .wm-hook', ft);
  if (!RM) g.from($('.ft-word', ft), { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: ft, start: 'top 90%', end: 'top 30%', scrub: true } });
  if (hook && !RM) { let a = 0; ST.create({ trigger: ft, start: 'top bottom', end: 'bottom bottom', onUpdate: s => { a = clamp(s.getVelocity() / 60, -28, 28); g.to(hook, { '--hk': a + 'deg', duration: .3, overwrite: true, onComplete: () => g.to(hook, { '--hk': '0deg', duration: 1.6, ease: 'elastic.out(1,.25)' }) }); } }); }
}
function copyBtns() {
  $$('[data-copy]').forEach(b => b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(b.dataset.copy); } catch (e) {} const sp = b.querySelector('span:not(.ph-d):not(.ph-s)'); if (sp) { const o = sp.textContent; sp.textContent = D.tx.copied; setTimeout(() => sp.textContent = o, 1600); } else { b.classList.add('ok'); b.setAttribute('aria-label', D.tx.copied); setTimeout(() => b.classList.remove('ok'), 1600); } }));
}

// ---------- главная ----------
function muur() {
  const sec = $('.mu'); if (!sec) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { hang(e.target); io.unobserve(e.target); } }), { threshold: .55 });
  $$('.tg', sec).forEach(c => io.observe(c));
  swing(sec, '.tg', 4);
}
function manifest() {
  const sec = $('[data-mf]'); if (!sec) return; diag(sec);
  const w = $$('.mf-h .w', sec), bolt = $('.mf-bolt', sec);
  if (RM) { w.forEach(x => x.classList.add('on')); return; }
  ST.create({ trigger: sec, start: 'top 70%', end: 'bottom 75%', scrub: true, onUpdate: s => { const n = s.progress * w.length * 1.15; w.forEach((x, k) => x.classList.toggle('on', k < n)); if (bolt) bolt.style.setProperty('--rot', (s.progress * 120).toFixed(1) + 'deg'); } });
}
async function idle3d() {
  const cvs = $$('[data-idle]'); if (!cvs.length) return;
  try { if (!webglOK()) throw 0; const m = await import('/assets/js/bougie3d.js?v=r10'); cvs.forEach(c => m.initIdle(c, { onVis: v => c.closest('section').classList.toggle('lit', v) })); }
  catch (e) { cvs.forEach(c => { const s = c.closest('section'); s.classList.add('no3d'); ST.create({ trigger: s, start: 'top 60%', onEnter: () => s.classList.add('lit') }); }); }
}
function teaser() { const sec = $('[data-bt]'); if (!sec) return; iris(sec, '30% 50%'); idle3d(); }
function meenemen() {
  const sec = $('[data-mn]'); if (!sec) return; slats(sec, '#231D19', 8); swing(sec, '.mn-card', 7);
  if (!RM) g.from($$('.mn-card', sec), { y: -60, rotation: -14, opacity: 0, duration: 1.1, ease: 'elastic.out(1,.45)', stagger: .1, scrollTrigger: { trigger: '.mn-row', start: 'top 85%' } });
}
function agenda() {
  const sec = $('[data-ag]'); if (!sec) return; rolluik(sec, '#B4865A');
  const tel = $('.ag-tel', sec); ST.create({ trigger: tel, start: 'top 85%', once: true, onEnter: () => scrambleDigits(tel) });
  if (!RM) g.from($$('.ag-s', sec), { opacity: 0, x: 30, stagger: .06, duration: .6, ease: 'power3.out', scrollTrigger: { trigger: '.ag-grid', start: 'top 85%' } });
}
function finale() {
  const sec = $('.fn'); if (!sec || RM) return; insetRound(sec);
  g.fromTo($('.fn-img', sec), { scale: 1.18 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top bottom', end: 'bottom top', scrub: true } });
}
async function home() {
  const fs = $('[data-film]');
  D.cIn = el => gtIn(el);
  const hero = $('.film-gj') ? GJ.get($('.film-gj')) : null;
  let introK = 0, lastP = 0;
  D.onP = p => { lastP = p; if (hero && !RM) hero.set(Math.max(introK, p / .035)); };
  const film = fs ? initFilm(fs, D) : null;
  muur(); manifest(); teaser(); meenemen(); agenda(); finale();
  await preloader([{ w: 1, p: document.fonts.ready }, { w: 3, p: film ? film.ready : null }]);
  kpOpen(); await kpOpened;
  if (hero && !RM) { const o = { v: 0 }; g.to(o, { v: .8, duration: 1.4, ease: 'power2.out', onUpdate: () => { introK = o.v; hero.set(Math.max(introK, lastP / .035)); } }); }
  if (!SKIP && !RM) { const h = $('.cap.is-on .cap-h'); gtHide(h); gtIn(h, .2); }
  afterInit();
}

// ---------- werkplaats ----------
function werk() {
  const cv = $('.wh-gj'); if (cv && cv._go) cv._go();
  const sv = $('[data-wsv]'); if (sv) { slats(sv, '#E6E7E2', 7);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { setTimeout(() => hang(e.target), (+e.target.style.getPropertyValue('--i') % 3) * 140); io.unobserve(e.target); } }), { threshold: .4 });
    $$('.ws', sv).forEach(c => RM ? hang(c) : io.observe(c)); }
  const ck = $('[data-wck]'); if (ck) { diag(ck); const items = $$('.ck-i', ck);
    if (RM) items.forEach(i => i.classList.add('on')); else ST.create({ trigger: '.wck-list', start: 'top 75%', once: true, onEnter: () => items.forEach((it, i) => setTimeout(() => it.classList.add('on'), 260 * i + 200)) }); }
  const band = $('[data-band]'); if (band) rolluik(band, '#E6E7E2');
}

// ---------- hoe het werkt ----------
function b3Fallback(sec) {
  sec.classList.add('no3d'); const tour = $('.b3-tour', sec), n = $('[data-b3-tour]', sec), nm = $('[data-b3-name]', sec), sv = $('[data-b3-svc]', sec), end = $('.b3-end', sec), panel = $('.b3-panel', sec);
  const svg = $('.b3-fsvg', sec), bps = svg ? $$('.bp', svg) : [];
  ST.create({ trigger: sec, start: 'top top', end: 'bottom bottom', onUpdate: s => { const p = s.progress, i = Math.min(6, Math.floor(clamp((p - .2) / .6) * 7)), ex = clamp((p - .1) / .15) * (1 - clamp((p - .82) / .08));
    bps.forEach((b, k) => b.style.transform = `translateY(${((k - 3) * 22 * ex).toFixed(1)}px)`);
    if (panel) panel.classList.toggle('off', p > .12 && p < .9); tour.classList.toggle('on', p > .2 && p < .82); n.textContent = `${D.part} ${String(i + 1).padStart(2, '0')}/07 · ${D.parts[i][0]}`; nm.textContent = D.steps[i][0]; sv.textContent = D.steps[i][1]; end.classList.toggle('on', p > .9); } });
}
async function hoe() {
  const sec = $('[data-b3]'); let t3 = null;
  if (sec) {
    try { if (!webglOK()) throw new Error('no gpu'); const m = await import('/assets/js/bougie3d.js?v=r10');
      const s = m.initBougie(sec, { parts: D.parts, steps: D.steps, part: D.part, onStep: n => { if (n === 6) { const h = $('.b3-end h2', sec); if (h && !h._in) { h._in = 1; gtIn(h); } } } }); t3 = s.ready; }
    catch (e) { console.info('3D fallback', e && e.message); b3Fallback(sec); }
  }
  const dy = $('[data-dy]'); if (dy) { iris(dy, '50% 0%'); const line = $('.dy-line path', dy);
    if (!RM) { if (line) g.fromTo(line, { drawSVG: '0%' }, { drawSVG: '100%', ease: 'none', scrollTrigger: { trigger: '.dy-list', start: 'top 70%', end: 'bottom 70%', scrub: true } });
      $$('.dy-win', dy).forEach(w => g.fromTo(w, { '--cr': '8%' }, { '--cr': '72%', ease: 'none', scrollTrigger: { trigger: w, start: 'top 90%', end: 'top 45%', scrub: true } })); } }
  const fq = $('[data-fqs]'); if (fq) { diag(fq); $$('.fq', fq).forEach(d => d.addEventListener('toggle', () => { if (d.open) { $$('.fq', fq).forEach(o => { if (o !== d) o.open = false; }); if (!RM) g.from($('p', d), { opacity: 0, y: -10, duration: .4 }); } })); }
  await preloader([{ w: 1, p: document.fonts.ready }, { w: 3, p: t3 }]);
  kpOpen(); await kpOpened;
  if (!SKIP && !RM) { const h = $('.b3-h'); gtHide(h); gtIn(h, .2); }
  afterInit();
}

// ---------- afspraak ----------
function afspraak() {
  const f = $('[data-ap]'); if (!f) return;
  const steps = $$('.ap-s', f), dots = $$('.ap-dots li', f), err = $('[data-ap-err]', f), back = $('[data-ap-back]', f), next = $('[data-ap-next]', f), done = $('[data-ap-done]', f);
  const wb = $('[data-wb]'), out = $('[data-wb-out]'), say = $('[data-wb-say]');
  const board = $('[data-wb-board]'), card = $('.wb-card');
  if (board && !RM) { board.classList.add('pre'); new IntersectionObserver((en, ob) => { if (!en[0].isIntersecting) return; ob.disconnect(); requestAnimationFrame(() => { board.classList.add('in'); board.classList.remove('pre'); }); }, { threshold: .25 }).observe(board); }
  let swingT = 0; const swing = () => { if (RM || !card || board.classList.contains('pre')) return; clearTimeout(swingT); swingT = setTimeout(() => { card.classList.remove('swing'); void card.offsetWidth; card.classList.add('swing'); }, 60); };
  const W = { when: $('[data-wb-when]'), what: $('[data-wb-what]'), car: $('[data-wb-car]'), who: $('[data-wb-who]') };
  let cur = 0;
  const w0 = QP.get('w'), d0 = QP.get('d');
  if (w0) { const r = f.querySelector(`input[name=w][value="${CSS.escape(w0)}"]`); if (r) r.checked = true; }
  if (d0) { const r = f.querySelector(`input[name=d][value="${CSS.escape(d0)}"]`); if (r) r.checked = true; }
  const val = () => { const fd = new FormData(f); return { w: fd.get('w'), d: fd.get('d'), x: fd.getAll('x'), m: (fd.get('m') || '').trim(), k: (fd.get('k') || '').trim().toUpperCase(), c: (fd.get('c') || '').trim(), n: (fd.get('n') || '').trim(), p: (fd.get('p') || '').trim() }; };
  const join = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + D.tx.a_and + a[a.length - 1];
  function ticket() {
    const v = val(), set = (el, s) => { s = s || D.tx.a_empty; if (el.textContent !== s) { el.textContent = s; el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); swing(); } };
    set(W.when, [v.w && v.w !== 'any' ? D.when[v.w] : '', v.d && v.d !== 'any' ? D.dpart[v.d] : ''].filter(Boolean).join(' · '));
    set(W.what, join(v.x.map(k => D.what[k])) || (v.m ? v.m.slice(0, 40) + (v.m.length > 40 ? '…' : '') : ''));
    set(W.car, [v.k, v.c].filter(Boolean).join(' · '));
    set(W.who, [v.n, v.p].filter(Boolean).join(' · '));
  }
  function text() {
    const v = val(), L = [];
    L.push(D.tx.a_say_hi.replace('{n}', v.n));
    const wp = [v.w && v.w !== 'any' ? D.when[v.w] : '', v.d && v.d !== 'any' ? D.dpart[v.d] : ''].filter(Boolean).map(x => x.toLowerCase());   // «Maakt niet uit» / niet gekozen → niet in de tekst
    L.push(wp.length ? D.tx.a_say_when.replace('{w}', wp.join(', ')) : D.tx.a_say_gap);
    const xs = v.x.map(k => D.what[k].toLowerCase()); if (xs.length) L.push(D.tx.a_say_what.replace('{x}', join(xs)));
    if (v.m) L.push(D.tx.a_say_more.replace('{m}', v.m));
    const car = [v.c, v.k].filter(Boolean).join(', '); if (car) L.push(D.tx.a_say_car.replace('{c}', car));
    if (v.p) L.push(D.tx.a_say_tel.replace('{t}', v.p));
    return L.join('\n');
  }
  function check(i) {
    const v = val();
    if (i === 0 && !v.w) return D.tx.a_err_when;
    if (i === 1 && !v.x.length && !v.m) return D.tx.a_err_what;
    if (i === 3 && !v.n) return D.tx.a_err_name;
    return '';
  }
  function show(i) {
    cur = i; steps.forEach((s, k) => s.classList.toggle('on', k === i)); dots.forEach((d, k) => { d.classList.toggle('on', k === i); d.classList.toggle('done', k < i); });
    back.hidden = i === 0; next.hidden = i === steps.length - 1; done.hidden = i !== steps.length - 1; err.textContent = '';
    const first = steps[i].querySelector('input,textarea'); if (first && cur > 0) first.focus({ preventScroll: true });
  }
  next.addEventListener('click', () => { const e = check(cur); if (e) { err.textContent = e; if (!RM) g.fromTo(steps[cur], { x: -8 }, { x: 0, duration: .4, ease: 'elastic.out(1,.3)' }); return; } show(cur + 1); });
  back.addEventListener('click', () => show(Math.max(0, cur - 1)));
  f.addEventListener('input', ticket); f.addEventListener('change', ticket);
  f.addEventListener('submit', e => { e.preventDefault(); for (let k = 0; k < steps.length; k++) { const m = check(k); if (m) { show(k); err.textContent = m; return; } }
    say.textContent = text(); out.hidden = false; wb.classList.add('done'); if (board && !RM) { board.classList.remove('open'); void board.offsetWidth; board.classList.add('open'); } if (!RM) g.from(out, { y: 20, opacity: 0, duration: .5 }); out.querySelector('.btn').focus({ preventScroll: true });
    if (MOB) out.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }); });
  $('[data-wb-copy]').addEventListener('click', async e => { try { await navigator.clipboard.writeText(say.textContent); } catch (x) {} const sp = e.currentTarget.querySelector('span'), o = sp.textContent; sp.textContent = D.tx.copied; setTimeout(() => sp.textContent = o, 1600); });
  $('[data-wb-restart]').addEventListener('click', () => { f.reset(); out.hidden = true; wb.classList.remove('done'); ticket(); show(0); });
  ticket(); show(0);
  const ah = $('[data-ah]'); if (ah && !RM) g.from($$('.ah-card', ah), { rotation: -14, y: -26, opacity: 0, transformOrigin: '28px -18px', duration: 1.1, ease: 'back.out(1.6)', stagger: .18, scrollTrigger: { trigger: ah, start: 'top 70%', once: true } });
  if (ah) { iris(ah, '50% 100%'); const line = $('.ah-line path', ah); if (line && !RM) g.fromTo(line, { drawSVG: '0%' }, { drawSVG: '100%', ease: 'none', scrollTrigger: { trigger: ah, start: 'top 80%', end: 'center 60%', scrub: true } }); }
}

// ---------- over ons ----------
function over() {
  const oh = $('.oh-img'); if (oh && !RM) g.fromTo(oh, { '--door': 1 }, { '--door': 0, duration: 1.6, delay: .6, ease: 'power3.inOut' }); else if (oh) oh.style.setProperty('--door', 0);
  const cmp = $('[data-cmp]'); if (cmp) { const h = $('.cmp-h', cmp); let on = false;
    const set = v => { v = clamp(v, 0, 100); cmp.style.setProperty('--x', v + '%'); h.setAttribute('aria-valuenow', Math.round(v)); };
    const at = e => { const r = cmp.getBoundingClientRect(); set((e.clientX - r.left) / r.width * 100); };
    cmp.addEventListener('pointerdown', e => { on = true; cmp.setPointerCapture(e.pointerId); at(e); }); cmp.addEventListener('pointermove', e => { if (on) at(e); }); cmp.addEventListener('pointerup', () => { on = false; });
    h.addEventListener('keydown', e => { const v = parseFloat(cmp.style.getPropertyValue('--x')) || 50; if (e.key === 'ArrowLeft') { set(v - 5); e.preventDefault(); } if (e.key === 'ArrowRight') { set(v + 5); e.preventDefault(); } });
    if (!RM) ST.create({ trigger: cmp, start: 'top 75%', once: true, onEnter: () => { const o = { v: 85 }; g.to(o, { v: 50, duration: 1.6, ease: 'elastic.out(1,.5)', onUpdate: () => set(o.v) }); } });
    rolluik($('[data-oc]'), '#E6E7E2'); }
  const ov = $('[data-ov]'); if (ov) { const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { setTimeout(() => hang(e.target), +e.target.style.getPropertyValue('--i') * 220); io2.unobserve(e.target); } }), { threshold: .35 }); $$('.ws', ov).forEach(c => RM ? hang(c) : io2.observe(c)); }
  const ot = $('[data-ot]'); if (ot) { enter(ot, { clipPath: 'polygon(0px 110px, 100% 0px, 100% 100%, 0px 100%)' }, { clipPath: 'polygon(0px 0px, 100% 0px, 100% 100%, 0px 100%)' }, { start: 'top bottom', end: 'top 40%' }); if (!RM) { g.from('.ot-num', { yPercent: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.ot-wall', start: 'top 88%' } }); g.from($$('.ot-holes i, .ot-score p, .ot-a', ot), { y: 20, opacity: 0, stagger: .08, duration: .7, scrollTrigger: { trigger: '.ot-wall', start: 'top 85%' } }); g.from($$('.ot-card', ot), { y: -40, rotation: i => (i % 2 ? 9 : -9), transformOrigin: '50% -10px', opacity: 0, stagger: .14, duration: 1.3, ease: 'elastic.out(1, .45)', scrollTrigger: { trigger: '.ot-facts', start: 'top 85%' } }); } }
  const og = $('.og'); if (og) diag(og);
}

// ---------- contact ----------
function contact() {
  const tel = $('.ci-tel'); if (tel) setTimeout(() => scrambleDigits(tel), 600);
  const chr = $('[data-chr]'); if (chr) { slats(chr, '#E6E7E2', 6);
    let hh = 0, mm = 0; try { const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date()); hh = +p.find(x => x.type === 'hour').value; mm = +p.find(x => x.type === 'minute').value; } catch (e) {}
    const H = (hh % 12) * 30 + mm * .5, M = mm * 6, dial = $('.chr-dial svg', chr);
    if (RM) { dial.style.setProperty('--hh', H + 'deg'); dial.style.setProperty('--mh', M + 'deg'); }
    else g.fromTo(dial, { '--hh': (H - 360) + 'deg', '--mh': (M - 720) + 'deg' }, { '--hh': H + 'deg', '--mh': M + 'deg', ease: 'none', scrollTrigger: { trigger: chr, start: 'top 90%', end: 'center 55%', scrub: true } }); }
}
async function innerPage(fn) { fn && fn(); await preloader([{ w: 1, p: document.fonts.ready }]); kpOpen(); await kpOpened; afterInit(); }
async function e404() { await preloader([{ w: 1, p: document.fonts.ready }]); kpOpen(); await kpOpened; afterInit(); }

// ---------- общее ----------
function afterInit() {
  gtAuto(); footer(); copyBtns();
  ST.sort && ST.sort(); ST.refresh(); header.upd && header.upd();
  const go = y => { if (MK.lenis) MK.lenis.resize(); scrollTo(0, y); if (MK.lenis) MK.lenis.scrollTo(y, { immediate: true, force: true }); };
  const jump = (sec, f) => { if (!sec) return; go(sec.getBoundingClientRect().top + scrollY + f * (sec.offsetHeight - innerHeight)); };
  if (QP.has('fp')) jump($('[data-film]'), +QP.get('fp')); else if (QP.has('p')) jump($('[data-b3]'), +QP.get('p'));
  else if (QP.has('at')) { const el = $(QP.get('at')); if (el) { const stt = ST.getAll().find(s => s.pin && (s.trigger === el || el.contains(s.trigger))); go(stt ? stt.start + (+QP.get('f') || 0) * (stt.end - stt.start) : el.getBoundingClientRect().top + scrollY - 60); } }
  else if (location.hash) { const t = $(location.hash); if (t) setTimeout(() => go(t.getBoundingClientRect().top + scrollY - 70), 60); }
  if (DEMO) setTimeout(demo, (+QP.get('wait') || .6) * 1000);
}
function demo() {   // детерминированный прогон: прокрутка от часов (фильм и 3D медленнее), window.__demo.t наружу
  const total = (+QP.get('len') || 40) * 1000, H = () => document.documentElement.scrollHeight - innerHeight, t0 = performance.now();
  // r10: монотонный кубический сплайн (Fritsch–Carlson) без остановок на узлах; короткий старт (~1 с, к 3 с уже глава 2 фильма), фильм 0–.46, лента/мастерская, затем долгая пауза на 3D «De Bougie» (.755–.79 за 6 с), хвост
  const P = [[0, 0], [.015, .005], [.06, .066], [.45, .46], [.66, .70], [.70, .752], [.86, .79], [1, 1]], n = P.length, d = [], m = [];
  for (let k = 0; k < n - 1; k++) d[k] = (P[k + 1][1] - P[k][1]) / (P[k + 1][0] - P[k][0]);
  m[0] = 0; m[n - 1] = d[n - 2]; for (let k = 1; k < n - 1; k++) m[k] = d[k - 1] * d[k] <= 0 ? 0 : 3 * (P[k + 1][0] - P[k - 1][0]) / ((2 * P[k + 1][0] - P[k][0] - P[k - 1][0]) / d[k - 1] + (P[k + 1][0] - 2 * P[k - 1][0] + P[k][0]) / d[k]);
  const map = t => { for (let k = 1; k < n; k++) if (t <= P[k][0]) { const h = P[k][0] - P[k - 1][0], u = (t - P[k - 1][0]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * P[k - 1][1] + (u3 - 2 * u2 + u) * h * m[k - 1] + (-2 * u3 + 3 * u2) * P[k][1] + (u3 - u2) * h * m[k]; } return 1; };
  window.__demo = { t: 0, done: false, map };
  (function step(now) { const t = clamp((now - t0) / total); window.__demo.t = t; const y = H() * map(t); if (MK.lenis) MK.lenis.scrollTo(y, { immediate: true }); else scrollTo(0, y); if (t < 1) requestAnimationFrame(step); else window.__demo.done = true; })(t0);
}
function start() {
  MK.init();
  header(); curtainLinks(); cursor(); gaatjes();
  ({ home, werk: () => innerPage(werk), hoe, afspraak: () => innerPage(afspraak), over: () => innerPage(over), contact: () => innerPage(contact) }[page] || e404)();
  addEventListener('load', () => ST.refresh());
}
start();
// фирменное микродвижение: всё, что висит на крючках доски (бирки услуг, карточки), качается от скорости прокрутки — пружина
(function swing() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const els = [...document.querySelectorAll('.ws-tag, .ot-card')]; if (!els.length) return;
  const st = els.map((el, i) => ({ el, a: 0, v: 0, k: .9 + (i % 3) * .18, vis: false }));
  const io = new IntersectionObserver(es => es.forEach(e => { const o = st.find(q => q.el === e.target); if (o) o.vis = e.isIntersecting; })); st.forEach(o => io.observe(o.el));
  let lastY = scrollY, vel = 0;
  (function tick() {
    const y = scrollY, dv = y - lastY; lastY = y; vel += (dv - vel) * .25;
    const f = Math.max(-7, Math.min(7, vel * .35));
    for (const o of st) { if (!o.vis && Math.abs(o.a) < .01) continue; o.v += (f * o.k - o.a) * .06; o.v *= .9; o.a += o.v; o.el.style.setProperty('--sw', o.a.toFixed(2) + 'deg'); }
    requestAnimationFrame(tick);
  })();
})();
