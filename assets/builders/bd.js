/* ── OAOFrame: what part of the lesson is on the student's screen, even inside Canvas (10 Nov 2026) ──
   Canvas can show a lesson in one tall iframe: the CANVAS page scrolls, not the lesson, so position:fixed lands at the
   bottom of the lesson and scroll events never fire. Strips of invisible markers down the page + IntersectionObserver
   (which measures against the real browser window, cross-origin too) tell us which band of the lesson is visible.
   OAOFrame.tall() is true in that case; OAOFrame.vis() = {top, bottom} of the visible band in page coordinates;
   OAOFrame.on(fn) calls fn whenever it changes. Outside a tall frame: {top: scrollY, bottom: scrollY + innerHeight}. */
window.OAOFrame = window.OAOFrame || (function () {
  var subs = [], tall = false, box = null, io = null, rects = {}, V = null, STRIP = 80, t = 0;
  function isTall() { try { if (window.top === window.self) return false; } catch (e) {} return document.documentElement.scrollHeight <= innerHeight + 8; }
  function fire() { subs.forEach(function (f) { try { f(vis()); } catch (e) {} }); }
  function vis() { return tall && V ? V : { top: window.scrollY, bottom: window.scrollY + innerHeight }; }
  function calc() { var top = 1e9, bot = -1; for (var k in rects) { var r = rects[k]; if (r) { top = Math.min(top, r[0]); bot = Math.max(bot, r[1]); } } V = bot < 0 ? null : { top: top, bottom: bot }; fire(); }
  function setup() {
    if (io) { io.disconnect(); io = null; } if (box) { box.remove(); box = null; } rects = {};   /* measure without our own markers */
    var was = tall; tall = isTall(); document.documentElement.classList.toggle('oao-tall', tall);
    if (!tall || !('IntersectionObserver' in window)) { if (was !== tall) fire(); return; }
    var H = Math.max(document.body.scrollHeight, innerHeight) - 2, n = Math.ceil(H / STRIP), th = [0, .25, .5, .75, 1];
    box = document.createElement('div'); box.setAttribute('aria-hidden', 'true');
    box.style.cssText = 'position:absolute;left:0;top:0;width:1px;height:' + H + 'px;pointer-events:none;visibility:hidden;z-index:-1';
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { var i = e.target._i, y0 = i * STRIP; rects[i] = e.isIntersecting ? [y0 + (e.intersectionRect.top - e.boundingClientRect.top), y0 + (e.intersectionRect.bottom - e.boundingClientRect.top)] : null; });
      calc();
    }, { threshold: th });
    for (var i = 0; i < n; i++) { var s = document.createElement('div'); s._i = i; s.style.cssText = 'position:absolute;left:0;width:1px;top:' + (i * STRIP) + 'px;height:' + Math.min(STRIP, H - i * STRIP) + 'px'; box.appendChild(s); io.observe(s); }
    document.body.appendChild(box);
    if (was !== tall) fire();
  }
  function later() { clearTimeout(t); t = setTimeout(setup, 250); }
  addEventListener('resize', later); addEventListener('load', later);
  if (window.ResizeObserver) { try { new ResizeObserver(later).observe(document.documentElement); } catch (e) {} }
  if (document.readyState !== 'loading') later(); else document.addEventListener('DOMContentLoaded', later);
  addEventListener('scroll', fire, { passive: true });
  return { tall: function () { return tall; }, vis: vis, on: function (f) { subs.push(f); } };
})();

/* OAO Grade 5 Math · Master Builders layer engine (bd-) · draft v0.1 (Nov 2026)
   - hero dust, museum lightbox
   - builder's window: camera moves across real public-domain art, hotspots, close-up cards, measure tags,
     a saved prediction, written "Your job" (no go button: Job 1 sits on another tab)
   - surveyor's zoom: a number line from one meter down to thousandths, ten equal parts at every level
   - thousandths block: one hundredth opens into ten thousandths
   - build site: the unit's building, stage by stage (shared drawing for the reel)
   Saving: localStorage (this device). */
(function () {
  'use strict';
  var CFG = window.BD_CFG || {}, KEY = CFG.key || 'g5bd-5-09-01';
  var ST = {}; try { ST = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) {} }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  /* lesson configs write curly quotes and dashes as HTML entities (&#8217;); text set with textContent would show them raw
     (Porter, 1 Dec 2026: "Galileo checks the day&#8217;s measures"). Decode every string in a config once, at the door. */
  var DECT = document.createElement('textarea');
  function dec(s) { if (typeof s !== 'string' || s.indexOf('&') < 0 || /^data:/.test(s)) return s; DECT.innerHTML = s; return DECT.value; }
  function decAll(o) { if (typeof o === 'string') return dec(o); if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) o[i] = decAll(o[i]); return o; }
    if (o && typeof o === 'object' && Object.getPrototypeOf(o) === Object.prototype) for (var k in o) if (typeof o[k] !== 'function') o[k] = decAll(o[k]); return o; }
  function NS(t, a, p) { var e = document.createElementNS('http://www.w3.org/2000/svg', t); for (var k in a) { if (k === 'text') e.textContent = a[k]; else e.setAttribute(k, a[k]); } if (p) p.appendChild(e); return e; }
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function tween(ms, fn, done) { if (reduced) { fn(1); done && done(); return; } var t0 = performance.now(); (function f(now) { var t = Math.min(1, (now - t0) / ms); fn(ease(t)); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0); }

  /* ── Hemiunu (an illustration; no public-domain portrait of him exists) ── */
  var HEMI = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustration of Hemiunu">' +
    '<rect width="100" height="100" fill="#e9cf96"/><circle cx="50" cy="50" r="46" fill="#f3dfae"/>' +
    '<path d="M18 100c2-20 14-30 32-31s30 11 32 31z" fill="#f7f2e6"/>' +          // linen
    '<path d="M24 92c4-12 14-18 26-18s22 6 26 18" fill="none" stroke="#1f3f8f" stroke-width="5"/>' +   // collar bands
    '<path d="M27 97c4-10 12-15 23-15s19 5 23 15" fill="none" stroke="#c9a35a" stroke-width="4"/>' +
    '<path d="M30 101c3-7 10-11 20-11s17 4 20 11" fill="none" stroke="#2e7d6b" stroke-width="4"/>' +
    '<path d="M42 60h17v14H42z" fill="#a8562f"/>' +                                 // neck
    '<path d="M36 40c0-14 8-22 19-22 9 0 15 6 16 15l4 6-4 2c1 9-3 18-11 21-6 2-12 0-16-4-5-4-8-11-8-18z" fill="#b5653a"/>' + // face (profile right)
    '<path d="M33 46c-3-19 7-31 22-31 11 0 18 6 20 14-8-4-17-4-26 0l-6 22c-4-1-8-2-10-5z" fill="#1d1a16"/>' + // short wig
    '<ellipse cx="63" cy="37" rx="3.4" ry="2" fill="#fff"/><circle cx="64" cy="37" r="1.5" fill="#1d1a16"/>' +
    '<path d="M58 33q5-3 10 0" stroke="#1d1a16" stroke-width="1.6" fill="none"/><path d="M66 37h7" stroke="#1d1a16" stroke-width="1.3"/>' +
    '<path d="M64 52q4 2 7 0" stroke="#6d2f17" stroke-width="1.6" fill="none"/>' +
    '<circle cx="46" cy="44" r="4" fill="#a8562f"/>' +
    '<rect x="76" y="46" width="5" height="54" rx="2" fill="#7a5a2a"/><rect x="74.5" y="52" width="8" height="3" fill="#c9a35a"/><rect x="74.5" y="62" width="8" height="3" fill="#c9a35a"/><rect x="74.5" y="72" width="8" height="3" fill="#c9a35a"/>' + // cubit rod
    '</svg>';

  /* ── Vespasian (an illustration; the real portrait bust is in the museum section) ── */
  var VESP = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustration of Vespasian">' +
    '<rect width="100" height="100" fill="#d8c3a5"/><circle cx="50" cy="50" r="46" fill="#e8dcc6"/>' +
    '<path d="M16 100c3-21 15-31 34-32s31 11 34 32z" fill="#f6f1e6"/>' +
    '<path d="M22 100c6-14 17-21 28-21s22 7 28 21" fill="none" stroke="#8c2b2b" stroke-width="6"/>' +
    '<path d="M43 60h16v15H43z" fill="#c08a5e"/>' +
    '<path d="M35 41c0-15 8-24 20-24 10 0 16 7 17 16l3 6-4 2c1 10-4 19-12 22-7 2-13 0-17-5-5-5-7-11-7-17z" fill="#d09a6e"/>' +
    '<path d="M34 34c1-13 9-20 21-20 10 0 17 5 19 13-7-5-16-6-25-3-7 2-12 6-15 10z" fill="#9c9389"/>' +
    '<ellipse cx="62" cy="38" rx="3.3" ry="2" fill="#fff"/><circle cx="63" cy="38" r="1.5" fill="#2b2620"/>' +
    '<path d="M57 33q5-2 10 1" stroke="#2b2620" stroke-width="1.7" fill="none"/>' +
    '<path d="M63 53q4 1 7-1" stroke="#8a4a2a" stroke-width="1.8" fill="none"/>' +
    '<path d="M40 48q3 3 7 2" stroke="#a8713f" stroke-width="1.2" fill="none"/>' +
    '<rect x="72" y="58" width="19" height="25" rx="2" fill="#c8a86a" stroke="#7a5a2a" stroke-width="2"/>' +
    '<path d="M76 65h11M76 70h11M76 75h7" stroke="#6b5120" stroke-width="1.4"/>' +
    '</svg>';

  var GALI = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustration of Galileo">' +
    '<rect width="100" height="100" fill="#cdd6e4"/><circle cx="50" cy="50" r="46" fill="#e4e9f1"/>' +
    '<path d="M16 100c3-21 15-31 34-32s31 11 34 32z" fill="#1d1d24"/>' +
    '<path d="M38 72h24l-4 8H42z" fill="#f4f1ea"/>' +
    '<path d="M43 60h14v13H43z" fill="#d9a77c"/>' +
    '<ellipse cx="50" cy="44" rx="15" ry="18" fill="#e3b48a"/>' +
    '<path d="M35 40c0-14 7-21 15-21s15 7 15 21c-3-7-8-10-15-10s-12 3-15 10z" fill="#8a4a24"/>' +
    '<path d="M37 50c2 12 7 18 13 18s11-6 13-18c-3 5-7 7-13 7s-10-2-13-7z" fill="#9a5628"/>' +
    '<circle cx="44" cy="44" r="1.8" fill="#3a2414"/><circle cx="56" cy="44" r="1.8" fill="#3a2414"/>' +
    '<path d="M72 78a16 16 0 0 1 16-16v16z" fill="#c9a24a" stroke="#7a5a12" stroke-width="1.5"/><path d="M72 78l14-12" stroke="#7a5a12" stroke-width="1"/>' +
    '</svg>';

  var MICH = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustration of Michelangelo">' +
    '<rect width="100" height="100" fill="#d9cdb4"/><circle cx="50" cy="50" r="46" fill="#ebe2cf"/>' +
    '<path d="M16 100c3-21 15-31 34-32s31 11 34 32z" fill="#7a5a3a"/>' +
    '<path d="M30 84l6-6M66 80l4 4" stroke="#2f55b4" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M43 60h14v13H43z" fill="#c99a70"/>' +
    '<ellipse cx="50" cy="44" rx="15" ry="18" fill="#d8a77c"/>' +
    '<path d="M34 42c-2-15 6-23 16-23s18 8 16 23c-2-6-4-9-6-10-3 3-7 3-10 1-3 2-7 2-10-1-2 1-4 4-6 10z" fill="#1f1a17"/>' +
    '<circle cx="36" cy="30" r="4" fill="#1f1a17"/><circle cx="64" cy="30" r="4" fill="#1f1a17"/><circle cx="50" cy="22" r="4" fill="#1f1a17"/>' +
    '<path d="M37 52c2 10 6 18 9 19l4-5 4 5c3-1 7-9 9-19-3 4-7 6-13 6s-10-2-13-6z" fill="#2a211c"/>' +
    '<path d="M48 44l-2 6h5" fill="none" stroke="#8a5a3a" stroke-width="1.6"/>' +
    '<path d="M40 39h7M53 39h7" stroke="#1f1a17" stroke-width="2.4"/>' +
    '<circle cx="44" cy="43" r="1.8" fill="#2a1a10"/><circle cx="56" cy="43" r="1.8" fill="#2a1a10"/>' +
    '<path d="M74 92l12-26" stroke="#7a4b1b" stroke-width="4" stroke-linecap="round"/><path d="M84 70l4-8 2 1-3 9z" fill="#2f55b4"/>' +
    '</svg>';

  var ICT = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustration of Ictinus">' +
    '<rect width="100" height="100" fill="#cfdbe6"/><circle cx="50" cy="50" r="46" fill="#eef2f4"/>' +
    '<path d="M16 100c3-21 15-31 34-32s31 11 34 32z" fill="#f1ece0"/><path d="M30 74c8 10 20 26 26 26l14-28" fill="none" stroke="#2f55b4" stroke-width="5"/>' +
    '<path d="M43 60h14v13H43z" fill="#c99a70"/>' +
    '<ellipse cx="50" cy="44" rx="15" ry="18" fill="#d8a77c"/>' +
    '<path d="M34 40c-1-14 7-21 16-21s17 7 16 21c-3-6-9-9-16-9s-13 3-16 9z" fill="#4a3424"/>' +
    '<circle cx="37" cy="27" r="4" fill="#4a3424"/><circle cx="46" cy="22" r="4" fill="#4a3424"/><circle cx="55" cy="22" r="4" fill="#4a3424"/><circle cx="63" cy="27" r="4" fill="#4a3424"/>' +
    '<path d="M36 50c2 11 7 18 14 18s12-7 14-18c-3 5-8 7-14 7s-11-2-14-7z" fill="#5a4030"/>' +
    '<path d="M48 44l-2 6h5" fill="none" stroke="#8a5a3a" stroke-width="1.6"/>' +
    '<path d="M40 39h7M53 39h7" stroke="#4a3424" stroke-width="2.2"/>' +
    '<circle cx="44" cy="43" r="1.8" fill="#2a1a10"/><circle cx="56" cy="43" r="1.8" fill="#2a1a10"/>' +
    '<path d="M76 96V58" stroke="#7a4b1b" stroke-width="4" stroke-linecap="round"/><path d="M72 62h8M72 70h8M72 78h8M72 86h8" stroke="#f2e6c8" stroke-width="1.6"/>' +
    '</svg>';

  var QJG = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A wall brick">' +      // no picture of a person: Porter's pictures load first
    '<rect width="100" height="100" fill="#e9e1cf"/><path d="M18 58 L58 46 L84 54 L44 68Z" fill="#b8b8b0" stroke="#5f5f58" stroke-width="2"/><path d="M18 58 V72 L44 82 V68Z" fill="#9a9a92" stroke="#5f5f58" stroke-width="2"/><path d="M44 68 V82 L84 68 V54Z" fill="#85857e" stroke="#5f5f58" stroke-width="2"/>' +
    '</svg>';

  var SIN = '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A marble tile">' +      // no picture of a person: Porter's pictures load first
    '<rect width="100" height="100" fill="#e9e1cf"/><path d="M22 60 L52 46 L82 58 L52 74Z" fill="#f4f1ea" stroke="#8f887a" stroke-width="2"/><path d="M22 60 V68 L52 82 V74Z" fill="#d8d2c4" stroke="#8f887a" stroke-width="2"/><path d="M52 74 V82 L82 66 V58Z" fill="#c9c2b2" stroke="#8f887a" stroke-width="2"/><path d="M36 58 Q50 56 60 62 M44 52 Q56 54 70 56" stroke="#b9b2a3" stroke-width="1.4" fill="none"/>' +
    '</svg>';

  /* ── the guide, by unit ─────────────────────────── */
  var GUIDES = {
    9: { name: 'Hemiunu', role: 'Master builder', fallback: HEMI,
         guideAlt: 'Hemiunu, the master builder, holding his measuring rod',
         askAria: 'Ask Hemiunu for help', cardAria: 'Hemiunu’s help' },
    10: { name: 'Vespasian', role: 'Emperor and master builder', fallback: VESP,
         guideAlt: 'Vespasian, the emperor who began the Colosseum, holding his tally tablet',
         askAria: 'Ask Vespasian for help', cardAria: 'Vespasian’s help' },
    11: { name: 'Galileo', role: 'Mathematician', fallback: GALI,
         guideAlt: 'Galileo, the young mathematician of Pisa, holding a brass quadrant for measuring angles',
         askAria: 'Ask Galileo for help', cardAria: 'Galileo’s help' },
    12: { name: 'Michelangelo', role: 'Painter of the ceiling', fallback: MICH,
         guideAlt: 'Michelangelo, the painter of the Sistine Chapel ceiling, in a plaster-flecked work tunic',
         askAria: 'Ask Michelangelo for help', cardAria: 'Michelangelo’s help' },
    13: { name: 'Ictinus', role: 'Architect of the Parthenon', fallback: ICT,
         guideAlt: 'Ictinus, the architect of the Parthenon, in a white tunic with a measuring rod (an illustration: no picture of him survives)',
         askAria: 'Ask Ictinus for help', cardAria: 'Ictinus’s help' },
    14: { name: 'Qi Jiguang', role: 'General of the Great Wall', fallback: QJG,
         guideAlt: 'Qi Jiguang, the Ming general who rebuilt the Great Wall near Beijing, in a red robe and shoulder armor (an illustration)',
         askAria: 'Ask Qi Jiguang for help', cardAria: 'Qi Jiguang’s help' },
    15: { name: 'Sinan', role: 'Chief architect', fallback: SIN,
         guideAlt: 'Mimar Sinan, the chief architect of the Süleymaniye Mosque, in a white turban and a blue fur-trimmed robe (an illustration: no portrait of him from life survives)',
         askAria: 'Ask Sinan for help', cardAria: 'Sinan’s help' }
  };
  function G() { return GUIDES[CFG.unit || 9] || GUIDES[9]; }

  function IMGS() { return window.BD_IMG || {}; }
  function face(alt) { var I = IMGS(); return I.face ? '<img src="' + I.face + '" alt="' + (alt || '') + '" style="width:100%;height:100%;object-fit:cover;object-position:50% 12%">' : G().fallback; }
  /* ── hero dust + stones ─────────────────────────── */
  function heroDust() {
    var c = $('.bd-hero .dust'); if (!c || reduced) return;
    var cv = el('canvas'); cv.style.width = '100%'; cv.style.height = '100%'; c.appendChild(cv);
    var g = cv.getContext('2d'), P = [], W, H;
    function rs() { W = cv.width = c.clientWidth; H = cv.height = c.clientHeight; } rs(); addEventListener('resize', rs);
    for (var i = 0; i < 70; i++) P.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .4, v: Math.random() * .00035 + .0001, a: Math.random() * .5 + .2 });
    var on = true; document.addEventListener('visibilitychange', function () { on = !document.hidden; if (on) requestAnimationFrame(f); });
    function f() { if (!on) return; g.clearRect(0, 0, W, H); P.forEach(function (p) { p.x += p.v; p.y += Math.sin(p.x * 30) * .0004; if (p.x > 1) p.x = 0; g.fillStyle = 'rgba(255,226,170,' + p.a + ')'; g.beginPath(); g.arc(p.x * W, p.y * H, p.r, 0, 6.3); g.fill(); }); requestAnimationFrame(f); }
    requestAnimationFrame(f);
  }

  /* ── lightbox for museum art ─────────────────────── */
  function lightbox() {
    var lb = el('div', 'bd-lightbox', '<div><img alt=""><p></p></div>'); document.body.appendChild(lb);
    lb.addEventListener('click', function () { lb.classList.remove('on'); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.classList.remove('on'); });
    $$('[data-zoom]').forEach(function (im) {
      im.tabIndex = 0;
      function open() { if (tallFrame() && VIS) { var V = view(); lb.style.cssText = 'position:absolute;left:0;right:0;bottom:auto;top:' + V.top + 'px;height:' + V.h + 'px'; } else lb.style.cssText = ''; $('img', lb).src = im.src; $('img', lb).alt = im.alt; $('p', lb).textContent = im.getAttribute('data-zoom'); lb.classList.add('on'); }
      im.addEventListener('click', open); im.addEventListener('keydown', function (e) { if (e.key === 'Enter') open(); });
    });
  }

  /* ═══ the build site: shared drawing ═════════════════════
     stage 0 empty · 1 staked · 2–9 rising · 10 finished.  Pyramid in two-face view. */
  /* Unit 9 runs eight teaching days (no Concept Check, no Summative): 0 empty, 1 staked, 2-8 rising, 9 finished. */
  var PY_STAGES = [
    ['Day 0', 'Empty plateau'], ['5.09.01', 'Base staked'], ['5.09.02', 'First layer'], ['5.09.03', 'Lower layers'], ['5.09.04', 'Passages framed'],
    ['5.09.05', 'Upper layers'], ['5.09.06', 'White casing'], ['5.09.07', 'Casing polished'], ['5.09.08', 'Capstone'], ['Finale', 'Finished']];
  var PY_HGT = [0, 0, .10, .24, .40, .56, .72, .86, .96, 1], PY_CAS = [0, 0, 0, 0, 0, 0, .3, .7, .95, 1];
  var Lp = [300, 372], Rp = [640, 392], Bp = [770, 334], Kp = [430, 318], Ap = [535, 96];
  function lerp(p, q, t) { return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }
  function pts(a) { return a.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); }
  function drawPyramid(svg, stage, o) {
    o = o || {}; svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 1000 440');
    var defs = NS('defs', {}, svg);
    var sky = NS('linearGradient', { id: o.id + 'sky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    var dawn = stage >= 9;
    [[0, dawn ? '#3b4f9c' : '#5b79c4'], [.55, dawn ? '#f2a35e' : '#cfe0f5'], [1, dawn ? '#ffd9a0' : '#f4ead2']].forEach(function (s) { NS('stop', { offset: s[0], 'stop-color': s[1] }, sky); });
    var sand = NS('linearGradient', { id: o.id + 'sand', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    NS('stop', { offset: 0, 'stop-color': '#e6c88e' }, sand); NS('stop', { offset: 1, 'stop-color': '#c9a066' }, sand);
    NS('rect', { width: 1000, height: 440, fill: 'url(#' + o.id + 'sky)' }, svg);
    NS('circle', { cx: dawn ? 150 : 820, cy: dawn ? 250 : 80, r: dawn ? 46 : 30, fill: dawn ? '#ffe7a8' : '#fff6d8', opacity: .95 }, svg);
    // Nile strip + palms far away
    NS('path', { d: 'M0 262 C200 252 420 270 1000 256 L1000 272 L0 278Z', fill: '#7fa7a0', opacity: .8 }, svg);
    for (var i = 0; i < 14; i++) { var x = 30 + i * 72 + (i % 3) * 9; NS('path', { d: 'M' + x + ' 262 v-16 m0 0 l-8 4 m8 -4 l8 4 m-8 -4 l-5 -5 m5 5 l5 -5', stroke: '#3f6b4b', 'stroke-width': 2, fill: 'none', opacity: .8 }, svg); }
    NS('path', { d: 'M0 276 C250 262 600 290 1000 268 L1000 440 L0 440Z', fill: 'url(#' + o.id + 'sand)' }, svg);
    var g = NS('g', { class: 'pyr' }, svg);
    var h = PY_HGT[stage], cas = PY_CAS[stage];
    if (stage >= 1) {
      // leveled base pad
      NS('polygon', { points: pts([lerp(Lp, Kp, -.06).map(function (v, i) { return v + (i ? 8 : -14); }), [Rp[0] + 6, Rp[1] + 12], [Bp[0] + 18, Bp[1] + 2], [Kp[0], Kp[1] - 6]]), fill: '#ead6a8', opacity: .9 }, g);
    }
    function face(a, b, t0, t1, col) { return NS('polygon', { points: pts([lerp(a, Ap, t0), lerp(b, Ap, t0), lerp(b, Ap, t1), lerp(a, Ap, t1)]), fill: col }, g); }
    if (h > 0) {
      var top = Math.min(h, .965);
      face(Lp, Rp, 0, top, '#d8b06d'); face(Rp, Bp, 0, top, '#b48a4f');
      // casing from the bottom up
      if (cas > 0) { var c1 = Math.min(cas, top); face(Lp, Rp, 0, c1, '#f2ecdc'); face(Rp, Bp, 0, c1, '#d6cdb6'); }
      // course lines
      var n = Math.round(top * 34);
      for (var k = 1; k <= n; k++) { var t = k / 34; if (t > top) break; var lc = t <= cas ? 'rgba(160,150,120,.25)' : 'rgba(110,75,30,.45)';
        NS('polyline', { points: pts([lerp(Lp, Ap, t), lerp(Rp, Ap, t), lerp(Bp, Ap, t)]), fill: 'none', stroke: lc, 'stroke-width': 1.2 }, g); }
      if (top < .96) NS('polygon', { points: pts([lerp(Lp, Ap, top), lerp(Rp, Ap, top), lerp(Bp, Ap, top), lerp(Kp, Ap, top)]), fill: '#ecd29c', stroke: 'rgba(110,75,30,.5)' }, g);
      if (stage >= 4 && cas < .8) NS('rect', { x: 476, y: 300, width: 14, height: 18, fill: '#3a2a12', transform: 'skewY(3)' }, g);
      if (stage >= 8) { NS('polygon', { points: pts([lerp(Lp, Ap, .965), lerp(Rp, Ap, .965), Ap]), fill: '#e8b923' }, g); NS('polygon', { points: pts([lerp(Rp, Ap, .965), lerp(Bp, Ap, .965), Ap]), fill: '#b8860b' }, g); }
      if (stage >= 9) { var rg = NS('radialGradient', { id: o.id + 'gl' }, defs); NS('stop', { offset: 0, 'stop-color': '#fff6c8', 'stop-opacity': .95 }, rg); NS('stop', { offset: 1, 'stop-color': '#fff6c8', 'stop-opacity': 0 }, rg); NS('circle', { cx: Ap[0], cy: Ap[1] + 6, r: 40, fill: 'url(#' + o.id + 'gl)', class: 'glint' }, g); }
      if (stage >= 9) NS('polygon', { points: pts([Rp, Bp, [Bp[0] + 120, Bp[1] + 70], [Rp[0] + 60, Rp[1] + 30]]), fill: 'rgba(90,60,30,.16)' }, g);
    }
    if (stage === 1 || o.stakes) {
      var cords = NS('polygon', { points: pts([Lp, Rp, Bp, Kp]), fill: 'none', stroke: '#6b3d12', 'stroke-width': 2.4, class: 'cord' }, g);
      if (!o.static) { var L = 1500; cords.setAttribute('stroke-dasharray', L); cords.setAttribute('stroke-dashoffset', o.drawCords ? 0 : L); }
      NS('polygon', { points: pts([Lp, Rp, Ap]), fill: 'none', stroke: '#fff', 'stroke-width': 1.5, 'stroke-dasharray': '6 6', opacity: .55, class: 'ghost' }, g);
      NS('polyline', { points: pts([Rp, Bp, Ap]), fill: 'none', stroke: '#fff', 'stroke-width': 1.5, 'stroke-dasharray': '6 6', opacity: .45, class: 'ghost' }, g);
      [Lp, Rp, Bp, Kp].forEach(function (p, i) {
        var s = NS('g', { class: 'stake', 'data-i': i, transform: 'translate(' + p[0] + ',' + p[1] + ')' }, g);
        NS('circle', { cx: 6, cy: -14, r: 24, fill: 'transparent' }, s); NS('rect', { x: -3, y: -30, width: 6, height: 32, fill: '#7a4b1b' }, s); NS('path', { d: 'M3 -30 l16 6 -16 6z', fill: '#c0392b' }, s);
      });
    }
    // little workers for a human scale (not on thumbnails)
    if (!o.thumb && stage >= 2 && stage < 9) for (var w = 0; w < 6; w++) { var q = lerp(Lp, Rp, .15 + w * .14); NS('g', { transform: 'translate(' + (q[0] + 4) + ',' + (q[1] + 22) + ')' }, svg).innerHTML = '<circle r="3" cy="-14" fill="#5a3418"/><path d="M0 -11 v8 m0 0 l-3 7 m3 -7 l3 7 m-6 -12 h6" stroke="#5a3418" stroke-width="2"/>'; }
    return svg;
  }

  /* ═══ Unit 10: the Colosseum ═════════════════════════════
     stage 0 lake drained · 1 oval staked · 2-8 rising · 9 finished.
     Seeded from the header skyline's data-unit="10" group: elliptical arcade wall, three arch rows, awning masts. */
  var CO_STAGES = [
    ['Day 0', 'Lake drained'], ['5.10.01', 'Oval staked'], ['5.10.02', 'Foundation ring'], ['5.10.03', 'Piers cut'], ['5.10.04', 'First arcade'],
    ['5.10.05', 'Second arcade'], ['5.10.06', 'Corridors vaulted'], ['5.10.07', 'Top storey'], ['5.10.08', 'Velarium rigged'], ['Finale', 'Finished']];
  var CO_HGT = [0, 0, .08, .18, .36, .56, .72, .88, 1, 1];
  var Ccx = 500, Ccy = 318, Crx = 332, Cry = 102, CH = 212;
  var Cstk = [[Ccx - Crx, Ccy], [Ccx + Crx, Ccy], [Ccx, Ccy + Cry], [Ccx, Ccy - Cry]];
  function ell(cx, cy, rx, ry, half, sweepTop) {
    return 'M' + (cx - rx) + ' ' + cy + ' A' + rx + ' ' + ry + ' 0 0 ' + (half === 'back' ? 1 : 0) + ' ' + (cx + rx) + ' ' + cy;
  }
  function band(half, H) {
    var f = half === 'back' ? 1 : 0, b = half === 'back' ? 0 : 1;
    return 'M' + (Ccx - Crx) + ' ' + Ccy + ' A' + Crx + ' ' + Cry + ' 0 0 ' + f + ' ' + (Ccx + Crx) + ' ' + Ccy +
           ' L' + (Ccx + Crx) + ' ' + (Ccy - H) + ' A' + Crx + ' ' + Cry + ' 0 0 ' + b + ' ' + (Ccx - Crx) + ' ' + (Ccy - H) + ' Z';
  }
  function drawColosseum(svg, stage, o) {
    o = o || {}; svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 1000 440');
    var defs = NS('defs', {}, svg), dusk = stage >= 9;
    var sky = NS('linearGradient', { id: o.id + 'csky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [[0, dusk ? '#2f4a86' : '#6d8fc8'], [.55, dusk ? '#e8925c' : '#d6e3f3'], [1, dusk ? '#ffd79a' : '#efe6d4']].forEach(function (c) { NS('stop', { offset: c[0], 'stop-color': c[1] }, sky); });
    NS('rect', { width: 1000, height: 440, fill: 'url(#' + o.id + 'csky)' }, svg);
    NS('circle', { cx: dusk ? 830 : 170, cy: dusk ? 240 : 78, r: dusk ? 44 : 28, fill: dusk ? '#ffe9b4' : '#fff8e2', opacity: .95 }, svg);
    // the Roman hills behind, then the drained lake bed
    NS('path', { d: 'M0 250 C140 214 250 244 370 228 C520 208 650 244 790 224 C880 212 950 232 1000 222 L1000 268 L0 272Z', fill: '#8a9a78', opacity: .75 }, svg);
    var grd = NS('linearGradient', { id: o.id + 'cgr', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    NS('stop', { offset: 0, 'stop-color': '#c7b291' }, grd); NS('stop', { offset: 1, 'stop-color': '#a08a66' }, grd);
    NS('path', { d: 'M0 268 C260 254 620 288 1000 262 L1000 440 L0 440Z', fill: 'url(#' + o.id + 'cgr)' }, svg);
    if (stage === 0) NS('ellipse', { cx: Ccx, cy: Ccy, rx: Crx + 20, ry: Cry + 14, fill: '#7f9a92', opacity: .35 }, svg);
    var g = NS('g', { class: 'colo' }, svg);
    var h = CO_HGT[stage] * CH;
    if (stage >= 1) NS('ellipse', { cx: Ccx, cy: Ccy, rx: Crx + 16, ry: Cry + 11, fill: '#d9c7a2', opacity: .9 }, g);
    if (stage === 3) for (var pi = 0; pi < 16; pi++) {          // travertine piers cut and stood, before the first arcade
      var tp = (12 + pi * 10.4) * Math.PI / 180;
      var px = Ccx + Crx * Math.cos(Math.PI - tp), py = Ccy + Cry * Math.sin(tp);
      NS('rect', { x: px - 5, y: py - 30, width: 10, height: 30, fill: '#cbb286', stroke: '#8a6f44', 'stroke-width': 1.4 }, g);
    }
    if (h > 0) {
      NS('path', { d: band('back', h), fill: '#b89a6b' }, g);                       // far wall, seen from inside
      // the open bowl: the rim walkway, the seating banks sloping in, then the arena floor
      var ry2 = Ccy - h, ain = .40, aoff = Cry * .34;
      NS('ellipse', { cx: Ccx, cy: ry2, rx: Crx, ry: Cry, fill: '#cdb485' }, g);
      for (var sb = 0; sb < 26; sb++) {
        var ts = sb * (360 / 26) * Math.PI / 180;
        var ox = Ccx + Crx * Math.cos(ts), oy = ry2 + Cry * Math.sin(ts);
        var ix = Ccx + Crx * ain * Math.cos(ts), iy = ry2 + aoff + Cry * ain * Math.sin(ts);
        NS('path', { d: 'M' + ox + ' ' + oy + ' L' + ix + ' ' + iy, stroke: 'rgba(120,95,55,.30)', 'stroke-width': 1.4 }, g);
      }
      [.78, .58].forEach(function (t) {
        NS('ellipse', { cx: Ccx, cy: ry2 + aoff * (1 - t), rx: Crx * (ain + (1 - ain) * t), ry: Cry * (ain + (1 - ain) * t), fill: 'none', stroke: 'rgba(120,95,55,.28)', 'stroke-width': 1.6 }, g);
      });
      NS('ellipse', { cx: Ccx, cy: ry2 + aoff, rx: Crx * ain, ry: Cry * ain, fill: '#e6d7b4', stroke: 'rgba(110,88,50,.55)', 'stroke-width': 2 }, g);
      NS('path', { d: band('front', h), fill: '#ddc593' }, g);                      // near wall, outer face
      // arch rows on the near wall, one row per finished storey
      var rows = Math.min(3, Math.floor(h / (CH / 3.2))), rh = h / 3.05;
      for (var r = 0; r < rows; r++) {
        for (var a = 0; a < 16; a++) {
          var th = (12 + a * 10.4) * Math.PI / 180;
          var x = Ccx + Crx * Math.cos(Math.PI - th), yb = Ccy + Cry * Math.sin(th);
          var w = 15 * Math.max(.45, Math.sin(th)), top = yb - rh * (r + 1) + 7, bot = yb - rh * r - 5;
          if (bot - top < 12) continue;
          NS('path', { d: 'M' + (x - w) + ' ' + bot + ' V' + (top + w * .9) + ' Q' + x + ' ' + (top - w * .5) + ' ' + (x + w) + ' ' + (top + w * .9) + ' V' + bot + 'Z', fill: '#6d5736', opacity: .82 }, g);
        }
        NS('path', { d: 'M' + (Ccx - Crx) + ' ' + (Ccy - rh * (r + 1)) + ' A' + Crx + ' ' + Cry + ' 0 0 0 ' + (Ccx + Crx) + ' ' + (Ccy - rh * (r + 1)), fill: 'none', stroke: 'rgba(120,95,55,.45)', 'stroke-width': 2.5 }, g);
      }
      // the top rim
      NS('path', { d: 'M' + (Ccx - Crx) + ' ' + (Ccy - h) + ' A' + Crx + ' ' + Cry + ' 0 0 0 ' + (Ccx + Crx) + ' ' + (Ccy - h), fill: 'none', stroke: '#8a6f44', 'stroke-width': 3 }, g);
      if (stage >= 8) {                                                              // awning masts and the velarium
        for (var m = 0; m < 11; m++) {
          var tm = (8 + m * 16.4) * Math.PI / 180, mx = Ccx + Crx * Math.cos(Math.PI - tm), my = Ccy + Cry * Math.sin(tm) - h;
          NS('path', { d: 'M' + mx + ' ' + my + ' v-22', stroke: '#6b5027', 'stroke-width': 3 }, g);
          if (stage >= 9) NS('path', { d: 'M' + mx + ' ' + (my - 20) + ' Q' + ((mx + Ccx) / 2) + ' ' + (my - 30) + ' ' + Ccx + ' ' + (Ccy - h + Cry * .34), fill: 'none', stroke: '#e8d9b4', 'stroke-width': 1.8, opacity: .7 }, g);
        }
        if (stage >= 9) NS('ellipse', { cx: Ccx, cy: Ccy - h + Cry * .34, rx: Crx * .40, ry: Cry * .40, fill: '#f3e7c6', opacity: .5 }, g);
      }
    }
    if (stage === 1 || o.stakes) {
      var cord = NS('ellipse', { cx: Ccx, cy: Ccy, rx: Crx, ry: Cry, fill: 'none', stroke: '#6b3d12', 'stroke-width': 2.6, class: 'cord' }, g);
      if (!o.static) { var L = 1500; cord.setAttribute('stroke-dasharray', L); cord.setAttribute('stroke-dashoffset', o.drawCords ? 0 : L); }
      NS('path', { d: 'M' + (Ccx - Crx) + ' ' + Ccy + ' H' + (Ccx + Crx) + ' M' + Ccx + ' ' + (Ccy - Cry) + ' V' + (Ccy + Cry), stroke: '#fff', 'stroke-width': 1.5, 'stroke-dasharray': '6 6', opacity: .6, class: 'ghost' }, g);
      Cstk.forEach(function (pt, i) {
        var st = NS('g', { class: 'stake', 'data-i': i, transform: 'translate(' + pt[0] + ',' + pt[1] + ')' }, g);
        NS('circle', { cx: 6, cy: -14, r: 24, fill: 'transparent' }, st);
        NS('rect', { x: -3, y: -30, width: 6, height: 32, fill: '#7a4b1b' }, st);
        NS('path', { d: 'M3 -30 l16 6 -16 6z', fill: '#8c2b2b' }, st);
      });
    }
    if (!o.thumb && stage >= 2 && stage < 9) for (var w2 = 0; w2 < 6; w2++) {
      var tw = (24 + w2 * 26) * Math.PI / 180, wx = Ccx + (Crx + 34) * Math.cos(Math.PI - tw), wy = Ccy + (Cry + 24) * Math.sin(tw);
      NS('g', { transform: 'translate(' + wx + ',' + wy + ')' }, svg).innerHTML = '<circle r="3" cy="-14" fill="#4a3318"/><path d="M0 -11 v8 m0 0 l-3 7 m3 -7 l3 7 m-6 -12 h6" stroke="#4a3318" stroke-width="2"/>';
    }
    return svg;
  }


  /* ═══ Unit 11: the Leaning Tower of Pisa (Galileo measures it) ═════════
     The tower is already built (1173–1372). Each day adds one layer of Galileo's chalk measurements:
     0 piazza · 1 pegs and cord at the base · 2 plumb line · 3 lean triangle · 4 angle arcs · 5 windows outlined ·
     6 a four-sided stone · 7 its diagonal · 8 the measured drawing pinned up · 9 finished (dusk). */
  var TW_STAGES = [
    ['Day 0', 'The piazza'], ['5.11.01', 'Angles measured'], ['5.11.02', 'Plumb line hung'], ['5.11.03', 'Triangles sorted'], ['5.11.04', '180° checked'],
    ['5.11.05', 'Windows sorted'], ['5.11.06', 'Stones measured'], ['5.11.07', '360° checked'], ['5.11.08', 'Plan drawn'], ['Finale', 'The tower measured']];
  var Tbx = 560, Tby = 372, TW = 112, TH = 262, TLEAN = 8;                   // base centre, width, height, lean in degrees (drawn, not a measurement)
  function tpt(u, v) {                                                     // u across (-1 left … 1 right), v up (0 base … 1 top) → page point on the leaning tower
    var a = TLEAN * Math.PI / 180, x = u * TW / 2, y = -v * TH;
    return [Tbx + x * Math.cos(a) - y * Math.sin(a), Tby + x * Math.sin(a) + y * Math.cos(a)];
  }
  function drawTower(svg, stage, o) {
    o = o || {}; svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 1000 440');
    var defs = NS('defs', {}, svg), dusk = stage >= 9, ink = '#1f5fbf';
    var sky = NS('linearGradient', { id: o.id + 'tsky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [[0, dusk ? '#2f4a86' : '#7fa6d6'], [.6, dusk ? '#e8925c' : '#dbe7f4'], [1, dusk ? '#ffd79a' : '#eef1e6']].forEach(function (c) { NS('stop', { offset: c[0], 'stop-color': c[1] }, sky); });
    NS('rect', { width: 1000, height: 440, fill: 'url(#' + o.id + 'tsky)' }, svg);
    NS('circle', { cx: dusk ? 860 : 150, cy: dusk ? 250 : 70, r: dusk ? 42 : 26, fill: dusk ? '#ffe9b4' : '#fff8e2', opacity: .95 }, svg);
    NS('path', { d: 'M0 300 C150 270 300 292 460 278 C640 262 800 290 1000 272 L1000 330 L0 330Z', fill: '#9fb08a', opacity: .7 }, svg);   // the Pisan hills
    // the cathedral, low and long, to the left
    var cg = NS('g', { opacity: .9 }, svg);
    NS('path', { d: 'M90 372 V300 H330 V372Z', fill: '#efe6d2', stroke: '#b9a77f', 'stroke-width': 2 }, cg);
    NS('path', { d: 'M150 300 V270 H270 V300', fill: '#f3ecdc', stroke: '#b9a77f', 'stroke-width': 2 }, cg);
    NS('path', { d: 'M180 270 Q210 232 240 270Z', fill: '#e9dcc0', stroke: '#b9a77f', 'stroke-width': 2 }, cg);
    for (var ca = 0; ca < 9; ca++) NS('path', { d: 'M' + (104 + ca * 26) + ' 362 V336 q8 -10 16 0 V362', fill: 'none', stroke: '#c8b88f', 'stroke-width': 1.6 }, cg);
    // the green lawn of the piazza
    NS('path', { d: 'M0 368 C300 360 700 378 1000 364 L1000 440 L0 440Z', fill: '#7fae5f' }, svg);
    NS('path', { d: 'M0 392 C320 386 700 400 1000 390', stroke: '#e9e2cf', 'stroke-width': 10, fill: 'none', opacity: .7 }, svg);
    // the tower: 6 arcaded stories + the tall ground story + the narrower bell chamber
    var g = NS('g', {}, svg), P = function (u, v) { var p = tpt(u, v); return p[0].toFixed(1) + ' ' + p[1].toFixed(1); };
    var BELL = .88;
    NS('path', { d: 'M' + P(-1, 0) + ' L' + P(1, 0) + ' L' + P(1, BELL) + ' L' + P(-1, BELL) + 'Z', fill: '#f4efe3', stroke: '#a89a78', 'stroke-width': 2 }, g);
    NS('path', { d: 'M' + P(-.72, BELL) + ' L' + P(.72, BELL) + ' L' + P(.72, 1) + ' L' + P(-.72, 1) + 'Z', fill: '#efe8d8', stroke: '#a89a78', 'stroke-width': 2 }, g);
    var bands = [0, .2, .3, .4, .5, .6, .7, .8, BELL];
    for (var b = 1; b < bands.length; b++) {
      NS('path', { d: 'M' + P(-1.06, bands[b]) + ' L' + P(1.06, bands[b]), stroke: '#a89a78', 'stroke-width': 2.4 }, g);
      var n = b === 1 ? 5 : 7;
      for (var k = 0; k < n; k++) {
        var u0 = -0.9 + (1.8 / n) * k, u1 = u0 + 1.8 / n * .72, v0 = bands[b - 1] + .012, v1 = bands[b] - (b === 1 ? .05 : .02);
        NS('path', { d: 'M' + P(u0, v0) + ' L' + P(u0, v1) + ' Q' + P((u0 + u1) / 2, v1 + .03) + ' ' + P(u1, v1) + ' L' + P(u1, v0), fill: b === 1 ? '#e6dcc4' : '#d6c9a8', stroke: '#b3a47f', 'stroke-width': 1 }, g);
      }
    }
    for (var bk = 0; bk < 4; bk++) { var u2 = -0.6 + .32 * bk; NS('path', { d: 'M' + P(u2, BELL + .015) + ' L' + P(u2, .975) + ' L' + P(u2 + .18, .975) + ' L' + P(u2 + .18, BELL + .015) + 'Z', fill: '#bfae86' }, g); }
    // Galileo's chalk measurements, one layer per day
    var m = NS('g', { stroke: ink, fill: 'none', 'stroke-width': 2.4, 'stroke-linecap': 'round' }, svg);
    var top = tpt(0, 1), base = tpt(0, 0), foot = [top[0], Tby];
    if (stage >= 1) NS('path', { d: 'M' + (Tbx - 120) + ' ' + (Tby + 6) + ' H' + (Tbx + 150), 'stroke-dasharray': '10 6' }, m);
    if (stage >= 2) { NS('path', { d: 'M' + top[0] + ' ' + (top[1] - 6) + ' V' + (Tby - 2) }, m); NS('circle', { cx: top[0], cy: Tby - 8, r: 6, fill: ink }, m); }
    if (stage >= 3) NS('path', { d: 'M' + base[0] + ' ' + base[1] + ' L' + top[0] + ' ' + top[1] + ' M' + base[0] + ' ' + base[1] + ' H' + foot[0], 'stroke-width': 3 }, m);
    if (stage >= 4) { NS('path', { d: 'M' + (base[0]) + ' ' + (base[1] - 46) + ' A46 46 0 0 1 ' + tpt(0, 46 / TH)[0].toFixed(1) + ' ' + tpt(0, 46 / TH)[1].toFixed(1) }, m);
      NS('path', { d: 'M' + (foot[0] - 16) + ' ' + foot[1] + ' V' + (foot[1] - 16) + ' H' + foot[0] }, m); }
    if (stage >= 5) [[-0.9, .21, -0.66, .29], [.4, .51, .64, .59]].forEach(function (r) { NS('path', { d: 'M' + P(r[0], r[1]) + ' L' + P(r[2], r[1]) + ' L' + P(r[2], r[3]) + ' L' + P(r[0], r[3]) + 'Z', 'stroke-dasharray': '6 4' }, m); });
    if (stage >= 6) NS('path', { d: 'M' + P(-.5, .02) + ' L' + P(-.1, .02) + ' L' + P(-.16, .12) + ' L' + P(-.46, .12) + 'Z', 'stroke-width': 3 }, m);
    if (stage >= 7) NS('path', { d: 'M' + P(-.5, .02) + ' L' + P(-.16, .12), 'stroke-dasharray': '5 4' }, m);
    if (stage >= 8 && !o.thumb) {                                           // the measured drawing, pinned on a board beside the tower
      var bd = NS('g', {}, svg);
      NS('rect', { x: 790, y: 210, width: 150, height: 150, rx: 4, fill: '#f8f1dc', stroke: '#8a6f44', 'stroke-width': 3 }, bd);
      NS('path', { d: 'M865 345 L873 232 M842 345 L850 232 M888 345 L896 232 M842 345 H888 M850 232 H896 M830 345 H905', stroke: ink, 'stroke-width': 2, fill: 'none' }, bd);
      NS('path', { d: 'M865 345 V232', stroke: ink, 'stroke-width': 1.4, 'stroke-dasharray': '4 3', fill: 'none' }, bd);
    }
    if (stage === 1 || o.stakes) {                                          // day 1: four measuring pegs and a cord around the base
      var cord = NS('path', { d: 'M' + (Tbx - 120) + ' ' + (Tby + 6) + ' H' + (Tbx + 150), fill: 'none', stroke: '#6b3d12', 'stroke-width': 2.6, class: 'cord' }, g);
      if (!o.static) { cord.setAttribute('stroke-dasharray', 1500); cord.setAttribute('stroke-dashoffset', o.drawCords ? 0 : 1500); }
      [[Tbx - 120, Tby + 6], [Tbx - 40, Tby + 6], [Tbx + 70, Tby + 6], [Tbx + 150, Tby + 6]].forEach(function (pt, i) {
        var st = NS('g', { class: 'stake', 'data-i': i, transform: 'translate(' + pt[0] + ',' + pt[1] + ')' }, svg);
        NS('circle', { cx: 6, cy: -14, r: 24, fill: 'transparent' }, st);
        NS('rect', { x: -3, y: -30, width: 6, height: 32, fill: '#7a4b1b' }, st);
        NS('path', { d: 'M3 -30 l16 6 -16 6z', fill: ink }, st);
      });
    }
    if (!o.thumb && stage >= 1 && stage < 9) {                              // Galileo's helpers at work on the lawn
      [[Tbx - 170, 386], [Tbx + 190, 390], [Tbx + 230, 384]].forEach(function (q) { NS('g', { transform: 'translate(' + q[0] + ',' + q[1] + ')' }, svg).innerHTML = '<circle r="3" cy="-14" fill="#2a2a33"/><path d="M0 -11 v8 m0 0 l-3 7 m3 -7 l3 7 m-6 -12 h6" stroke="#2a2a33" stroke-width="2"/>'; });
    }
    return svg;
  }

  /* ═══ Unit 12: the Sistine Chapel ceiling (Michelangelo paints it, 1508–1512) ═════════
     A side view inside the chapel: the long wall with its tall windows, the vault above. Each day adds one layer:
     0 the old starry vault · 1 the flat scaffold on wall brackets · 2 day-patches of fresh plaster · 3 the first colors ·
     4 a drawing pricked and dusted onto the plaster · 5 chalk lines snapped; more panels painted · 6 finale: the scaffold is
     gone and the ceiling is unveiled (1 November 1512). Drawn as an illustration, not a copy of the frescoes. */
  var CH_STAGES = [
    ['Day 0', 'The old starry vault'], ['5.12.01', 'Scaffold leveled'], ['5.12.02', 'Plaster planned'], ['5.12.03', 'Colors sorted'],
    ['5.12.04', 'Drawing dusted on'], ['5.12.05', 'Chalk lines snapped'], ['Finale', 'The ceiling unveiled']];
  var CHV = 150;                                                            // the bottom of the vault (where the lunettes end)
  function drawChapel(svg, stage, o) {
    o = o || {}; svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 1000 440');
    var fin = stage >= 6, defs = NS('defs', {}, svg);
    var wl = NS('linearGradient', { id: o.id + 'cwall', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [[0, fin ? '#f3e4c4' : '#e9dfc9'], [1, fin ? '#e8cf9e' : '#d9cbaa']].forEach(function (c) { NS('stop', { offset: c[0], 'stop-color': c[1] }, wl); });
    NS('rect', { width: 1000, height: 440, fill: 'url(#' + o.id + 'cwall)' }, svg);
    // the floor: a band of inlaid marble
    NS('rect', { y: 392, width: 1000, height: 48, fill: '#cbbd9c' }, svg);
    for (var f = 0; f < 25; f++) NS('path', { d: 'M' + (f * 40) + ' 392 l20 24 l20 -24 M' + (f * 40) + ' 440 l20 -24 l20 24', fill: 'none', stroke: '#a99a78', 'stroke-width': 1.4 }, svg);
    // the long wall: six tall round-topped windows
    for (var w = 0; w < 6; w++) { var wx = 120 + w * 150;
      NS('path', { d: 'M' + (wx - 26) + ' 300 V' + (CHV + 50) + ' Q' + wx + ' ' + (CHV + 14) + ' ' + (wx + 26) + ' ' + (CHV + 50) + ' V300Z', fill: fin ? '#fff2cf' : '#dfe9f2', stroke: '#a99a78', 'stroke-width': 3 }, svg);
      NS('path', { d: 'M' + wx + ' ' + (CHV + 30) + ' V300 M' + (wx - 26) + ' 240 H' + (wx + 26), stroke: '#a99a78', 'stroke-width': 1.6 }, svg); }
    NS('path', { d: 'M0 322 H1000', stroke: '#b9a77f', 'stroke-width': 4 }, svg);
    for (var dp = 0; dp < 10; dp++) NS('rect', { x: 20 + dp * 98, y: 330, width: 84, height: 54, fill: 'none', stroke: '#c8b88f', 'stroke-width': 2 }, svg);   // painted curtains below
    // the vault: a long curved ceiling, seen from below and to the side
    var vault = 'M40 ' + CHV + ' Q40 22 160 22 H840 Q960 22 960 ' + CHV + ' Z';
    NS('path', { d: vault, fill: stage >= 6 ? '#efdcb6' : '#2f4a86', stroke: '#8a7a55', 'stroke-width': 3 }, svg);
    if (stage < 6) for (var s = 0; s < 46; s++) { var sxs = 70 + (s * 97) % 860, sys = 40 + (s * 53) % 96; if (sys > CHV - 14 - (Math.abs(sxs - 500) > 420 ? 60 : 0)) continue;
      NS('path', { d: 'M' + sxs + ' ' + (sys - 4) + ' l1.6 3 3 .4 -2.3 2 .6 3 -2.9 -1.5 -2.9 1.5 .6 -3 -2.3 -2 3 -.4z', fill: '#f2c94c' }, svg); }
    // the nine panels down the middle of the vault; painted ones fill in day by day
    var PX = function (k) { return 120 + k * 85; }, PANEL = [['#9fb8c9', '#7a6a4c', '#e3c9a0'], ['#c7b07a', '#8c5b3a', '#e7d3ad'], ['#a8c3a2', '#6b5a3c', '#e9d6b2']];
    var painted = stage >= 6 ? 9 : stage >= 5 ? 4 : stage >= 3 ? 2 : 0;
    for (var k = 0; k < 9; k++) {
      var x = PX(k), big = k % 2 === 0, y0 = 40, h = 74, wd = big ? 78 : 62, xx = x + (85 - wd) / 2;
      if (k < painted || stage >= 2) NS('rect', { x: xx, y: y0, width: wd, height: h, fill: k < painted ? PANEL[k % 3][0] : '#f0e7d6', stroke: '#c9b48a', 'stroke-width': 3 }, svg);
      if (k < painted) {                                                    // a simple painted scene: ground, a figure, a sky
        NS('path', { d: 'M' + xx + ' ' + (y0 + h) + ' Q' + (xx + wd / 2) + ' ' + (y0 + h - 22) + ' ' + (xx + wd) + ' ' + (y0 + h) + 'Z', fill: PANEL[k % 3][2] }, svg);
        NS('circle', { cx: xx + wd * .4, cy: y0 + 30, r: 6, fill: '#e0b48c' }, svg);
        NS('path', { d: 'M' + (xx + wd * .4) + ' ' + (y0 + 36) + ' q-10 14 -2 26 M' + (xx + wd * .4) + ' ' + (y0 + 36) + ' q12 10 22 4', fill: 'none', stroke: PANEL[k % 3][1], 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
      }
    }
    // the lunettes over the windows and the painted frame
    for (var l = 0; l < 6; l++) { var lx = 120 + l * 150; NS('path', { d: 'M' + (lx - 58) + ' ' + CHV + ' Q' + lx + ' ' + (CHV - 40) + ' ' + (lx + 58) + ' ' + CHV, fill: stage >= 6 ? '#e2c79a' : 'none', stroke: '#8a7a55', 'stroke-width': 2.4 }, svg); }
    if (stage >= 6) for (var pr = 0; pr < 5; pr++) { var px = 195 + pr * 150; NS('rect', { x: px - 16, y: CHV - 44, width: 32, height: 40, rx: 4, fill: '#d6a86a', stroke: '#8a6a3c', 'stroke-width': 2 }, svg); NS('circle', { cx: px, cy: CHV - 34, r: 6, fill: '#e8c19a' }, svg); }
    // 2: day-patches of fresh plaster on the next panels (outlined)
    if (stage >= 2 && stage < 6) { var pp = NS('g', { fill: 'none', stroke: '#b03a2e', 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg);
      [[PX(2) + 4, 40, 40, 74], [PX(2) + 44, 40, 37, 38], [PX(2) + 44, 78, 37, 36], [PX(3) + 12, 40, 62, 74]].forEach(function (r) { NS('rect', { x: r[0], y: r[1], width: r[2], height: r[3] }, pp); }); }
    // 4: a squared grid and pounce dots on panel 5
    if (stage >= 4 && stage < 6) { var gq = NS('g', { stroke: '#6b4700', 'stroke-width': 1, opacity: .7 }, svg), gx = PX(4) + 3;
      for (var gl = 0; gl <= 4; gl++) { NS('path', { d: 'M' + (gx + gl * 19.5) + ' 40 V114' }, gq); NS('path', { d: 'M' + gx + ' ' + (40 + gl * 18.5) + ' H' + (gx + 78) }, gq); }
      for (var dd = 0; dd < 22; dd++) { var a = dd / 22 * Math.PI * 1.6 + .3; NS('circle', { cx: gx + 39 + 22 * Math.cos(a), cy: 77 + 22 * Math.sin(a), r: 1.6, fill: '#1d1d24' }, svg); } }
    // 5: chalk lines snapped across the next frame
    if (stage >= 5 && stage < 6) { var cl = NS('g', { stroke: '#fff', 'stroke-width': 2, opacity: .9 }, svg); NS('path', { d: 'M' + PX(5) + ' 44 L' + (PX(6) + 80) + ' 110 M' + PX(5) + ' 110 L' + (PX(6) + 80) + ' 44' }, cl); }
    // 1–5: the flat scaffold on brackets set into holes in the wall, just above the tops of the windows
    if (stage >= 1 && stage < 6 || o.stakes) {
      var sc = NS('g', {}, svg), deckY = CHV + 8;
      [180, 400, 620, 840].forEach(function (bx) { NS('path', { d: 'M' + (bx - 40) + ' ' + deckY + ' L' + bx + ' ' + (deckY + 46) + ' M' + (bx + 40) + ' ' + deckY + ' L' + bx + ' ' + (deckY + 46), stroke: '#7a4b1b', 'stroke-width': 5 }, sc); NS('rect', { x: bx - 6, y: deckY + 42, width: 12, height: 10, fill: '#3a2a1a' }, sc); });
      var deck = NS('path', { d: 'M90 ' + deckY + ' H910', fill: 'none', stroke: '#8a5a2b', 'stroke-width': 10, class: stage === 1 ? 'cord' : '' }, sc);
      if (stage === 1 && !o.static) { deck.setAttribute('stroke-dasharray', 1500); deck.setAttribute('stroke-dashoffset', o.drawCords ? 0 : 1500); }
      if (!o.thumb) [[300, deckY - 4], [520, deckY - 4], [700, deckY - 4]].forEach(function (q, n) { if (stage >= 2 || n < 2) NS('g', { transform: 'translate(' + q[0] + ',' + q[1] + ')' }, svg).innerHTML = '<circle r="4" cy="-26" fill="#2a2a33"/><path d="M0 -22 v12 m0 0 l-4 10 m4 -10 l4 10 m-9 -18 l5 -6 l5 -10" stroke="#2a2a33" stroke-width="2.4" fill="none"/>'; });
    }
    if (stage === 1 || o.stakes) [180, 400, 620, 840].forEach(function (bx, i) {      // day 1: the four beams to set into the wall
      var stk = NS('g', { class: 'stake', 'data-i': i, transform: 'translate(' + bx + ',' + (CHV + 54) + ')' }, svg);
      NS('circle', { cx: 0, cy: -10, r: 24, fill: 'transparent' }, stk);
      NS('rect', { x: -14, y: -14, width: 28, height: 12, rx: 2, fill: '#a0662a', stroke: '#5a3a12', 'stroke-width': 2 }, stk);
      NS('path', { d: 'M0 -16 v-10 l12 4 -12 4z', fill: '#1f5fbf' }, stk);
    });
    if (fin) { NS('rect', { width: 1000, height: 440, fill: '#ffd79a', opacity: .12 }, svg);
      if (!o.thumb) [[300, 388], [430, 392], [560, 388], [690, 392]].forEach(function (q) { NS('g', { transform: 'translate(' + q[0] + ',' + q[1] + ')' }, svg).innerHTML = '<circle r="4" cy="-28" fill="#2a2a33"/><path d="M0 -24 v14 m0 0 l-4 10 m4 -10 l4 10 m-8 -20 l4 -8 m4 8 l-4 -8" stroke="#2a2a33" stroke-width="2.4" fill="none"/>'; }); }
    return svg;
  }

  /* ═══ Unit 13: the Parthenon (Ictinus, with Callicrates; Phidias over the sculpture; 447–432 BC) ═════════
     The east front, as an illustration: 8 columns across. Each day adds one layer:
     0 the bare rock of the Acropolis · 1 the stepped platform laid out, column spots marked · 2 the first drums of every column ·
     3 the columns stacked and fluted · 4 the beam and the painted frieze · 5 the roof and the gable (pediment) ·
     6 finale: the temple finished and dedicated (438 BC). Drawn as an illustration, not a measured drawing. */
  var PA_STAGES = [
    ['Day 0', 'The bare rock'], ['5.13.01', 'Platform laid out'], ['5.13.02', 'First drums set'], ['5.13.03', 'Columns stacked'],
    ['5.13.04', 'Frieze painted'], ['5.13.05', 'Roof and gable'], ['Finale', 'The temple dedicated']];
  var PAX = function (i) { return 290 + i * 60; }, PAB = 300, PAT = 150;    // column centres; top of the platform; top of the columns
  function drawParthenon(svg, stage, o) {
    o = o || {}; svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 1000 440');
    var fin = stage >= 6, defs = NS('defs', {}, svg);
    var sky = NS('linearGradient', { id: o.id + 'psky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [[0, fin ? '#f3b56b' : '#7fb0dc'], [.7, fin ? '#ffe2a8' : '#d7e8f4'], [1, '#f1ead8']].forEach(function (c) { NS('stop', { offset: c[0], 'stop-color': c[1] }, sky); });
    NS('rect', { width: 1000, height: 440, fill: 'url(#' + o.id + 'psky)' }, svg);
    NS('circle', { cx: fin ? 840 : 140, cy: fin ? 92 : 64, r: fin ? 40 : 24, fill: fin ? '#fff1c4' : '#fff8e2', opacity: .95 }, svg);
    NS('path', { d: 'M0 300 C120 250 260 262 380 240 C520 214 640 250 780 230 C880 216 950 238 1000 232 L1000 340 L0 340Z', fill: '#a9b7a0', opacity: .75 }, svg);   // Mount Hymettus, far off
    // the rock of the Acropolis
    NS('path', { d: 'M0 352 C60 336 140 332 200 334 L800 334 C870 332 940 338 1000 350 L1000 440 L0 440Z', fill: '#c8b48c' }, svg);
    NS('path', { d: 'M40 440 L70 360 M150 440 L170 350 M860 440 L840 352 M950 440 L925 360', stroke: '#a8946a', 'stroke-width': 3 }, svg);
    var M = '#f4efe2', MS = '#a89a78';                                    // marble and its outline
    var g = NS('g', {}, svg);
    // 0: the old temple's broken stones on the rock
    if (stage === 0) [[330, 322, 70], [430, 318, 90], [560, 324, 60], [640, 320, 80]].forEach(function (s) { NS('rect', { x: s[0], y: s[1], width: s[2], height: 14, rx: 2, fill: '#cfc7b4', stroke: MS, 'stroke-width': 1.6 }, g); });
    // 1+: the three steps of the platform
    if (stage >= 1) { [[230, 322, 540, 12], [242, 311, 516, 11], [254, 300, 492, 11]].forEach(function (s) { NS('rect', { x: s[0], y: s[1], width: s[2], height: s[3], fill: M, stroke: MS, 'stroke-width': 1.8 }, g); });
      if (stage === 1) for (var c = 0; c < 8; c++) NS('circle', { cx: PAX(c), cy: PAB + 5, r: 6, fill: 'none', stroke: '#1f5fbf', 'stroke-width': 2.4 }, g); }
    // 2: the first two drums of every column; 3+: the whole column, fluted, with its capital
    if (stage >= 2) for (var k = 0; k < 8; k++) {
      var x = PAX(k), top = stage >= 3 ? PAT + 14 : PAB - 40, w0 = 18, w1 = stage >= 3 ? 14.5 : 17.2;
      NS('path', { d: 'M' + (x - w0) + ' ' + PAB + ' L' + (x - w1) + ' ' + top + ' H' + (x + w1) + ' L' + (x + w0) + ' ' + PAB + 'Z', fill: M, stroke: MS, 'stroke-width': 1.6 }, g);
      if (stage >= 3) { for (var f = -2; f <= 2; f++) NS('path', { d: 'M' + (x + f * 5.6) + ' ' + (PAB - 2) + ' L' + (x + f * 4.6) + ' ' + (top + 2), stroke: '#cfc4a8', 'stroke-width': 1.2 }, g);
        NS('path', { d: 'M' + (x - 17) + ' ' + top + ' Q' + x + ' ' + (top + 7) + ' ' + (x + 17) + ' ' + top + ' L' + (x + 20) + ' ' + (top - 8) + ' H' + (x - 20) + 'Z', fill: M, stroke: MS, 'stroke-width': 1.4 }, g);
        NS('rect', { x: x - 22, y: top - 14, width: 44, height: 6, fill: M, stroke: MS, 'stroke-width': 1.4 }, g); }
      else NS('path', { d: 'M' + (x - 17.6) + ' ' + (PAB - 20) + ' H' + (x + 17.6), stroke: MS, 'stroke-width': 1.2 }, g);
    }
    // 4+: the beam (architrave) and the frieze of triglyphs and painted panels (metopes)
    if (stage >= 4) {
      NS('rect', { x: 256, y: PAT - 22, width: 488, height: 22, fill: M, stroke: MS, 'stroke-width': 1.8 }, g);
      NS('rect', { x: 256, y: PAT - 50, width: 488, height: 28, fill: M, stroke: MS, 'stroke-width': 1.8 }, g);
      for (var t = 0; t < 16; t++) { var tx = 260 + t * 30.2;
        NS('rect', { x: tx, y: PAT - 49, width: 11, height: 26, fill: '#3f5f9a', opacity: .85 }, g);
        NS('rect', { x: tx + 13, y: PAT - 47, width: 15, height: 22, fill: '#c8664a', opacity: fin ? .75 : .55 }, g); }
    }
    // 5+: the cornice, the gable (pediment) and the roof line
    if (stage >= 5) {
      NS('rect', { x: 248, y: PAT - 60, width: 504, height: 10, fill: M, stroke: MS, 'stroke-width': 1.8 }, g);
      NS('path', { d: 'M248 ' + (PAT - 60) + ' L500 ' + (PAT - 120) + ' L752 ' + (PAT - 60) + 'Z', fill: '#efe7d4', stroke: MS, 'stroke-width': 2 }, g);
      NS('path', { d: 'M268 ' + (PAT - 63) + ' L500 ' + (PAT - 114) + ' L732 ' + (PAT - 63) + 'Z', fill: fin ? '#7f9fcf' : '#e6dcc4', stroke: MS, 'stroke-width': 1.2 }, g);
      if (fin) [[350, 6], [400, 9], [450, 12], [500, 13], [550, 12], [600, 9], [650, 6]].forEach(function (s) { NS('path', { d: 'M' + s[0] + ' ' + (PAT - 63) + ' v' + (-s[1] * 2.6) + ' a5 5 0 0 1 0 -10', stroke: '#f4efe2', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, g); });
    }
    // 1–5: a wooden crane (a lifting frame with a rope and pulley) beside the temple
    if (stage >= 1 && stage < 6 && !o.thumb) {
      var cr = NS('g', { stroke: '#7a4b1b', 'stroke-width': 5, fill: 'none', 'stroke-linecap': 'round' }, svg);
      NS('path', { d: 'M810 334 L850 110 L880 334 M826 240 H866' }, cr);
      NS('path', { d: 'M850 110 L800 150', 'stroke-width': 4 }, cr);
      NS('path', { d: 'M800 150 V' + (stage >= 3 ? 200 : 290), stroke: '#3a2a1a', 'stroke-width': 1.8 }, cr);
      NS('rect', { x: 786, y: stage >= 3 ? 200 : 290, width: 28, height: 16, fill: M, stroke: MS, 'stroke-width': 1.6 }, svg);
      [[200, 334], [930, 336], [160, 336]].forEach(function (q) { NS('g', { transform: 'translate(' + q[0] + ',' + q[1] + ')' }, svg).innerHTML = '<circle r="4" cy="-26" fill="#2a2a33"/><path d="M0 -22 v12 m0 0 l-4 10 m4 -10 l4 10 m-9 -18 l5 -6 l5 6" stroke="#2a2a33" stroke-width="2.4" fill="none"/>'; });
    }
    if (stage === 1 || o.stakes) {                                        // day 1: four markers along the top step, joined by a cord
      var cord = NS('path', { d: 'M254 ' + (PAB - 2) + ' H746', fill: 'none', stroke: '#6b3d12', 'stroke-width': 2.6, class: 'cord' }, g);
      if (!o.static) { cord.setAttribute('stroke-dasharray', 1500); cord.setAttribute('stroke-dashoffset', o.drawCords ? 0 : 1500); }
      [254, 418, 582, 746].forEach(function (sx, i) {
        var stk = NS('g', { class: 'stake', 'data-i': i, transform: 'translate(' + sx + ',' + (PAB - 2) + ')' }, svg);
        NS('circle', { cx: 6, cy: -14, r: 24, fill: 'transparent' }, stk);
        NS('rect', { x: -3, y: -30, width: 6, height: 32, fill: '#7a4b1b' }, stk);
        NS('path', { d: 'M3 -30 l16 6 -16 6z', fill: '#1f5fbf' }, stk);
      });
    }
    if (fin) { NS('rect', { width: 1000, height: 440, fill: '#ffd79a', opacity: .12 }, svg);
      if (!o.thumb) [[330, 336], [380, 338], [620, 336], [680, 338], [720, 336]].forEach(function (q) { NS('g', { transform: 'translate(' + q[0] + ',' + q[1] + ')' }, svg).innerHTML = '<circle r="4" cy="-28" fill="#2a2a33"/><path d="M0 -24 v14 m0 0 l-4 10 m4 -10 l4 10 m-8 -20 l4 -8 m4 8 l-4 -8" stroke="#2a2a33" stroke-width="2.4" fill="none"/>'; }); }
    return svg;
  }

  /* ═══ Unit 14: the Great Wall near Beijing (Qi Jiguang, with his officers, soldiers and builders; from 1568) ═════════
     A stretch of wall climbing a ridge, as an illustration. Each day adds one layer:
     0 the old packed-earth wall on the ridge · 1 the new wall line staked out · 2 brick facing on the lower courses ·
     3 the full wall with its battlements · 4 a hollow watchtower on the high point · 5 finale: dusk, the smoke signal
     running tower to tower. Drawn as an illustration, not a measured drawing. */
  var WL_STAGES = [
    ['Day 0', 'The old earth wall'], ['5.14.01', 'Wall line staked'], ['5.14.02', 'Brick facing'], ['5.14.03', 'Battlements'],
    ['5.14.04', 'The watchtower'], ['Finale', 'The smoke signal']];
  var WLP = [[30, 352], [170, 326], [300, 280], [430, 262], [560, 228], [680, 196], [800, 184], [920, 164], [1000, 156]];
  function wly(x) { for (var i = 1; i < WLP.length; i++) if (x <= WLP[i][0]) { var a = WLP[i - 1], b = WLP[i], t = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * t; } return WLP[WLP.length - 1][1]; }
  function wpath(h, x0, x1) { var d = '', x; for (x = x0; x <= x1; x += 10) d += (d ? ' L' : 'M') + x + ' ' + (wly(x) - h); return d; }
  function drawWall(svg, stage, o) {
    o = o || {}; svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 1000 440');
    var fin = stage >= 5, defs = NS('defs', {}, svg);
    var sky = NS('linearGradient', { id: o.id + 'wsky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [[0, fin ? '#3b3f6e' : '#8fb9de'], [.6, fin ? '#e9906a' : '#dbe9f3'], [1, fin ? '#f7c58f' : '#eef0e6']].forEach(function (c) { NS('stop', { offset: c[0], 'stop-color': c[1] }, sky); });
    NS('rect', { width: 1000, height: 440, fill: 'url(#' + o.id + 'wsky)' }, svg);
    NS('circle', { cx: fin ? 150 : 860, cy: fin ? 250 : 70, r: fin ? 34 : 24, fill: fin ? '#ffd49a' : '#fff8e2', opacity: .95 }, svg);
    NS('path', { d: 'M0 250 L120 190 L230 230 L360 150 L480 205 L620 130 L760 190 L880 120 L1000 170 V440 H0Z', fill: fin ? '#6d6a86' : '#a9bccb', opacity: .8 }, svg);   // far mountains
    NS('path', { d: wpath(0, 0, 1000) + ' L1000 440 L0 440Z', fill: fin ? '#4f6248' : '#7f9a6c' }, svg);                                   // the ridge
    NS('path', { d: 'M0 410 C200 380 420 400 620 372 C780 350 900 362 1000 340 V440 H0Z', fill: fin ? '#3f513a' : '#6c8a5a' }, svg);
    var g = NS('g', {}, svg), X0 = 60, X1 = 960;
    // 0–2: the old wall of packed earth, low and worn (fading behind the new brick on day 2)
    if (stage <= 2) { var e = wpath(2, X0, X1), u = []; for (var x = X1; x >= X0; x -= 10) u.push(x + ' ' + (wly(x) - 18 - 5 * Math.sin(x / 37))); NS('path', { d: e + ' L' + u.join(' L') + 'Z', fill: '#b08a5a', stroke: '#7a5a32', 'stroke-width': 1.6, opacity: stage === 2 ? .5 : 1 }, g); }
    // 2: brick facing on the lower courses; 3+: the full wall with battlements
    if (stage >= 2) { var hh = stage >= 3 ? 46 : 24, top = [];
      for (var x2 = X1; x2 >= X0; x2 -= 10) top.push(x2 + ' ' + (wly(x2) - hh));
      NS('path', { d: wpath(0, X0, X1) + ' L' + top.join(' L') + 'Z', fill: '#9a9a92', stroke: '#5f5f58', 'stroke-width': 2 }, g);
      for (var c = 1; c < hh / 8; c++) NS('path', { d: wpath(c * 8, X0, X1), fill: 'none', stroke: '#7d7d76', 'stroke-width': 1 }, g);
      if (stage >= 3) for (var m = X0 + 6; m < X1; m += 20) { var my = wly(m) - hh; NS('rect', { x: m - 5, y: my - 11, width: 10, height: 12, fill: '#9a9a92', stroke: '#5f5f58', 'stroke-width': 1.4 }, g); } }
    // 4+: the hollow watchtower on the high point (two floors, arched windows)
    function tower(tx, s, smoke) { var ty = wly(tx), tg = NS('g', { transform: 'translate(' + tx + ',' + ty + ') scale(' + s + ')' }, g);
      NS('path', { d: 'M-40 4 V-96 H40 V4Z', fill: '#a3a39b', stroke: '#5f5f58', 'stroke-width': 2.4 }, tg);
      NS('path', { d: 'M-40 -60 H40', stroke: '#6f6f68', 'stroke-width': 2 }, tg);
      [-22, 0, 22].forEach(function (wx) { NS('path', { d: 'M' + (wx - 6) + ' -68 V-82 Q' + wx + ' -90 ' + (wx + 6) + ' -82 V-68Z', fill: '#2e2e30' }, tg); NS('path', { d: 'M' + (wx - 6) + ' -24 V-38 Q' + wx + ' -46 ' + (wx + 6) + ' -38 V-24Z', fill: '#2e2e30' }, tg); });
      for (var b = -40; b < 40; b += 16) NS('rect', { x: b, y: -108, width: 10, height: 12, fill: '#a3a39b', stroke: '#5f5f58', 'stroke-width': 1.6 }, tg);
      if (smoke) [0, 1, 2].forEach(function (q) { NS('circle', { cx: 6 + q * 9, cy: -126 - q * 24, r: 12 + q * 6, fill: '#e8e4df', opacity: .85 - q * .2 }, tg); }); }
    if (stage >= 4) tower(700, 1, fin);
    if (fin) { tower(300, .7, true); tower(910, .6, true); NS('rect', { width: 1000, height: 440, fill: '#ffb070', opacity: .08 }, svg); }
    // 1–4: a few builders on the slope (figures, no faces)
    if (stage >= 1 && stage < 5 && !o.thumb) [[200, 0], [380, 0], [560, 0]].forEach(function (q) { var y = wly(q[0]) + 22; NS('g', { transform: 'translate(' + q[0] + ',' + y + ')' }, svg).innerHTML = '<circle r="4" cy="-26" fill="#2a2a33"/><path d="M0 -22 v12 m0 0 l-4 10 m4 -10 l4 10 m-9 -18 l5 -6 l5 6" stroke="#2a2a33" stroke-width="2.4" fill="none"/>'; });
    if (stage === 1 || o.stakes) {                                        // day 1: four stakes along the new wall line, joined by a cord
      var cord = NS('path', { d: wpath(30, 120, 860), fill: 'none', stroke: '#6b3d12', 'stroke-width': 2.6, class: 'cord' }, g);
      if (!o.static) { cord.setAttribute('stroke-dasharray', 1500); cord.setAttribute('stroke-dashoffset', o.drawCords ? 0 : 1500); }
      [120, 366, 613, 860].forEach(function (sx, i) {
        var stk = NS('g', { class: 'stake', 'data-i': i, transform: 'translate(' + sx + ',' + (wly(sx) - 30) + ')' }, svg);
        NS('circle', { cx: 6, cy: -14, r: 24, fill: 'transparent' }, stk);
        NS('rect', { x: -3, y: -30, width: 6, height: 62, fill: '#7a4b1b' }, stk);
        NS('path', { d: 'M3 -30 l16 6 -16 6z', fill: '#b03a2e' }, stk);
      });
    }
    return svg;
  }

  /* ═══ Unit 15: the Süleymaniye Mosque, Istanbul (Mimar Sinan, with his builders, stonecutters and craftsmen; 1550–1557) ═══
     The mosque on its terrace above the Golden Horn, side view, as an illustration. Each day adds one layer:
     0 the bare hill · 1 the terrace staked out · 2 the terrace, walls and piers · 3 the half domes · 4 the great dome ·
     5 the minarets · 6 the windows and the lead roofs (finished) · 7 finale: dusk, the opening in 1557, lamps lit in every window.
     Drawn as an illustration, not a measured drawing. */
  var MQ_STAGES = [
    ['Day 0', 'The bare hill'], ['5.15.01', 'Terrace staked'], ['5.15.02', 'Walls and piers'], ['5.15.03', 'The half domes'],
    ['5.15.04', 'The great dome'], ['5.15.05', 'The minarets'], ['5.15.06', 'Windows and roofs'], ['Finale', 'The opening, 1557']];
  var MQY = 330;                                                               // the terrace top
  function drawMosque(svg, stage, o) {
    o = o || {}; svg.innerHTML = '';
    svg.setAttribute('viewBox', '0 0 1000 440');
    var fin = stage >= 7, defs = NS('defs', {}, svg);
    var sky = NS('linearGradient', { id: o.id + 'msky', x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    [[0, fin ? '#2f3566' : '#8fc0e6'], [.65, fin ? '#d9876a' : '#dcecf6'], [1, fin ? '#f3be8a' : '#eef2ea']].forEach(function (c) { NS('stop', { offset: c[0], 'stop-color': c[1] }, sky); });
    NS('rect', { width: 1000, height: 440, fill: 'url(#' + o.id + 'msky)' }, svg);
    NS('circle', { cx: fin ? 860 : 140, cy: fin ? 300 : 70, r: fin ? 30 : 24, fill: fin ? '#ffd49a' : '#fff8e2', opacity: .95 }, svg);
    NS('path', { d: 'M0 360 C200 330 380 345 520 336 C700 324 860 338 1000 330 V440 H0Z', fill: fin ? '#5a5f52' : '#9bb08a' }, svg);   // the third hill
    NS('path', { d: 'M0 400 C240 384 520 396 760 382 C880 376 960 380 1000 378 V440 H0Z', fill: fin ? '#3f4a5e' : '#6f93b0', opacity: .9 }, svg);   // the Golden Horn below
    var g = NS('g', {}, svg), ST2 = '#7a6f5f', SF = fin ? '#cfc3ad' : '#e7dfcf', LD = fin ? '#7c8a92' : '#9aa7ae';
    if (stage >= 2) NS('rect', { x: 190, y: MQY, width: 620, height: 26, fill: '#c9bba0', stroke: ST2, 'stroke-width': 2 }, g);   // the terrace wall
    if (stage >= 2) { NS('rect', { x: 270, y: 230, width: 460, height: 100, fill: SF, stroke: ST2, 'stroke-width': 2.4 }, g);   // the walls
      [270, 382, 618, 706].forEach(function (x) { NS('rect', { x: x, y: 214, width: 24, height: 116, fill: '#ddd3bf', stroke: ST2, 'stroke-width': 2 }, g); });   // buttresses / piers
      NS('path', { d: 'M470 330 V284 Q500 258 530 284 V330', fill: '#5e5446' }, g); }                                         // the door
    if (stage >= 3) { [[350, 230], [650, 230]].forEach(function (c) { NS('path', { d: 'M' + (c[0] - 82) + ' ' + c[1] + ' A82 56 0 0 1 ' + (c[0] + 82) + ' ' + c[1] + 'Z', fill: LD, stroke: '#5d6a72', 'stroke-width': 2 }, g); }); }   // half domes
    if (stage >= 4) { NS('rect', { x: 386, y: 186, width: 228, height: 44, fill: SF, stroke: ST2, 'stroke-width': 2.2 }, g);                    // the drum
      NS('path', { d: 'M376 188 A124 108 0 0 1 624 188Z', fill: LD, stroke: '#5d6a72', 'stroke-width': 2.4 }, g);                           // the great dome
      NS('path', { d: 'M500 80 V58', stroke: '#b08a2e', 'stroke-width': 3 }, g); NS('circle', { cx: 500, cy: 54, r: 5, fill: '#c9a13b' }, g); }
    if (stage >= 5) [[212, 1], [788, 1]].forEach(function (m) { var x = m[0];                                                             // the minarets
      NS('rect', { x: x - 9, y: 96, width: 18, height: MQY - 96, fill: SF, stroke: ST2, 'stroke-width': 2 }, g);
      [150, 214].forEach(function (y) { NS('rect', { x: x - 15, y: y, width: 30, height: 7, fill: '#d6ccb6', stroke: ST2, 'stroke-width': 1.6 }, g); });
      NS('path', { d: 'M' + (x - 10) + ' 96 L' + x + ' 52 L' + (x + 10) + ' 96Z', fill: LD, stroke: '#5d6a72', 'stroke-width': 1.6 }, g); });
    if (stage >= 6) { for (var w = 0; w < 8; w++) { var wx = 400 + w * 26; NS('path', { d: 'M' + wx + ' 224 V206 Q' + (wx + 6) + ' 198 ' + (wx + 12) + ' 206 V224Z', fill: fin ? '#ffd27a' : '#41505a' }, g); }   // drum windows
      [300, 330, 420, 556, 646, 676].forEach(function (wx) { NS('path', { d: 'M' + wx + ' 300 V262 Q' + (wx + 9) + ' 250 ' + (wx + 18) + ' 262 V300Z', fill: fin ? '#ffcf73' : '#41505a' }, g); }); }   // wall windows
    if (fin) NS('rect', { width: 1000, height: 440, fill: '#ffb070', opacity: .07 }, svg);
    if (stage >= 1 && stage < 7 && !o.thumb) [[240, 0], [470, 0], [760, 0]].forEach(function (q) { NS('g', { transform: 'translate(' + q[0] + ',' + (MQY + 22) + ')' }, svg).innerHTML = '<circle r="4" cy="-26" fill="#2a2a33"/><path d="M0 -22 v12 m0 0 l-4 10 m4 -10 l4 10 m-9 -18 l5 -6 l5 6" stroke="#2a2a33" stroke-width="2.4" fill="none"/>'; });
    if (stage === 1 || o.stakes) {                                                                                                   // day 1: four stakes at the terrace corners, joined by a cord
      var cord = NS('path', { d: 'M200 ' + (MQY + 8) + ' H800', fill: 'none', stroke: '#6b3d12', 'stroke-width': 2.6, class: 'cord' }, g);
      if (!o.static) { cord.setAttribute('stroke-dasharray', 1500); cord.setAttribute('stroke-dashoffset', o.drawCords ? 0 : 1500); }
      [200, 400, 600, 800].forEach(function (sx, i) {
        var stk = NS('g', { class: 'stake', 'data-i': i, transform: 'translate(' + sx + ',' + (MQY + 8) + ')' }, svg);
        NS('circle', { cx: 6, cy: -14, r: 24, fill: 'transparent' }, stk);
        NS('rect', { x: -3, y: -30, width: 6, height: 62, fill: '#7a4b1b' }, stk);
        NS('path', { d: 'M3 -30 l16 6 -16 6z', fill: '#b03a2e' }, stk);
      });
    }
    return svg;
  }

  /* ── the build site, by unit ─────────────────────── */
  var SITES = {
    9: { draw: drawPyramid, stages: PY_STAGES, days: 8, last: 9, name: 'the Great Pyramid',
         peek: 'Peek at the finished pyramid', lastLab: 'The last day of Unit 9',
         stakeAria: 'Drive corner stake ', stakeTodo: 'Tap each corner flag to drive its stake',
         stakeDone: 'All four corners are set. The cords pull the square tight.',
         stakeLab: 'Day 1 done: the base is staked.',
         ghost: function (i, n) { return lerp(Lp, Rp, .14 + i * (.72 / Math.max(1, n - 1))); } },
    10: { draw: drawColosseum, stages: CO_STAGES, days: 8, last: 9, name: 'the Colosseum',
         peek: 'Peek at the finished Colosseum', lastLab: 'The last day of Unit 10',
         stakeAria: 'Drive marker ', stakeTodo: 'Tap each flag to drive its marker into the lake bed',
         stakeDone: 'Both axes are marked. The cord pulls the oval true.',
         stakeLab: 'Day 1 done: the oval is staked.',
         ghost: function (i, n) { var th = (26 + i * (128 / Math.max(1, n - 1))) * Math.PI / 180;
           return [Ccx + Crx * Math.cos(Math.PI - th), Ccy + Cry * Math.sin(th) - 8]; } },
    11: { draw: drawTower, stages: TW_STAGES, days: 8, last: 9, name: 'the Leaning Tower of Pisa',
         peek: 'Peek at the tower, fully measured', lastLab: 'The last day of Unit 11',
         stakeAria: 'Drive measuring peg ', stakeTodo: 'Tap each peg to drive it in along the base of the tower',
         stakeDone: 'All four pegs are in. The cord marks a straight line along the base.',
         stakeLab: 'Day 1 done: the base line is marked.',
         ghost: function (i, n) { return tpt(i % 2 ? .75 : -.75, .16 + i * (.62 / Math.max(1, n - 1))); } },
    12: { draw: drawChapel, stages: CH_STAGES, days: 5, last: 6, name: 'the Sistine Chapel ceiling',
         peek: 'Peek at the finished ceiling', lastLab: 'The last day of Unit 12',
         stakeAria: 'Set scaffold beam ', stakeTodo: 'Tap each beam to set it into its hole in the wall',
         stakeDone: 'All four beams are set. The planks lie flat across them.',
         stakeLab: 'Day 1 done: the scaffold is up.',
         ghost: function (i, n) { return [205 + i * (590 / Math.max(1, n - 1)), 118]; } },
    13: { draw: drawParthenon, stages: PA_STAGES, days: 5, last: 6, name: 'the Parthenon',
         peek: 'Peek at the finished temple', lastLab: 'The last day of Unit 13',
         stakeAria: 'Set platform marker ', stakeTodo: 'Tap each marker to set it along the top step of the platform',
         stakeDone: 'All four markers are set. The cord runs straight along the top step: the platform is laid out.',
         stakeLab: 'Day 1 done: the platform is laid out.',
         ghost: function (i, n, d) { var a = d >= 5 ? 1 : 0; return [PAX(a) + i * ((PAX(7 - a) - PAX(a)) / Math.max(1, n - 1)), d >= 5 ? PAT - 55 : d >= 4 ? PAT - 18 : d >= 3 ? PAT + 22 : 262]; } },
    // Unit 14 ghosts: day 2 spreads them wider so they stay clear of yesterday's stakes (5.14.02)
    14: { draw: drawWall, stages: WL_STAGES, days: 4, last: 5, name: 'the Great Wall',
         peek: 'Peek at the finished wall', lastLab: 'The last day of Unit 14',
         stakeAria: 'Drive wall-line stake ', stakeTodo: 'Tap each stake to drive it in along the ridge',
         stakeDone: 'All four stakes are in. The cord marks where the new wall will run along the ridge.',
         stakeLab: 'Day 1 done: the wall line is staked.',
         ghost: function (i, n, d) { var x = d === 2 ? 180 + i * (759 / Math.max(1, n - 1)) : 160 + i * (620 / Math.max(1, n - 1)); return [d >= 4 ? 640 + i * (120 / Math.max(1, n - 1)) : x, d >= 4 ? wly(700) - 60 : wly(x) - (d >= 3 ? 52 : 30)]; } },
    // Unit 15 ghosts: walls (day 2) along the wall, half domes (3) over both sides, the great dome (4), two on each minaret (5), windows (6)
    15: { draw: drawMosque, stages: MQ_STAGES, days: 6, last: 7, name: 'the Süleymaniye Mosque',
         peek: 'Peek at the finished mosque', lastLab: 'The last day of Unit 15',
         stakeAria: 'Drive terrace stake ', stakeTodo: 'Tap each stake to drive it in along the terrace',
         stakeDone: 'All four stakes are in. The cord marks the edge of the terrace where the mosque will stand.',
         stakeLab: 'Day 1 done: the terrace is staked.',
         ghost: function (i, n, d) { var t = i / Math.max(1, n - 1);
           if (d === 3) return [[300, 400, 600, 700][i % 4], 214];
           if (d === 4) return [420 + t * 160, 150];
           if (d === 5) return [i < 2 ? 212 : 788, i % 2 ? 260 : 150];
           if (d === 6) return [330 + t * 340, 286];
           return [300 + t * 400, 296]; } }
  };
  function S() { return SITES[CFG.unit || 9] || SITES[9]; }
  function drawSite(svg, stage, o) { return S().draw(svg, stage, o); }

  function site() {
    var host = $('#bd-site'); if (!host) return;
    var DAY = CFG.day || 1;
    if (DAY > 1) return siteDay(host, DAY);
    var svg = NS('svg', { role: 'img', 'aria-label': 'The building site of ' + S().name }, $('.svgbox', host));
    var done = ST.stakes || [];
    drawSite(svg, 1, { id: 'main', drawCords: done.length === 4 });
    var lab = $('.lab', host), btn = $('#bd-reveal'), msg = $('#bd-site-msg');
    function mark() {
      $$('.stake', svg).forEach(function (s) { var i = +s.getAttribute('data-i'); s.style.cursor = 'pointer'; s.setAttribute('tabindex', 0); s.setAttribute('role', 'button'); s.setAttribute('aria-label', S().stakeAria + (i + 1));
        s.style.opacity = done.indexOf(i) >= 0 ? 1 : .35; });
      msg.textContent = done.length < 4 ? S().stakeTodo + ' (' + done.length + ' of 4).' : S().stakeDone;
    }
    function drive(i) {
      if (done.indexOf(i) >= 0) return; done.push(i); ST.stakes = done; save();
      var s = $('.stake[data-i="' + i + '"]', svg), tr = s.getAttribute('transform');
      tween(380, function (t) { s.setAttribute('transform', tr + ' translate(0,' + (-24 * (1 - t)) + ')'); });
      mark();
      if (done.length === 4) { var c = $('.cord', svg); tween(1600, function (t) { c.setAttribute('stroke-dashoffset', 1500 * (1 - t)); }, function () { lab.classList.add('done'); $('#bd-day').textContent = S().stakeLab; }); }
    }
    svg.addEventListener('click', function (e) { var s = e.target.closest('.stake'); if (s) drive(+s.getAttribute('data-i')); });
    svg.addEventListener('keydown', function (e) { var s = e.target.closest('.stake'); if (s && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); drive(+s.getAttribute('data-i')); } });
    mark();
    // the unit reel
    var reel = $('.bd-reel', host);
    for (var k = 1; k <= S().last; k++) {
      var f = el('figure', k === 1 ? 'now' : (k > 1 ? 'lock' : '')); var sv = NS('svg', { 'aria-hidden': 'true' }, f);
      drawSite(sv, k, { id: 'r' + k, thumb: true, static: true, drawCords: true });
      f.appendChild(el('figcaption', '', S().stages[k][0] + '<br>' + S().stages[k][1])); reel.appendChild(f);
    }
    btn && btn.addEventListener('click', function () { var on = btn.getAttribute('aria-pressed') !== 'true'; btn.setAttribute('aria-pressed', on); btn.textContent = on ? 'Back to today' : S().peek; drawSite(svg, on ? S().last : 1, { id: 'main', drawCords: done.length === 4 }); lab.querySelector('b').textContent = on ? S().lastLab : 'Day 1 of ' + S().days; mark(); });
  }

  /* day 2+: tap the ghost blocks to finish today's stage */
  function siteDay(host, DAY) {
    var svg = NS('svg', { role: 'img', 'aria-label': 'The building site of ' + S().name + ', day ' + DAY }, $('.svgbox', host));
    var N = 4, done = ST.blocks || [], lab = $('.lab', host), btn = $('#bd-reveal'), msg = $('#bd-site-msg'), D = decAll(CFG.site || {});
    function ghosts() {
      $$('.gblk', svg).forEach(function (n) { n.remove(); });
      if (done.length >= N) return;
      for (var i = 0; i < N; i++) { var q = S().ghost(i, N, DAY), on = done.indexOf(i) >= 0;
        var gb = NS('g', { class: 'gblk', 'data-i': i, transform: 'translate(' + q[0] + ',' + (q[1] - 6) + ')', tabindex: 0, role: 'button', 'aria-label': 'Set block ' + (i + 1), style: 'cursor:pointer' }, svg);
        NS('rect', { x: -26, y: -26, width: 52, height: 26, rx: 2, fill: on ? '#d8b06d' : 'rgba(255,255,255,.55)', stroke: on ? '#8a6417' : '#fff', 'stroke-width': 2, 'stroke-dasharray': on ? '' : '5 4' }, gb);
        if (!on) NS('text', { x: 0, y: -8, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 900, fill: '#6b4700', text: 'tap' }, gb); }
    }
    function draw() {
      drawSite(svg, done.length >= N ? DAY : DAY - 1, { id: 'main', drawCords: true, static: true }); ghosts();
      msg.textContent = done.length < N ? (D.todo || 'Tap each block to set it') + ' (' + done.length + ' of ' + N + ').' : (D.doneMsg || 'Done for today.');
      if (done.length >= N) { lab.classList.add('done'); $('#bd-day').textContent = D.doneLab || ('Day ' + DAY + ' done.'); }
    }
    function set(i) { if (done.indexOf(i) >= 0) return; done.push(i); ST.blocks = done; save(); draw(); if (done.length >= N) document.dispatchEvent(new CustomEvent('bd-done')); }
    svg.addEventListener('click', function (e) { var g = e.target.closest('.gblk'); if (g) set(+g.getAttribute('data-i')); });
    svg.addEventListener('keydown', function (e) { var g = e.target.closest('.gblk'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); set(+g.getAttribute('data-i')); } });
    draw();
    var reel = $('.bd-reel', host);
    for (var k = 1; k <= S().last; k++) { var f = el('figure', k === DAY ? 'now' : (k > DAY ? 'lock' : '')); var sv = NS('svg', { 'aria-hidden': 'true' }, f);
      drawSite(sv, k, { id: 'r' + k, thumb: true, static: true, drawCords: true }); f.appendChild(el('figcaption', '', S().stages[k][0] + '<br>' + S().stages[k][1])); reel.appendChild(f); }
    btn && btn.addEventListener('click', function () { var on = btn.getAttribute('aria-pressed') !== 'true'; btn.setAttribute('aria-pressed', on); btn.textContent = on ? 'Back to today' : S().peek;
      if (on) { drawSite(svg, S().last, { id: 'main', static: true }); } else draw(); lab.querySelector('b').textContent = on ? S().lastLab : 'Day ' + DAY + ' of ' + S().days; });
  }

  /* ═══ the builder's window ═══════════════════════════════ */
  function Win(host, cfg) {
    decAll(cfg);
    var i = -1, typing = null, lines = cfg.lines, picked = ST[cfg.id + '-predict'];
    host.innerHTML =
      '<div class="top"><span class="ttl">' + cfg.title + '</span><span class="tr"><button type="button" class="snd" aria-pressed="true">🔊 Voice on</button> ' + cfg.tag + '</span></div>' +
      '<div class="bd-cam">' + cfg.scenes.map(function (s, k) { return '<div class="layer' + (k ? ' off' : '') + '" data-scene="' + s.id + '"><div class="pic" style="background-image:url(' + s.img + ')"></div>' + (s.svg || '') + '<div class="vignette"></div>' + (s.cap ? '<div class="cap">' + s.cap + '</div>' : '') + '</div>'; }).join('') +
      (IMGS().walk || IMGS().full ? '<img class="bd-walk" src="' + (IMGS().walk || IMGS().full) + '" alt="">' : '') +
      '<div class="bd-close" role="dialog" aria-modal="false"><div class="im"></div><div class="tx"></div><button class="x" type="button">Close ✕</button></div>' +
      '<div class="bd-play"><button type="button">▶ Step into the window</button></div></div>' +
      '<div class="bd-talk"><div class="bd-face">' + face(G().name) + '</div><div class="bd-say" aria-live="polite"><div class="who">' + G().name + ' · ' + G().role.toLowerCase() + '</div><div class="line"></div><div class="extra"></div>' +
      '<div class="bd-ctrls"><button class="bd-btn ghost back" type="button">◀ Back</button><button class="bd-btn next" type="button">Next ▶</button><span class="bd-count"></span></div></div></div>';
    var snd = new Audio(), sndOn = ST.voice !== false;
    var cam = $('.bd-cam', host), close = $('.bd-close', host), line = $('.line', host), extra = $('.extra', host), next = $('.next', host), back = $('.back', host), count = $('.bd-count', host);
    function scene(id) { $$('.layer', cam).forEach(function (l) { l.classList.toggle('off', l.getAttribute('data-scene') !== id); }); return $('.layer[data-scene="' + id + '"]', cam); }
    function place(layer, v, u, w) {
      var sc = cfg.scenes.filter(function (s) { return s.id === layer.getAttribute('data-scene'); })[0], C = cam.clientWidth / cam.clientHeight, ar = sc.ar || C;
      var x = u, y = w; if (ar < C) { var hI = C / ar; y = w * hI - (hI - 1) / 2; } else { var wI = ar / C; x = u * wI - (wI - 1) / 2; }
      v = v || [0, 0, 1]; return [(x - v[0]) * v[2] * 100, (y - v[1]) * v[2] * 100];
    }
    function camTo(layer, v) { var p = $('.pic', layer); v = v || [0, 0, 1]; p.style.transform = 'scale(' + v[2] + ') translate(' + (-v[0] * 100) + '%,' + (-v[1] * 100) + '%)'; }
    function clear() { $$('.bd-hot,.bd-mtag', cam).forEach(function (n) { n.remove(); }); close.classList.remove('on'); }
    function type(txt, cb, ms) {
      clearInterval(typing); line.innerHTML = ''; var k = 0, step = ms ? Math.max(12, ms * .85 / (txt.length / 2)) : 18;
      if (reduced) { line.textContent = txt; cb && cb(); return; }
      typing = setInterval(function () { k += 2; line.innerHTML = txt.slice(0, k) + '<span class="caret"></span>'; if (k >= txt.length) { clearInterval(typing); line.textContent = txt; cb && cb(); } }, step);
    }
    function speak(L, cb) {
      snd.pause(); var src = L.audio && (window.BD_AUDIO && BD_AUDIO[L.audio] || L.audio);
      if (!src || !sndOn) { type(L.say, cb); return; }
      snd.src = src; var started = false;
      snd.onloadedmetadata = function () { if (started) return; started = true; type(L.say, cb, snd.duration * 1000); };
      snd.play().catch(function () { if (!started) { started = true; type(L.say, cb); } });
      setTimeout(function () { if (!started) { started = true; type(L.say, cb); } }, 900);
    }
    var sb = $('.snd', host); function sndUI() { sb.setAttribute('aria-pressed', sndOn); sb.textContent = sndOn ? '🔊 Voice on' : '🔇 Voice off'; }
    sb.addEventListener('click', function () { sndOn = !sndOn; ST.voice = sndOn; save(); sndUI(); if (!sndOn) snd.pause(); }); sndUI();
    function showClose(c) {
      $('.im', close).style.backgroundImage = 'url(' + c.img + ')'; $('.im', close).style.backgroundSize = c.fit || 'contain'; $('.im', close).style.backgroundPosition = c.pos || 'center';
      $('.tx', close).innerHTML = '<h4>' + c.title + '</h4><p>' + c.text + '</p>' + (c.credit ? '<small>' + c.credit + '</small>' : '');
      close.classList.add('on'); $('.x', close).focus();
    }
    $('.x', close).addEventListener('click', function () { close.classList.remove('on'); var h = $('.bd-hot:not(.done)', cam) || $('.bd-hot', cam); gate(); });
    function gate() { var L = lines[i]; if (!L) return; var need = (L.hot || []).filter(function (h) { return !h.done; }).length; var needPick = L.choice && !picked; next.disabled = !!(need || needPick); count.textContent = need ? 'Tap the glowing ring' + (need > 1 ? 's' : '') + ' (' + need + ' left)' : (i + 1) + ' of ' + lines.length; }
    function go(n) {
      if (n < 0 || n >= lines.length) return; i = n; var L = lines[i]; clear(); extra.innerHTML = '';
      var layer = scene(L.scene); camTo(layer, L.cam);
      back.disabled = i === 0;
      next.textContent = i === lines.length - 1 ? 'Close window ✓' : 'Next ▶';
      (L.tags || []).forEach(function (t) { var m = el('div', 'bd-mtag', t.text); var pp = place(layer, L.cam, t.x, t.y); m.style.left = pp[0] + '%'; m.style.top = pp[1] + '%'; layer.appendChild(m); setTimeout(function () { m.classList.add('on'); }, 900); });
      (L.hot || []).forEach(function (h) {
        var b = el('button', 'bd-hot' + (h.done ? ' done' : ''), '<span class="lbl">' + h.label + '</span>'); b.type = 'button'; b.setAttribute('aria-label', h.label);
        var pp = place(layer, L.cam, h.x, h.y); b.style.left = pp[0] + '%'; b.style.top = pp[1] + '%'; layer.appendChild(b);
        b.addEventListener('click', function () { h.done = true; b.classList.add('done'); showClose(h.close); gate(); });
      });
      speak(L, function () {
        if (L.choice) {
          var box = el('div', 'bd-choices'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', L.choice.prompt);
          L.choice.opts.forEach(function (o) { var b = el('button', 'bd-choice' + (picked === o.id ? ' picked' : ''), o.text); b.type = 'button';
            b.addEventListener('click', function () { picked = o.id; ST[cfg.id + '-predict'] = o.id; save(); $$('.bd-choice', box).forEach(function (x) { x.classList.remove('picked'); }); b.classList.add('picked'); gate(); document.dispatchEvent(new CustomEvent('bd-predict')); });
            box.appendChild(b); });
          extra.appendChild(box);
        }
        if (L.task) { extra.appendChild(el('div', 'bd-your', '<b class="k">Your job</b>' + L.task.text)); }
      });
      gate();
    }
    next.addEventListener('click', function () { if (i === lines.length - 1) { host.classList.add('finished'); document.body.classList.remove('bd-inwin'); var w = $('.bd-walk', host); if (w) w.classList.remove('in'); count.textContent = 'Window finished. You can replay it any time.'; return; } go(i + 1); });
    back.addEventListener('click', function () { go(i - 1); });
    $('.bd-play button', host).addEventListener('click', function () { $('.bd-play', host).remove(); host.classList.add('live'); document.body.classList.add('bd-inwin'); var w = $('.bd-walk', host); if (w) w.classList.add('in'); go(0); next.focus(); });
    // the guide is in the window only while it plays and is on screen; otherwise he goes back to his scaffold
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (!host.classList.contains('live')) return; document.body.classList.toggle('bd-inwin', es[0].isIntersecting && !host.classList.contains('finished')); var w = $('.bd-walk', host); if (w) w.classList.toggle('in', es[0].isIntersecting && !host.classList.contains('finished')); }, { threshold: .35 }).observe(host);
    // thumbnail before play: first scene, wide
    camTo($('.layer', cam), cfg.lines[0].cam);
    line.textContent = cfg.teaser; back.disabled = true; next.disabled = true;
  }

  /* ═══ the surveyor's zoom (number line, ten equal parts at every level) ═══
     All math in whole thousandths of a meter (millimeters) so nothing rounds.  */
  var PLACE = [{ k: 't', name: 'tenth', each: '0.1', col: '#8a5a00', fill: ['#f7ebc9', '#efdca8'], unit: 'decimeter' }, { k: 'h', name: 'hundredth', each: '0.01', col: '#1e7a4c', fill: ['#d7efe2', '#bfe4cf'], unit: 'centimeter' }, { k: 'th', name: 'thousandth', each: '0.001', col: '#b0336a', fill: ['#fbe3ec', '#f5cddd'], unit: 'millimeter' }];
  function fmt(mm, places) { var w = Math.floor(mm / 1000), f = String(mm % 1000).padStart(3, '0'); return places ? w + '.' + f.slice(0, places) : String(w); }
  function Zoom(host, cfg) {
    if (!host) return;
    var T = cfg.target, lvl = 0, a = Math.floor(T / 1000) * 1000, kf = -1, hintN = 0, busy = false;
    var saved = ST[cfg.id]; if (saved && saved.done) { lvl = 3; }
    host.innerHTML =
      '<div class="bd-zhead"><div class="bd-crumbs" aria-hidden="true"><span data-l="0">1 meter</span><i>→</i><span data-l="1">1 tenth</span><i>→</i><span data-l="2">1 hundredth</span><i>→</i><span data-l="3">found it</span></div>' +
      '<div><button class="bd-btn ghost out" type="button">🔍− Zoom out</button> <button class="bd-btn ghost reset" type="button">Start over</button></div></div>' +
      '<svg class="bd-zsvg" viewBox="0 0 1000 330" tabindex="0" role="application" aria-label="' + cfg.aria + '"></svg>' +
      '<div class="bd-readout"><div class="bd-num" aria-live="polite"></div><div class="bd-pv"><div>whole meters<div class="v o"></div></div><div>tenths<div class="v t"></div></div><div>hundredths<div class="v h"></div></div><div>thousandths<div class="v th"></div></div></div></div>' +
      '<div class="bd-fb" role="status"></div>' +
      '<div class="bd-help"><button type="button" class="hint">💡 Hint</button></div><div class="bd-hint"></div>' +
      '<div class="bd-size"></div>';
    var svg = $('svg', host), fb = $('.bd-fb', host), num = $('.bd-num', host), hint = $('.bd-hint', host), size = $('.bd-size', host);
    var X0 = 60, X1 = 940, W = X1 - X0, VW = 1000, FS = 1, nar = false;
    function layout() { nar = host.clientWidth < 560; VW = nar ? 560 : 1000; FS = nar ? 1.25 : 1; X0 = nar ? 46 : 60; X1 = VW - X0; W = X1 - X0; svg.setAttribute('viewBox', '0 0 ' + VW + ' ' + (nar ? 360 : 330)); }
    addEventListener('resize', function () { var o = nar; layout(); if (o !== nar) draw(); });
    function span() { return [1000, 100, 10][Math.min(lvl, 2)]; }
    function xOf(mm) { return X0 + (mm - a) / span() * W; }
    function readout() {
      var w = fmt(T, 0), f = String(T % 1000).padStart(3, '0'), cls = ['t', 'h', 'th'];
      num.innerHTML = '<span class="d o">' + w + '</span>.' + [0, 1, 2].map(function (k) { return k < lvl ? '<span class="d ' + cls[k] + '">' + f[k] + '</span>' : '<span class="d blank">_</span>'; }).join('') + '<span class="u">m</span>';
      var last = $$('.d', num)[lvl]; if (last && lvl > 0) { last.classList.add('pop'); }
      $('.v.o', host).textContent = w; ['t', 'h', 'th'].forEach(function (c, k) { $('.v.' + c, host).textContent = k < lvl ? f[k] : ''; });
      $$('.bd-crumbs span', host).forEach(function (s) { s.classList.toggle('on', +s.getAttribute('data-l') === lvl); });
    }
    function draw(fadeIn) {
      layout(); svg.innerHTML = ''; var MID = VW / 2; var sp = span(), P = PLACE[Math.min(lvl, 2)], g = NS('g', { class: 'z' }, svg);
      var unit = ['1 meter', '1 tenth of a meter', '1 hundredth of a meter'][Math.min(lvl, 2)];
      NS('text', { x: MID, y: 34, 'text-anchor': 'middle', 'font-size': 22 * FS, 'font-weight': 800, fill: '#3a2700', text: 'This whole rod is ' + unit + '.' }, g);
      if (nar) { NS('text', { x: MID, y: 62, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 700, fill: P.col, text: '10 equal parts. Each part is' }, g); NS('text', { x: MID, y: 84, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 800, fill: P.col, text: '1 ' + P.name + ' (' + P.each + ' m) = 1 ' + P.unit + '.' }, g); }
      else NS('text', { x: MID, y: 62, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 700, fill: P.col, text: '10 equal parts. Each part is 1 ' + P.name + ' (' + P.each + ' m), 1 ' + P.unit + '.' }, g);
      var oy = nar ? 22 : 0; g = NS('g', { transform: 'translate(0,' + oy + ')' }, g);
      // brace
      NS('path', { d: 'M' + X0 + ' 92 q0 -10 10 -10 H' + (MID - 10) + ' q10 0 10 -10 q0 10 10 10 H' + (X1 - 10) + ' q10 0 10 10', fill: 'none', stroke: '#8a6417', 'stroke-width': 2 }, g);
      for (var s = 0; s < 10; s++) {
        var r = NS('rect', { x: X0 + s * W / 10, y: 110, width: W / 10, height: 56, fill: P.fill[s % 2], stroke: '#8a6417', 'stroke-width': 1.5, class: 'seg' + (s === kf ? ' kfoc' : ''), 'data-s': s }, g);
        if (lvl === 2) r.setAttribute('class', 'seg2');
      }
      for (var t = 0; t <= 10; t++) {
        var x = X0 + t * W / 10, big = t === 0 || t === 10;
        NS('line', { x1: x, y1: 104, x2: x, y2: 180, stroke: '#3a2700', 'stroke-width': big ? 4 : 2.2 }, g);
        var mm = a + t * sp / 10, places = lvl + 1;
        var txt = big && lvl === 0 ? fmt(mm, 0) : fmt(mm, places).replace(/0+$/, function (z) { return lvl === 0 ? '' : z; });
        if (lvl === 0) txt = t === 0 ? fmt(mm, 0) : t === 10 ? fmt(mm, 0) : fmt(mm, 1);
        if (lvl === 1) txt = fmt(mm, 2); if (lvl === 2) txt = fmt(mm, 3);
        if (!nar || big || t % 2 === 0) NS('text', { x: x, y: 210, 'text-anchor': 'middle', 'font-size': (big ? 21 : 17) * (nar ? 1.05 : 1), 'font-weight': big ? 900 : 700, fill: '#3a2700', class: big ? 'endl' : 'midl', text: txt }, g);
        if (lvl === 2) { var hit = NS('rect', { x: x - 24, y: 96, width: 48, height: 92, fill: 'transparent', class: 'tick-hit', 'data-t': t, style: 'cursor:pointer' }, g); if (t === kf) NS('rect', { x: x - 20, y: 98, width: 40, height: 88, fill: 'none', stroke: '#1f3f8f', 'stroke-width': 4, rx: 6 }, g); }
      }
      // the corner stake at the true end of the side
      var sx = xOf(T);
      var stake = NS('g', { transform: 'translate(' + sx + ',0)', 'pointer-events': 'none' }, g);
      NS('rect', { x: -4, y: 74, width: 8, height: 118, fill: '#7a4b1b' }, stake); NS('path', { d: 'M4 74 l30 11 -30 11z', fill: '#c0392b' }, stake);
      NS('text', { x: 40, y: 92, 'font-size': 16, 'font-weight': 800, fill: '#c0392b', text: cfg.stakeLabel }, stake);
      // a lens line under the rod showing what you are about to open
      NS('text', { x: MID, y: 258, 'text-anchor': 'middle', 'font-size': 19 * (nar ? 1.05 : 1), 'font-weight': 700, fill: '#4a4237', text: lvl < 2 ? (nar ? 'Tap the part with the flag.' : 'Which part holds the flag? Tap it to zoom in.') : lvl === 2 ? (nar ? 'Tap the mark under the flag.' : 'Now the flag sits right on a mark. Tap that mark.') : '' }, g);
      if (lvl === 3) drawDone($('g.z', svg));
      if (fadeIn && !reduced) { g.style.opacity = 0; tween(500, function (k) { g.style.opacity = k; }); }
      readout();
    }
    function drawDone(g) {
      g.innerHTML = '';
      NS('text', { x: VW / 2, y: 60, 'text-anchor': 'middle', 'font-size': nar ? 24 : 26, 'font-weight': 900, fill: '#3a2700', text: cfg.doneText }, g);
      // three nested bars: 1 m → 0.1 m → 0.01 m with the picks lit
      var f = String(T % 1000).padStart(3, '0');
      [0, 1, 2].forEach(function (L) {
        var y = 92 + L * 70, P = PLACE[L], pick = +f[L];
        for (var s = 0; s < 10; s++) NS('rect', { x: X0 + s * W / 10, y: y, width: W / 10, height: 34, fill: (L < 2 ? s < pick : s < pick) ? P.col : P.fill[s % 2], opacity: (L < 2 ? s < pick : s < pick) ? .85 : 1, stroke: '#8a6417' }, g);
        NS('text', { x: X0, y: y - 6, 'font-size': 16, 'font-weight': 800, fill: P.col, text: pick + ' ' + P.name + (pick === 1 ? '' : 's') + (L === 0 ? ' of the last meter' : L === 1 ? ' of that tenth' : ' of that hundredth') }, g);
      });
    }
    function pickSeg(s) {
      if (busy || lvl > 1) return; var sp = span(), lo = a + s * sp / 10, hi = lo + sp / 10;
      if (T >= lo && T < hi) { zoomInto(s, lo); }
      else { hintN = Math.max(hintN, 1); fb.className = 'bd-fb bad'; fb.textContent = 'Look at the red flag. Is it in that part? ' + (T < lo ? 'The flag is to the left.' : 'The flag is to the right.'); }
    }
    function pickTick(t) {
      if (busy || lvl !== 2) return; var mm = a + t;
      if (mm === T) { lvl = 3; ST[cfg.id] = { done: true }; save(); fb.className = 'bd-fb ok'; fb.textContent = cfg.okText; draw(true); finish(); }
      else { fb.className = 'bd-fb bad'; fb.textContent = 'That mark is ' + fmt(mm, 3) + '. The flag is ' + (T < mm ? 'to the left of it.' : 'to the right of it.'); }
    }
    function zoomInto(s, lo) {
      busy = true; fb.className = 'bd-fb ok'; fb.textContent = 'Zooming in ×10 …'; var g = $('g.z', svg), cx = X0 + (s + .5) * W / 10;
      tween(900, function (k) { var sc = 1 + 9 * k, tx = (500 - cx * sc) * k + (1 - k) * 0; g.setAttribute('transform', 'translate(' + (cx * (1 - sc) + (VW / 2 - cx) * k) + ',' + 0 + ') scale(' + sc + ',1)'); g.style.opacity = 1 - k * .85; },
        function () { a = lo; lvl++; kf = -1; busy = false; fb.textContent = lvl === 1 ? 'You zoomed into one tenth. It holds 10 hundredths.' : 'You zoomed into one hundredth. It holds 10 thousandths.'; draw(true); hint.classList.remove('on'); hintN = 0; svg.focus({ preventScroll: true }); });
    }
    function finish() {
      size.classList.add('on'); size.innerHTML = cfg.sizeHTML;
      host.classList.add('done'); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true }));
    }
    svg.addEventListener('click', function (e) { var r = e.target.closest('.seg'); if (r) return pickSeg(+r.getAttribute('data-s')); var h = e.target.closest('.tick-hit'); if (h) pickTick(+h.getAttribute('data-t')); });
    svg.addEventListener('keydown', function (e) {
      if (lvl === 3) return; var max = lvl === 2 ? 10 : 9;
      if (e.key === 'ArrowRight') { kf = Math.min(max, kf + 1); draw(); e.preventDefault(); }
      else if (e.key === 'ArrowLeft') { kf = Math.max(0, kf - 1); draw(); e.preventDefault(); }
      else if ((e.key === 'Enter' || e.key === ' ') && kf >= 0) { e.preventDefault(); lvl === 2 ? pickTick(kf) : pickSeg(kf); }
    });
    $('.out', host).addEventListener('click', function () { if (busy || lvl === 0) return; if (lvl === 3) lvl = 2; else { lvl--; } a = lvl === 0 ? Math.floor(T / 1000) * 1000 : lvl === 1 ? Math.floor(T / 100) * 100 : Math.floor(T / 10) * 10; if (lvl === 0) a = Math.floor(T / 1000) * 1000; size.classList.remove('on'); fb.textContent = ''; draw(true); });
    $('.reset', host).addEventListener('click', function () { host.classList.remove('done'); lvl = 0; a = Math.floor(T / 1000) * 1000; kf = -1; delete ST[cfg.id]; save(); fb.textContent = ''; size.classList.remove('on'); draw(true); });
    $('.hint', host).addEventListener('click', function () { hintN = Math.min(3, hintN + 1); hint.classList.add('on'); hint.innerHTML = cfg.hints[Math.min(lvl, 2)][hintN - 1] || cfg.hints[Math.min(lvl, 2)].slice(-1)[0]; });
    if (lvl === 3) { a = Math.floor(T / 10) * 10; draw(); finish(); } else draw();
  }

  /* ═══ thousandths block: one hundredth opens into ten thousandths ═══ */
  function Block(host) {
    var openSq = ST.blockSq == null ? null : ST.blockSq, shade = ST.blockShade || 0;
    host.innerHTML = '<div class="bd-grid-wrap"><div><svg class="bd-gsvg big" viewBox="0 0 420 420" role="img" aria-label="A whole cut into 100 equal squares"></svg><p class="bd-mini">The whole square is 1. Each small square is 1 hundredth.</p></div>' +
      '<div><svg class="bd-gsvg zoomed" viewBox="0 0 420 420" role="application" aria-label="One hundredth, zoomed in"></svg><div class="bd-num" style="margin-top:10px;font-size:40px" aria-live="polite"></div><p class="bd-fb blk" role="status"></p></div></div>';
    var big = $('.big', host), zm = $('.zoomed', host), num = $('.bd-num', host), fb = $('.blk', host);
    function drawBig() {
      big.innerHTML = '';
      for (var r = 0; r < 10; r++) for (var c = 0; c < 10; c++) { var k = r * 10 + c, full = k === openSq && shade === 10;
        NS('rect', { x: 10 + c * 40, y: 10 + r * 40, width: 40, height: 40, fill: full ? '#1e8c5a' : k === openSq ? '#efe2ff' : '#fff', stroke: k === openSq ? '#8a3fc1' : '#9db8a8', 'stroke-width': k === openSq ? 4 : 1, class: 'c', 'data-k': k, tabindex: openSq == null ? 0 : -1 }, big); }
      if (openSq != null && !reduced) { var r0 = Math.floor(openSq / 10), c0 = openSq % 10; NS('path', { d: 'M' + (50 + c0 * 40) + ' ' + (10 + r0 * 40) + ' L420 0 M' + (50 + c0 * 40) + ' ' + (50 + r0 * 40) + ' L420 420', stroke: '#8a3fc1', 'stroke-dasharray': '5 5', 'stroke-width': 2 }, big); }
    }
    function drawZoom() {
      zm.innerHTML = '';
      if (openSq == null) { NS('text', { x: 210, y: 200, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#7a6a4c', text: 'Tap any small square' }, zm); NS('text', { x: 210, y: 228, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 700, fill: '#7a6a4c', text: 'to open it up.' }, zm); num.innerHTML = '<span class="blank">0.000</span>'; return; }
      for (var s = 0; s < 10; s++) NS('rect', { x: 10 + s * 40, y: 10, width: 40, height: 400, fill: s < shade ? '#8a3fc1' : '#f6efff', stroke: '#8a3fc1', 'stroke-width': 2, class: 'c', 'data-s': s, style: 'cursor:pointer' }, zm);
      var f = shade === 10 ? '010' : '00' + shade;
      num.innerHTML = '0.<span class="t">' + f[0] + '</span><span class="h">' + f[1] + '</span><span class="th">' + f[2] + '</span>';
      fb.className = 'bd-fb blk ' + (shade === 10 ? 'ok' : '');
      fb.textContent = shade === 0 ? 'This one hundredth is cut into 10 equal slices. Tap slices to shade them.' : shade < 10 ? shade + ' thousandth' + (shade > 1 ? 's' : '') + ' shaded.' : '10 thousandths fill the whole hundredth. 0.010 and 0.01 name the same amount.';
    }
    big.addEventListener('click', function (e) { var r = e.target.closest('.c'); if (!r || openSq != null) return; openSq = +r.getAttribute('data-k'); ST.blockSq = openSq; save(); drawBig(); drawZoom(); });
    zm.addEventListener('click', function (e) { var r = e.target.closest('.c'); if (!r) return; var s = +r.getAttribute('data-s'); shade = s + 1 === shade ? s : s + 1; ST.blockShade = shade; save(); drawZoom(); drawBig(); });
    drawBig(); drawZoom();
  }

  /* ── answer boxes ─────────────────────────────── */
  function norm(v) { v = String(v).trim().replace(/[\s,]/g, ''); if (/^-?\d*\.?\d+$/.test(v)) { var n = parseFloat(v); return String(Math.round(n * 1e6) / 1e6); } return v.toLowerCase(); }
  /* specific hints for common wrong answers; then the author's hint */
  function diagnose(inp, ans, v) {
    var a = parseFloat(String(ans).replace(/,/g, '')), x = parseFloat(String(v).replace(/[\s,]/g, '')), h = inp.getAttribute('data-hint'), lab = inp.getAttribute('aria-label') || '';
    inp._tries = (inp._tries || 0) + 1;
    /* division pages (a sharing chart is on the page, 5.10.05+): a remainder or a point in the wrong place (5.10.06) */
    var DIV = !!document.querySelector('.bd-share');
    if (DIV && /\d\s*r\s*\d/i.test(String(v))) return 'Do not stop at a remainder. Write a 0 after the last digit, trade the leftover down into that place, and keep sharing.' + (h ? ' ' + h : '');
    if (isNaN(x)) return 'Type a number.';
    var isDec = /\./.test(String(ans)), near = function (p, q) { return Math.abs(p - q) < 1e-9; };
    if (isDec) {
      var pl = (String(ans).split('.')[1] || '').length, unit = ['tenths', 'hundredths', 'thousandths'][pl - 1] || 'thousandths', ord = ['1st', '2nd', '3rd'][pl - 1] || '3rd', P10 = Math.pow(10, pl);
      if (String(x).replace(/0/g, '') === String(a).replace(/0/g, '') && x > a && String(x).replace('.', '').replace(/^0+/, '') !== String(a).replace('.', '').replace(/^0+/, '')) return 'Check for an empty place. It needs a 0 to hold it.' + (h ? ' ' + h : '');
      if (near(x, a * P10) && a < 1) return 'That counts the ' + unit + '. Now write it as a decimal: ' + Math.round(a * P10) + ' ' + unit + ' = 0.___ . The last digit goes in the ' + ord + ' place after the point.';
      if (DIV && x < a && String(a).indexOf(String(x)) === 0 && /\./.test(String(x))) return 'Not finished yet: a leftover is still waiting. Write a 0 after the last digit, trade the leftover down, and keep sharing until nothing is left.' + (h ? ' ' + h : '');
      if (DIV) { var f = [10, 100, 1000].filter(function (m) { return near(x, a * m) || near(x, a / m); })[0];
        if (f) return 'Too ' + (x > a ? 'big' : 'small') + ' by ' + (f === 1000 ? '1,000' : f) + ' times. Keep the point in the answer right above the point in the number you are sharing.' + (h ? ' ' + h : ''); }
      if (near(x, a * 10)) return a < 0.1 ? 'Too big by 10 times. Is there a 0 in the tenths place?' : 'Too big by 10 times. Check where the point goes: ' + unit + ' are the ' + ord + ' place after the point.';
      if (near(x, a / 10)) return String(x).replace(/^0\.0*|\./g, '') === String(a).replace(/^0\.0*|\./g, '') && !/^0\.0/.test(String(x)) ? 'Too small by 10 times. The point is one place too far left: count the places after the point again.' : 'Too small by 10 times. You have one zero too many.';
      if (near(x, a * 100) || near(x, a * 1000)) return 'Check the places. ' + unit.charAt(0).toUpperCase() + unit.slice(1) + ' are the ' + ord + ' place after the point.';
    }
    if (/denominator/.test(lab)) {
      if (x === 100 && a === 1000) return 'Thousandths: how many make 1 whole? 1,000, not 100.';
      if (x === 10 && a === 1000) return 'Thousandths: how many make 1 whole? 1,000.';
      var fr = inp.closest('.bd-fr'), top = fr && fr.querySelector('.bd-ans');
      if (top) { var tv = parseFloat(top.value), ta = parseFloat(top.getAttribute('data-a')); if (tv && near(tv / x, ta / a) && x < a) return 'Same amount! Here, use a denominator of ' + a.toLocaleString('en-US') + ' to show the place.'; if (tv && near(tv / x, ta / a) && x !== a) return 'Same amount, but not in simplest form. Divide the numerator and denominator again by the same number.'; }
    }
    if (/numerator/.test(lab)) {
      var fr2 = inp.closest('.bd-fr'), bot = fr2 && fr2.querySelectorAll('.bd-ans')[1];
      if (bot) { var bv = parseFloat(bot.value), ba = parseFloat(bot.getAttribute('data-a')); if (bv && near(x / bv, a / ba) && bv < ba) return 'Same amount! Here, use a denominator of ' + ba.toLocaleString('en-US') + ' to show the place.'; if (bv && near(x / bv, a / ba) && bv !== ba) return 'Same amount, but not in simplest form. Divide the numerator and denominator again by the same number.'; }
    }
    if (!isDec && Math.abs(x - a) <= 2 && a > 5) return 'Close! Count again carefully.' + (h ? ' ' + h : '');
    return h || (inp._tries > 1 ? 'Not yet. Look back at the example above.' : 'Not yet. Look again.');
  }
  function answers() {
    $$('.bd-ans').forEach(function (inp) {
      var k = 'ans-' + inp.id; if (ST[k]) inp.value = ST[k];
      var fb = el('span', 'bd-afb'); fb.setAttribute('role', 'status'); (inp.closest('.bd-fr') || inp).insertAdjacentElement('afterend', fb);
      /* an arrow to send the answer in, beside Enter (Porter, 1 Dec 2026): one per box, one per fraction pair; not in the tight grids */
      var fr = inp.closest('.bd-fr'), grp = fr ? $$('.bd-ans', fr) : [inp];
      if (!inp.closest('.bd-pvin, .bd-ldiv') && grp[grp.length - 1] === inp) {
        var go = el('button', 'bd-go', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h13M12 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>');
        go.type = 'button'; go.setAttribute('aria-label', 'Check this answer');
        (fr || inp).insertAdjacentElement('afterend', go);
        go.addEventListener('click', function () { grp.forEach(function (x) { x.dispatchEvent(new Event('change')); }); });
      }
      function chk(quiet) {
        var v = inp.value; if (!v.trim()) { inp.className = 'bd-ans'; fb.textContent = ''; return; }
        var exact = (inp.getAttribute('data-a') || '').split('|'), ok = exact.indexOf(v.trim().replace(/[\s,]/g, '')) >= 0;
        // decimal answers must keep the digits the place needs (0.06 ≠ .06 is fine; 0.6 ≠ 0.06)
        if (!ok && exact.some(function (a) { return /\./.test(a); })) ok = exact.some(function (a) { return norm(a) === norm(v); });
        var lead = ok && /^\s*\./.test(v);
        if (lead) ok = false;
        inp.className = 'bd-ans ' + (ok ? 'ok' : 'bad');
        fb.textContent = ok ? '' : lead ? 'Write a 0 in the ones place, like 0' + v.trim() + '.' : diagnose(inp, exact[0], v);
        fb.className = 'bd-afb' + (ok ? '' : ' bad');
        if (!quiet) document.dispatchEvent(new CustomEvent('bd-check'));
      }
      inp.addEventListener('input', function () { ST[k] = inp.value; save(); if (inp.classList.contains('bad')) { inp.className = 'bd-ans'; fb.textContent = ''; } });
      inp.addEventListener('change', function () { chk(); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') chk(); });
      if (inp.value) chk(true);
    });
  }
  /* ── one step at a time: only the current step shows, instruction on top, done steps fold away ── */
  function steps() {
    $$('.bd-steps').forEach(function (g) {
      var id = g.getAttribute('data-id'), list = $$('.bd-step', g), n = list.length;
      list.forEach(function (st, k) {
        var hd = el('div', 'bd-stephd', '<span class="k">👉 Do this now · Step ' + (k + 1) + ' of ' + n + '</span><span class="tx">' + st.getAttribute('data-t') + '</span>');
        st.insertBefore(hd, st.firstChild);
        st.appendChild(el('div', 'bd-stepdone', '✓ ' + st.getAttribute('data-t')));
      });
      function isDone(st) {
        var need = st.getAttribute('data-need'); if (need) { var e = $(need); if (!e || (need.indexOf('.') < 0 && !e.classList.contains('done'))) return false; }
        return $$('.bd-ans', st).every(function (x) { return x.classList.contains('ok'); }) && $$('.bd-sel', st).every(function (x) { return x.classList.contains('ok'); });
      }
      function update() {
        var cur = -1; for (var k = 0; k < n; k++) { if (!isDone(list[k])) { cur = k; break; } }
        list.forEach(function (st, k) { st.classList.toggle('now', k === cur); st.classList.toggle('past', cur === -1 || k < cur); st.classList.toggle('later', cur !== -1 && k > cur); });
        g.classList.toggle('all', cur === -1);
        var w = g.getAttribute('data-wait'); if (w) { var wg = $('.bd-steps[data-id="' + w + '"]'); g.hidden = !(wg && wg.classList.contains('all')); }
        if (cur !== ST['st-' + id] && ST['st-' + id] != null && cur > ST['st-' + id]) { var now = list[cur]; if (now) setTimeout(function () { var r = now.getBoundingClientRect(); if (r.top > innerHeight * .8 || r.top < 60) now.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }); }, 150); }
        ST['st-' + id] = cur; save();
      }
      document.addEventListener('bd-check', update); document.addEventListener('bd-groups', update); document.addEventListener('bd-done', function () { setTimeout(update, 30); });
      update();
    });
  }
  /* ── the meter stick (Think): tap a mark; the mark you need is the one at data-find mm ── */
  function rulers() {
    $$('.bd-ruler').forEach(function (h, idx) {
      var from = +h.getAttribute('data-from'), to = +h.getAttribute('data-to'), find = +h.getAttribute('data-find'), key = 'rul-' + idx;
      var mm0 = from * 10, mm1 = to * 10, W = innerWidth < 600 ? 520 : 1000, X0 = 20, X1 = W - 20, px = (X1 - X0) / (mm1 - mm0);
      var svg = NS('svg', { viewBox: '0 0 ' + W + ' 130', class: 'bd-rsvg', role: 'application', 'aria-label': 'Meter stick. Tap a mark.' , tabindex: 0 }, h);
      NS('rect', { x: 6, y: 20, width: W - 12, height: 76, rx: 6, fill: '#e9cf96', stroke: '#a07c3c' }, svg);
      for (var m = mm0; m <= mm1; m++) { var x = X0 + (m - mm0) * px, big = m % 10 === 0, mid = m % 5 === 0;
        NS('line', { x1: x, y1: 20, x2: x, y2: 20 + (big ? 34 : mid ? 24 : 15), stroke: '#3a2700', 'stroke-width': big ? 2.4 : 1.2 }, svg);
        if (big && (mm1 - mm0 <= 20 || true)) NS('text', { x: x, y: 76, 'text-anchor': 'middle', 'font-size': mm1 - mm0 <= 10 ? 24 : 18, 'font-weight': 800, fill: '#3a2700', text: m / 10 }, svg); }
      NS('text', { x: 18, y: 90, 'font-size': 13, 'font-weight': 700, fill: '#5b4219', text: 'cm' }, svg);
      if (mm1 - mm0 <= 10) for (var q = mm0 + 1; q < mm1; q++) NS('text', { x: X0 + (q - mm0) * px, y: 76, 'text-anchor': 'middle', 'font-size': 14, fill: '#7a5a2a', text: q + ' mm' }, svg);
      var mark = NS('g', {}, svg), fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); h.appendChild(fb);
      function show(mmv, ok) { mark.innerHTML = ''; var x = X0 + (mmv - mm0) * px; NS('path', { d: 'M' + x + ' 18 l-9 -14 h18 z', fill: ok ? '#1e7a4c' : '#b03a2e' }, mark); if (ok) NS('rect', { x: X0, y: 100, width: (find - mm0) * px, height: 10, rx: 5, fill: '#1e7a4c', opacity: .8 }, mark); }
      function pick(mmv) {
        if (mmv === find) { show(mmv, true); h.classList.add('done'); ST[key] = 1; save(); fb.className = 'bd-fb ok'; fb.textContent = find === 100 ? 'Yes! 10 cm = 1 dm. 10 of these make 1 m.' : find === 10 ? 'Yes! 1 cm. 100 of these make 1 m.' : 'Yes! 1 mm. 1,000 of these make 1 m.'; document.dispatchEvent(new CustomEvent('bd-done')); }
        else { show(mmv, false); fb.className = 'bd-fb bad'; fb.textContent = 'That mark is ' + (mmv % 10 === 0 ? mmv / 10 + ' cm' : mmv + ' mm') + '. Try again.'; }
      }
      var hit = NS('g', {}, svg); for (var hm = mm0; hm <= mm1; hm++) NS('rect', { x: X0 + (hm - mm0 - 0.5) * px, y: 0, width: px, height: 130, fill: '#000', 'fill-opacity': 0, 'data-mm': hm }, hit);
      svg.addEventListener('click', function (e) { var t = e.target && e.target.closest ? e.target.closest('[data-mm]') : null, mmv;
        if (t) mmv = +t.getAttribute('data-mm');
        else { var x; try { var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; x = pt.matrixTransform(svg.getScreenCTM().inverse()).x; } catch (er) { var r = svg.getBoundingClientRect(); x = (e.clientX - r.left) / r.width * W; } mmv = Math.round((x - X0) / px + mm0); }
        mmv = Math.max(mm0, Math.min(mm1, mmv)); if (find % 10 === 0 && Math.abs(mmv - Math.round(mmv / 10) * 10) <= 2) mmv = Math.round(mmv / 10) * 10; pick(mmv); });
      var kv = mm0; svg.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { kv = Math.min(mm1, kv + 1); show(kv, false); mark.firstChild.setAttribute('fill', '#1f3f8f'); e.preventDefault(); } if (e.key === 'ArrowLeft') { kv = Math.max(mm0, kv - 1); show(kv, false); mark.firstChild.setAttribute('fill', '#1f3f8f'); e.preventDefault(); } if (e.key === 'Enter') pick(kv); });
      if (ST[key]) { show(find, true); h.classList.add('done'); }
    });
    $$('.bd-chisel').forEach(function (h) {
      h.innerHTML = '<svg viewBox="0 0 1000 120" class="bd-rsvg" role="img" aria-label="A copper chisel lying on a meter stick, 168 mm long"><rect x="10" y="62" width="980" height="50" rx="6" fill="#e9cf96" stroke="#a07c3c"/>' +
        Array.apply(null, Array(21)).map(function (_, c) { var x = 30 + c * 44; return '<line x1="' + x + '" y1="62" x2="' + x + '" y2="86" stroke="#3a2700" stroke-width="2"/><text x="' + x + '" y="106" text-anchor="middle" font-size="15" font-weight="800" fill="#3a2700">' + c + '</text>'; }).join('') +
        '<path d="M30 30 H700 L769 40 L700 50 H30 Z" fill="#c97b3a" stroke="#7a3f12" stroke-width="2"/><path d="M30 30 H120 V50 H30Z" fill="#8a5a2a"/>' +
        '<line x1="30" y1="18" x2="769" y2="18" stroke="#1f3f8f" stroke-width="2"/><path d="M30 12 v12 M769 12 v12" stroke="#1f3f8f" stroke-width="2"/><rect x="345" y="4" width="110" height="26" rx="4" fill="#fff"/><text x="400" y="23" text-anchor="middle" font-size="18" font-weight="900" fill="#1f3f8f">168 mm</text></svg>';
    });
  }

  /* ── the protractor (Unit 11, 1 Dec 2026): an angle with a double-scale protractor already laid on it.
       <div class="bd-prot" id="p1" data-deg="65" data-zero="right|left" [data-name="the stair angle"]></div>
       The centre sits on the vertex and one ray lies along 0. The student taps the scale where the other ray crosses.
       Outer numbers count up from the right (0 at the right), inner numbers count up from the left.
       A tap on the ray but on the other scale gets the wrong-scale message; a tap away from the ray names the mark tapped.
       State: ST['prot-'+id] = {done}. Adds .done and fires bd-done like the meter stick. ── */
  function Prot(host) {
    if (host.hasAttribute('data-place')) return ProtPlace(host);
    var id = host.id, deg = Math.max(1, Math.min(179, +host.getAttribute('data-deg') || 45)), zr = host.getAttribute('data-zero') !== 'left';
    var nm = host.getAttribute('data-name') || 'the angle', key = 'prot-' + id, st = ST[key] || {};
    var cx = 260, cy = 262, R = 232, rayT = zr ? deg : 180 - deg;           // rayT: the moving ray's direction, counted from the right
    function xy(t, r) { var a = t * Math.PI / 180; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; }
    function f(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    var svg = NS('svg', { viewBox: '0 0 520 300', class: 'bd-rsvg bd-psvg', role: 'application', tabindex: 0,
      'aria-label': 'A protractor laid on ' + nm + '. Its centre is on the vertex and the bottom ray is on 0. Tap the scale where the other ray crosses it. Arrow keys move along the scale, Up and Down switch scales, Enter picks.' }, host);
    NS('path', { d: 'M' + (cx - R) + ' ' + cy + ' A' + R + ' ' + R + ' 0 0 1 ' + (cx + R) + ' ' + cy + 'Z', fill: 'rgba(214,232,250,.72)', stroke: '#5b7fae', 'stroke-width': 2 }, svg);
    NS('path', { d: 'M' + (cx - 128) + ' ' + cy + ' A128 128 0 0 1 ' + (cx + 128) + ' ' + cy, fill: 'none', stroke: '#9db5d6', 'stroke-width': 1.2 }, svg);
    for (var t = 0; t <= 180; t++) {
      var big = t % 10 === 0, mid = t % 5 === 0, L = big ? 18 : mid ? 12 : 7;
      NS('path', { d: 'M' + f(xy(t, R)) + ' L' + f(xy(t, R - L)), stroke: '#2b4d7a', 'stroke-width': big ? 1.6 : 1 }, svg);
      if (big) {
        var po = xy(t, R - 32), pi = xy(t, R - 58);
        NS('text', { x: po[0], y: po[1] + 5, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 900, fill: '#14213D', class: 'so', text: t }, svg);
        NS('text', { x: pi[0], y: pi[1] + 5, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#9a6a12', class: 'si', text: 180 - t }, svg);
      }
    }
    // the two rays and the vertex
    var base = zr ? 0 : 180;
    NS('path', { d: 'M' + cx + ' ' + cy + ' L' + f(xy(base, R + 22)), stroke: '#14213D', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
    NS('path', { d: 'M' + cx + ' ' + cy + ' L' + f(xy(rayT, R + 22)), stroke: '#14213D', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg);
    NS('circle', { cx: cx, cy: cy, r: 5, fill: '#C7922C' }, svg);
    var arc = NS('path', { d: '', fill: 'none', stroke: '#1e7a4c', 'stroke-width': 4 }, svg), alab = NS('text', { 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 900, fill: '#1e7a4c' }, svg);
    var mark = NS('g', {}, svg), fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); host.appendChild(fb);
    function showArc() {
      var a0 = Math.min(base, rayT), a1 = Math.max(base, rayT), p0 = xy(a0, 70), p1 = xy(a1, 70), pm = xy((a0 + a1) / 2, 96);
      arc.setAttribute('d', 'M' + f(p0) + ' A70 70 0 0 0 ' + f(p1)); alab.setAttribute('x', pm[0]); alab.setAttribute('y', pm[1] + 6); alab.textContent = deg + '°';
    }
    function dot(t, outer, ok) { mark.innerHTML = ''; var p = xy(t, outer ? R - 32 : R - 58); NS('circle', { cx: p[0], cy: p[1], r: 13, fill: 'none', stroke: ok ? '#1e7a4c' : '#b03a2e', 'stroke-width': 3 }, mark); }
    function done() { host.classList.add('done'); showArc(); fb.className = 'bd-fb ok'; fb.textContent = 'Yes! ' + deg + '°. You read the scale that starts at 0 on the bottom ray.'; }
    function pick(t, outer) {
      t = Math.max(0, Math.min(180, Math.round(t)));
      var read = outer ? t : 180 - t, near = Math.abs(t - rayT) <= 3, rightScale = outer === zr;
      if (near && rightScale) { dot(rayT, outer, true); st.done = 1; ST[key] = st; save(); done(); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); return; }
      dot(t, outer, false); fb.className = 'bd-fb bad';
      if (near) fb.textContent = 'That reads ' + (outer ? rayT : 180 - rayT) + '° on the ' + (outer ? 'outer' : 'inner') + ' scale, but that scale starts at 0 on the other side. Use the scale whose 0 sits on the flat bottom ray, and count up from there.';
      else fb.textContent = 'That mark is ' + read + '° on the ' + (outer ? 'outer' : 'inner') + ' scale. Find where the slanted ray crosses the scale, then read that mark.';
    }
    svg.addEventListener('click', function (e) {
      var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 520, y = (e.clientY - r.top) / r.height * 300;
      var dx = x - cx, dy = cy - y, d = Math.sqrt(dx * dx + dy * dy); if (dy < -8 || d < 120 || d > R + 30) return;
      pick(Math.atan2(Math.max(0, dy), dx) * 180 / Math.PI, d > R - 45);
    });
    var kt = 90, ko = zr; svg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { kt = Math.min(180, kt + 1); } else if (e.key === 'ArrowRight') { kt = Math.max(0, kt - 1); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { ko = !ko; } else if (e.key === 'Enter' || e.key === ' ') { pick(kt, ko); e.preventDefault(); return; } else return;
      e.preventDefault(); mark.innerHTML = ''; var p = xy(kt, ko ? R - 32 : R - 58); NS('circle', { cx: p[0], cy: p[1], r: 13, fill: 'none', stroke: '#1f3f8f', 'stroke-width': 3 }, mark);
      fb.className = 'bd-fb'; fb.textContent = (ko ? 'Outer' : 'Inner') + ' scale, ' + (ko ? kt : 180 - kt) + '°';
    });
    if (st.done) { dot(rayT, zr, true); done(); }
  }

  /* ── the protractor, hands on (5.11.01, standing rule 4: handle it like the real thing).
       <div class="bd-prot" id="p1" data-place data-deg="34" data-zero="right|left" [data-turn="-30..30"] [data-off="10"] [data-name="…"]></div>
       The angle is drawn; the protractor lies to one side, a little crooked. The student DRAGS it so its centre hole
       snaps onto the vertex, TURNS it by the round handle until one ray lies on 0 (it snaps within 5°), then taps the
       mark where the other ray crosses the scale that starts at that 0. Either ray may go on 0; both placements count.
       data-turn tilts the whole angle; data-off starts the protractor on the vertex with the first ray on that mark
       (Piero's mix-up: his ray sits on 10, not 0). Keyboard: arrows move the protractor (Shift = small steps),
       arrows on the handle turn it, arrows on the picture move along the scale and Enter picks.
       State: ST['prot-'+id] = {x, y, th, done}. The thing to do now carries .cue for the bouncing hand. ── */
  function ProtPlace(host) {
    var id = host.id, key = 'prot-' + id, st = ST[key] || {};
    var zr = host.getAttribute('data-zero') !== 'left';
    var turn = Math.max(-30, Math.min(30, +host.getAttribute('data-turn') || 0)), off = +host.getAttribute('data-off') || 0;
    var nm = host.getAttribute('data-name') || 'the angle';
    var R = 215, W = 640, RR = R + 36, SNAP = 18, TSNAP = 5;
    function nrm(a) { a %= 360; return a < 0 ? a + 360 : a; }
    function dif(a, b) { var d = nrm(a - b); return d > 180 ? d - 360 : d; }
    /* 5.11.02: data-rays="0,39,180" draws several rays from one point (a straight line and a ray, or two crossing lines);
       data-ask="0,1;1,2" lists the angles to measure, in order, each named by its two rays and shaded while it is asked.
       Without data-rays the piece is the 5.11.01 two-ray angle, unchanged. */
    var multi = host.hasAttribute('data-rays'), rays, asks;
    if (multi) {
      rays = host.getAttribute('data-rays').split(',').map(function (s) { return nrm(+s + turn); });
      asks = (host.getAttribute('data-ask') || '0,1').split(';').map(function (s) { return s.split(',').map(Number); });
    } else {
      var deg0 = Math.max(1, Math.min(179, +host.getAttribute('data-deg') || 45)), b1 = zr ? turn : 180 + turn, b2 = zr ? b1 + deg0 : b1 - deg0;
      rays = [nrm(b1), nrm(b2)]; asks = [[0, 1]];
    }
    var names = nm.split('|');
    function tgt(k) {
      var a = asks[k], ra = rays[a[0]], rb = rays[a[1]], d = nrm(rb - ra), o = d <= 180;
      return { a: a[0], b: a[1], deg: Math.round(o ? d : 360 - d), th0: o ? ra : ra - 180, s0: o ? ra : rb, outer: o, nm: names[Math.min(k, names.length - 1)] };
    }
    st.k = st.k || 0; if (st.k >= asks.length) st.k = asks.length - 1;
    var T = tgt(st.k), deg = T.deg, T0 = tgt(0);
    var th0 = T0.th0;                                   // the natural placement: flat edge along the first ray
    /* fit the picture around the half disc of the natural placement (and, with several rays, every ray) */
    var mnx = 0, mxx = 0, mny = 0, mxy = 0;
    function fit(px, py) { mnx = Math.min(mnx, px); mxx = Math.max(mxx, px); mny = Math.min(mny, py); mxy = Math.max(mxy, py); }
    [th0].forEach(function (t0) {
      for (var a = 0; a <= 180; a += 5) { var aa = (t0 + a) * Math.PI / 180; fit(RR * Math.cos(aa), -RR * Math.sin(aa)); }
    });
    if (multi) rays.forEach(function (r) { var q = r * Math.PI / 180; fit((R + 40) * Math.cos(q), -(R + 40) * Math.sin(q)); });
    var H = Math.round(mxy - mny + 40 + (off ? 0 : 70)), V = [Math.round((W - (mxx - mnx)) / 2 - mnx), Math.round(20 - mny)];
    function wxy(t, r) { var q = t * Math.PI / 180; return [V[0] + r * Math.cos(q), V[1] - r * Math.sin(q)]; }
    function lxy(t, r) { var q = t * Math.PI / 180; return [r * Math.cos(q), -r * Math.sin(q)]; }
    function f(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    /* where the protractor starts */
    if (st.x == null) {
      if (off) { st.x = V[0]; st.y = V[1]; st.th = th0 + (T0.outer ? -off : off); }
      else { var side = V[0] <= W / 2 ? 1 : -1; st.x = V[0] + side * 80; st.y = Math.min(H - 14, V[1] + 62); st.th = th0 - 15 * side; }
    }
    var what = multi ? 'the shaded angle' : 'the angle', meet = multi ? 'where the lines meet' : 'where the two rays meet';
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-psvg bd-pplace', role: 'application', tabindex: 0,
      'aria-label': (multi ? 'Lines that meet at one point, and a protractor. Measure ' + names.join(', then ') + '. ' : 'An angle, ' + nm + ', and a protractor. ') + 'Drag the protractor so its center hole sits on the corner of the angle. Turn it with the round handle until one ray lies on 0. Then tap the mark where the other ray crosses the scale that starts at that 0. Keyboard: Tab to the protractor and use the arrow keys to move it, Tab to the handle and use the arrow keys to turn it, then on the picture use the arrow keys to move along the scale, Up and Down to switch scales, and Enter to pick.' }, host);
    /* the angle on the stone */
    rays.forEach(function (r) { NS('path', { d: 'M' + f(V) + ' L' + f(wxy(r, R + 40)), stroke: '#14213D', 'stroke-width': 4, 'stroke-linecap': 'round' }, svg); });
    NS('circle', { cx: V[0], cy: V[1], r: 6, fill: '#C7922C' }, svg);
    var arcs = NS('g', { 'pointer-events': 'none' }, svg);
    var arc = NS('path', { d: '', fill: 'none', stroke: '#1e7a4c', 'stroke-width': 4 }, svg), alab = NS('text', { 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 900, fill: '#1e7a4c' }, svg);
    /* the protractor, drawn around its own centre */
    var P = NS('g', { class: 'pp' }, svg);
    var body = NS('path', { class: 'ppbody', d: 'M' + (-R) + ' 0 A' + R + ' ' + R + ' 0 0 1 ' + R + ' 0Z', fill: 'rgba(214,232,250,.78)', stroke: '#5b7fae', 'stroke-width': 2, tabindex: 0, role: 'slider',
      'aria-label': 'The protractor. Arrow keys move it.' }, P);
    NS('path', { d: 'M' + (-128) + ' 0 A128 128 0 0 1 128 0', fill: 'none', stroke: '#9db5d6', 'stroke-width': 1.2, 'pointer-events': 'none' }, P);
    var base = NS('path', { d: 'M' + (-R) + ' 0 H' + R, stroke: '#5b7fae', 'stroke-width': 2.4, 'pointer-events': 'none' }, P);
    for (var t = 0; t <= 180; t++) {
      var big = t % 10 === 0, mid = t % 5 === 0, L = big ? 18 : mid ? 12 : 7;
      NS('path', { d: 'M' + f(lxy(t, R)) + ' L' + f(lxy(t, R - L)), stroke: '#2b4d7a', 'stroke-width': big ? 1.6 : 1, 'pointer-events': 'none' }, P);
      if (big) {
        var po = lxy(t, R - 32), pi = lxy(t, R - 58);
        NS('text', { x: po[0], y: po[1] + 5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 900, fill: '#14213D', class: 'so', 'pointer-events': 'none', text: t }, P);
        NS('text', { x: pi[0], y: pi[1] + 5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#9a6a12', class: 'si', 'pointer-events': 'none', text: 180 - t }, P);
      }
    }
    var hole = NS('g', { class: 'pphole', 'pointer-events': 'none' }, P);
    var ring = NS('circle', { cx: 0, cy: 0, r: 9, fill: 'rgba(255,255,255,.55)', stroke: '#b03a2e', 'stroke-width': 2.5 }, hole);
    NS('path', { d: 'M-14 0 H14 M0 -14 V4', stroke: '#b03a2e', 'stroke-width': 1.4 }, hole);
    var hdl = NS('g', { class: 'pphdl', tabindex: 0, role: 'slider', 'aria-label': 'The turning handle. Arrow keys turn the protractor.' }, P);
    NS('path', { d: 'M0 ' + (-R) + ' V' + (-R - 16), stroke: '#5b7fae', 'stroke-width': 3, 'pointer-events': 'none' }, hdl);
    NS('circle', { cx: 0, cy: -R - 30, r: 17, fill: '#F2B705', stroke: '#14213D', 'stroke-width': 2 }, hdl);
    NS('path', { d: 'M-8 ' + (-R - 33) + ' A8 8 0 1 1 6 ' + (-R - 25) + ' M6 ' + (-R - 25) + ' l0 -7 M6 ' + (-R - 25) + ' l-7 1', fill: 'none', stroke: '#14213D', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'pointer-events': 'none' }, hdl);
    /* the rays show through the clear protractor */
    NS('path', { d: rays.map(function (r) { return 'M' + f(V) + ' L' + f(wxy(r, R + 40)); }).join(' '), stroke: '#14213D', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: .8, 'pointer-events': 'none' }, svg);
    /* the asked angle is shaded on top of the clear protractor, inside its scales, so it shows plainly; done angles keep their green arcs */
    var shade = NS('path', { d: '', fill: 'rgba(242,183,5,.38)', stroke: '#c9952e', 'stroke-width': 1.5, 'stroke-dasharray': '5 4', 'pointer-events': 'none' }, svg);
    if (multi) svg.appendChild(arcs);
    var mark = NS('g', { 'pointer-events': 'none' }, P), fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); host.appendChild(fb);
    function arcOf(k, g) {      // the green arc and label of an asked angle
      var q = tgt(k), p0 = wxy(q.s0, 70), p1 = wxy(q.s0 + q.deg, 70), pm = wxy(q.s0 + q.deg / 2, 98);
      if (g) { NS('path', { d: 'M' + f(p0) + ' A70 70 0 0 0 ' + f(p1), fill: 'none', stroke: '#1e7a4c', 'stroke-width': 4 }, g); NS('text', { x: pm[0], y: pm[1] + 7, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 900, fill: '#1e7a4c', text: q.deg + '°' }, g); return; }
      arc.setAttribute('d', 'M' + f(p0) + ' A70 70 0 0 0 ' + f(p1)); alab.setAttribute('x', pm[0]); alab.setAttribute('y', pm[1] + 7); alab.textContent = q.deg + '°';
    }
    function shadeOn() {
      if (!multi || st.done) { shade.setAttribute('d', ''); return; }
      var p0 = wxy(T.s0, 118), p1 = wxy(T.s0 + T.deg, 118);
      shade.setAttribute('d', 'M' + f(V) + ' L' + f(p0) + ' A118 118 0 0 0 ' + f(p1) + ' Z');
    }
    /* state questions */
    function placed() { return Math.abs(st.x - V[0]) < 0.5 && Math.abs(st.y - V[1]) < 0.5; }
    function pair() { return [T.a, T.b]; }
    function zeroRay() {          // {ray index, outer?} when a ray of the asked angle lies on a 0 and its other ray is under the protractor
      var pr = pair();
      for (var j = 0; j < 2; j++) {
        var i = pr[j], o = rays[pr[1 - j]], tl = nrm(o - st.th);
        if (Math.abs(dif(rays[i], st.th)) < 0.5 && tl <= 180) return { i: i, outer: true, other: tl };
        if (Math.abs(dif(rays[i], st.th + 180)) < 0.5 && tl <= 180) return { i: i, outer: false, other: tl };
      }
      return null;
    }
    function nearestZero() {      // how far the nearest ray sits from a 0, read on the scale that starts there
      var best = null;
      pair().forEach(function (i) { var r = rays[i]; [[0, true], [180, false]].forEach(function (z) { var d = z[1] ? dif(r, st.th) : -dif(r, st.th + 180); if (!best || Math.abs(d) < Math.abs(best.d)) best = { d: d, outer: z[1], i: i }; }); });
      return best;
    }
    function snapTurn() {
      var cands = [], pr = pair();
      pr.forEach(function (i, j) { var r = rays[i], o = rays[pr[1 - j]]; if (nrm(o - r) <= 180) cands.push(r); if (nrm(o - (r - 180)) <= 180) cands.push(r - 180); });
      cands.forEach(function (c) { if (Math.abs(dif(st.th, c)) < TSNAP) st.th = c; });
    }
    function cueOn(e) { $$('.cue', host).forEach(function (n) { n.classList.remove('cue'); }); if (e) e.classList.add('cue'); }
    function draw() {
      P.setAttribute('transform', 'translate(' + st.x.toFixed(1) + ' ' + st.y.toFixed(1) + ') rotate(' + (-st.th).toFixed(2) + ')');
      var pl = placed(), z = pl && zeroRay();
      ring.setAttribute('stroke', pl ? '#1e7a4c' : '#b03a2e'); base.setAttribute('stroke', z ? '#1e7a4c' : '#5b7fae');
      host.classList.toggle('placed', !!pl); host.classList.toggle('lined', !!z);
      if (st.done) cueOn(null); else cueOn(!pl ? body : !z ? hdl : svg);
    }
    function say(c, s) { fb.className = 'bd-fb' + (c ? ' ' + c : ''); fb.textContent = s; }
    function statusText() {
      if (!placed()) return 'Drag the protractor so its center hole sits on the corner of ' + what + ', ' + meet + '.';
      if (!zeroRay()) return multi ? 'The center hole is on the corner. Now turn the protractor with the round handle until one side of the shaded angle lies on 0.' : 'The center hole is on the corner. Now turn the protractor with the round handle until one ray lies on 0.';
      return multi ? 'One side of the shaded angle lies on 0. Find where its other side crosses the scale that starts at that 0, and tap that mark.' : 'One ray lies on 0. Find where the other ray crosses the scale that starts at that 0, and tap that mark.';
    }
    function status() { if (!st.done) say('', statusText()); }
    function finish() {
      host.classList.add('done'); svg.classList.add('fin');
      svg.appendChild(arcs); svg.appendChild(arc); svg.appendChild(alab);
      arcs.innerHTML = ''; for (var k = 0; k < asks.length - 1; k++) arcOf(k, arcs);
      arcOf(asks.length - 1);
      shadeOn();
      say('ok', multi ? 'Yes! ' + asks.map(function (_, k) { return tgt(k).deg + '°'; }).join(' and ') + '. Center hole on the corner, one side on 0, and the scale that starts at that 0 every time.' : 'Yes! ' + deg + '°. The center hole is on the corner, one ray lies on 0, and you read the scale that starts at that 0.');
      draw();
    }
    function nextAsk() {          // one asked angle done, more to go: keep its arc, shade the next one; the protractor stays where it is
      svg.insertBefore(arcs, shade.nextSibling); arcs.innerHTML = ''; for (var k = 0; k < st.k; k++) arcOf(k, arcs);
      T = tgt(st.k); deg = T.deg; shadeOn(); draw();
    }
    function dot(t, outer, ok) { mark.innerHTML = ''; var p = lxy(t, outer ? R - 32 : R - 58); NS('circle', { cx: p[0], cy: p[1], r: 14, fill: 'none', stroke: ok ? '#1e7a4c' : '#b03a2e', 'stroke-width': 3 }, mark); }
    function pick(t, outer) {
      if (st.done) return;
      t = Math.max(0, Math.min(180, Math.round(t)));
      var read = outer ? t : 180 - t;
      if (!placed()) { dot(t, outer, false); say('bad', 'That mark is ' + read + '°, but the center hole is not on the corner yet, so the reading does not measure ' + (multi ? 'the shaded angle' : 'this angle') + '. Drag the protractor until its center hole sits on the corner ' + (multi ? 'where the lines meet' : 'where the rays meet') + '.'); return; }
      var z = zeroRay();
      if (!z) {
        var nz = nearestZero(), k = Math.round(Math.abs(nz.d));
        dot(t, outer, false);
        if (multi && Math.abs(nz.d) < 0.5) { say('bad', 'One side of the shaded angle lies on 0, but its other side is behind the flat edge, so the protractor is not over the shaded angle. Turn the protractor around until the shaded angle sits under it, with one of its sides on 0.'); return; }
        say('bad', 'That mark reads ' + read + '° on the ' + (outer ? 'outer' : 'inner') + ' scale, but no ' + (multi ? 'side of the shaded angle' : 'ray') + ' lies on 0. ' + (nz.d > 0 ? 'The nearest ray sits on ' + k + ', so the reading counts ' + k + ' extra degrees that are not part of the angle.' : 'The nearest ray sits ' + k + ' degrees below the flat edge, so ' + k + ' degrees of the angle are missing from the reading.') + ' Turn the protractor until a ray lies on 0.');
        return;
      }
      var near = Math.abs(t - z.other) <= 3, right = outer === z.outer;
      if (near && right) {
        dot(z.other, outer, true);
        if (st.k < asks.length - 1) {
          var was = T.deg; st.k++; ST[key] = st; save(); nextAsk(); mark.innerHTML = '';
          say('ok', 'Yes! ' + was + '°. Now measure ' + T.nm + ', the new shaded angle. ' + statusText());
          host.dispatchEvent(new CustomEvent('bd-prot-step', { bubbles: true, detail: { k: st.k } }));
          return;
        }
        st.done = 1; ST[key] = st; save(); finish(); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); return;
      }
      dot(t, outer, false);
      if (near && multi) say('bad', 'That reads ' + read + '° on the ' + (outer ? 'outer' : 'inner') + ' scale. That scale starts at the 0 on the other end of the flat edge, so it counts the angle on the other side of the ray, not the shaded one. Use the scale whose 0 sits on a side of the shaded angle.');
      else if (near) say('bad', 'That reads ' + read + '° on the ' + (outer ? 'outer' : 'inner') + ' scale, but that scale starts at 0 on the other side. Use the scale whose 0 sits on the ray, and count up from there.');
      else say('bad', 'That mark is ' + read + '° on the ' + (outer ? 'outer' : 'inner') + ' scale. Find where the other ' + (multi ? 'side of the shaded angle' : 'ray') + ' crosses the scale, then read that mark.');
    }
    function pt(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    function local(p) { var dx = p[0] - st.x, dy = st.y - p[1], q = st.th * Math.PI / 180; return [dx * Math.cos(q) + dy * Math.sin(q), -dx * Math.sin(q) + dy * Math.cos(q)]; }
    function moveTo(x, y) {
      st.x = Math.max(10, Math.min(W - 10, x)); st.y = Math.max(10, Math.min(H - 10, y));
      if (Math.hypot(st.x - V[0], st.y - V[1]) < SNAP) { st.x = V[0]; st.y = V[1]; }
      ST[key] = st; save(); draw();
    }
    function turnTo(a) { st.th = a; if (placed()) snapTurn(); ST[key] = st; save(); draw(); }
    var drag = null;
    body.addEventListener('pointerdown', function (e) {
      if (st.done) return; e.preventDefault(); var p = pt(e); drag = { k: 'm', p0: p, dx: st.x - p[0], dy: st.y - p[1], moved: 0 };
      try { body.setPointerCapture(e.pointerId); } catch (x) {}
    });
    hdl.addEventListener('pointerdown', function (e) {
      if (st.done) return; e.preventDefault(); e.stopPropagation(); drag = { k: 't' };
      try { hdl.setPointerCapture(e.pointerId); } catch (x) {}
    });
    function mv(e) {
      if (!drag) return; var p = pt(e);
      if (drag.k === 'm') { drag.moved = Math.max(drag.moved, Math.hypot(p[0] - drag.p0[0], p[1] - drag.p0[1])); if (drag.moved > 4) moveTo(p[0] + drag.dx, p[1] + drag.dy); }
      else turnTo(Math.atan2(st.y - p[1], p[0] - st.x) * 180 / Math.PI - 90);
    }
    function up(e) {
      if (!drag) return; var d = drag; drag = null;
      if (d.k === 'm' && d.moved <= 4) { var l = local(pt(e)), r = Math.hypot(l[0], l[1]); if (l[1] >= -8 && r >= 120 && r <= R + 6) pick(Math.atan2(Math.max(0, l[1]), l[0]) * 180 / Math.PI, r > R - 45); else status(); return; }
      status();
    }
    body.addEventListener('pointermove', mv); hdl.addEventListener('pointermove', mv);
    body.addEventListener('pointerup', up); hdl.addEventListener('pointerup', up);
    body.addEventListener('pointercancel', function () { drag = null; }); hdl.addEventListener('pointercancel', function () { drag = null; });
    /* the keyboard path for every drag */
    body.addEventListener('keydown', function (e) {
      if (st.done) return; var s = e.shiftKey ? 1 : 8, k = e.key;
      if (k === 'ArrowLeft') moveTo(st.x - s, st.y); else if (k === 'ArrowRight') moveTo(st.x + s, st.y);
      else if (k === 'ArrowUp') moveTo(st.x, st.y - s); else if (k === 'ArrowDown') moveTo(st.x, st.y + s); else return;
      e.preventDefault(); e.stopPropagation(); status();
    });
    hdl.addEventListener('keydown', function (e) {
      if (st.done) return; var s = e.shiftKey ? 5 : 1, k = e.key;
      if (k === 'ArrowLeft' || k === 'ArrowUp') turnTo(st.th + s); else if (k === 'ArrowRight' || k === 'ArrowDown') turnTo(st.th - s); else return;
      e.preventDefault(); e.stopPropagation(); status();
    });
    var kt = 90, ko = true;
    svg.addEventListener('keydown', function (e) {
      if (st.done || e.target !== svg) return;
      if (e.key === 'ArrowLeft') kt = Math.min(180, kt + 1); else if (e.key === 'ArrowRight') kt = Math.max(0, kt - 1);
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') ko = !ko; else if (e.key === 'Enter' || e.key === ' ') { pick(kt, ko); e.preventDefault(); return; } else return;
      e.preventDefault(); mark.innerHTML = ''; var p = lxy(kt, ko ? R - 32 : R - 58); NS('circle', { cx: p[0], cy: p[1], r: 14, fill: 'none', stroke: '#1f3f8f', 'stroke-width': 3 }, mark);
      say('', (ko ? 'Outer' : 'Inner') + ' scale, ' + (ko ? kt : 180 - kt) + '°');
    });
    host._pp = { V: V, W: W, H: H, R: R, rays: rays, asks: asks, st: st, pick: pick, moveTo: moveTo, turnTo: turnTo, ask: function () { return T; } };
    shadeOn(); if (st.done) finish(); else { if (st.k) { nextAsk(); } draw(); status(); }
  }

  /* ── the triangle stone, hands on (5.11.03, standing rule 4): a ruler and a set square handled like the real things.
       <div class="bd-tri" id="t1" data-sides="6.4,6.4,3.8" data-do="c2,s1,s2" [data-tilt="-30..30"] [data-name="the gable stone"]></div>
       data-sides: AB, BC, CA in cm (drawn to scale, built side-side-side; corner 0 = A, 1 = B, 2 = C; side 0 = AB, 1 = BC, 2 = CA).
       data-do: what to check, in order (s = a side with the ruler, c = a corner with the set square).
       Ruler: drag it so its 0 sits on a corner (snaps), turn it by its round handle until its edge lies along a side (snaps);
       a ring marks the reading at the far corner, and the student reads it. Set square: drag its square corner onto a corner (snaps),
       turn it until one edge lies along a side with the set square inside the corner (snaps); the other side then runs inside,
       along or outside its second edge: narrower than, exactly, or wider than a square corner.
       Keyboard: arrows move a tool (Shift = small steps); arrows on its handle turn it (Shift = 5°).
       State: ST['tri-'+id] = {r:{x,y,th}, q:{x,y,th}, sd:{}, cd:{}, done}. .cue marks the thing to do now. ── */
  function Tri(host) {
    var id = host.id, key = 'tri-' + id, st = ST[key] || {};
    var L = (host.getAttribute('data-sides') || '5,5,5').split(',').map(Number), tilt = Math.max(-40, Math.min(40, +host.getAttribute('data-tilt') || 0));
    var todo = (host.getAttribute('data-do') || 's0,s1,s2').split(',').map(function (s) { return { k: s.trim()[0], i: +s.trim().slice(1) }; });
    var nm = host.getAttribute('data-name') || 'the stone';
    var K = 48, W = 640, SN = 16, TS = 5;
    var needR = todo.some(function (t) { return t.k === 's'; }), needQ = todo.some(function (t) { return t.k === 'c'; });
    function nrm(a) { a %= 360; return a < 0 ? a + 360 : a; }
    function dif(a, b) { var d = nrm(a - b); return d > 180 ? d - 360 : d; }
    function f(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    /* build the triangle in cm: A at the origin, B along the x axis, C above; then tilt it about its centre */
    var c = L[0], a = L[1], b = L[2], cx = (b * b + c * c - a * a) / (2 * c), cy = Math.sqrt(Math.max(0, b * b - cx * cx));
    var P = [[0, 0], [c, 0], [cx, cy]], g = [(c + cx) / 3, cy / 3], tq = tilt * Math.PI / 180;
    P = P.map(function (p) { var x = p[0] - g[0], y = p[1] - g[1]; return [x * Math.cos(tq) - y * Math.sin(tq), x * Math.sin(tq) + y * Math.cos(tq)]; });
    var mnx = Math.min(P[0][0], P[1][0], P[2][0]), mxx = Math.max(P[0][0], P[1][0], P[2][0]), mny = Math.min(P[0][1], P[1][1], P[2][1]), mxy = Math.max(P[0][1], P[1][1], P[2][1]);
    var TOP = needQ ? 120 : 44, TRAY = needR && needQ ? 270 : 200, H = Math.round((mxy - mny) * K + TOP + 40 + TRAY);
    var V = P.map(function (p) { return [W / 2 + (p[0] - (mnx + mxx) / 2) * K, TOP + (mxy - p[1]) * K]; });
    function dir(i, j) { return nrm(Math.atan2(V[i][1] - V[j][1], V[j][0] - V[i][0]) * 180 / Math.PI); }      // math angle from vertex i toward vertex j
    var SIDE = [[0, 1], [1, 2], [2, 0]];
    var ANG = [0, 1, 2].map(function (j) { var d1 = dir(j, (j + 1) % 3), d2 = dir(j, (j + 2) % 3), x = nrm(d2 - d1); return x > 180 ? 360 - x : x; });
    st.sd = st.sd || {}; st.cd = st.cd || {};
    var RL = 10.5 * K, RHt = 36, SQ = 3.4 * K;
    if (!st.r) st.r = { x: 40, y: H - TRAY + 34, th: 0 };
    if (!st.q) st.q = { x: needR ? W - 200 : W / 2 - SQ / 2, y: H - 16, th: 0 };
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-tsvg', role: 'application', tabindex: 0,
      'aria-label': nm + ', a triangle, with ' + (needR ? 'a ruler' : '') + (needR && needQ ? ' and ' : '') + (needQ ? 'a set square' : '') + ' below it. ' +
        (needR ? 'Drag the ruler so its 0 sits on a corner, then turn it with its round handle until its edge lies along a side, and read the mark at the other corner. ' : '') +
        (needQ ? 'Drag the set square so its square corner sits on a corner of the stone, then turn it with its handle until one edge lies along a side. ' : '') +
        'Keyboard: Tab to a tool and use the arrow keys to move it; Tab to its handle and use the arrow keys to turn it.' }, host);
    NS('rect', { x: 0, y: H - TRAY + 10, width: W, height: TRAY - 10, rx: 14, fill: '#f3eee2' }, svg);
    var stone = NS('path', { d: 'M' + f(V[0]) + ' L' + f(V[1]) + ' L' + f(V[2]) + 'Z', fill: '#e2d3b0', stroke: '#14213D', 'stroke-width': 4, 'stroke-linejoin': 'round' }, svg);
    var hiG = NS('g', { 'pointer-events': 'none' }, svg), doneG = NS('g', { 'pointer-events': 'none' }, svg);
    V.forEach(function (v) { NS('circle', { cx: v[0], cy: v[1], r: 5, fill: '#C7922C' }, svg); });
    /* the ruler: its measuring edge is the local u axis, 0 at the local origin */
    var R = NS('g', { class: 'tr-ruler' }, svg); if (!needR) R.style.display = 'none';
    var rbody = NS('path', { class: 'trbody', d: 'M-14 0 H' + (RL + 14) + ' V' + RHt + ' H-14Z', fill: 'rgba(250,236,190,.92)', stroke: '#8a6417', 'stroke-width': 2, tabindex: 0, role: 'slider', 'aria-label': 'The ruler. Arrow keys move it.' }, R);
    for (var m = 0; m <= 105; m++) { var u = m * K / 10, big = m % 10 === 0, mid = m % 5 === 0;
      NS('path', { d: 'M' + u.toFixed(1) + ' 0 V' + (big ? 15 : mid ? 10 : 6), stroke: '#3a2700', 'stroke-width': big ? 1.6 : 1, 'pointer-events': 'none' }, R);
      if (big) NS('text', { x: u, y: 29, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 900, fill: '#3a2700', 'pointer-events': 'none', text: m / 10 }, R); }
    NS('text', { x: RL - 8, y: 29, 'text-anchor': 'end', 'font-size': 10, 'font-weight': 800, fill: '#8a6417', 'pointer-events': 'none', text: 'cm' }, R);
    var rmark = NS('g', { 'pointer-events': 'none' }, R);
    var rh = NS('g', { class: 'trhdl', tabindex: 0, role: 'slider', 'aria-label': 'The ruler handle. Arrow keys turn the ruler.' }, R);
    var HU = 2.2 * K, HV = RHt + 22;                     // the turning knob hangs under the ruler near its 0 end, so it stays on the page
    NS('path', { d: 'M' + HU + ' ' + RHt + ' V' + (HV - 14), stroke: '#8a6417', 'stroke-width': 3, 'pointer-events': 'none' }, rh);
    NS('circle', { cx: HU, cy: HV, r: 16, fill: '#F2B705', stroke: '#14213D', 'stroke-width': 2 }, rh);
    NS('path', { d: 'M' + (HU - 8) + ' ' + (HV - 3) + ' A8 8 0 1 1 ' + (HU + 6) + ' ' + (HV + 5) + ' M' + (HU + 6) + ' ' + (HV + 5) + ' l0 -7 M' + (HU + 6) + ' ' + (HV + 5) + ' l-7 1', fill: 'none', stroke: '#14213D', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'pointer-events': 'none' }, rh);
    /* the set square: its square corner at the local origin, one edge along +u, the other along -v (90° counter-clockwise) */
    var Q = NS('g', { class: 'tr-sq' }, svg); if (!needQ) Q.style.display = 'none';
    var qbody = NS('path', { class: 'tqbody', d: 'M0 0 H' + SQ + ' L0 ' + (-SQ) + 'Z M26 -26 H' + (SQ - 70) + ' L26 ' + (-(SQ - 70)) + 'Z', 'fill-rule': 'evenodd', fill: 'rgba(170,215,240,.78)', stroke: '#2b5d8a', 'stroke-width': 2, tabindex: 0, role: 'slider', 'aria-label': 'The set square. Arrow keys move it.' }, Q);
    NS('path', { d: 'M0 -16 H16 V0', fill: 'none', stroke: '#2b5d8a', 'stroke-width': 1.6, 'pointer-events': 'none' }, Q);
    var qh = NS('g', { class: 'tqhdl', tabindex: 0, role: 'slider', 'aria-label': 'The set square handle. Arrow keys turn the set square.' }, Q);
    NS('circle', { cx: SQ / 2 + 26, cy: -SQ / 2 - 26, r: 16, fill: '#F2B705', stroke: '#14213D', 'stroke-width': 2 }, qh);
    NS('path', { d: 'M' + (SQ / 2 + 18) + ' ' + (-SQ / 2 - 29) + ' A8 8 0 1 1 ' + (SQ / 2 + 32) + ' ' + (-SQ / 2 - 21) + ' M' + (SQ / 2 + 32) + ' ' + (-SQ / 2 - 21) + ' l0 -7 M' + (SQ / 2 + 32) + ' ' + (-SQ / 2 - 21) + ' l-7 1', fill: 'none', stroke: '#14213D', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'pointer-events': 'none' }, qh);
    var fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); host.appendChild(fb);
    function say(cl, s) { fb.className = 'bd-fb' + (cl ? ' ' + cl : ''); fb.textContent = s; }
    function at(t) { for (var j = 0; j < 3; j++) if (Math.abs(t.x - V[j][0]) < 0.5 && Math.abs(t.y - V[j][1]) < 0.5) return j; return -1; }
    /* the ruler lies along a side: {side, far corner, reading} */
    function rLine() {
      var j = at(st.r); if (j < 0) return null;
      for (var s = 0; s < 3; s++) { var e = SIDE[s]; if (e.indexOf(j) < 0) continue; var o = e[0] === j ? e[1] : e[0];
        if (Math.abs(dif(st.r.th, dir(j, o))) < 0.5) return { s: s, j: j, o: o, cm: L[s] }; }
      return null;
    }
    /* the set square sits in a corner with one edge along a side and itself inside the corner: {corner, how} */
    function qFit() {
      var j = at(st.q); if (j < 0) return null;
      var d1 = dir(j, (j + 1) % 3), d2 = dir(j, (j + 2) % 3), lo = nrm(d2 - d1) < 180 ? d1 : d2, hi = lo === d1 ? d2 : d1;
      var ok = Math.abs(dif(st.q.th, lo)) < 0.5 || Math.abs(dif(st.q.th + 90, hi)) < 0.5;
      if (!ok) { var wrong = Math.abs(dif(st.q.th, hi)) < 0.5 || Math.abs(dif(st.q.th + 90, lo)) < 0.5; return wrong ? { j: j, out: true } : null; }
      var A = ANG[j]; return { j: j, how: A < 88.5 ? 'narrower' : A > 91.5 ? 'wider' : 'square' };
    }
    function snapR() { var j = at(st.r); if (j < 0) return; SIDE.forEach(function (e) { if (e.indexOf(j) < 0) return; var o = e[0] === j ? e[1] : e[0], d = dir(j, o); if (Math.abs(dif(st.r.th, d)) < TS) st.r.th = d; }); }
    function snapQ() { var j = at(st.q); if (j < 0) return; [dir(j, (j + 1) % 3), dir(j, (j + 2) % 3)].forEach(function (d) { [d, d - 90].forEach(function (t) { if (Math.abs(dif(st.q.th, t)) < TS) st.q.th = t; }); }); }
    function next() { for (var k = 0; k < todo.length; k++) { var t = todo[k]; if (t.k === 's' ? !st.sd[t.i] : !st.cd[t.i]) return t; } return null; }
    function cueOn(e) { $$('.cue', host).forEach(function (n) { n.classList.remove('cue'); }); if (e) e.classList.add('cue'); }
    function marks() {
      hiG.innerHTML = ''; doneG.innerHTML = '';
      Object.keys(st.sd).forEach(function (s) { var e = SIDE[s], m0 = [(V[e[0]][0] + V[e[1]][0]) / 2, (V[e[0]][1] + V[e[1]][1]) / 2];
        NS('path', { d: 'M' + f(V[e[0]]) + ' L' + f(V[e[1]]), stroke: '#1e7a4c', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: .55 }, doneG);
        NS('text', { x: m0[0], y: m0[1] - 8, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 900, fill: '#1e7a4c', stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke', text: '✓' }, doneG); });
      Object.keys(st.cd).forEach(function (j) { NS('circle', { cx: V[j][0], cy: V[j][1], r: 20, fill: 'none', stroke: '#1e7a4c', 'stroke-width': 3 }, doneG); });
      var t = next(); if (!t || st.done) return;
      if (t.k === 's') { var e = SIDE[t.i]; NS('path', { d: 'M' + f(V[e[0]]) + ' L' + f(V[e[1]]), stroke: '#F2B705', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-dasharray': '10 8', opacity: .85 }, hiG); }
      else NS('circle', { cx: V[t.i][0], cy: V[t.i][1], r: 26, fill: 'rgba(242,183,5,.25)', stroke: '#F2B705', 'stroke-width': 4, 'stroke-dasharray': '7 5' }, hiG);
    }
    function draw() {
      R.setAttribute('transform', 'translate(' + st.r.x.toFixed(1) + ' ' + st.r.y.toFixed(1) + ') rotate(' + (-st.r.th).toFixed(2) + ')');
      Q.setAttribute('transform', 'translate(' + st.q.x.toFixed(1) + ' ' + st.q.y.toFixed(1) + ') rotate(' + (-st.q.th).toFixed(2) + ')');
      rmark.innerHTML = ''; var rl = rLine(); if (rl) NS('circle', { cx: rl.cm * K, cy: 4, r: 9, fill: 'none', stroke: '#1e7a4c', 'stroke-width': 3 }, rmark);
      marks();
      var t = next(); if (st.done || !t) { cueOn(null); return; }
      if (t.k === 's') { var e = SIDE[t.i], j = at(st.r); cueOn(e.indexOf(j) < 0 ? rbody : rh); }
      else cueOn(at(st.q) !== t.i ? qbody : qh);
    }
    var sideName = ['the bottom side', 'the right side', 'the left side'], cornerName = ['the bottom left corner', 'the bottom right corner', 'the top corner'];
    function nameS(s) { var n = host.getAttribute('data-snames'); return n ? n.split('|')[s] : sideName[s]; }
    function nameC(j) { var n = host.getAttribute('data-cnames'); return n ? n.split('|')[j] : cornerName[j]; }
    function status() {
      if (st.done) return; var t = next(); if (!t) return;
      if (t.k === 's') {
        var j = at(st.r), e = SIDE[t.i];
        if (e.indexOf(j) < 0) say('', 'Measure ' + nameS(t.i) + ' (dashed gold). Drag the ruler so its 0 sits on one end of that side.');
        else say('', 'The ruler’s 0 sits on a corner. Turn the ruler with its round handle until its edge lies along ' + nameS(t.i) + '.');
      } else {
        if (at(st.q) !== t.i) say('', 'Check ' + nameC(t.i) + ' (gold ring). Drag the set square so its square corner sits on that corner.');
        else say('', 'Now turn the set square with its round handle until one edge lies along a side, with the set square inside the corner.');
      }
    }
    function check() {           // after any move or turn: record what the tools now show
      var rl = rLine(), qf = qFit(), msg = null;
      if (rl && !st.sd[rl.s]) { st.sd[rl.s] = 1; msg = ['ok', 'The ruler lies along ' + nameS(rl.s) + ' with its 0 on a corner. Read the mark at the other corner (the green ring).']; }
      if (qf && qf.out) msg = ['bad', 'The set square is outside the corner, so it cannot compare. Turn it the other way so it sits inside the stone’s corner.'];
      else if (qf && !st.cd[qf.j]) { st.cd[qf.j] = qf.how;
        msg = ['ok', qf.how === 'narrower' ? 'The second side runs inside the set square, before its other edge. This corner is narrower than a square corner.' :
          qf.how === 'wider' ? 'The second side runs outside the set square, past its other edge. This corner is wider than a square corner.' :
          'The second side lies right along the set square’s other edge. This corner is a square corner.']; }
      ST[key] = st; save();
      if (!next() && !st.done) { st.done = 1; ST[key] = st; save(); host.classList.add('done'); draw(); say('ok', (msg ? msg[1] + ' ' : '') + (host.getAttribute('data-done') || 'All checked. Now name the stone.')); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); return; }
      draw(); if (msg) say(msg[0], msg[1] + (next() ? ' Next: ' + (next().k === 's' ? 'measure ' + nameS(next().i) + '.' : 'check ' + nameC(next().i) + '.') : '')); else status();
    }
    function clamp(t) { t.x = Math.max(8, Math.min(W - 8, t.x)); t.y = Math.max(8, Math.min(H - 8, t.y)); }
    function moveR(x, y) { st.r.x = x; st.r.y = y; clamp(st.r); V.forEach(function (v) { if (Math.hypot(st.r.x - v[0], st.r.y - v[1]) < SN) { st.r.x = v[0]; st.r.y = v[1]; } }); snapR(); check(); }
    function turnR(th) { st.r.th = th; snapR(); check(); }
    function moveQ(x, y) { st.q.x = x; st.q.y = y; clamp(st.q); V.forEach(function (v) { if (Math.hypot(st.q.x - v[0], st.q.y - v[1]) < SN) { st.q.x = v[0]; st.q.y = v[1]; } }); snapQ(); check(); }
    function turnQ(th) { st.q.th = th; snapQ(); check(); }
    function pt(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    var drag = null;
    function grab(el, k) { el.addEventListener('pointerdown', function (e) { if (st.done) return; e.preventDefault(); e.stopPropagation(); var p = pt(e), t = k[0] === 'r' ? st.r : st.q;
      drag = { k: k, dx: t.x - p[0], dy: t.y - p[1] }; try { el.setPointerCapture(e.pointerId); } catch (x) {} });
      el.addEventListener('pointermove', function (e) { if (!drag || drag.k !== k) return; var p = pt(e);
        if (k === 'rm') moveR(p[0] + drag.dx, p[1] + drag.dy); else if (k === 'qm') moveQ(p[0] + drag.dx, p[1] + drag.dy);
        else if (k === 'rt') turnR(Math.atan2(st.r.y - p[1], p[0] - st.r.x) * 180 / Math.PI - Math.atan2(-HV, HU) * 180 / Math.PI);
        else turnQ(Math.atan2(st.q.y - p[1], p[0] - st.q.x) * 180 / Math.PI - 45); });
      el.addEventListener('pointerup', function () { if (drag && drag.k === k) { drag = null; if (!st.done && !fb.classList.contains('ok') && !fb.classList.contains('bad')) status(); } });
      el.addEventListener('pointercancel', function () { drag = null; }); }
    grab(rbody, 'rm'); grab(rh, 'rt'); grab(qbody, 'qm'); grab(qh, 'qt');
    function keys(el, fn) { el.addEventListener('keydown', function (e) { if (st.done) return; var r = fn(e); if (r) { e.preventDefault(); e.stopPropagation(); } }); }
    function mv(t, mover, e) { var s = e.shiftKey ? 1 : 8, k = e.key; if (k === 'ArrowLeft') mover(t.x - s, t.y); else if (k === 'ArrowRight') mover(t.x + s, t.y); else if (k === 'ArrowUp') mover(t.x, t.y - s); else if (k === 'ArrowDown') mover(t.x, t.y + s); else return false; return true; }
    function tn(t, turner, e) { var s = e.shiftKey ? 5 : 1, k = e.key; if (k === 'ArrowLeft' || k === 'ArrowUp') turner(t.th + s); else if (k === 'ArrowRight' || k === 'ArrowDown') turner(t.th - s); else return false; return true; }
    keys(rbody, function (e) { return mv(st.r, moveR, e); }); keys(rh, function (e) { return tn(st.r, turnR, e); });
    keys(qbody, function (e) { return mv(st.q, moveQ, e); }); keys(qh, function (e) { return tn(st.q, turnQ, e); });
    host._tri = { V: V, W: W, H: H, K: K, L: L, ANG: ANG, st: st, moveR: moveR, turnR: turnR, moveQ: moveQ, turnQ: turnQ, dir: dir, next: next };
    if (st.done) { host.classList.add('done'); draw(); say('ok', (host.getAttribute('data-done') || 'All checked. Now name the stone.')); } else { draw(); status(); }
  }

  /* ── torn corners (5.11.04, standing rule 4): the three corners of a paper triangle, torn off, fit together on a straight line.
       <div class="bd-tear" id="r1" data-angles="64,49,67" [data-size="230"] [data-labels] [data-name="the paper gable"]></div>
       data-angles: the corners at A (bottom left), B (bottom right), C (top), in degrees; they must add to 180.
       The triangle sits top left with its corners torn away; the three torn corners lie below it, the way they came off.
       Drag a corner so its tip snaps onto the gold point on the straight line; turn it by its knob until one torn edge lies along
       the line or against the corner already there (snaps within 6°, no gap and no overlap). Placed corners stay. When all three
       are in, they fill the straight line: 180°. data-labels writes each corner's degrees on it.
       5.11.06: FOUR angles (A bottom left, B bottom right, C top right, D top left; they must add to 360) make a paper stone with
       four torn corners. They fit round the gold point, starting from a start line that runs right from it, and the fourth corner
       closes the ring: a full turn, 360°. [data-side] sets the right side's length as a share of the bottom (default 0.8).
       Keyboard: arrows move a corner (Shift = small steps); arrows on its knob turn it (Shift = 5°).
       State: ST['tear-'+id] = {p:[{x,y,th,ok}], F, G, done}. .cue marks the thing to do now. ── */
  function Tear(host) {
    var id = host.id, key = 'tear-' + id, st = ST[key] || {};
    var A = (host.getAttribute('data-angles') || '60,60,60').split(',').map(Number), size = +host.getAttribute('data-size') || 230;
    var n = A.length === 4 ? 4 : 3, Q = n === 4, IX = Q ? [0, 1, 2, 3] : [0, 1, 2], WORD = Q ? ['', 'one', 'two', 'three', 'four'] : ['', 'one', 'two', 'three'];
    var labels = host.hasAttribute('data-labels'), nm = host.getAttribute('data-name') || (Q ? 'the paper stone' : 'the paper triangle');
    var W = 640, H = Q ? 470 : 420, P = Q ? [470, 172] : [470, 196], TRAY = Q ? 300 : 262, TS = 6, SN = 18;
    var COL = ['#f3d77a', '#a9dcb9', '#f2b8c6', '#b9cdf2'], INK = ['#9a6a12', '#1e7a4c', '#b0466a', '#2b55a8'];
    var LINE = Q ? 'the start line' : 'the line';
    function nrm(a) { a %= 360; return a < 0 ? a + 360 : a; }
    function dif(a, b) { var d = nrm(a - b); return d > 180 ? d - 360 : d; }
    function f(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    function rad(d) { return d * Math.PI / 180; }
    var raw;
    if (!Q) {      /* the triangle: base AB of length size, corner A at angle A[0], corner B at angle A[1] */
      var ta = Math.tan(rad(A[0])), tb = Math.tan(rad(A[1])), cxl = size * tb / (ta + tb);
      raw = [[0, 0], [size, 0], [cxl, cxl * ta]];
    } else {       /* the stone: bottom AB, right side BC at 180 − B, then D where the ray from A meets the line from C */
      var side = (+host.getAttribute('data-side') || 0.8) * size, dB = 180 - A[1], dC = dB + 180 - A[2];
      var Cp = [size + side * Math.cos(rad(dB)), side * Math.sin(rad(dB))], ua = [Math.cos(rad(A[0])), Math.sin(rad(A[0]))], uc = [Math.cos(rad(dC)), Math.sin(rad(dC))];
      var den = ua[0] * uc[1] - ua[1] * uc[0], t = (Cp[0] * uc[1] - Cp[1] * uc[0]) / den;
      raw = [[0, 0], [size, 0], Cp, [t * ua[0], t * ua[1]]];
    }
    var mnx = Math.min.apply(null, raw.map(function (q) { return q[0]; })), mxx = Math.max.apply(null, raw.map(function (q) { return q[0]; })), mxy = Math.max.apply(null, raw.map(function (q) { return q[1]; }));
    var sc = Math.min(1, (Q ? 230 : 200) / mxy, 280 / (mxx - mnx)), bx = 20 + (280 - (mxx - mnx) * sc) / 2 - mnx * sc, by = Q ? 270 : 232;   // fit the paper in the top-left box
    var V = raw.map(function (q) { return [bx + q[0] * sc, by - q[1] * sc]; });
    function ang(i, j) { return nrm(Math.atan2(V[i][1] - V[j][1], V[j][0] - V[i][0]) * 180 / Math.PI); }
    var R = IX.map(function (i) { var a = Math.hypot(V[(i + 1) % n][0] - V[i][0], V[(i + 1) % n][1] - V[i][1]), b = Math.hypot(V[(i + n - 1) % n][0] - V[i][0], V[(i + n - 1) % n][1] - V[i][1]); return Math.max(34, Math.min(Q ? 60 : 66, 0.36 * Math.min(a, b))); });
    /* the direction each corner's first torn edge points in the paper (counter-clockwise order) */
    var TH0 = IX.map(function (i) { return ang(i, (i + 1) % n); });
    /* a jagged tear from edge 1 to edge 2 at radius r */
    function tearPts(a, r, seed) { var pts = [], m = Math.max(5, Math.round(a / 9)); for (var k = 0; k <= m; k++) { var t = a * k / m, j = (k === 0 || k === m) ? 0 : ((((seed + 1) * 37 + k * 53) % 9) - 4) * 1.6; pts.push([(r + j) * Math.cos(rad(t)), -(r + j) * Math.sin(rad(t))]); } return pts; }
    var TP = IX.map(function (i) { return tearPts(A[i], R[i], i); });
    function wedge(i) { return 'M0 0 L' + TP[i].map(f).join(' L') + ' Z'; }
    var TX = Q ? [85, 240, 400, 555] : [120, 320, 520];
    if (!st.p) st.p = IX.map(function (i) { var b = rad(TH0[i] + A[i] / 2), d = R[i] * 0.55;          // in the tray, the way it came off
      return { x: TX[i] - d * Math.cos(b), y: TRAY + 80 + d * Math.sin(b), th: TH0[i], ok: 0 }; });
    if (st.F == null) { st.F = 0; st.G = Q ? 360 : 180; }
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-rtear', role: 'application', tabindex: 0,
      'aria-label': Q ? nm + ' with its four corners torn off, and a gold point with a start line running right from it. Drag each corner so its tip sits on the gold point, then turn it with its knob until one torn edge lies along the start line or against the corner already there. Keyboard: Tab to a corner and use the arrow keys to move it; Tab to its knob and use the arrow keys to turn it.'
        : nm + ' with its three corners torn off, and a straight line with a gold point. Drag each corner so its tip sits on the gold point, then turn it with its knob until one torn edge lies along the line or against the corner already there. Keyboard: Tab to a corner and use the arrow keys to move it; Tab to its knob and use the arrow keys to turn it.' }, host);
    NS('rect', { x: 0, y: TRAY, width: W, height: H - TRAY, rx: 14, fill: '#f3eee2' }, svg);
    /* the paper with its corners gone: the paper, then the torn-away corners as dashed holes */
    NS('path', { d: 'M' + V.map(f).join(' L') + 'Z', fill: '#fbf6e8', stroke: '#14213D', 'stroke-width': 3, 'stroke-linejoin': 'round' }, svg);
    V.forEach(function (v, i) { NS('path', { d: wedge(i), transform: 'translate(' + f(v) + ') rotate(' + (-TH0[i]).toFixed(2) + ')', fill: '#ffffff', stroke: '#9aa6b8', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' }, svg); });
    var cen = [0, 1].map(function (c) { return V.reduce(function (s, v) { return s + v[c]; }, 0) / n; });
    NS('text', { x: cen[0], y: cen[1] + 6, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#6b7a99', text: 'torn' }, svg);
    /* the straight line (or, for four corners, the start line) and its point */
    NS('path', { d: Q ? 'M' + P[0] + ' ' + P[1] + ' H' + (P[0] + 150) : 'M' + (P[0] - 150) + ' ' + P[1] + ' H' + (P[0] + 150), stroke: '#14213D', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
    var arcDone = NS('path', { d: '', fill: 'none', stroke: '#1e7a4c', 'stroke-width': 4 }, svg), labDone = NS('text', { x: P[0], y: Q ? 30 : P[1] - 104, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 900, fill: '#1e7a4c', text: '' }, svg);
    var Pdot = NS('circle', { cx: P[0], cy: P[1], r: 8, fill: '#F2B705', stroke: '#14213D', 'stroke-width': 2 }, svg);
    NS('text', { x: P[0] + 150, y: P[1] + 26, 'text-anchor': 'end', 'font-size': 13, 'font-weight': 800, fill: '#5a4630', text: Q ? 'start line' : 'a straight line' }, svg);
    var G = [], body = [], knob = [];
    IX.forEach(function (i) {
      var g = NS('g', { class: 'tc' }, svg); G.push(g);
      body.push(NS('path', { class: 'tcbody', d: wedge(i), fill: COL[i], stroke: '#5a4630', 'stroke-width': 1.6, tabindex: 0, role: 'slider', 'aria-label': 'Torn corner ' + (i + 1) + '. Arrow keys move it.' }, g));
      var m = Math.min(22, R[i] * 0.45), e = [m * Math.cos(rad(A[i])), -m * Math.sin(rad(A[i]))];
      NS('path', { d: 'M' + m + ' 0 A' + m + ' ' + m + ' 0 ' + (A[i] > 180 ? 1 : 0) + ' 0 ' + f(e), fill: 'none', stroke: INK[i], 'stroke-width': 3, 'pointer-events': 'none' }, g);
      if (labels) { var lp = [(R[i] * 0.62) * Math.cos(rad(A[i] / 2)), -(R[i] * 0.62) * Math.sin(rad(A[i] / 2))];
        NS('text', { x: lp[0], y: lp[1] + 5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 900, fill: INK[i], class: 'tclab', 'pointer-events': 'none', text: A[i] + '°' }, g); }
      var kp = [(R[i] + 16) * Math.cos(rad(A[i] / 2)), -(R[i] + 16) * Math.sin(rad(A[i] / 2))];
      var k = NS('g', { class: 'tcknob', tabindex: 0, role: 'slider', 'aria-label': 'The knob of torn corner ' + (i + 1) + '. Arrow keys turn it.' }, g); knob.push(k);
      NS('circle', { cx: kp[0], cy: kp[1], r: 12, fill: '#F2B705', stroke: '#14213D', 'stroke-width': 2 }, k);
      NS('path', { d: 'M' + (kp[0] - 6) + ' ' + (kp[1] - 2) + ' a6 6 0 1 1 10 4 m0 0 l0 -5 m0 5 l-5 0', fill: 'none', stroke: '#14213D', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'pointer-events': 'none' }, k);
      k._kp = kp;
    });
    var fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); host.appendChild(fb);
    var DONE = Q ? 'All four corners fit round the point with no gap and no overlap: together they go all the way round, a full turn. The four angles of the stone make 360°.'
      : 'All three corners fit with no gap and no overlap, and together they fill the straight line exactly. The three angles of the triangle make 180°.';
    /* data-quiet: the next step asks what the corners make, so the done message and label must not give it away (5.11.04 / 5.11.06 Job 1) */
    var quiet = host.hasAttribute('data-quiet');
    if (quiet) DONE = Q ? 'All four corners fit round the point with no gap and no overlap. Look at the green ring they make.' : 'All three corners fit with no gap and no overlap. Look at the green arc over them.';
    function say(c, s) { fb.className = 'bd-fb' + (c ? ' ' + c : ''); fb.textContent = s; }
    function at(i) { return Math.abs(st.p[i].x - P[0]) < 0.5 && Math.abs(st.p[i].y - P[1]) < 0.5; }
    function next() { for (var i = 0; i < n; i++) if (!st.p[i].ok) return i; return -1; }
    function cueOn(e) { $$('.cue', host).forEach(function (m) { m.classList.remove('cue'); }); if (e) e.classList.add('cue'); }
    function draw() {
      IX.forEach(function (i) { var q = st.p[i]; G[i].setAttribute('transform', 'translate(' + q.x.toFixed(1) + ' ' + q.y.toFixed(1) + ') rotate(' + (-q.th).toFixed(2) + ')'); G[i].classList.toggle('ok', !!q.ok); });
      /* the corner in hand draws on top; placed corners stay underneath */
      IX.filter(function (i) { return st.p[i].ok; }).forEach(function (i) { svg.insertBefore(G[i], Pdot); });
      if (st.done) { var r = Q ? 112 : 96;
        arcDone.setAttribute('d', Q ? 'M' + (P[0] + r) + ' ' + P[1] + ' A' + r + ' ' + r + ' 0 1 0 ' + (P[0] - r) + ' ' + P[1] + ' A' + r + ' ' + r + ' 0 1 0 ' + (P[0] + r) + ' ' + P[1]
          : 'M' + (P[0] + r) + ' ' + P[1] + ' A' + r + ' ' + r + ' 0 0 0 ' + (P[0] - r) + ' ' + P[1]);
        labDone.textContent = quiet ? '' : Q ? '360°: a full turn' : '180°: a straight line'; host.classList.add('done'); cueOn(null); return; }
      var onP = IX.filter(function (i) { return !st.p[i].ok && at(i); })[0], m = next();
      cueOn(onP != null ? knob[onP] : m < 0 ? null : body[m]);
    }
    function status() {
      if (st.done) return; var placed = st.p.filter(function (q) { return q.ok; }).length, onP = IX.filter(function (i) { return !st.p[i].ok && at(i); });
      if (onP.length) say('', 'The tip is on the point. Turn the corner with its knob until one torn edge lies ' + (placed ? 'against the corner already there, with no gap and no overlap.' : 'along ' + LINE + '.'));
      else say('', placed ? placed + ' of ' + n + ' corners fit. Drag the next corner so its tip sits on the gold point too.' : 'Drag a torn corner so its tip, the point of the corner, sits on the gold point' + (Q ? '.' : ' on the line.'));
    }
    function fit(i) {           // does corner i fit at the point, against the line or the corners already there?
      var q = st.p[i]; if (!at(i) || q.ok) return false;
      if (Math.abs(dif(q.th, st.F)) < TS) { q.th = st.F; st.F = st.F + A[i]; }
      else if (Math.abs(dif(q.th + A[i], st.G)) < TS) { q.th = nrm(st.G - A[i]); st.G = st.G - A[i]; }
      else return false;
      q.ok = 1; return true;
    }
    function after(i, turned) {
      var ok = fit(i);
      if (ok && st.p.every(function (q) { return q.ok; })) {
        st.done = 1; ST[key] = st; save(); draw(); say('ok', DONE);
        host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); return;
      }
      ST[key] = st; save(); draw();
      if (ok) say('ok', 'That corner fits: its edge lies right along ' + (st.p.filter(function (q) { return q.ok; }).length === 1 ? LINE + '.' : 'the corner already there.') + ' Now the next corner.');
      else if (turned && at(i) && !st.p[i].ok && !drag) say('bad', 'Close, but it does not fit yet: turn it until one torn edge lies right against ' + (st.p.some(function (q) { return q.ok; }) ? 'the corner already there' : LINE) + ', with no gap and no overlap.');
      else status();
    }
    function moveTo(i, x, y) { var q = st.p[i]; if (q.ok || st.done) return; q.x = Math.max(10, Math.min(W - 10, x)); q.y = Math.max(10, Math.min(H - 10, y));
      if (Math.hypot(q.x - P[0], q.y - P[1]) < SN && !IX.some(function (k) { return k !== i && !st.p[k].ok && at(k); })) { q.x = P[0]; q.y = P[1]; } after(i); }
    function turnTo(i, th) { var q = st.p[i]; if (q.ok || st.done) return; q.th = nrm(th); after(i); }
    function pt(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    var drag = null;
    IX.forEach(function (i) {
      body[i].addEventListener('pointerdown', function (e) { if (st.done || st.p[i].ok) return; e.preventDefault(); var p = pt(e); drag = { k: 'm', i: i, dx: st.p[i].x - p[0], dy: st.p[i].y - p[1] }; svg.appendChild(G[i]); try { body[i].setPointerCapture(e.pointerId); } catch (x) {} });
      knob[i].addEventListener('pointerdown', function (e) { if (st.done || st.p[i].ok) return; e.preventDefault(); e.stopPropagation(); drag = { k: 't', i: i, off: Math.atan2(-knob[i]._kp[1], knob[i]._kp[0]) * 180 / Math.PI }; try { knob[i].setPointerCapture(e.pointerId); } catch (x) {} });
      [body[i], knob[i]].forEach(function (el2) {
        el2.addEventListener('pointermove', function (e) { if (!drag || drag.i !== i) return; var p = pt(e), q = st.p[i];
          if (drag.k === 'm') moveTo(i, p[0] + drag.dx, p[1] + drag.dy); else turnTo(i, Math.atan2(q.y - p[1], p[0] - q.x) * 180 / Math.PI - drag.off); });
        el2.addEventListener('pointerup', function () { if (drag && drag.i === i) { var t = drag.k === 't'; drag = null; after(i, t); } });
        el2.addEventListener('pointercancel', function () { drag = null; });
      });
      body[i].addEventListener('keydown', function (e) { if (st.done || st.p[i].ok) return; var s = e.shiftKey ? 1 : 8, q = st.p[i], k = e.key;
        if (k === 'ArrowLeft') moveTo(i, q.x - s, q.y); else if (k === 'ArrowRight') moveTo(i, q.x + s, q.y); else if (k === 'ArrowUp') moveTo(i, q.x, q.y - s); else if (k === 'ArrowDown') moveTo(i, q.x, q.y + s); else return;
        e.preventDefault(); e.stopPropagation(); });
      knob[i].addEventListener('keydown', function (e) { if (st.done || st.p[i].ok) return; var s = e.shiftKey ? 5 : 1, k = e.key;
        if (k === 'ArrowLeft' || k === 'ArrowUp') turnTo(i, st.p[i].th + s); else if (k === 'ArrowRight' || k === 'ArrowDown') turnTo(i, st.p[i].th - s); else return;
        e.preventDefault(); e.stopPropagation(); });
      knob[i].addEventListener('keyup', function (e) { if (/Arrow/.test(e.key) && !st.p[i].ok && !st.done) after(i, true); });
    });
    host._tear = { P: P, W: W, H: H, A: A, R: R, n: n, V: V, st: st, moveTo: moveTo, turnTo: turnTo, knob: function (i) { return knob[i]._kp; } };
    draw(); if (st.done) say('ok', DONE); else status();
  }

  /* ── the four-sided stone, hands on (5.11.05, standing rule 4): the ruler and the set square from 5.11.03, plus the
       draftsman's parallel check: lay the set square on one side, hold the ruler against its other edge, and slide the
       set square along the ruler to the opposite side. If its edge lies right along that side, the two sides are parallel.
       <div class="bd-quad" id="q1" data-pts="x,y x,y x,y x,y" data-do="s0,s1,c0,p0,p1" [data-name] [data-snames="a|b|c|d"] [data-cnames]></div>
       data-pts: the four corners in cm, counter-clockwise from the bottom left (y up). Side s joins corner s to corner s+1.
       data-do: s = measure a side with the ruler, c = check a corner with the set square, p0 = sides 0 and 2 parallel?, p1 = sides 1 and 3.
       State: ST['quad-'+id] = {r, q, sd, cd, pd, rail, done}. ── */
  function Quad(host) {
    var id = host.id, key = 'quad-' + id, st = ST[key] || {};
    var P = (host.getAttribute('data-pts') || '0,0 4,0 4,3 0,3').trim().split(/\s+/).map(function (s) { return s.split(',').map(Number); });
    var todo = (host.getAttribute('data-do') || 's0,s1,s2,s3').split(',').map(function (s) { return { k: s.trim()[0], i: +s.trim().slice(1) }; });
    var nm = host.getAttribute('data-name') || 'the stone';
    var K = 48, W = 640, SN = 16, TS = 5, N = 4;
    var needR = todo.some(function (t) { return t.k === 's' || t.k === 'p'; }), needQ = todo.some(function (t) { return t.k === 'c' || t.k === 'p'; });
    function nrm(a) { a %= 360; return a < 0 ? a + 360 : a; }
    function dif(a, b) { var d = nrm(a - b); return d > 180 ? d - 360 : d; }
    function f(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    function u(a) { return [Math.cos(a * Math.PI / 180), -Math.sin(a * Math.PI / 180)]; }   // a math direction as a screen vector
    var mnx = Math.min.apply(0, P.map(function (p) { return p[0]; })), mxx = Math.max.apply(0, P.map(function (p) { return p[0]; }));
    var mny = Math.min.apply(0, P.map(function (p) { return p[1]; })), mxy = Math.max.apply(0, P.map(function (p) { return p[1]; }));
    var TOP = needR ? 136 : needQ ? 110 : 44, TRAY = needR && needQ ? 270 : 200, H = Math.round((mxy - mny) * K + TOP + 40 + TRAY);   // room above for the ruler's handle when its 0 sits on the top corner
    var V = P.map(function (p) { return [W / 2 + (p[0] - (mnx + mxx) / 2) * K, TOP + (mxy - p[1]) * K]; });
    function dir(i, j) { return nrm(Math.atan2(V[i][1] - V[j][1], V[j][0] - V[i][0]) * 180 / Math.PI); }
    var SIDE = [[0, 1], [1, 2], [2, 3], [3, 0]];
    var L = SIDE.map(function (e) { return Math.round(Math.hypot(P[e[0]][0] - P[e[1]][0], P[e[0]][1] - P[e[1]][1]) * 10) / 10; });
    var LP = SIDE.map(function (e) { return Math.hypot(V[e[0]][0] - V[e[1]][0], V[e[0]][1] - V[e[1]][1]); });
    var ANG = [0, 1, 2, 3].map(function (j) { var x = nrm(dir(j, (j + 3) % 4) - dir(j, (j + 1) % 4)); return x > 180 ? 360 - x : x; });
    st.sd = st.sd || {}; st.cd = st.cd || {}; st.pd = st.pd || {};
    var RL = 10.5 * K, RHt = 36, SQ = 3.4 * K;
    if (!st.r) st.r = { x: 40, y: H - TRAY + 34, th: 0 };
    if (!st.q) st.q = { x: needR ? W - 200 : W / 2 - SQ / 2, y: H - 16, th: 0 };
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-tsvg bd-qsvg', role: 'application', tabindex: 0,
      'aria-label': nm + ', a four-sided stone, with a ruler and a set square below it. Measure a side: drag the ruler so its 0 sits on a corner, turn it with its round handle until its edge lies along the side, and read the mark. ' +
        'Check a corner: drag the set square so its square corner sits on the corner and turn it until one edge lies along a side. Check two sides for parallel: put the set square on one side, lay the ruler against its other edge, then slide the set square along the ruler to the opposite side. ' +
        'Keyboard: Tab to a tool and use the arrow keys to move it; Tab to its handle and use the arrow keys to turn it.' }, host);
    NS('rect', { x: 0, y: H - TRAY + 10, width: W, height: TRAY - 10, rx: 14, fill: '#f3eee2' }, svg);
    NS('path', { d: 'M' + V.map(f).join(' L') + 'Z', fill: '#e8dcc0', stroke: '#14213D', 'stroke-width': 4, 'stroke-linejoin': 'round' }, svg);
    var hiG = NS('g', { 'pointer-events': 'none' }, svg), doneG = NS('g', { 'pointer-events': 'none' }, svg);
    V.forEach(function (v) { NS('circle', { cx: v[0], cy: v[1], r: 5, fill: '#C7922C' }, svg); });
    var R = NS('g', { class: 'tr-ruler' }, svg); if (!needR) R.style.display = 'none';
    var rbody = NS('path', { class: 'trbody', d: 'M-14 0 H' + (RL + 14) + ' V' + RHt + ' H-14Z', fill: 'rgba(250,236,190,.92)', stroke: '#8a6417', 'stroke-width': 2, tabindex: 0, role: 'slider', 'aria-label': 'The ruler. Arrow keys move it.' }, R);
    for (var m = 0; m <= 105; m++) { var uu = m * K / 10, big = m % 10 === 0, mid = m % 5 === 0;
      NS('path', { d: 'M' + uu.toFixed(1) + ' 0 V' + (big ? 15 : mid ? 10 : 6), stroke: '#3a2700', 'stroke-width': big ? 1.6 : 1, 'pointer-events': 'none' }, R);
      if (big) NS('text', { x: uu, y: 29, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 900, fill: '#3a2700', 'pointer-events': 'none', text: m / 10 }, R); }
    NS('text', { x: RL - 8, y: 29, 'text-anchor': 'end', 'font-size': 10, 'font-weight': 800, fill: '#8a6417', 'pointer-events': 'none', text: 'cm' }, R);
    var rmark = NS('g', { 'pointer-events': 'none' }, R);
    var rh = NS('g', { class: 'trhdl', tabindex: 0, role: 'slider', 'aria-label': 'The ruler handle. Arrow keys turn the ruler.' }, R);
    var HU = 2.2 * K, HV = RHt + 22;
    NS('path', { d: 'M' + HU + ' ' + RHt + ' V' + (HV - 14), stroke: '#8a6417', 'stroke-width': 3, 'pointer-events': 'none' }, rh);
    NS('circle', { cx: HU, cy: HV, r: 16, fill: '#F2B705', stroke: '#14213D', 'stroke-width': 2 }, rh);
    NS('path', { d: 'M' + (HU - 8) + ' ' + (HV - 3) + ' A8 8 0 1 1 ' + (HU + 6) + ' ' + (HV + 5) + ' M' + (HU + 6) + ' ' + (HV + 5) + ' l0 -7 M' + (HU + 6) + ' ' + (HV + 5) + ' l-7 1', fill: 'none', stroke: '#14213D', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'pointer-events': 'none' }, rh);
    var Q = NS('g', { class: 'tr-sq' }, svg); if (!needQ) Q.style.display = 'none';
    var qbody = NS('path', { class: 'tqbody', d: 'M0 0 H' + SQ + ' L0 ' + (-SQ) + 'Z M26 -26 H' + (SQ - 70) + ' L26 ' + (-(SQ - 70)) + 'Z', 'fill-rule': 'evenodd', fill: 'rgba(170,215,240,.78)', stroke: '#2b5d8a', 'stroke-width': 2, tabindex: 0, role: 'slider', 'aria-label': 'The set square. Arrow keys move it.' }, Q);
    NS('path', { d: 'M0 -16 H16 V0', fill: 'none', stroke: '#2b5d8a', 'stroke-width': 1.6, 'pointer-events': 'none' }, Q);
    var qh = NS('g', { class: 'tqhdl', tabindex: 0, role: 'slider', 'aria-label': 'The set square handle. Arrow keys turn the set square.' }, Q);
    NS('circle', { cx: SQ / 2 + 26, cy: -SQ / 2 - 26, r: 16, fill: '#F2B705', stroke: '#14213D', 'stroke-width': 2 }, qh);
    NS('path', { d: 'M' + (SQ / 2 + 18) + ' ' + (-SQ / 2 - 29) + ' A8 8 0 1 1 ' + (SQ / 2 + 32) + ' ' + (-SQ / 2 - 21) + ' M' + (SQ / 2 + 32) + ' ' + (-SQ / 2 - 21) + ' l0 -7 M' + (SQ / 2 + 32) + ' ' + (-SQ / 2 - 21) + ' l-7 1', fill: 'none', stroke: '#14213D', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'pointer-events': 'none' }, qh);
    var fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); host.appendChild(fb);
    function say(cl, s) { fb.className = 'bd-fb' + (cl ? ' ' + cl : ''); fb.textContent = s; }
    function at(t) { for (var j = 0; j < N; j++) if (Math.abs(t.x - V[j][0]) < 0.5 && Math.abs(t.y - V[j][1]) < 0.5) return j; return -1; }
    var sideName = ['the bottom side', 'the right side', 'the top side', 'the left side'], cornerName = ['the bottom left corner', 'the bottom right corner', 'the top right corner', 'the top left corner'];
    function nameS(s) { var n = host.getAttribute('data-snames'); return n ? n.split('|')[s] : sideName[s]; }
    function nameC(j) { var n = host.getAttribute('data-cnames'); return n ? n.split('|')[j] : cornerName[j]; }
    function rLine() {
      var j = at(st.r); if (j < 0) return null;
      for (var s = 0; s < N; s++) { var e = SIDE[s]; if (e.indexOf(j) < 0) continue; var o = e[0] === j ? e[1] : e[0];
        if (Math.abs(dif(st.r.th, dir(j, o))) < 0.5) return { s: s, j: j, o: o, cm: L[s], px: LP[s] }; }
      return null;
    }
    function qFit() {
      var j = at(st.q); if (j < 0) return null;
      var d1 = dir(j, (j + 1) % N), d2 = dir(j, (j + N - 1) % N), lo = nrm(d2 - d1) < 180 ? d1 : d2, hi = lo === d1 ? d2 : d1;
      var ok = Math.abs(dif(st.q.th, lo)) < 0.5 || Math.abs(dif(st.q.th + 90, hi)) < 0.5;
      if (!ok) { var wrong = Math.abs(dif(st.q.th, hi)) < 0.5 || Math.abs(dif(st.q.th + 90, lo)) < 0.5; return wrong ? { j: j, out: true } : null; }
      var A = ANG[j]; return { j: j, how: A < 88.5 ? 'narrower' : A > 91.5 ? 'wider' : 'square' };
    }
    /* the parallel check for pair k: the set square starts on side k with its square corner on corner k */
    function pStart(k) { return at(st.q) === k && Math.abs(dif(st.q.th, dir(k, k + 1))) < 0.5; }
    function railGeo(k) {        // the rail line runs from corner k across the stone, square to side k
      var d = dir(k, k + 1), n = u(d + 90), C = V[k], o = SIDE[k + 2];
      var far = Math.max.apply(0, o.map(function (j) { return (V[j][0] - C[0]) * n[0] + (V[j][1] - C[1]) * n[1]; }));
      return { d: d, n: n, C: C, far: far };
    }
    function railRuler(k) { var g = railGeo(k), a = g.far + 46; st.r.x = g.C[0] + g.n[0] * a; st.r.y = g.C[1] + g.n[1] * a; st.r.th = nrm(g.d - 90); }
    function snapR() { var j = at(st.r); if (j < 0) return; SIDE.forEach(function (e) { if (e.indexOf(j) < 0) return; var o = e[0] === j ? e[1] : e[0], d = dir(j, o); if (Math.abs(dif(st.r.th, d)) < TS) st.r.th = d; }); }
    function snapQ() { var j = at(st.q); if (j < 0) return; [dir(j, (j + 1) % N), dir(j, (j + N - 1) % N)].forEach(function (d) { [d, d - 90].forEach(function (t) { if (Math.abs(dif(st.q.th, t)) < TS) st.q.th = nrm(t); }); }); }
    function next() { for (var k = 0; k < todo.length; k++) { var t = todo[k]; if (t.k === 's' ? !st.sd[t.i] : t.k === 'c' ? !st.cd[t.i] : !st.pd[t.i]) return t; } return null; }
    function cueOn(e) { $$('.cue', host).forEach(function (n) { n.classList.remove('cue'); }); if (e) e.classList.add('cue'); }
    function arrows(s, n, col) {   // parallel marks: n small arrowheads at the middle of side s, pointing along it
      var e = SIDE[s], a = V[e[0]], b = V[e[1]], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, ux = (b[0] - a[0]) / LP[s], uy = (b[1] - a[1]) / LP[s];
      if (s >= 2) { ux = -ux; uy = -uy; }
      for (var i = 0; i < n; i++) { var cx = mx + ux * (i * 9 - (n - 1) * 4.5), cy = my + uy * (i * 9 - (n - 1) * 4.5);
        NS('path', { d: 'M' + (cx - ux * 7 - uy * 6).toFixed(1) + ' ' + (cy - uy * 7 + ux * 6).toFixed(1) + ' L' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' L' + (cx - ux * 7 + uy * 6).toFixed(1) + ' ' + (cy - uy * 7 - ux * 6).toFixed(1), fill: 'none', stroke: col, 'stroke-width': 3, 'stroke-linecap': 'round' }, doneG); }
    }
    function marks() {
      hiG.innerHTML = ''; doneG.innerHTML = '';
      Object.keys(st.sd).forEach(function (s) { var e = SIDE[s];
        NS('path', { d: 'M' + f(V[e[0]]) + ' L' + f(V[e[1]]), stroke: '#1e7a4c', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: .5 }, doneG); });
      Object.keys(st.cd).forEach(function (j) { NS('circle', { cx: V[j][0], cy: V[j][1], r: 20, fill: 'none', stroke: '#1e7a4c', 'stroke-width': 3 }, doneG);
        if (st.cd[j] === 'square') { var a = dir(j, (j + 1) % N), b = a + 90, p = V[j], q1 = [p[0] + u(a)[0] * 13, p[1] + u(a)[1] * 13], q3 = [p[0] + u(b)[0] * 13, p[1] + u(b)[1] * 13], q2 = [q1[0] + u(b)[0] * 13, q1[1] + u(b)[1] * 13];
          NS('path', { d: 'M' + f(q1) + ' L' + f(q2) + ' L' + f(q3), fill: 'none', stroke: '#1e7a4c', 'stroke-width': 2.5 }, doneG); } });
      Object.keys(st.pd).forEach(function (k) { k = +k;
        if (st.pd[k] === 'yes') { arrows(k, k + 1, '#1e7a4c'); arrows(k + 2, k + 1, '#1e7a4c'); }
        else [k, k + 2].forEach(function (s) { var e = SIDE[s], mx = (V[e[0]][0] + V[e[1]][0]) / 2, my = (V[e[0]][1] + V[e[1]][1]) / 2;
          NS('text', { x: mx, y: my + 6, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 900, fill: '#b03a2e', stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke', text: '∦' }, doneG); }); });
      var t = next(); if (!t || st.done) return;
      if (t.k === 's') { var e = SIDE[t.i]; NS('path', { d: 'M' + f(V[e[0]]) + ' L' + f(V[e[1]]), stroke: '#F2B705', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-dasharray': '10 8', opacity: .85 }, hiG); }
      else if (t.k === 'c') NS('circle', { cx: V[t.i][0], cy: V[t.i][1], r: 26, fill: 'rgba(242,183,5,.25)', stroke: '#F2B705', 'stroke-width': 4, 'stroke-dasharray': '7 5' }, hiG);
      else { [t.i, t.i + 2].forEach(function (s) { var e = SIDE[s]; NS('path', { d: 'M' + f(V[e[0]]) + ' L' + f(V[e[1]]), stroke: '#4aa3df', 'stroke-width': 9, 'stroke-linecap': 'round', 'stroke-dasharray': '10 8', opacity: .8 }, hiG); });
        if (st.rail !== t.i) NS('circle', { cx: V[t.i][0], cy: V[t.i][1], r: 24, fill: 'rgba(242,183,5,.25)', stroke: '#F2B705', 'stroke-width': 4, 'stroke-dasharray': '7 5' }, hiG); }
    }
    function draw() {
      R.setAttribute('transform', 'translate(' + st.r.x.toFixed(1) + ' ' + st.r.y.toFixed(1) + ') rotate(' + (-st.r.th).toFixed(2) + ')');
      Q.setAttribute('transform', 'translate(' + st.q.x.toFixed(1) + ' ' + st.q.y.toFixed(1) + ') rotate(' + (-st.q.th).toFixed(2) + ')');
      rmark.innerHTML = ''; var rl = rLine(); if (rl) NS('circle', { cx: rl.px, cy: 4, r: 9, fill: 'none', stroke: '#1e7a4c', 'stroke-width': 3 }, rmark);
      marks();
      var t = next(); if (st.done || !t) { cueOn(null); return; }
      if (t.k === 's') { var e = SIDE[t.i], j = at(st.r); cueOn(e.indexOf(j) < 0 ? rbody : rh); }
      else if (t.k === 'c') cueOn(at(st.q) !== t.i ? qbody : qh);
      else if (st.rail === t.i) cueOn(qbody);
      else if (pStart(t.i)) cueOn(rbody);
      else cueOn(at(st.q) === t.i ? qh : qbody);
    }
    function status() {
      if (st.done) return; var t = next(); if (!t) return;
      if (t.k === 's') {
        if (SIDE[t.i].indexOf(at(st.r)) < 0) say('', 'Measure ' + nameS(t.i) + ' (dashed gold). Drag the ruler so its 0 sits on one end of that side.');
        else say('', 'The ruler’s 0 sits on a corner. Turn the ruler with its round handle until its edge lies along ' + nameS(t.i) + '.');
      } else if (t.k === 'c') {
        if (at(st.q) !== t.i) say('', 'Check ' + nameC(t.i) + ' (gold ring). Drag the set square so its square corner sits on that corner.');
        else say('', 'Now turn the set square with its round handle until one edge lies along a side, with the set square inside the corner.');
      } else {
        var a = nameS(t.i), b = nameS(t.i + 2);
        if (st.rail === t.i) say('', 'Hold the ruler still and slide the set square along it, toward ' + b + '. If its edge lies right along ' + b + ', the two sides are parallel.');
        else if (pStart(t.i)) say('', 'Now lay the ruler against the set square’s other edge: drag the ruler next to it. The ruler holds the set square straight while it slides.');
        else if (at(st.q) === t.i) say('', 'Turn the set square until one edge lies along ' + a + ', with the set square inside the stone.');
        else say('', 'Are ' + a + ' and ' + b + ' (dashed blue) parallel? Drag the set square so its square corner sits on the gold corner, with one edge along ' + a + '.');
      }
    }
    function finish(msg) {
      if (!next() && !st.done) { st.done = 1; st.rail = null; ST[key] = st; save(); host.classList.add('done'); draw(); say('ok', (msg ? msg[1] + ' ' : '') + 'All checked. Now name the stone.'); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); return true; }
      return false;
    }
    function check(msg) {
      var rl = rLine(), qf = qFit();
      if (rl && !st.sd[rl.s]) { st.sd[rl.s] = 1; msg = ['ok', 'The ruler lies along ' + nameS(rl.s) + ' with its 0 on a corner. Read the mark at the other corner (the green ring).']; }
      if (qf && qf.out) msg = ['bad', 'The set square is outside the corner, so it cannot compare. Turn it the other way so it sits inside the stone’s corner.'];
      else if (qf && !st.cd[qf.j] && todo.some(function (t) { return t.k === 'c' && t.i === qf.j; })) { st.cd[qf.j] = qf.how;
        msg = ['ok', qf.how === 'narrower' ? 'The second side runs inside the set square. This corner is narrower than a square corner.' :
          qf.how === 'wider' ? 'The second side runs outside the set square, past its other edge. This corner is wider than a square corner.' :
          'The second side lies right along the set square’s other edge. This corner is a square corner.']; }
      ST[key] = st; save();
      if (finish(msg)) return;
      draw(); var t = next();
      if (msg) say(msg[0], msg[1] + (t && msg[0] === 'ok' ? ' Next: ' + (t.k === 's' ? 'measure ' + nameS(t.i) + '.' : t.k === 'c' ? 'check ' + nameC(t.i) + '.' : 'are ' + nameS(t.i) + ' and ' + nameS(t.i + 2) + ' parallel?') : '')); else status();
    }
    function clamp(t) { t.x = Math.max(8, Math.min(W - 8, t.x)); t.y = Math.max(8, Math.min(H - 8, t.y)); }
    function pending(k) { var t = next(); return t && t.k === 'p' && t.i === k; }
    function moveR(x, y, live) {      // live: still being dragged; the ruler is laid against the set square only when it is let go
      if (st.rail != null) st.rail = null;
      st.r.x = x; st.r.y = y; clamp(st.r);
      var t = next();
      if (!live && t && t.k === 'p' && pStart(t.i)) {          // laid next to the set square's other edge: it snaps flush, like a real ruler pushed against it
        var g = railGeo(t.i), best = 1e9, ru = u(st.r.th), rv = u(st.r.th - 90);
        for (var a = 0; a <= RL; a += 16) for (var v = 0; v <= RHt; v += RHt) {      // the nearest bit of the ruler to the set square's other edge
          var x0 = st.r.x + ru[0] * a + rv[0] * v - g.C[0], y0 = st.r.y + ru[1] * a + rv[1] * v - g.C[1], al = x0 * g.n[0] + y0 * g.n[1];
          al = Math.max(0, Math.min(SQ, al)); best = Math.min(best, Math.hypot(x0 - g.n[0] * al, y0 - g.n[1] * al)); }
        if (best < 46) { railRuler(t.i); st.rail = t.i; ST[key] = st; save(); draw();
          say('ok', 'The ruler lies against the set square’s other edge. Hold it still and slide the set square along it, toward ' + nameS(t.i + 2) + '.'); return; }
      }
      V.forEach(function (v) { if (Math.hypot(st.r.x - v[0], st.r.y - v[1]) < SN) { st.r.x = v[0]; st.r.y = v[1]; } }); snapR(); check();
    }
    function turnR(th) { if (st.rail != null) st.rail = null; st.r.th = th; snapR(); check(); }
    function slide(x, y) {           // on the rail: the set square only moves along the ruler, keeping its edge square to it
      var k = st.rail, g = railGeo(k), a = (x - g.C[0]) * g.n[0] + (y - g.C[1]) * g.n[1], o = SIDE[k + 2];
      a = Math.max(-20, Math.min(g.far + 30, a));
      var lie = Math.abs(Math.abs(dif(dir(o[0], o[1]), g.d)) - 180) < 0.6 || Math.abs(dif(dir(o[0], o[1]), g.d)) < 0.6;
      var dA = (V[o[0]][0] - g.C[0]) * g.n[0] + (V[o[0]][1] - g.C[1]) * g.n[1], dB = (V[o[1]][0] - g.C[0]) * g.n[0] + (V[o[1]][1] - g.C[1]) * g.n[1];
      if (lie && Math.abs(a - dA) < 9) a = dA;
      st.q.x = g.C[0] + g.n[0] * a; st.q.y = g.C[1] + g.n[1] * a; st.q.th = g.d;
      var msg = null;
      if (lie && Math.abs(a - dA) < 0.5) { st.pd[k] = 'yes'; st.rail = null;
        msg = ['ok', 'The set square’s edge lies right along ' + nameS(k + 2) + '. It slid straight across without turning, so ' + nameS(k) + ' and ' + nameS(k + 2) + ' are parallel: they never get closer or farther apart.']; }
      else if (!lie && (a - dA) * (a - dB) <= 0) { st.pd[k] = 'no'; st.rail = null;
        msg = ['ok', 'The set square’s edge crosses ' + nameS(k + 2) + ' at a slant: it can never lie along it. So ' + nameS(k) + ' and ' + nameS(k + 2) + ' are not parallel. If you made them longer, they would meet.']; }
      ST[key] = st; save();
      if (msg) { check(msg); return; }
      draw();
    }
    function moveQ(x, y) {
      if (st.rail != null && !st.pd[st.rail]) { slide(x, y); return; }
      st.rail = null; st.q.x = x; st.q.y = y; clamp(st.q); V.forEach(function (v) { if (Math.hypot(st.q.x - v[0], st.q.y - v[1]) < SN) { st.q.x = v[0]; st.q.y = v[1]; } }); snapQ(); check();
    }
    function turnQ(th) { st.rail = null; st.q.th = th; snapQ(); check(); }
    function pt(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    var drag = null;
    function grab(node, k) { node.addEventListener('pointerdown', function (e) { if (st.done) return; e.preventDefault(); e.stopPropagation(); var p = pt(e), t = k[0] === 'r' ? st.r : st.q;
      drag = { k: k, dx: t.x - p[0], dy: t.y - p[1] }; try { node.setPointerCapture(e.pointerId); } catch (x) {} });
      node.addEventListener('pointermove', function (e) { if (!drag || drag.k !== k) return; var p = pt(e);
        if (k === 'rm') moveR(p[0] + drag.dx, p[1] + drag.dy, true); else if (k === 'qm') moveQ(p[0] + drag.dx, p[1] + drag.dy);
        else if (k === 'rt') turnR(Math.atan2(st.r.y - p[1], p[0] - st.r.x) * 180 / Math.PI - Math.atan2(-HV, HU) * 180 / Math.PI);
        else turnQ(Math.atan2(st.q.y - p[1], p[0] - st.q.x) * 180 / Math.PI - 45); });
      node.addEventListener('pointerup', function () { if (drag && drag.k === k) { drag = null; if (k === 'rm' && !st.done) moveR(st.r.x, st.r.y); if (!st.done && !fb.classList.contains('ok') && !fb.classList.contains('bad')) status(); } });
      node.addEventListener('pointercancel', function () { drag = null; }); }
    grab(rbody, 'rm'); grab(rh, 'rt'); grab(qbody, 'qm'); grab(qh, 'qt');
    function keys(node, fn) { node.addEventListener('keydown', function (e) { if (st.done) return; var r = fn(e); if (r) { e.preventDefault(); e.stopPropagation(); } }); }
    function mv(t, mover, e) { var s = e.shiftKey ? 1 : 8, k = e.key; if (k === 'ArrowLeft') mover(t.x - s, t.y); else if (k === 'ArrowRight') mover(t.x + s, t.y); else if (k === 'ArrowUp') mover(t.x, t.y - s); else if (k === 'ArrowDown') mover(t.x, t.y + s); else return false; return true; }
    function tn(t, turner, e) { var s = e.shiftKey ? 5 : 1, k = e.key; if (k === 'ArrowLeft' || k === 'ArrowUp') turner(t.th + s); else if (k === 'ArrowRight' || k === 'ArrowDown') turner(t.th - s); else return false; return true; }
    keys(rbody, function (e) { return mv(st.r, moveR, e); }); keys(rh, function (e) { return tn(st.r, turnR, e); });
    keys(qbody, function (e) { return mv(st.q, moveQ, e); }); keys(qh, function (e) { return tn(st.q, turnQ, e); });
    host._quad = { V: V, W: W, H: H, K: K, L: L, ANG: ANG, st: st, moveR: moveR, turnR: turnR, moveQ: moveQ, turnQ: turnQ, dir: dir, next: next, railGeo: railGeo, pStart: pStart };
    if (st.done) { host.classList.add('done'); draw(); say('ok', 'All checked. Now name the stone.'); } else { draw(); status(); }
  }

  /* ── draw a diagonal (5.11.07, standing rule 4): a ruler and a pencil, handled like the real things.
       Drag the ruler so its 0 sits on a corner, turn it by its round handle until its edge runs to the corner across,
       then put the pencil's tip on the ruler's edge at a corner and drag it along the edge to the other corner.
       When every asked-for diagonal is drawn, the triangles fill in.
       <div class="bd-diag" id="g1" data-tris="36,102,42|27,96,57" data-diag="0-2" [data-corners="93|102|69|96"] [data-tlab="sum|n"] [data-parts] [data-hide="1,1"] [data-name] [data-done]></div>
       data-hide="t,j": with data-parts, show ? for corner j of data-tris triangle t (as listed there).
       data-tris: a four-sided stone built from its two triangles across the 0–2 diagonal, each listed counter-clockwise:
         triangle 1 = corners 0, 1, 2; triangle 2 = corners 2, 3, 0 (so corner 0 = t1[0] + t2[2], corner 2 = t1[2] + t2[0]).
       data-pts: or any shape, in cm, counter-clockwise from the bottom left (a five-sided stone, a stone for two diagonals).
       data-diag: the diagonals to draw ("0-2", "0-2,0-3" from one corner, or "0-2,1-3" crossing).
       data-corners: labels at the corners (a number, ? in red, or empty). data-parts: after drawing, label every triangle's
       corners (needs data-tris). data-tlab: in each triangle, "180°" (sum) or its number (n). Crossing diagonals with sum
       also ring the middle point: its four corners make 360° and are not corners of the stone.
       State: ST['diag-'+id] = {r, p, on, dr, done}. ── */
  function Diag(host) {
    var id = host.id, key = 'diag-' + id, st = ST[key] || {};
    var nm = host.getAttribute('data-name') || 'the stone';
    function rad(d) { return d * Math.PI / 180; }
    function nrm(a) { a %= 360; return a < 0 ? a + 360 : a; }
    function dif(a, b) { var d = nrm(a - b); return d > 180 ? d - 360 : d; }
    function f(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    var raw, TRI = null;
    if (host.getAttribute('data-tris')) {
      TRI = host.getAttribute('data-tris').split('|').map(function (s) { return s.split(',').map(Number); });
      var a = TRI[0], b = TRI[1], d02 = Math.sin(rad(a[1])) / Math.sin(rad(a[2])), d03 = d02 * Math.sin(rad(b[0])) / Math.sin(rad(b[1]));
      raw = [[0, 0], [1, 0], [d02 * Math.cos(rad(a[0])), d02 * Math.sin(rad(a[0]))], [d03 * Math.cos(rad(a[0] + b[2])), d03 * Math.sin(rad(a[0] + b[2]))]];
    } else raw = (host.getAttribute('data-pts') || '0,0 4,0 4,3 0,3').trim().split(/\s+/).map(function (s) { return s.split(',').map(Number); });
    var N = raw.length;
    var DG = (host.getAttribute('data-diag') || '0-2').split(',').map(function (s) { var q = s.trim().split('-').map(Number); return [Math.min(q[0], q[1]), Math.max(q[0], q[1])]; });
    function dk(d) { return d[0] + '-' + d[1]; }
    var CL = (host.getAttribute('data-corners') || '').split('|'), TL = host.getAttribute('data-tlab') || 'sum', PARTS = host.hasAttribute('data-parts') && TRI, HIDE = host.getAttribute('data-hide') || '';
    var W = 640, TOP = 130, SH = 260, TRAY = 150;
    var mnx = Math.min.apply(0, raw.map(function (p) { return p[0]; })), mxx = Math.max.apply(0, raw.map(function (p) { return p[0]; }));
    var mny = Math.min.apply(0, raw.map(function (p) { return p[1]; })), mxy = Math.max.apply(0, raw.map(function (p) { return p[1]; }));
    var K = Math.min(400 / (mxx - mnx), SH / (mxy - mny)), H = Math.round((mxy - mny) * K + TOP + 50 + TRAY);
    var V = raw.map(function (p) { return [W / 2 + (p[0] - (mnx + mxx) / 2) * K, TOP + (mxy - p[1]) * K]; });
    function dir(i, j) { return nrm(Math.atan2(V[i][1] - V[j][1], V[j][0] - V[i][0]) * 180 / Math.PI); }
    function len(i, j) { return Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1]); }
    function adj(i, j) { return (i + 1) % N === j || (j + 1) % N === i; }
    var maxD = 0; for (var i0 = 0; i0 < N; i0++) for (var j0 = i0 + 2; j0 < N; j0++) if (!adj(i0, j0)) maxD = Math.max(maxD, len(i0, j0));
    var RL = Math.max(300, Math.ceil((maxD + 50) / 20) * 20), RHt = 34, HU = Math.min(RL * 0.3, 130), HV = RHt + 22;
    var TRAYY = H - TRAY + 10;
    function home() { st.r = { x: 40, y: TRAYY + 24, th: 0 }; st.p = { x: W - 170, y: H - 26 }; st.on = null; }
    if (!st.r) home();
    st.dr = st.dr || [];
    var COL = ['rgba(243,215,122,.78)', 'rgba(169,220,185,.78)', 'rgba(185,205,242,.78)', 'rgba(242,184,198,.78)'];
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-tsvg bd-dsvg', role: 'application', tabindex: 0,
      'aria-label': nm + ', with a ruler and a pencil below it. Draw a diagonal: drag the ruler so its 0 sits on a gold corner, turn it with its round handle until its edge runs to the gold corner across the stone, then drag the pencil onto the ruler’s edge at a corner and slide it along the edge to the other corner. ' +
        'Keyboard: Tab to the ruler or the pencil and use the arrow keys to move it; Tab to the ruler’s handle and use the arrow keys to turn it. Once the pencil sits on the ruler’s edge, the arrow keys slide it along.' }, host);
    var trayR = NS('rect', { x: 0, y: TRAYY, width: W, height: TRAY - 10, rx: 14, fill: '#f3eee2' }, svg);
    NS('path', { d: 'M' + V.map(f).join(' L') + 'Z', fill: '#e8dcc0', stroke: '#14213D', 'stroke-width': 4, 'stroke-linejoin': 'round' }, svg);
    var fillG = NS('g', { 'pointer-events': 'none' }, svg), lineG = NS('g', { 'pointer-events': 'none' }, svg), labG = NS('g', { 'pointer-events': 'none', 'font-weight': 900 }, svg), hiG = NS('g', { 'pointer-events': 'none' }, svg);
    V.forEach(function (v) { NS('circle', { cx: v[0], cy: v[1], r: 5, fill: '#C7922C' }, svg); });
    /* the ruler: its measuring edge runs along local +x from 0; the body hangs below it */
    var R = NS('g', { class: 'tr-ruler' }, svg);
    var rbody = NS('path', { class: 'trbody', d: 'M-14 0 H' + (RL + 14) + ' V' + RHt + ' H-14Z', fill: 'rgba(250,236,190,.92)', stroke: '#8a6417', 'stroke-width': 2, tabindex: 0, role: 'slider', 'aria-label': 'The ruler. Arrow keys move it.' }, R);
    for (var m = 0; m <= RL; m += 12) NS('path', { d: 'M' + m + ' 0 V' + (m % 60 === 0 ? 14 : 7), stroke: '#3a2700', 'stroke-width': m % 60 === 0 ? 1.6 : 1, 'pointer-events': 'none' }, R);
    NS('text', { x: 0, y: 28, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 900, fill: '#3a2700', 'pointer-events': 'none', text: '0' }, R);
    var rh = NS('g', { class: 'trhdl', tabindex: 0, role: 'slider', 'aria-label': 'The ruler handle. Arrow keys turn the ruler.' }, R);
    NS('path', { d: 'M' + HU + ' ' + RHt + ' V' + (HV - 14), stroke: '#8a6417', 'stroke-width': 3, 'pointer-events': 'none' }, rh);
    NS('circle', { cx: HU, cy: HV, r: 16, fill: '#F2B705', stroke: '#14213D', 'stroke-width': 2 }, rh);
    NS('path', { d: 'M' + (HU - 8) + ' ' + (HV - 3) + ' A8 8 0 1 1 ' + (HU + 6) + ' ' + (HV + 5) + ' M' + (HU + 6) + ' ' + (HV + 5) + ' l0 -7 M' + (HU + 6) + ' ' + (HV + 5) + ' l-7 1', fill: 'none', stroke: '#14213D', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'pointer-events': 'none' }, rh);
    /* the pencil: its tip is the point (0,0); it leans up and to the right, the way a hand holds it */
    var Pn = NS('g', { class: 'tr-pencil' }, svg);
    var pbody = NS('g', { class: 'dpen', tabindex: 0, role: 'slider', 'aria-label': 'The pencil. Arrow keys move it; on the ruler’s edge they slide it along.' }, Pn);
    var pg = NS('g', { transform: 'rotate(-50)' }, pbody);
    NS('path', { d: 'M24 -8 H118 V8 H24 Z', fill: '#F2B705', stroke: '#14213D', 'stroke-width': 2 }, pg);
    NS('path', { d: 'M118 -8 H134 V8 H118 Z', fill: '#e58fa0', stroke: '#14213D', 'stroke-width': 2 }, pg);
    NS('path', { d: 'M0 0 L24 -8 V8 Z', fill: '#f1d9b0', stroke: '#14213D', 'stroke-width': 2, 'stroke-linejoin': 'round' }, pg);
    NS('path', { d: 'M0 0 L8 -2.7 V2.7 Z', fill: '#14213D' }, pg);
    NS('rect', { x: -6, y: -40, width: 150, height: 80, fill: 'transparent' }, pg);
    var fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); host.appendChild(fb);
    function say(cl, s) { fb.className = 'bd-fb' + (cl ? ' ' + cl : ''); fb.textContent = s; }
    function at(t) { for (var j = 0; j < N; j++) if (Math.abs(t.x - V[j][0]) < 0.5 && Math.abs(t.y - V[j][1]) < 0.5) return j; return -1; }
    function want() { for (var k = 0; k < DG.length; k++) if (st.dr.indexOf(dk(DG[k])) < 0) return DG[k]; return null; }
    /* where the ruler's edge runs: from its 0 corner j to corner o, if it lies right on the way there */
    function rTo() { var j = at(st.r); if (j < 0) return null; for (var o = 0; o < N; o++) if (o !== j && Math.abs(dif(st.r.th, dir(j, o))) < 0.5) return { j: j, o: o, side: adj(j, o) }; return null; }
    function okRuler() { var t = rTo(), w = want(); if (!t || t.side || !w) return null; var d = [Math.min(t.j, t.o), Math.max(t.j, t.o)]; return dk(d) === dk(w) ? t : null; }
    function snapR(tol) { var j = at(st.r); if (j < 0) return; for (var o = 0; o < N; o++) if (o !== j) { var d = dir(j, o); if (Math.abs(dif(st.r.th, d)) < (tol || 5)) st.r.th = d; } }   // keys turn 1° at a time, so they snap only within 1° (else the ruler could never leave a side)
    /* the triangles once every diagonal is drawn: a fan from one corner, or four round the crossing point */
    var X = null, REG = [];
    (function () {
      var c = DG[0][0]; DG.forEach(function (d) { if (d.indexOf(c) < 0) c = d[1]; });
      var fan = DG.every(function (d) { return d.indexOf(c) >= 0; });
      if (fan) { var ends = DG.map(function (d) { return d[0] === c ? d[1] : d[0]; }).sort(function (p, q) { return nrm2(p) - nrm2(q); });
        var B = [(c + 1) % N].concat(ends, [(c + N - 1) % N]);
        for (var k = 0; k < B.length - 1; k++) { var poly = [c], v = B[k]; while (true) { poly.push(v); if (v === B[k + 1]) break; v = (v + 1) % N; } REG.push({ v: poly }); } }
      else { var p = V[DG[0][0]], q = V[DG[0][1]], r2 = V[DG[1][0]], s = V[DG[1][1]], d1 = [q[0] - p[0], q[1] - p[1]], d2 = [s[0] - r2[0], s[1] - r2[1]];
        var den = d1[0] * d2[1] - d1[1] * d2[0], t = ((r2[0] - p[0]) * d2[1] - (r2[1] - p[1]) * d2[0]) / den; X = [p[0] + d1[0] * t, p[1] + d1[1] * t];
        for (var k2 = 0; k2 < N; k2++) REG.push({ v: [-1, k2, (k2 + 1) % N] }); }
      function nrm2(v) { return (v - c + N) % N; }
    })();
    function VP(i) { return i < 0 ? X : V[i]; }
    function inLab(P3, j, txt, col, size) {        /* a label inside a corner, on its bisector */
      var v = VP(P3[j]), a = VP(P3[(j + 1) % P3.length]), b = VP(P3[(j + P3.length - 1) % P3.length]);
      var ua = [a[0] - v[0], a[1] - v[1]], la = Math.hypot(ua[0], ua[1]), ub = [b[0] - v[0], b[1] - v[1]], lb = Math.hypot(ub[0], ub[1]);
      var bx = ua[0] / la + ub[0] / lb, by = ua[1] / la + ub[1] / lb, bl = Math.hypot(bx, by) || 1;
      var half = Math.acos(Math.max(-1, Math.min(1, (ua[0] * ub[0] + ua[1] * ub[1]) / la / lb))) / 2, k = Math.min(0.45 * Math.min(la, lb), 25 / Math.max(0.22, Math.sin(half)));
      NS('text', { x: (v[0] + bx / bl * k).toFixed(1), y: (v[1] + by / bl * k + 5).toFixed(1), 'text-anchor': 'middle', 'font-size': size || 15, fill: col, stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke', text: txt }, labG);
    }
    function draw() {
      R.setAttribute('transform', 'translate(' + st.r.x.toFixed(1) + ' ' + st.r.y.toFixed(1) + ') rotate(' + (-st.r.th).toFixed(2) + ')');
      Pn.setAttribute('transform', 'translate(' + st.p.x.toFixed(1) + ' ' + st.p.y.toFixed(1) + ')');
      lineG.innerHTML = ''; labG.innerHTML = ''; hiG.innerHTML = ''; fillG.innerHTML = '';
      R.style.display = Pn.style.display = trayR.style.display = st.done ? 'none' : '';
      if (st.done) { var ys = V.map(function (v) { return v[1]; }), y0 = Math.max(0, Math.min.apply(0, ys) - 46), y1 = Math.max.apply(0, ys) + 46; svg.setAttribute('viewBox', '0 ' + y0.toFixed(0) + ' ' + W + ' ' + (y1 - y0).toFixed(0)); }
      st.dr.forEach(function (k) { var d = k.split('-').map(Number); NS('path', { d: 'M' + f(V[d[0]]) + ' L' + f(V[d[1]]), stroke: '#1f3f8f', 'stroke-width': 4, 'stroke-linecap': 'round' }, lineG); });
      if (st.on) { var a = V[st.on.a], u = [Math.cos(rad(st.on.th)), -Math.sin(rad(st.on.th))];
        NS('path', { d: 'M' + f(a) + ' L' + f([a[0] + u[0] * st.on.t, a[1] + u[1] * st.on.t]), stroke: '#1f3f8f', 'stroke-width': 4, 'stroke-linecap': 'round' }, lineG); }
      if (st.done) {
        REG.forEach(function (g, k) { NS('path', { d: 'M' + g.v.map(function (i) { return f(VP(i)); }).join(' L') + 'Z', fill: COL[k % 4], stroke: 'none' }, fillG);
          var c = [0, 1].map(function (q) { return g.v.reduce(function (s, i) { return s + VP(i)[q]; }, 0) / g.v.length; });
          if (TL === 'n') { NS('circle', { cx: c[0], cy: c[1] - 5, r: 15, fill: '#fff', stroke: '#14213D', 'stroke-width': 2 }, labG); NS('text', { x: c[0], y: c[1], 'text-anchor': 'middle', 'font-size': 16, fill: '#14213D', text: k + 1 }, labG); }
          else if (!PARTS) NS('text', { x: c[0], y: c[1] + 5, 'text-anchor': 'middle', 'font-size': X ? 14 : 17, fill: '#14213D', stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke', text: '180°' }, labG);
          if (PARTS) { var T = k === 0 ? TRI[0] : [TRI[1][2], TRI[1][0], TRI[1][1]]; T.forEach(function (x, j) { var hid = HIDE === k + ',' + (k === 0 ? j : [2, 0, 1][j]); inLab(g.v, j, hid ? '?' : x + '°', hid ? '#b03a2e' : '#14213D', 16); });
            NS('text', { x: c[0], y: c[1] + 10, 'text-anchor': 'middle', 'font-size': 13, fill: '#1e7a4c', stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke', text: 'makes 180°' }, labG); } });
        st.dr.forEach(function (k) { var d = k.split('-').map(Number); NS('path', { d: 'M' + f(V[d[0]]) + ' L' + f(V[d[1]]), stroke: '#1f3f8f', 'stroke-width': 4, 'stroke-linecap': 'round' }, fillG); });
        if (X && TL === 'sum') { NS('circle', { cx: X[0], cy: X[1], r: 22, fill: 'none', stroke: '#b03a2e', 'stroke-width': 3, 'stroke-dasharray': '6 4' }, labG);
          NS('text', { x: X[0], y: X[1] - 30, 'text-anchor': 'middle', 'font-size': 14, fill: '#b03a2e', stroke: '#fff', 'stroke-width': 3, 'paint-order': 'stroke', text: 'middle: 360°, not a stone corner' }, labG); }
      }
      if (!(st.done && PARTS)) V.forEach(function (v, i) { var L = CL[i]; if (!L) return; var P3 = []; for (var q = 0; q < N; q++) P3.push(q);
        inLab(P3, i, L === '?' ? '?' : L + '°', L === '?' ? '#b03a2e' : '#14213D', 17); });
      var w = want();
      if (!st.done && w) w.forEach(function (i) { NS('circle', { cx: V[i][0], cy: V[i][1], r: 20, fill: 'rgba(242,183,5,.25)', stroke: '#F2B705', 'stroke-width': 4, 'stroke-dasharray': '7 5' }, hiG); });
      cueOn(st.done ? null : st.on ? pbody : okRuler() ? pbody : at(st.r) >= 0 && w && w.indexOf(at(st.r)) >= 0 ? rh : rbody);
    }
    function cueOn(e) { $$('.cue', host).forEach(function (n) { n.classList.remove('cue'); }); if (e) e.classList.add('cue'); }
    function status() {
      if (st.done) return; var w = want(); if (!w) return;
      if (st.on) say('', 'Keep sliding the pencil along the ruler’s edge, all the way to the other gold corner.');
      else if (okRuler()) say('', 'The ruler’s edge runs from corner to corner. Now drag the pencil so its tip sits on the edge at one gold corner, then slide it along the edge to the other.');
      else if (at(st.r) >= 0 && w.indexOf(at(st.r)) >= 0) say('', 'The ruler’s 0 sits on a gold corner. Turn the ruler with its round handle until its edge runs to the other gold corner, across the stone.');
      else say('', 'Draw a line from one gold corner to the other. Drag the ruler so its 0 sits on one of the gold corners.');
    }
    function finish() {
      st.done = 1; st.on = null; home(); ST[key] = st; save(); host.classList.add('done'); draw();
      say('ok', host.getAttribute('data-done') || (TL === 'n' ? 'The lines split the shape into ' + REG.length + ' triangles.' : X ? 'Two diagonals split the stone into four triangles.' : 'The diagonal splits the stone into two triangles. Each triangle’s three corners make 180°.'));
      host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true }));
    }
    function check() {
      var t = rTo(), msg = null;
      if (t && t.side) msg = ['bad', 'That edge lies along a side of the stone. A diagonal goes from a corner to the corner across, not the one next to it.'];
      else if (t && !okRuler() && want()) msg = ['bad', 'That runs to a different corner. Today, draw from one gold corner to the other gold corner.'];
      ST[key] = st; save(); draw();
      if (msg) say(msg[0], msg[1]); else status();
    }
    function clamp(t) { t.x = Math.max(8, Math.min(W - 8, t.x)); t.y = Math.max(8, Math.min(H - 8, t.y)); }
    function moveR(x, y) { st.on = null; st.r.x = x; st.r.y = y; clamp(st.r); V.forEach(function (v) { if (Math.hypot(st.r.x - v[0], st.r.y - v[1]) < 18) { st.r.x = v[0]; st.r.y = v[1]; } }); snapR(); check(); }
    function turnR(th, kb) { st.on = null; st.r.th = nrm(th); snapR(kb ? 1 : 5); check(); }
    /* the pencil: free until its tip touches the ruler's edge at one end of the diagonal; then it only slides along the edge */
    function moveP(x, y) {
      if (st.on) {
        var a = V[st.on.a], u = [Math.cos(rad(st.on.th)), -Math.sin(rad(st.on.th))], L = len(st.on.a, st.on.b);
        var t = Math.max(0, Math.min(L, (x - a[0]) * u[0] + (y - a[1]) * u[1]));
        if (t > L - 12) { drag = null; st.dr.push(dk([Math.min(st.on.a, st.on.b), Math.max(st.on.a, st.on.b)])); st.on = null;
          if (!want()) { finish(); return; }
          home(); ST[key] = st; save(); draw(); say('ok', 'One diagonal drawn. Now draw the next one, between the new gold corners.'); return; }
        st.on.t = t; st.p.x = a[0] + u[0] * t; st.p.y = a[1] + u[1] * t; ST[key] = st; save(); draw(); return;
      }
      st.p.x = x; st.p.y = y; clamp(st.p);
      var ok = okRuler();
      if (ok) [[ok.j, ok.o], [ok.o, ok.j]].forEach(function (e) { if (!st.on && Math.hypot(st.p.x - V[e[0]][0], st.p.y - V[e[0]][1]) < 20) {
        st.on = { a: e[0], b: e[1], th: dir(e[0], e[1]), t: 0 }; st.p.x = V[e[0]][0]; st.p.y = V[e[0]][1]; } });
      else if (V.some(function (v) { return Math.hypot(st.p.x - v[0], st.p.y - v[1]) < 20; }) && want()) { ST[key] = st; save(); draw(); say('bad', 'Lay the ruler first, so its edge runs from gold corner to gold corner. The pencil follows the ruler’s edge; without it the line would not be straight.'); return; }
      ST[key] = st; save(); draw(); status();
    }
    function pt(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    var drag = null;
    function grab(node, k) {
      node.addEventListener('pointerdown', function (e) { if (st.done) return; e.preventDefault(); e.stopPropagation(); var p = pt(e), t = k === 'p' ? st.p : st.r;
        drag = { k: k, dx: t.x - p[0], dy: t.y - p[1] }; try { node.setPointerCapture(e.pointerId); } catch (x) {} });
      node.addEventListener('pointermove', function (e) { if (!drag || drag.k !== k || st.done) return; var p = pt(e);
        if (k === 'rm') moveR(p[0] + drag.dx, p[1] + drag.dy); else if (k === 'p') moveP(p[0] + drag.dx, p[1] + drag.dy);
        else turnR(Math.atan2(st.r.y - p[1], p[0] - st.r.x) * 180 / Math.PI - Math.atan2(-HV, HU) * 180 / Math.PI); });
      node.addEventListener('pointerup', function () { if (drag && drag.k === k) { drag = null; if (!st.done && !fb.classList.contains('ok') && !fb.classList.contains('bad')) status(); } });
      node.addEventListener('pointercancel', function () { drag = null; });
    }
    grab(rbody, 'rm'); grab(rh, 'rt'); grab(pbody, 'p');
    function keys(node, fn) { node.addEventListener('keydown', function (e) { if (st.done) return; if (fn(e)) { e.preventDefault(); e.stopPropagation(); } }); }
    function mv(t, mover, e) { var s = e.shiftKey ? 1 : 8, k = e.key; if (k === 'ArrowLeft') mover(t.x - s, t.y); else if (k === 'ArrowRight') mover(t.x + s, t.y); else if (k === 'ArrowUp') mover(t.x, t.y - s); else if (k === 'ArrowDown') mover(t.x, t.y + s); else return false; return true; }
    keys(rbody, function (e) { return mv(st.r, moveR, e); });
    keys(rh, function (e) { var s = e.shiftKey ? 5 : 1, k = e.key; if (k === 'ArrowLeft' || k === 'ArrowUp') turnR(st.r.th + s, 1); else if (k === 'ArrowRight' || k === 'ArrowDown') turnR(st.r.th - s, 1); else return false; return true; });
    keys(pbody, function (e) {
      if (st.on) { var s = e.shiftKey ? 4 : 16, k = e.key, u = [Math.cos(rad(st.on.th)), -Math.sin(rad(st.on.th))], a = V[st.on.a], t = st.on.t + ((k === 'ArrowRight' || k === 'ArrowDown') ? s : (k === 'ArrowLeft' || k === 'ArrowUp') ? -s : NaN);
        if (isNaN(t)) return false; moveP(a[0] + u[0] * t, a[1] + u[1] * t); return true; }
      return mv(st.p, moveP, e);
    });
    host._diag = { V: V, W: W, H: H, N: N, X: X, REG: REG, st: st, moveR: moveR, turnR: turnR, moveP: moveP, dir: dir, len: len, want: want, okRuler: okRuler, HU: HU, HV: HV };
    if (st.done) { host.classList.add('done'); draw(); say('ok', host.getAttribute('data-done') || 'Done.'); } else { draw(); status(); }
  }

  /* ── fold a kite (5.11.07, standing rule 4): a paper kite with a dashed fold line. Drag the flap over the fold line,
       the way you fold paper: corners that land on each other are equal; corners that land apart are not.
       <div class="bd-kite" id="k1" data-angles="56,129,46" data-folds="h,v" [data-labels="56|?|?|129"] [data-name]></div>
       data-angles: top tip, each side corner, bottom tip (the two side corners are the equal pair).
       data-folds: h = fold the top down onto the bottom along the line through the side corners (tips onto each other),
       v = fold the right half over the line through the tips (side corners onto each other). Each fold opens again after.
       data-labels: top | right | bottom | left. State: ST['kite-'+id] = {k, done}. ── */
  function Kite(host) {
    var id = host.id, key = 'kite-' + id, st = ST[key] || {};
    var A = (host.getAttribute('data-angles') || '60,120,60').split(',').map(Number), F = (host.getAttribute('data-folds') || 'v').split(',');
    var LB = (host.getAttribute('data-labels') || '').split('|'), nm = host.getAttribute('data-name') || 'the paper kite';
    function rad(d) { return d * Math.PI / 180; }
    var h1 = 1 / Math.tan(rad(A[0] / 2)), h2 = 1 / Math.tan(rad(A[2] / 2)), W = 640, H = 430, sc = Math.min(330 / (h1 + h2), 150), cx = W / 2, cy = 40 + h1 * sc;
    var T = [cx, cy - h1 * sc], Rr = [cx + sc, cy], B = [cx, cy + h2 * sc], Lf = [cx - sc, cy];
    function f(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    st.k = st.k || 0;
    var DONE = F.length > 1 ? 'Folded both ways. The side corners land on each other: they are the equal pair. The two tips do not: they are not a pair.' : 'Folded. The side corners land on each other, so they are the equal pair. The tips sit on the fold line: each folds onto itself.';
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-ksvg', role: 'application', tabindex: 0,
      'aria-label': nm + ', a paper kite with a dashed fold line. Drag the flap across the fold line to fold the paper, and see which corners land on each other. Keyboard: Tab to the flap and use the arrow keys to fold it.' }, host);
    var base = NS('g', {}, svg), lineG = NS('g', { 'pointer-events': 'none' }, svg), flapG = NS('g', { class: 'kflap', tabindex: 0, role: 'slider', 'aria-label': 'The flap of paper. Arrow keys fold it over the fold line.' }, svg), markG = NS('g', { 'pointer-events': 'none', 'font-weight': 900 }, svg);
    var fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); host.appendChild(fb);
    function say(cl, s) { fb.className = 'bd-fb' + (cl ? ' ' + cl : ''); fb.textContent = s; }
    function lab(p, toward, txt, g) { var side = Math.abs(p[1] - cy) < 1, dx = side ? p[0] - cx : toward[0] - p[0], dy = side ? 0 : toward[1] - p[1], l = Math.hypot(dx, dy) || 1, k = side ? 46 : Math.min(36, l * 0.4);
      NS('text', { x: (p[0] + dx / l * k + (side ? 0 : 7)).toFixed(1), y: (p[1] + dy / l * k + 5).toFixed(1), 'text-anchor': side ? 'middle' : 'start', 'font-size': 15, fill: txt === '?' ? '#b03a2e' : '#14213D', 'font-weight': 900, text: txt === '?' ? '?' : txt + '°' }, g); }
    var CEN = [cx, cy];
    function cur() { return st.done ? null : F[st.k]; }
    /* fold p of the flap across the fold line: p = 0 flat, p = 1 folded over */
    function mapP(q, fold, p) { var s = 1 - 2 * p; return fold === 'v' ? [cx + (q[0] - cx) * s, q[1]] : [q[0], cy + (q[1] - cy) * s]; }
    var pr = 0;
    function draw() {
      var fold = cur(); base.innerHTML = ''; flapG.innerHTML = ''; lineG.innerHTML = ''; markG.innerHTML = '';
      var whole = [T, Rr, B, Lf], flap = fold === 'v' ? [T, Rr, B] : fold === 'h' ? [Lf, T, Rr] : null, stay = fold === 'v' ? [T, B, Lf] : fold === 'h' ? [Lf, Rr, B] : whole;
      NS('path', { d: 'M' + stay.map(f).join(' L') + 'Z', fill: '#fbf6e8', stroke: '#14213D', 'stroke-width': 3, 'stroke-linejoin': 'round' }, base);
      var labs = [[T, LB[0]], [Rr, LB[1]], [B, LB[2]], [Lf, LB[3]]];
      labs.forEach(function (q) { if (q[1] && stay.indexOf(q[0]) >= 0) lab(q[0], CEN, q[1], base); });
      if (st.done) { NS('path', { d: 'M' + cx + ' ' + (T[1] - 18) + ' V' + (B[1] + 18), stroke: '#1e7a4c', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, lineG);
        NS('text', { x: cx, y: B[1] + 36, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 900, fill: '#1e7a4c', text: 'the fold line: the two side corners land on each other' }, lineG);
        [Lf, Rr].forEach(function (q) { NS('circle', { cx: q[0], cy: q[1], r: 20, fill: 'none', stroke: '#1e7a4c', 'stroke-width': 4 }, markG); });
        return; }
      if (!fold) return;
      if (fold === 'v') NS('path', { d: 'M' + cx + ' ' + (T[1] - 18) + ' V' + (B[1] + 18), stroke: '#2b5d8a', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, lineG);
      else NS('path', { d: 'M' + (Lf[0] - 30) + ' ' + cy + ' H' + (Rr[0] + 30), stroke: '#2b5d8a', 'stroke-width': 3, 'stroke-dasharray': '8 6' }, lineG);
      NS('text', { x: fold === 'v' ? cx + 8 : Lf[0] - 30, y: fold === 'v' ? T[1] - 22 : cy + 24, 'text-anchor': fold === 'v' ? 'start' : 'end', 'font-size': 13, 'font-weight': 800, fill: '#2b5d8a', text: 'fold line' }, lineG);
      var M = flap.map(function (q) { return mapP(q, fold, pr); });
      NS('path', { d: 'M' + M.map(f).join(' L') + 'Z', fill: pr > 0.5 ? '#efe4c8' : '#fbf6e8', stroke: '#14213D', 'stroke-width': 3, 'stroke-linejoin': 'round', class: 'kfbody' }, flapG);
      if (pr < 0.05) labs.forEach(function (q) { if (q[1] && flap.indexOf(q[0]) >= 0 && stay.indexOf(q[0]) < 0) lab(q[0], CEN, q[1], flapG); });
      var tip = 1, mv = M[tip];
      NS('circle', { cx: mv[0], cy: mv[1], r: 9, fill: '#F2B705', stroke: '#14213D', 'stroke-width': 2 }, flapG);
      if (pr >= 0.999) {     /* folded: show where the corner landed */
        var to = fold === 'v' ? Lf : B, land = M[tip], hit = Math.hypot(land[0] - to[0], land[1] - to[1]) < 2;
        NS('circle', { cx: to[0], cy: to[1], r: 20, fill: 'none', stroke: hit ? '#1e7a4c' : '#b03a2e', 'stroke-width': 4, 'stroke-dasharray': hit ? '' : '6 4' }, markG);
        if (!hit) NS('path', { d: 'M' + f(land) + ' L' + f(to), stroke: '#b03a2e', 'stroke-width': 3, 'stroke-dasharray': '4 4' }, markG);
      }
    }
    function cueOn(e) { $$('.cue', host).forEach(function (n) { n.classList.remove('cue'); }); if (e) e.classList.add('cue'); }
    function status() {
      var fold = cur(); cueOn(fold ? flapG : null); if (!fold) return;
      say('', fold === 'h' ? 'Lucia’s fold: drag the top flap (the gold dot is its tip) down over the fold line, so the top tip lands on the bottom tip.' : 'Now fold the other way: drag the right flap (the gold dot is its corner) over the fold line, so the right corner lands on the left corner.');
    }
    function landed() {
      var fold = cur(); if (!fold) return;
      var hit = fold === 'v';      // a kite folds onto itself only along the line through its tips
      if (fold === 'h') say('bad', 'The top tip lands ' + (h1 > h2 ? 'past' : 'short of') + ' the bottom tip, and the paper does not match. The two tips do not fit on each other, so they are not equal corners. The paper opens again in a moment.');
      else say('ok', 'The right corner lands exactly on the left corner, and the two halves match all the way round. So the two side corners are equal. The tips sit on the fold line: each folds onto itself.');
      setTimeout(function () {
        tween(500, function (t) { pr = 1 - t; draw(); }, function () { pr = 0; st.k++; ST[key] = st; save();
          if (st.k >= F.length) { st.done = 1; ST[key] = st; save(); host.classList.add('done'); draw(); cueOn(null);
            say('ok', DONE); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); }
          else { draw(); var m = fb.textContent; status(); if (hit === false) say('bad', m + ' Now try the other fold.'); } });
      }, reduced ? 50 : 1700);
    }
    var busy = false;
    function setP(p, end) {
      if (busy || st.done) return; pr = Math.max(0, Math.min(1, p));
      if (pr > 0.97) { pr = 1; busy = true; draw(); landed(); setTimeout(function () { busy = false; }, reduced ? 60 : 2300); return; }
      if (end) { var p0 = pr; tween(250, function (t) { pr = p0 * (1 - t); draw(); }, function () { pr = 0; draw(); if (p0 > 0.2) say('', 'Fold it all the way over the fold line, until the flap lies flat on the other half.'); }); return; }
      draw();
    }
    function pt(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    var drag = null;
    flapG.addEventListener('pointerdown', function (e) { if (st.done || busy) return; e.preventDefault(); e.stopPropagation(); drag = 1; try { flapG.setPointerCapture(e.pointerId); } catch (x) {} });
    flapG.addEventListener('pointermove', function (e) { if (!drag) return; var p = pt(e), fold = cur(); if (!fold) return;
      setP(fold === 'v' ? (Rr[0] - p[0]) / (2 * sc) : (p[1] - T[1]) / (2 * (cy - T[1]))); });
    flapG.addEventListener('pointerup', function () { if (drag) { drag = null; if (pr < 1) setP(pr, true); } });
    flapG.addEventListener('pointercancel', function () { drag = null; });
    flapG.addEventListener('keydown', function (e) { if (st.done || busy) return; var k = e.key, fold = cur();
      var fwd = fold === 'v' ? 'ArrowLeft' : 'ArrowDown', back = fold === 'v' ? 'ArrowRight' : 'ArrowUp';
      if (k === fwd || k === 'Enter' || k === ' ') { setP(pr + 0.25); e.preventDefault(); } else if (k === back) { setP(pr - 0.25); e.preventDefault(); } });
    host._kite = { T: T, R: Rr, B: B, L: Lf, cx: cx, cy: cy, sc: sc, h1: h1, h2: h2, W: W, H: H, st: st, setP: setP, cur: cur };
    if (st.done) { host.classList.add('done'); draw(); say('ok', DONE); } else { draw(); status(); }
  }

  /* ── leveling (5.12.01, standing rule 4): the average as an equal share, with real things you move by hand.
       <div class="bd-level" id="L1" data-kind="sack" data-vals="9,3,7,2,8,7" data-goals="level" [data-labels="A|B|…"] [data-unit="sacks"] [data-name] [data-done]></div>
         kind sack | bucket | patch: stacks of whole things. Drag a thing (it lifts with everything on top of it) onto another stack.
           goals level: make every stack the same height (nothing added, nothing taken away).
                 pile, deal: drag every stack onto the heap (the total), then deal the heap back out into equal stacks. When fewer
                   things are left in the heap than there are stacks, a leftover dropped on a stack is cut into equal slivers, one
                   for every stack (3 left over for 4 stacks: each stack gets 3/4).
         kind jar: jars of ground color with a scale on the side. Drag a jar over another jar and hold it there: it tips and pours.
           goals level (pour until all jars match) · total (pour every jar into the big bowl and read it) · share (pour the bowl back
           out until the bowl is empty and the jars match). data-step: the pour step (default 0.25).
       Keyboard: Tab to a stack or jar, Enter picks it up, Tab or arrows to the target, Enter drops (a jar pours one step per Enter).
       State ST['lvl-'+id] = { v: [...], p: heap, fr: [...slivers], b: bowl, g: goal index, done }.
       The piece adds class g-<goal> to the host as each goal is met (steps can wait on '#L1.g-pile') and fires bd-done each time. ── */
  function Level(host) {
    var id = host.id, key = 'lvl-' + id, kind = host.getAttribute('data-kind') || 'sack', JAR = kind === 'jar';
    var V0 = (host.getAttribute('data-vals') || '3,5').split(',').map(Number), N = V0.length, TOT = V0.reduce(function (a, b) { return a + b; }, 0);
    var GO = (host.getAttribute('data-goals') || 'level').split(','), LB = (host.getAttribute('data-labels') || '').split('|');
    var unit = host.getAttribute('data-unit') || (JAR ? 'scoops' : kind === 'patch' ? 'patches' : kind + 's'), one = unit.replace(/es$/, kind === 'patch' ? '' : 'e').replace(/s$/, '');
    if (kind === 'patch') one = 'patch';
    var PILE = kind === 'sack' ? 'pile' : 'stack';
    var nm = host.getAttribute('data-name') || 'the stacks', STEP = +(host.getAttribute('data-step') || 0.25);
    var TGT = +(host.getAttribute('data-target') || 0), MISS = host.hasAttribute('data-missing') ? +host.getAttribute('data-missing') : -1, SUP = +(host.getAttribute('data-supply') || 0);
    var st = ST[key] || {}; if (!st.v) { st.v = V0.slice(); st.p = GO[0] === 'fill' ? SUP : 0; st.fr = V0.map(function () { return 0; }); st.b = 0; st.g = 0; st.lab = LB.slice(); }
    if (!st.lab) st.lab = LB.slice();
    var HEAP = GO.indexOf('pile') >= 0 || GO.indexOf('fill') >= 0, BOWL = GO.indexOf('total') >= 0;
    var W = 640, H = 380, BASE = 318, slotW = Math.min(96, (HEAP || BOWL ? 470 : 600) / N), x0 = 24 + slotW / 2;
    var MAXH = Math.max.apply(null, V0.concat([Math.ceil(TOT / N) + 1, TGT])), CAP = JAR ? Math.max(Math.ceil(Math.max.apply(null, V0)) + 1, Math.ceil(TOT / N) + 1) : MAXH + 1;
    if (MISS >= 0) MAXH = Math.max(MAXH, TGT * N - (TOT - V0[MISS])), CAP = MAXH + 1;
    if (host.hasAttribute('data-cap')) CAP = +host.getAttribute('data-cap');
    var uh = JAR ? Math.min(22, 230 / CAP) : Math.min(24, 236 / CAP), iw = Math.min(64, slotW - 18);
    var HX = 560, BCAP = Math.ceil((TOT + 2) / 5) * 5, bh = 236 / BCAP;
    function sx(i) { return i === 'H' ? HX : x0 + i * slotW; }
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-lsvg', role: 'application',
      'aria-label': nm + '. ' + (JAR ? 'Jars of ground color with a scale on each. Drag one jar over another and hold it there to pour.' : 'Stacks you can move by hand. Drag a ' + one + ' onto another stack; everything on top of it comes along.') + ' Keyboard: Tab to a ' + (JAR ? 'jar' : 'stack') + ', press Enter to pick it up, Tab to another and press Enter to ' + (JAR ? 'pour a little' : 'put it down') + '.' }, host);
    var fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); host.appendChild(fb);
    function say(cl, s) { fb.className = 'bd-fb' + (cl ? ' ' + cl : ''); fb.textContent = s; }
    var gBase = NS('g', {}, svg), gItems = NS('g', {}, svg), gFly = NS('g', { 'pointer-events': 'none' }, svg);
    function goal() { return GO[st.g]; }
    function fmt(w, f) { var t = f ? (w ? w + ' ' : '') + f + '/' + N : String(w); return t; }
    function jfmt(v) { return String(Math.round(v * 100) / 100); }
    function eq(a, b) { return Math.abs(a - b) < 1e-6; }
    function levelNow() { if (JAR) return st.v.every(function (x) { return eq(x, st.v[0]); }); return st.v.every(function (x, i) { return x === st.v[0] && st.fr[i] === st.fr[0]; }); }
    /* ── drawing ── */
    var COL = { sack: ['#d8c49a', '#8a6f3c'], bucket: ['#c9ccd2', '#5c6370'], patch: ['#f1e8d6', '#a8916a'], plank: ['#c8955a', '#7a4b1b'], pot: ['#d9a37a', '#8a4f2a'] }[kind] || ['#d8c49a', '#8a6f3c'];
    function item(g, x, y, w, h, extra) {
      if (kind === 'sack') { NS('path', { d: 'M' + (x - w / 2 + 3) + ' ' + (y) + ' q-3 ' + (-h / 2) + ' 2 ' + (-h + 3) + ' h' + (w - 10) + ' q5 ' + (h / 2 - 3) + ' 2 ' + (h - 3) + 'z', fill: COL[0], stroke: COL[1], 'stroke-width': 1.6 }, g);
        NS('path', { d: 'M' + (x - 6) + ' ' + (y - h + 3) + ' l3 -3 l3 3 l3 -3 l3 3', fill: 'none', stroke: COL[1], 'stroke-width': 1.2 }, g); }
      else if (kind === 'bucket') { NS('path', { d: 'M' + (x - w / 2 + 2) + ' ' + (y - h + 2) + ' h' + (w - 4) + ' l-4 ' + (h - 3) + ' h' + (-(w - 12)) + 'z', fill: COL[0], stroke: COL[1], 'stroke-width': 1.6 }, g);
        NS('path', { d: 'M' + (x - w / 2 + 4) + ' ' + (y - h + 5) + ' h' + (w - 8), stroke: '#f4f1ea', 'stroke-width': 3 }, g); }
      else if (kind === 'plank') { NS('rect', { x: x - w / 2 - 4, y: y - h + 3, width: w + 8, height: h - 5, rx: 2, fill: COL[0], stroke: COL[1], 'stroke-width': 1.6 }, g);
        NS('path', { d: 'M' + (x - w / 2) + ' ' + (y - h / 2) + ' h' + (w * .6) + ' M' + (x - w / 4) + ' ' + (y - h / 2 + 3) + ' h' + (w * .6), stroke: '#a8743c', 'stroke-width': 1 }, g); }
      else if (kind === 'pot') { NS('path', { d: 'M' + (x - w / 2 + 6) + ' ' + (y - h + 2) + ' h' + (w - 12) + ' q8 ' + (h / 2) + ' 0 ' + (h - 3) + ' h' + (-(w - 12)) + ' q-8 ' + (-(h / 2)) + ' 0 ' + (-(h - 3)) + 'z', fill: COL[0], stroke: COL[1], 'stroke-width': 1.6 }, g);
        NS('path', { d: 'M' + (x - w / 2 + 6) + ' ' + (y - h + 4) + ' h' + (w - 12), stroke: '#2f55b4', 'stroke-width': 3 }, g); }
      else { NS('rect', { x: x - w / 2 + 1, y: y - h + 1, width: w - 2, height: h - 2, rx: 3, fill: COL[0], stroke: COL[1], 'stroke-width': 1.6 }, g);
        NS('path', { d: 'M' + (x - w / 2 + 6) + ' ' + (y - h / 2) + ' q' + (w / 4) + ' -4 ' + (w / 2) + ' 0', fill: 'none', stroke: '#cdbb98', 'stroke-width': 1.4 }, g); }
      if (extra) NS('path', { d: extra, fill: 'none', stroke: '#b03a2e', 'stroke-width': 1.6, 'stroke-dasharray': '3 3' }, g);
    }
    function sliver(g, x, y, w, h) { NS('rect', { x: x - w / 2 + 1, y: y - h, width: w - 2, height: Math.max(2, h - 1), rx: 1.5, fill: COL[0], stroke: COL[1], 'stroke-width': 1.3 }, g); }
    var HCOLS = Math.max(4, Math.ceil(Math.max(TOT, SUP) / 10)), HS = Math.min(32, 150 / HCOLS), HW = Math.min(30, HS - 2);
    function heapPos(k) { var col = Math.floor(k / 10), row = k % 10; return [HX - 75 + HS / 2 + col * HS, BASE - row * 23]; }
    function heapN(k) { return Math.min(st.p - 1, Math.floor(k / 10) * 10 + 9) - k + 1; }   // grab a thing in the heap: it and the things above it in its column
    function drawBase() {
      gBase.innerHTML = '';
      if (!JAR) NS('path', { d: 'M8 ' + (BASE + 2) + ' H' + (HEAP ? 500 : 632), stroke: '#8a6f44', 'stroke-width': 8, 'stroke-linecap': 'round' }, gBase);   // the scaffold plank
      for (var i = 0; i < N; i++) {
        var lab = st.lab[i] || (JAR ? 'jar ' + (i + 1) : '');
        if (lab) NS('text', { x: sx(i), y: BASE + 28, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 900, fill: '#14213D', text: lab }, gBase);
      }
      if (HEAP && (goal() === 'pile' || goal() === 'deal' || goal() === 'fill' || st.p)) { NS('ellipse', { cx: HX, cy: BASE + 4, rx: 78, ry: 9, fill: '#e9dcc0', stroke: '#b9a77f', 'stroke-width': 2 }, gBase);
        NS('text', { x: HX, y: BASE + 30, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 900, fill: '#6b4700', text: GO.indexOf('fill') >= 0 ? 'the spare ' + unit : 'the heap: ' + st.p }, gBase); }
      if (TGT && (goal() === 'fill' || goal() === 'missing')) {          // the level line at the average, with empty slots under it
        var ly = BASE - TGT * uh, xr = sx(N - 1) + slotW / 2;
        for (var gi = 0; gi < N; gi++) for (var gk = st.v[gi]; gk < TGT; gk++) NS('rect', { x: sx(gi) - iw / 2 + 2, y: BASE - (gk + 1) * uh + 2, width: iw - 4, height: uh - 4, rx: 3, fill: 'rgba(176,58,46,.05)', stroke: '#b03a2e', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }, gBase);
        NS('path', { d: 'M8 ' + ly + ' H' + xr, stroke: '#b03a2e', 'stroke-width': 3, 'stroke-dasharray': '9 6' }, gBase);
      }
      if (GO.indexOf('order') >= 0 && st.g > GO.indexOf('order') && N % 2) {   // the middle pile, once they are in order
        var mx = sx((N - 1) / 2); NS('path', { d: 'M' + mx + ' ' + (BASE + 40) + ' l-9 12 h18z', fill: '#1e7a4c' }, gBase);
        NS('text', { x: mx, y: BASE + 66, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 900, fill: '#1e7a4c', text: 'the middle' }, gBase); }
    }
    function drawJar(g, x, v, cap, big) {
      var w = big ? 110 : iw, hh = big ? 236 : cap * uh, top = BASE - hh, u = big ? bh : uh;
      NS('path', { d: 'M' + (x - w / 2) + ' ' + top + ' V' + (BASE - 6) + ' q0 6 6 6 H' + (x + w / 2 - 6) + ' q6 0 6 -6 V' + top, fill: 'rgba(255,255,255,.75)', stroke: '#5d6b7a', 'stroke-width': 3 }, g);
      NS('path', { d: 'M' + (x - w / 2 - 5) + ' ' + top + ' H' + (x + w / 2 + 5), stroke: '#5d6b7a', 'stroke-width': 4, 'stroke-linecap': 'round' }, g);
      if (v > 0) NS('rect', { x: x - w / 2 + 3, y: BASE - v * u, width: w - 6, height: Math.max(1, v * u - 2), rx: 3, fill: '#2f55b4', opacity: .9 }, g);
      var every = big ? 5 : 1;
      for (var t = 1; t <= (big ? BCAP : cap); t++) { var yy = BASE - t * u, lab = t % every === 0;
        NS('path', { d: 'M' + (x + w / 2 - (lab ? 14 : 8)) + ' ' + yy + ' H' + (x + w / 2), stroke: '#14213D', 'stroke-width': lab ? 2 : 1.2 }, g);
        if (lab && t < (big ? BCAP : cap) && (!big || t % 5 === 0)) NS('text', { x: x + w / 2 + 4, y: yy + 4, 'font-size': 11, 'font-weight': 800, fill: '#14213D', text: t }, g);
        if (!big && t + .5 <= cap) NS('path', { d: 'M' + (x + w / 2 - 5) + ' ' + (yy - u / 2) + ' H' + (x + w / 2), stroke: '#14213D', 'stroke-width': .8 }, g); }
    }
    function draw() {
      drawBase(); gItems.innerHTML = '';
      for (var i = 0; i < N; i++) {
        var g = NS('g', { class: 'lstack', 'data-i': i, tabindex: 0, role: 'button' }, gItems), x = sx(i);
        NS('rect', { x: x - slotW / 2 + 2, y: 40, width: slotW - 4, height: BASE - 34, fill: 'transparent' }, g);
        if (JAR) { drawJar(g, x, st.v[i], CAP); g.setAttribute('aria-label', (LB[i] || 'jar ' + (i + 1)) + '. Pick it up to pour.'); }
        else {
          for (var k = 0; k < st.v[i]; k++) { var it = NS('g', { class: 'litem', 'data-k': k }, g); item(it, x, BASE - k * uh, iw, uh); }
          for (var f = 0; f < st.fr[i]; f++) sliver(g, x, BASE - st.v[i] * uh - f * uh / N, iw, uh / N);
          if (st.v[i] || st.fr[i]) NS('text', { x: x, y: BASE - st.v[i] * uh - st.fr[i] * uh / N - 8, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 900, fill: '#14213D', text: fmt(st.v[i], st.fr[i]) }, g);
          else NS('text', { x: x, y: BASE - 10, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 900, fill: '#8a8f99', text: i === MISS && goal() === 'missing' ? '?' : '0' }, g);
          g.setAttribute('aria-label', (st.lab[i] ? st.lab[i] + ': ' : 'Stack ' + (i + 1) + ': ') + fmt(st.v[i], st.fr[i]) + ' ' + unit + '.');
        }
      }
      if (HEAP && (goal() === 'pile' || goal() === 'deal' || goal() === 'fill' || st.p)) {
        var hg = NS('g', { class: 'lstack lheap', 'data-i': 'H', tabindex: 0, role: 'button', 'aria-label': 'The heap: ' + st.p + ' ' + unit + '.' }, gItems);
        NS('rect', { x: HX - 80, y: 40, width: 160, height: BASE - 34, fill: 'transparent' }, hg);
        var cut = st.p > 0 && st.p < N && levelNow() ? cutPath : null;
        for (var h = 0; h < st.p; h++) { var q = heapPos(h), hi = NS('g', { class: 'litem', 'data-k': h }, hg); item(hi, q[0], q[1], HW, 22, cut ? cut(q[0], q[1], HW, 22) : null); }
      }
      if (BOWL && goal() !== 'level') {
        var bg = NS('g', { class: 'lstack lbowl', 'data-i': 'H', tabindex: 0, role: 'button', 'aria-label': 'The big bowl. Pick it up to pour it back into the jars.' }, gItems);
        drawJar(bg, HX, st.b, BCAP, true);
        NS('text', { x: HX, y: BASE + 28, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 900, fill: '#14213D', text: 'the big bowl' }, bg);
      }
      if (TGT && (goal() === 'fill' || goal() === 'missing')) NS('text', { x: 10, y: BASE - TGT * uh - 7, 'pointer-events': 'none', 'font-size': 15, 'font-weight': 900, fill: '#b03a2e', stroke: '#fffaf0', 'stroke-width': 4, 'paint-order': 'stroke', text: 'average ' + TGT }, gItems);
      cue();
    }
    function cutPath(x, y, w, h) { var d = ''; for (var k = 1; k < N; k++) { var xx = x - w / 2 + w * k / N; d += 'M' + xx.toFixed(1) + ' ' + (y - h + 2) + ' V' + (y - 2) + ' '; } return d; }
    function cueOn(e) { $$('.cue', host).forEach(function (n) { n.classList.remove('cue'); }); if (e) e.classList.add('cue'); }
    function cue() {
      if (st.done) return cueOn(null);
      var G = goal(), s;
      if (G === 'pile' || G === 'total') { for (var i = 0; i < N; i++) if (st.v[i] > 0) { s = $('.lstack[data-i="' + i + '"]', svg); break; } }
      else if (G === 'deal' || G === 'share' || G === 'fill') s = $('.lstack[data-i="H"]', svg);
      else if (G === 'order') { for (var oi = 1; oi < N; oi++) if (st.v[oi] < st.v[oi - 1]) { var lo = oi; for (var oj = oi; oj < N; oj++) if (st.v[oj] < st.v[lo]) lo = oj; s = $('.lstack[data-i="' + lo + '"]', svg); break; } }
      else { var hi = 0; st.v.forEach(function (x, i) { if (x > st.v[hi]) hi = i; }); s = $('.lstack[data-i="' + hi + '"]', svg); }
      cueOn(s || null);
    }
    var TODO = {
      level: JAR ? 'Drag a fuller jar over an emptier one and hold it there to pour. Keep pouring until every jar shows the same level.' : 'Drag a ' + one + ' from a tall ' + PILE + ' onto a short one. Keep going until every ' + PILE + ' is the same height.',
      pile: 'Drag each stack onto the heap. Grab the bottom ' + one + ' to carry the whole stack.',
      deal: 'Now deal the heap back out: drag ' + unit + ' from the heap onto the stacks until every stack is the same.',
      total: 'Drag each jar over the big bowl and hold it there, until every jar is empty.',
      share: 'Now drag the big bowl over each jar and pour, until the bowl is empty and every jar shows the same level.',
      fill: 'Drag ' + unit + ' from the spare pile into the empty slots until every ' + PILE + ' reaches the level line. Grab lower in the pile to carry more at once.',
      missing: 'Move ' + unit + ' from the ' + PILE + 's above the line down into the empty slots, until no ' + PILE + ' is above the line.',
      order: 'Drag whole ' + PILE + 's along the plank (grab the bottom ' + one + ') until they stand in order, shortest to tallest.' };
    function status() { if (!st.done) say('', TODO[goal()]); }
    function met(msg) {
      host.classList.add('g-' + goal()); st.g++;
      if (goal() === 'order' && MISS >= 0) { st.v = V0.slice(); st.v[MISS] = TGT * N - (TOT - V0[MISS]); st.fr = V0.map(function () { return 0; }); st.lab = LB.slice();
        msg += ' The missing ' + (LB[MISS] || PILE) + ' had ' + st.v[MISS] + '. Here is the whole record again, with it filled in.'; }
      ST[key] = st; save();
      if (st.g >= GO.length) { st.done = 1; ST[key] = st; save(); host.classList.add('done'); draw(); say('ok', msg + (host.getAttribute('data-done') ? ' ' + host.getAttribute('data-done') : '')); }
      else { draw(); say('ok', msg + ' ' + TODO[goal()]); }
      host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true }));
    }
    function check() {
      var G = goal(), lv = levelNow();
      if (G === 'fill' && st.v.every(function (x) { return x === TGT; })) return met('Every ' + PILE + ' reaches the level line: ' + N + ' ' + PILE + 's of ' + TGT + '.');
      if (G === 'missing' && st.v.every(function (x) { return x <= TGT; })) return met('No ' + PILE + ' is above the line. The empty slots that are left are what the missing ' + PILE + ' must fill.');
      if (G === 'order' && st.v.every(function (x, i) { return !i || x >= st.v[i - 1]; })) return met('In order, shortest to tallest' + (N % 2 ? ': the middle ' + PILE + ' holds ' + st.v[(N - 1) / 2] + '.' : '.'));
      if (G === 'level' && lv) return met(JAR ? 'Level! Every jar shows ' + jfmt(st.v[0]) + ' ' + unit + '. Nothing was added and nothing was spilled.' : 'Level! Every ' + PILE + ' holds ' + st.v[0] + ' ' + unit + '. Nothing was added and nothing was taken away.');
      if (G === 'pile' && st.v.every(function (x) { return x === 0; })) return met('All ' + st.p + ' ' + unit + ' are in one heap: that is the total.');
      if (G === 'deal' && st.p === 0 && lv) return met('Every stack holds ' + fmt(st.v[0], st.fr[0]) + ' ' + unit + '.');
      if (G === 'total' && st.v.every(function (x) { return eq(x, 0); })) return met('Every jar is empty. Read the big bowl: that is the total.');
      if (G === 'share' && eq(st.b, 0) && lv) return met('The bowl is empty and every jar shows ' + jfmt(st.v[0]) + ' ' + unit + '.');
      if (G === 'deal' && st.p > 0 && st.p < N && levelNow()) say('', 'Every stack has ' + fmt(st.v[0], st.fr[0]) + '. Only ' + st.p + ' ' + (st.p === 1 ? one : unit) + ' left, not enough for one more each. Drag a leftover onto the stacks: it is cut into ' + N + ' equal slivers, one for every stack.');
      else if (G === 'share' && eq(st.b, 0) && !lv) say('', 'The bowl is empty, but the jars are not level yet. Pour from a fuller jar into an emptier one.');
      else status();
    }
    /* ── moving things ── */
    function move(from, to, k, hn) {    // discrete: things k..top of stack 'from' onto stack 'to' (from the heap: hn things)
      if (from === to || st.done) return false;
      var G = goal(), n;
      if (from === 'H') { n = hn || 1; if (n <= 0 || st.p <= 0) return false; n = Math.min(n, st.p);
        if (G === 'fill') { if (to === 'H') return false; if (st.v[to] + n > TGT) { say('bad', 'Fill up to the level line, not past it. That ' + PILE + ' needs ' + (TGT - st.v[to]) + ' more.'); return false; }
          st.p -= n; st.v[to] += n; ST[key] = st; save(); draw(); check(); return true; }
        if (G !== 'deal') { say('bad', 'Today the heap stays put. Move ' + unit + ' between the stacks.'); return false; }
        if (st.p < N && levelNow() && n >= 1) {     // leftovers: cut one into N slivers, one for each stack
          st.p -= 1; for (var j = 0; j < N; j++) st.fr[j] += 1;
          if (st.fr[0] === N) for (var jj = 0; jj < N; jj++) { st.fr[jj] = 0; st.v[jj] += 1; }
          ST[key] = st; save(); draw(); check(); return true; }
        if (st.v[to] + n > CAP) { say('bad', 'That ' + PILE + ' can’t hold that many. Deal a few at a time.'); return false; }
        st.p -= n; st.v[to] += n; ST[key] = st; save(); draw(); check(); return true; }
      n = st.v[from] - k; if (n <= 0) return false;
      if (G === 'fill') { say('bad', 'Take ' + unit + ' from the spare pile.'); return false; }
      if (G === 'order') { if (to === 'H') return false; if (k !== 0) { say('bad', 'Grab the bottom ' + one + ' to carry the whole ' + PILE + '.'); return false; }
        [st.v, st.fr, st.lab].forEach(function (a) { var t = a[from]; a[from] = a[to]; a[to] = t; }); ST[key] = st; save(); draw(); check(); return true; }
      if (G === 'missing' && to !== 'H' && st.v[to] + n > TGT) { say('bad', 'No ' + PILE + ' may go above the level line. That one has room for ' + Math.max(0, TGT - st.v[to]) + '.'); return false; }
      if (to === 'H') { if (G !== 'pile') { say('bad', G === 'deal' ? 'Deal from the heap onto the stacks now.' : 'Move ' + unit + ' from stack to stack.'); return false; }
        st.v[from] -= n; st.p += n; ST[key] = st; save(); draw(); check(); return true; }
      if (G === 'pile') { say('bad', 'Carry the stacks onto the heap first.'); return false; }
      if (st.v[to] + n > CAP) { say('bad', 'That ' + PILE + ' would be taller than the plank can carry. Move fewer ' + unit + ' at a time.'); return false; }
      st.v[from] -= n; st.v[to] += n; ST[key] = st; save(); draw(); check(); return true;
    }
    function pour(from, to, amt) {      // jars: pour up to amt from 'from' into 'to'; 'H' = the big bowl
      if (from === to || st.done) return 0;
      var G = goal(), src = from === 'H' ? st.b : st.v[from], room = to === 'H' ? BCAP - st.b : CAP - st.v[to];
      if (G === 'total' && to !== 'H') { say('bad', 'Pour every jar into the big bowl first.'); return 0; }
      if (G === 'level' && (from === 'H' || to === 'H')) return 0;
      if (from === 'H' && G !== 'share') return 0;
      var a = Math.min(amt, src, room); a = Math.round(a / STEP) * STEP; if (a > src) a = src; if (a <= 1e-9) return 0;
      if (from === 'H') st.b -= a; else st.v[from] -= a;
      if (to === 'H') st.b += a; else st.v[to] += a;
      st.v = st.v.map(function (x) { return Math.round(x * 1000) / 1000; }); st.b = Math.round(st.b * 1000) / 1000;
      ST[key] = st; save(); return a;
    }
    /* ── pointer ── */
    function pt(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    function slotAt(p) {
      if ((HEAP && (goal() === 'pile' || goal() === 'deal' || st.p)) || (BOWL && goal() !== 'level')) if (Math.abs(p[0] - HX) < 80) return 'H';
      for (var i = 0; i < N; i++) if (Math.abs(p[0] - sx(i)) < slotW / 2) return i; return null;
    }
    var drag = null, pourT = null;
    function flyDraw(p) {
      gFly.innerHTML = ''; if (!drag) return;
      if (JAR) { var tg = slotAt(p), tilt = tg !== null && tg !== drag.from ? (tg === 'H' || sx(tg) > (drag.from === 'H' ? HX : sx(drag.from)) ? 55 : -55) : 0;
        var g = NS('g', { transform: 'translate(' + (p[0]) + ',' + (p[1] - 40) + ') rotate(' + tilt + ') translate(' + (-(drag.from === 'H' ? HX : sx(drag.from))) + ',' + (-BASE + 40) + ')' }, gFly);
        drawJar(g, drag.from === 'H' ? HX : sx(drag.from), drag.from === 'H' ? st.b : st.v[drag.from], drag.from === 'H' ? BCAP : CAP, drag.from === 'H');
        if (tilt && pourT) NS('path', { d: 'M' + (p[0] + (tilt > 0 ? 40 : -40)) + ' ' + (p[1] - 20) + ' V' + (BASE - 4), stroke: '#2f55b4', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: .85 }, gFly);
        return; }
      for (var k = 0; k < drag.n; k++) item(gFly, p[0], p[1] + 10 - k * uh, iw, uh);
      NS('text', { x: p[0] + 30, y: p[1] - 10, 'font-size': 15, 'font-weight': 900, fill: '#6b4700', text: '× ' + drag.n }, gFly);
    }
    function startPour(p) {
      clearInterval(pourT); pourT = null; var tg = slotAt(p);
      if (tg === null || tg === drag.from) return;
      pourT = setInterval(function () { if (!drag) { clearInterval(pourT); pourT = null; return; }
        var a = pour(drag.from, tg, STEP); draw(); flyDraw(drag.p);
        if (!a) { clearInterval(pourT); pourT = null; flyDraw(drag.p); } }, 60);
    }
    svg.addEventListener('pointerdown', function (e) {
      if (st.done) return; var g = e.target.closest('.lstack'); if (!g) return;
      var from = g.getAttribute('data-i'); from = from === 'H' ? 'H' : +from; var it = e.target.closest('.litem');
      if (JAR) { if ((from === 'H' ? st.b : st.v[from]) <= 0) return; }
      else if (!it) return;
      e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {}
      var k = JAR ? 0 : +it.getAttribute('data-k'), n = JAR ? 0 : from === 'H' ? heapN(k) : st.v[from] - k;
      drag = { from: from, k: k, n: n, p: pt(e) }; g.classList.add('lift'); $$('.litem', g).forEach(function (q) { var kk = +q.getAttribute('data-k'); if (from === 'H' ? kk >= k && kk < k + n : kk >= k) q.classList.add('lifting'); }); flyDraw(drag.p);
    });
    svg.addEventListener('pointermove', function (e) { if (!drag) return; var p = pt(e), was = slotAt(drag.p); drag.p = p; if (JAR && slotAt(p) !== was) startPour(p); else if (JAR && !pourT) startPour(p); flyDraw(p); });
    function end(e) {
      if (!drag) return; var d = drag; drag = null; clearInterval(pourT); pourT = null; gFly.innerHTML = '';
      $$('.lift', svg).forEach(function (n) { n.classList.remove('lift'); });
      if (!JAR) { var to = slotAt(d.p); if (!(to !== null && to !== d.from && move(d.from, to, d.k, d.n))) draw(); }
      else { draw(); check(); }
    }
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    /* ── keyboard ── */
    var held = null;
    svg.addEventListener('keydown', function (e) {
      var g = e.target.closest && e.target.closest('.lstack'); if (!g || st.done) return;
      var i = g.getAttribute('data-i'); i = i === 'H' ? 'H' : +i;
      if (e.key === 'Escape') { held = null; $$('.held', svg).forEach(function (n) { n.classList.remove('held'); }); status(); return; }
      if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault();
      if (held === null) { var has = JAR ? (i === 'H' ? st.b : st.v[i]) > 0 : (i === 'H' ? st.p : st.v[i]) > 0; if (!has) return;
        held = i; say('', (JAR ? 'Picked up. Tab to where it should pour and press Enter to pour a little each time.' : 'Picked up the top ' + one + '. Tab to another stack and press Enter to put it down.') + ' Escape puts it back.');
        draw(); var nn = $('.lstack[data-i="' + i + '"]', svg); nn.classList.add('held'); nn.focus(); return; }
      if (held === i) { held = null; draw(); $('.lstack[data-i="' + i + '"]', svg).focus(); status(); return; }
      var from = held;
      if (JAR) { pour(from, i, STEP); draw(); check(); if ((from === 'H' ? st.b : st.v[from]) <= 0 || st.done) held = null;
        var n2 = held !== null && $('.lstack[data-i="' + from + '"]', svg); if (n2) n2.classList.add('held'); var f3 = $('.lstack[data-i="' + i + '"]', svg); if (f3) f3.focus(); }
      else { var top = (goal() === 'pile' || goal() === 'order') && from !== 'H' ? 0 : (from === 'H' ? st.p : st.v[from]) - 1; held = null; move(from, i, top); var f2 = $('.lstack[data-i="' + i + '"]', svg); if (f2) f2.focus(); }
    });
    host._level = { st: st, N: N, TGT: TGT, heapPos: heapPos, move: move, pour: function (a, b, x) { var r = pour(a, b, x); draw(); check(); return r; }, sx: sx, HX: HX, BASE: BASE, uh: uh, W: W, H: H, goal: goal };
    draw(); if (st.done) { host.classList.add('done'); GO.forEach(function (g) { host.classList.add('g-' + g); }); say('ok', host.getAttribute('data-done') || 'Done.'); }
    else { for (var gi = 0; gi < st.g; gi++) host.classList.add('g-' + GO[gi]); status(); }
  }

  /* ── the line plot (5.12.03, standing rule 4): drag each data card onto the number line; it becomes an X above its value.
       <div class="bd-lplot" id="P1" data-den="8" data-max="1" data-cards="3/8,5/8,1/2,…" [data-name] [data-unit] [data-done]></div>
       Ticks every 1/den from 0 to max; labels in simplest form. A card dropped on the wrong tick slides back with a message
       that counts the parts for the student. Keyboard: Tab to a card, Enter picks it up, arrow keys walk it along the ticks,
       Enter drops it. State ST['lp-'+id] = { at: [card index → tick or null], done }. ── */
  function LPlot(host) {
    var id = host.id, key = 'lp-' + id, st = ST[key] || {};
    var DEN = +(host.getAttribute('data-den') || 8), MAX = +(host.getAttribute('data-max') || 1), NT = DEN * MAX;
    function parse(t) { var m = String(t).trim().match(/^(\d+)\/(\d+)$/); return m ? Math.round(+m[1] * DEN / +m[2]) : Math.round(+t * DEN); }
    var CARDS = (host.getAttribute('data-cards') || '').split(',').map(function (t) { return { t: t.trim(), k: parse(t) }; });
    var nm = host.getAttribute('data-name') || 'the line plot', unit = host.getAttribute('data-unit') || 'of a pot';
    if (!st.at) st.at = CARDS.map(function () { return null; });
    function g(a, b) { return b ? g(b, a % b) : a; }
    function lab(k) { if (k === 0) return '0'; if (k % DEN === 0) return String(k / DEN); var w = Math.floor(k / DEN), r = k % DEN, d = g(r, DEN); return (w ? w + ' ' : '') + (r / d) + '/' + (DEN / d); }
    var W = 640, H = 310, L0 = 50, L1 = 600, LY = 150, XS = 20;
    function tx(k) { return L0 + (L1 - L0) * k / NT; }
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-lpsvg', role: 'application',
      'aria-label': nm + '. A number line from 0 to ' + MAX + ' in ' + DEN + 'ths, and a tray of cards below it. Drag each card to the mark for its value; it becomes an X. Keyboard: Tab to a card, Enter to pick it up, the arrow keys to move along the line, Enter to drop it.' }, host);
    var fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); host.appendChild(fb);
    function say(cl, s) { fb.className = 'bd-fb' + (cl ? ' ' + cl : ''); fb.textContent = s; }
    var gL = NS('g', {}, svg), gX = NS('g', {}, svg), gC = NS('g', {}, svg), gF = NS('g', { 'pointer-events': 'none' }, svg);
    function cardPos(i) { var per = Math.min(CARDS.length, 10), row = Math.floor(i / per), col = i % per, cw = Math.min(56, (W - 40) / per); return [20 + cw * (col + .5), 236 + row * 40, cw - 6]; }
    function drawLine() {
      gL.innerHTML = '';
      NS('path', { d: 'M' + (L0 - 14) + ' ' + LY + ' H' + (L1 + 14), stroke: '#14213D', 'stroke-width': 3 }, gL);
      NS('path', { d: 'M' + (L1 + 14) + ' ' + LY + ' l-9 -6 v12z', fill: '#14213D' }, gL);
      for (var k = 0; k <= NT; k++) { var x = tx(k), big = k % (DEN / (DEN % 2 ? 1 : 2)) === 0;
        NS('path', { d: 'M' + x + ' ' + (LY - (big ? 10 : 7)) + ' V' + (LY + (big ? 10 : 7)), stroke: '#14213D', 'stroke-width': big ? 2.4 : 1.6 }, gL);
        NS('text', { x: x, y: LY + 30, 'text-anchor': 'middle', 'font-size': DEN > 4 ? 13 : 15, 'font-weight': 900, fill: '#14213D', text: lab(k) }, gL); }
    }
    function counts() { var c = []; for (var k = 0; k <= NT; k++) c.push(0); st.at.forEach(function (a) { if (a != null) c[a]++; }); return c; }
    function drawXs() { gX.innerHTML = ''; var c = counts(); c.forEach(function (n, k) { for (var j = 0; j < n; j++) { var x = tx(k), y = LY - 18 - j * XS;
        NS('path', { d: 'M' + (x - 7) + ' ' + (y - 7) + ' L' + (x + 7) + ' ' + (y + 7) + ' M' + (x + 7) + ' ' + (y - 7) + ' L' + (x - 7) + ' ' + (y + 7), stroke: '#2f55b4', 'stroke-width': 4, 'stroke-linecap': 'round' }, gX); } }); }
    function drawCards() { gC.innerHTML = ''; CARDS.forEach(function (c, i) { if (st.at[i] != null) return; var p = cardPos(i);
        var cg = NS('g', { class: 'lpcard', 'data-i': i, tabindex: 0, role: 'button', 'aria-label': 'Card: ' + c.t + ' ' + unit + '. Press Enter to pick it up.' }, gC);
        NS('rect', { x: p[0] - p[2] / 2, y: p[1] - 15, width: p[2], height: 32, rx: 7, fill: '#fffaf0', stroke: '#b08a3c', 'stroke-width': 2 }, cg);
        NS('text', { x: p[0], y: p[1] + 6, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 900, fill: '#14213D', text: c.t }, cg); }); cue(); }
    function cue() { $$('.cue', host).forEach(function (n) { n.classList.remove('cue'); }); var c = $('.lpcard', gC); if (c && !st.done) c.classList.add('cue'); }
    function draw() { drawXs(); drawCards(); }
    function left() { return st.at.filter(function (a) { return a == null; }).length; }
    function status() { if (st.done) return; say('', left() + ' card' + (left() === 1 ? '' : 's') + ' left. Drag each card to the mark for its value; it becomes an X.'); }
    function drop(i, k) {
      var c = CARDS[i];
      if (k == null || k < 0 || k > NT) { draw(); status(); return false; }
      if (k !== c.k) { var r = c.k; say('bad', 'Not that mark. ' + c.t + ' means ' + r + ' of the ' + DEN + ' equal parts between 0 and 1' + (MAX > 1 ? '' : '') + ': count ' + r + ' small marks from 0. You dropped it at ' + lab(k) + '.'); draw(); return false; }
      st.at[i] = k; ST[key] = st; save(); draw();
      if (!left()) { st.done = 1; ST[key] = st; save(); host.classList.add('done'); cue(); say('ok', 'Every card is an X. ' + (host.getAttribute('data-done') || 'Read the plot: each X is one ' + (host.getAttribute('data-one') || 'pot') + '.')); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); }
      else say('ok', c.t + ': placed. ' + left() + ' left.');
      return true;
    }
    function pt(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    function tickAt(p) { if (p[1] > LY + 34) return null; return Math.round((p[0] - L0) / (L1 - L0) * NT); }
    var drag = null;
    function fly(p, i) { gF.innerHTML = ''; if (i == null) return; var k = tickAt(p);
      if (k != null && k >= 0 && k <= NT) NS('path', { d: 'M' + tx(k) + ' ' + (LY - 12) + ' V' + (LY + 12), stroke: '#F2B705', 'stroke-width': 6, opacity: .8 }, gF);
      NS('rect', { x: p[0] - 26, y: p[1] - 16, width: 52, height: 32, rx: 7, fill: '#fff3c4', stroke: '#b08a3c', 'stroke-width': 2 }, gF);
      NS('text', { x: p[0], y: p[1] + 6, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 900, fill: '#14213D', text: CARDS[i].t }, gF); }
    svg.addEventListener('pointerdown', function (e) { if (st.done) return; var c = e.target.closest('.lpcard'); if (!c) return; e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {}
      drag = { i: +c.getAttribute('data-i') }; c.style.opacity = .25; fly(pt(e), drag.i); });
    svg.addEventListener('pointermove', function (e) { if (drag) fly(pt(e), drag.i); });
    function end(e) { if (!drag) return; var i = drag.i; drag = null; gF.innerHTML = ''; drop(i, tickAt(pt(e))); }
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', function () { drag = null; gF.innerHTML = ''; draw(); });
    var held = null, hk = 0;
    svg.addEventListener('keydown', function (e) {
      if (st.done) return; var c = e.target.closest && e.target.closest('.lpcard');
      if (held == null) { if (!c || (e.key !== 'Enter' && e.key !== ' ')) return; e.preventDefault(); held = +c.getAttribute('data-i'); hk = Math.round(NT / 2);
        say('', 'Picked up ' + CARDS[held].t + '. Use the arrow keys to move along the line, then Enter to drop it. Now at ' + lab(hk) + '.'); fly([tx(hk), LY - 40], held); svg.focus(); return; }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); hk = Math.max(0, Math.min(NT, hk + (e.key === 'ArrowLeft' ? -1 : 1))); fly([tx(hk), LY - 40], held); say('', 'At ' + lab(hk) + '.'); }
      else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); var i = held; held = null; gF.innerHTML = ''; drop(i, hk); var n = $('.lpcard', gC); if (n) n.focus(); }
      else if (e.key === 'Escape') { held = null; gF.innerHTML = ''; status(); }
    });
    svg.setAttribute('tabindex', -1);
    host._lp = { st: st, CARDS: CARDS, NT: NT, tx: tx, LY: LY, W: W, H: H, cardPos: cardPos, drop: drop, counts: counts };
    drawLine(); draw(); if (st.done) { host.classList.add('done'); say('ok', 'Every card is an X.'); } else status();
  }

  /* ── the squared grid and the brass pin (5.12.04, standing rule 4): the artist's squared drawing laid over the plaster.
       <div class="bd-coord" id="C1" data-max="12" data-pts="1,1;9,1;5,7" [data-names="1st|2nd|3rd"] [data-join="close|open"]
            [data-given="11,6;0,9"] [data-gnames="J|K"] [data-gshow="1"] [data-wrong="7,2"] [data-wname="Nico's hole"]
            [data-seg="4,8;9,8"] [data-secret data-ask data-hint] [data-name] [data-done]></div>
       data-secret: the next hole is not shown (find the missing corner); data-ask is the status line, data-hint follows a miss.
       The brass pin waits at the origin. Drag it ACROSS along the x-axis (it slides only sideways) and let go on a grid line:
       the right line unlocks it, and then it slides only UP that line. Let go on the right point and it pricks a hole there.
       A gold L shows the path (across, then up). A wrong first number sends the pin back to 0 with a message; a wrong second
       number drops it back to the bottom of its line. data-join: when the last hole is pricked, the holes are joined in order
       (close = back to the first) and dusted: charcoal dots along the lines. data-given: holes already pricked (named;
       data-gshow shows their pairs too). data-wrong: a red-ringed wrong hole to fix. data-seg: a dashed chalk line between two
       given holes. No data-pts = a picture to read (done at once). Keyboard: focus the grid, Left/Right to slide across,
       Enter to lock, Up/Down to slide up, Enter to prick, Escape to send the pin home.
     5.12.05 adds the chalk line:
       data-ystep="11": each square up counts 11 (the y-axis labels 11, 22, …); pairs are written in real values ("3,33").
       data-string: when the pins are in, drag the chalk string from its reel at the origin to the last pin. It lies straight
         through every pin only if they line up (the origin counts); if one is off, the string bends there and says which.
         Then pull the string up from its middle and let go: it snaps a white chalk line across the grid.
       data-pinned="1,27;2,55;3,81": pins already in (no plotting); a pin the string bends at can be dragged up or down
         (it snaps to the grid lines) to fix it.
       data-read="5": after the snap, slide the pin across 5, then up until it sits on the chalk line; a dashed line runs
         across to the y-axis to read the value.
       data-line (on a picture): a snapped chalk line through the origin and the first given hole.
       Keyboard for the chalk line: Enter stretches the string, Enter snaps it; Up/Down move a pin the string bends at.
       State ST['co-'+id] = { n: holes pricked, str: 1 taut / 2 snapped, fix: [pinned y], rd, done }. host._co for tests. ── */
  function Coord(host) {
    var id = host.id, key = 'co-' + id, st = ST[key] || {};
    var MAX = +(host.getAttribute('data-max') || 10), YS = +(host.getAttribute('data-ystep') || 1);
    function pairs(a) { var s = host.getAttribute(a); return s ? s.split(';').map(function (p) { var q = p.split(','); return [+q[0], +q[1] / YS]; }) : []; }
    var PTS = pairs('data-pts'), GIV = pairs('data-given'), WR = pairs('data-wrong'), SEG = pairs('data-seg'), PIN0 = pairs('data-pinned');
    var NAMES = (host.getAttribute('data-names') || '').split('|'), GN = (host.getAttribute('data-gnames') || '').split('|');
    var JOIN = host.getAttribute('data-join'), GSHOW = host.hasAttribute('data-gshow'), SEC = host.hasAttribute('data-secret'), HINT = host.getAttribute('data-hint') || '';
    var STR = host.hasAttribute('data-string') || PIN0.length > 0, RX = host.hasAttribute('data-read') ? +host.getAttribute('data-read') : null, LINE = host.hasAttribute('data-line');
    var nm = host.getAttribute('data-name') || 'the squared drawing';
    if (!st.n) st.n = 0; if (!st.str) st.str = 0; if (!st.fix) st.fix = PIN0.map(function (p) { return p[1]; });
    var W = 540, H = 520, L = 58, B = 462, CS = 400 / MAX;
    function gx(x) { return L + x * CS; } function gy(y) { return B - y * CS; }
    function R(v) { return Math.round(v * YS * 1000) / 1000; }
    function P(p) { return '(' + p[0] + ', ' + R(p[1]) + ')'; }
    function upT(v) { return YS === 1 ? 'up ' + v : 'up to ' + R(v); }
    var interactive = PTS.length > 0 || STR;
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-cosvg', role: 'application', tabindex: 0,
      'aria-label': nm + '. A squared grid from 0 to ' + MAX + ' across and ' + (YS === 1 ? 'up' : 'from 0 to ' + MAX * YS + ' up, counting by ' + YS + 's') + ', with the origin, 0, at the bottom left.' + (PTS.length ? ' A brass pin waits at the origin. Drag it across first, then up, and let go on the point to prick a hole. Keyboard: Left and Right arrows to slide across, Enter to lock it, Up and Down arrows to slide up, Enter to prick.' : '') + (STR ? ' A chalk string sits on its reel at the origin. Drag it to the last pin, then pull it up from the middle and let go to snap it. Keyboard: Enter to stretch it, Enter to snap it.' : '') }, host);
    var fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); host.appendChild(fb);
    function say(cl, s) { fb.className = 'bd-fb' + (cl ? ' ' + cl : ''); fb.textContent = s; }
    var gG = NS('g', {}, svg), gJ = NS('g', {}, svg), gH = NS('g', {}, svg), gS = NS('g', {}, svg), gP = NS('g', { 'pointer-events': 'none' }, svg), gN = NS('g', {}, svg);
    function grid() {
      NS('rect', { x: L - 8, y: gy(MAX) - 8, width: MAX * CS + 16, height: MAX * CS + 16, rx: 6, fill: '#f6ecd6', stroke: '#c9b48a', 'stroke-width': 2 }, gG);
      for (var k = 0; k <= MAX; k++) {
        NS('path', { d: 'M' + gx(k) + ' ' + gy(0) + ' V' + gy(MAX), stroke: '#c7a978', 'stroke-width': 1.2 }, gG);
        NS('path', { d: 'M' + gx(0) + ' ' + gy(k) + ' H' + gx(MAX), stroke: '#c7a978', 'stroke-width': 1.2 }, gG);
        NS('text', { x: gx(k), y: B + 24, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 900, fill: '#14213D', text: k }, gG);
        if (k) NS('text', { x: L - 16, y: gy(k) + 5, 'text-anchor': 'end', 'font-size': 14, 'font-weight': 900, fill: '#14213D', text: k * YS }, gG);
      }
      NS('path', { d: 'M' + gx(0) + ' ' + gy(0) + ' H' + (gx(MAX) + 22), stroke: '#14213D', 'stroke-width': 3 }, gG);
      NS('path', { d: 'M' + (gx(MAX) + 22) + ' ' + gy(0) + ' l-9 -6 v12z', fill: '#14213D' }, gG);
      NS('path', { d: 'M' + gx(0) + ' ' + gy(0) + ' V' + (gy(MAX) - 22), stroke: '#14213D', 'stroke-width': 3 }, gG);
      NS('path', { d: 'M' + gx(0) + ' ' + (gy(MAX) - 22) + ' l-6 9 h12z', fill: '#14213D' }, gG);
      NS('text', { x: gx(MAX) + 26, y: B + 24, 'font-size': 16, 'font-style': 'italic', 'font-weight': 900, fill: '#1e5aa8', text: 'x' }, gG);
      NS('text', { x: L - 4, y: gy(MAX) - 28, 'text-anchor': 'middle', 'font-size': 16, 'font-style': 'italic', 'font-weight': 900, fill: '#1e5aa8', text: 'y' }, gG);
      NS('text', { x: L - 12, y: B + 40, 'font-size': 11, 'font-weight': 800, fill: '#6b4700', text: 'origin' }, gG);
    }
    function hole(p, lab, cls, i) {
      var g = NS('g', { class: 'cohole ' + (cls || '') }, gH), x = gx(p[0]), y = gy(p[1]);
      if (cls === 'wr') { NS('circle', { cx: x, cy: y, r: 11, fill: 'none', stroke: '#b03a2e', 'stroke-width': 3 }, g); NS('path', { d: 'M' + (x - 6) + ' ' + (y - 6) + ' l12 12 m0 -12 l-12 12', stroke: '#b03a2e', 'stroke-width': 3 }, g); }
      else { NS('circle', { cx: x, cy: y, r: 7, fill: '#fff8e6', stroke: '#6b4700', 'stroke-width': 2 }, g); NS('circle', { cx: x, cy: y, r: 3.2, fill: '#1d1d24' }, g); }
      if (cls && cls.indexOf('pn') >= 0) { g.setAttribute('data-i', i); NS('circle', { cx: x, cy: y, r: 20, fill: 'transparent' }, g); NS('path', { d: 'M' + x + ' ' + y + ' l9 -15', stroke: '#6d5a2a', 'stroke-width': 2.4 }, g); NS('circle', { cx: x + 10, cy: y - 17, r: 6, fill: '#d9a632', stroke: '#7a5410', 'stroke-width': 1.6 }, g); }
      if (lab) { var right = p[0] < MAX - 2, ty = p[1] > MAX - 1 ? y + 22 : y - 10;
        NS('text', { x: x + (right ? 12 : -12), y: ty, 'text-anchor': right ? 'start' : 'end', 'font-size': 14, 'font-weight': 900, fill: cls === 'wr' ? '#b03a2e' : '#14213D', 'paint-order': 'stroke', stroke: '#f6ecd6', 'stroke-width': 4, text: lab }, g); }
      return g;
    }
    function joined() { if (!JOIN || st.n < PTS.length || !PTS.length) return; var all = PTS.slice(); if (JOIN === 'close') all.push(PTS[0]);
      var d = all.map(function (p, i) { return (i ? 'L' : 'M') + gx(p[0]) + ' ' + gy(p[1]); }).join(' ');
      NS('path', { d: d, fill: 'none', stroke: '#6b4700', 'stroke-width': 1.5, 'stroke-dasharray': '3 4', opacity: .6 }, gJ);
      for (var i = 0; i + 1 < all.length; i++) { var a = all[i], b = all[i + 1], x0 = gx(a[0]), y0 = gy(a[1]), x1 = gx(b[0]), y1 = gy(b[1]), len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(len / 9));
        for (var j = 0; j <= n; j++) NS('circle', { class: 'dust', cx: x0 + (x1 - x0) * j / n, cy: y0 + (y1 - y0) * j / n, r: 2.1, fill: '#1d1d24', style: 'animation-delay:' + ((i * n + j) * 12) + 'ms' }, gJ); } }
    // the chalk line: the pins it must pass through, its slope, and the snapped line across the grid
    function PINS() { var a = PTS.slice(0, st.n).concat(PIN0.map(function (p, i) { return [p[0], st.fix[i]]; })); return a.slice().sort(function (u, v) { return u[0] - v[0]; }); }
    function lastPin() { var a = PINS(); return a[a.length - 1]; }
    function slope() { var l = LINE ? GIV[0] : lastPin(); return l[1] / l[0]; }
    function onLine(pts) { var m = pts[pts.length - 1][1] / pts[pts.length - 1][0]; return pts.every(function (p) { return Math.abs(p[1] - m * p[0]) < 1e-6; }); }
    function badPin() { var a = PINS(); if (onLine(a)) return null; for (var i = 0; i < a.length; i++) { var b = a.filter(function (q, j) { return j !== i; }); if (b.length && onLine(b)) return a[i]; } return a[a.length - 1]; }
    function chalk(m, cls) { var xe = Math.min(MAX, MAX / m), ye = m * xe;
      NS('path', { d: 'M' + gx(0) + ' ' + gy(0) + ' L' + gx(xe) + ' ' + gy(ye), stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round', class: 'cochalk ' + (cls || ''), opacity: .96 }, gJ);
      NS('path', { d: 'M' + gx(0) + ' ' + gy(0) + ' L' + gx(xe) + ' ' + gy(ye), stroke: '#b9b2a2', 'stroke-width': 1, 'stroke-dasharray': '2 6', opacity: .8 }, gJ); }
    function drawHoles() { gH.innerHTML = ''; gJ.innerHTML = '';
      SEG.length === 2 && NS('path', { d: 'M' + gx(SEG[0][0]) + ' ' + gy(SEG[0][1]) + ' L' + gx(SEG[1][0]) + ' ' + gy(SEG[1][1]), stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: .95, class: 'coseg' }, gJ) && NS('path', { d: 'M' + gx(SEG[0][0]) + ' ' + gy(SEG[0][1]) + ' L' + gx(SEG[1][0]) + ' ' + gy(SEG[1][1]), stroke: '#8a7a55', 'stroke-width': 2, 'stroke-dasharray': '6 5' }, gJ);
      if (LINE && GIV.length) chalk(GIV[0][1] / GIV[0][0]);
      if (st.str === 2) chalk(slope(), 'snap');
      GIV.forEach(function (p, i) { hole(p, (GN[i] || '') + (GSHOW ? ' ' + P(p) : ''), 'gv'); });
      WR.forEach(function (p) { hole(p, host.getAttribute('data-wname') || 'wrong hole', 'wr'); });
      for (var i = 0; i < st.n; i++) hole(PTS[i], (NAMES[i] && NAMES[i] !== '' ? NAMES[i] + ' ' : '') + P(PTS[i]), 'pk');
      PIN0.forEach(function (p, i) { var q = [p[0], st.fix[i]]; hole(q, P(q), 'pn' + (fixI === i && st.str < 1 ? ' fix cue' : ''), i); });
      if (st.rd && RX != null) { var ry = slope() * RX; NS('path', { d: 'M' + gx(RX) + ' ' + gy(ry) + ' H' + gx(0), stroke: '#1e7a4c', 'stroke-width': 3, 'stroke-dasharray': '7 5' }, gJ); NS('path', { d: 'M' + gx(RX) + ' ' + gy(0) + ' V' + gy(ry), stroke: '#F2B705', 'stroke-width': 3, opacity: .8 }, gJ); NS('circle', { cx: gx(0), cy: gy(ry), r: 6, fill: '#1e7a4c' }, gJ); NS('circle', { cx: gx(RX), cy: gy(ry), r: 6, fill: '#F2B705', stroke: '#7a5410', 'stroke-width': 2 }, gJ); }
      joined(); }
    // the stages: pins → string → snap → read → done
    function stage() { if (st.done) return 'done'; if (st.n < PTS.length) return 'pins'; if (STR && st.str < 1) return 'string'; if (STR && st.str < 2) return 'snap'; if (RX != null && !st.rd) return 'read'; return 'done'; }
    var phase = 'x', px = 0, py = 0, fixI = null, sEnd = null, pull = 0;
    function T() { return stage() === 'read' ? [RX, slope() * RX] : PTS[st.n]; }
    function drawString() { gS.innerHTML = ''; var sg = stage(); if (sg !== 'string' && sg !== 'snap') return;
      var o = [gx(0), gy(0)];
      if (sg === 'string') {
        if (sEnd) NS('path', { 'pointer-events': 'none', d: 'M' + o[0] + ' ' + o[1] + ' L' + sEnd[0] + ' ' + sEnd[1], stroke: '#e9e4d8', 'stroke-width': 3, 'stroke-dasharray': '1 3', 'stroke-linecap': 'round' }, gS);
        else if (bent) { var a = PINS(); NS('path', { 'pointer-events': 'none', d: 'M' + o[0] + ' ' + o[1] + a.map(function (p) { return ' L' + gx(p[0]) + ' ' + gy(p[1]); }).join(''), fill: 'none', stroke: '#b03a2e', 'stroke-width': 3, 'stroke-dasharray': '6 4' }, gS); }
        var rl = NS('g', { class: 'coreel' + (sEnd || bent ? '' : ' cue'), transform: 'translate(' + (sEnd ? sEnd[0] : o[0] + 16) + ',' + (sEnd ? sEnd[1] : o[1] - 16) + ')' }, gS);
        NS('circle', { r: 22, fill: 'transparent' }, rl); NS('circle', { r: 11, fill: '#fff', stroke: '#8a7a55', 'stroke-width': 3 }, rl); NS('circle', { r: 4, fill: '#8a7a55' }, rl);
      } else { var l = lastPin(), e = [gx(l[0]), gy(l[1])], mx = (o[0] + e[0]) / 2, my = (o[1] + e[1]) / 2, len = Math.hypot(e[0] - o[0], e[1] - o[1]), nx = -(e[1] - o[1]) / len, ny = (e[0] - o[0]) / len;
        if (ny > 0) { nx = -nx; ny = -ny; }
        var cx = mx + nx * pull * 2, cy = my + ny * pull * 2;
        NS('path', { 'pointer-events': 'none', d: 'M' + o[0] + ' ' + o[1] + ' Q' + cx + ' ' + cy + ' ' + e[0] + ' ' + e[1], fill: 'none', stroke: '#fff', 'stroke-width': 3.5 }, gS);
        var hd = NS('g', { class: 'cosnap' + (pull ? '' : ' cue'), transform: 'translate(' + (mx + nx * (pull + 18)) + ',' + (my + ny * (pull + 18)) + ')' }, gS);
        NS('circle', { r: 22, fill: 'transparent' }, hd); NS('circle', { r: 9, fill: '#fff3c4', stroke: '#b08a3c', 'stroke-width': 3 }, hd); NS('path', { d: 'M0 -16 l-5 6 h10z', fill: '#b08a3c' }, hd); } }
    var bent = false;
    function drawPin() { gP.innerHTML = ''; gN.innerHTML = ''; drawString(); var sg = stage(); if (sg !== 'pins' && sg !== 'read') return; if (!T()) return;
      var x = gx(px), y = gy(py);
      if (px > 0 || py > 0) NS('path', { d: 'M' + gx(0) + ' ' + gy(0) + ' H' + x + ' V' + y, fill: 'none', stroke: '#F2B705', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: .85 }, gP);
      if (phase === 'y') NS('path', { d: 'M' + x + ' ' + gy(0) + ' V' + gy(MAX), stroke: '#F2B705', 'stroke-width': 2, 'stroke-dasharray': '4 5', opacity: .9 }, gP);
      var t = T(); NS('text', { x: gx(MAX), y: gy(MAX) - 18, 'text-anchor': 'end', 'font-size': 16, 'font-weight': 900, fill: '#14213D', text: sg === 'read' ? (phase === 'y' ? 'Slide up to the chalk line' : 'Read the line at ' + RX + ' → across ' + RX) : SEC ? (phase === 'y' ? 'Now slide up' : 'Find the missing hole') : 'Next hole: ' + P(t) + (phase === 'y' ? '  ↑ now ' + upT(t[1]) : '  → across ' + t[0]) }, gP);
      var pin = NS('g', { class: 'copin' + (phase === 'x' && px === 0 ? ' cue' : ''), transform: 'translate(' + x + ',' + y + ')', 'aria-hidden': 'true' }, gN);
      NS('circle', { r: 24, fill: 'transparent' }, pin);
      NS('path', { d: 'M0 0 L13 -21', stroke: '#6d5a2a', 'stroke-width': 2.6, 'stroke-linecap': 'round' }, pin);
      NS('circle', { cx: 15, cy: -24, r: 9, fill: '#d9a632', stroke: '#7a5410', 'stroke-width': 2 }, pin);
      NS('circle', { cx: 12.5, cy: -26.5, r: 3, fill: '#fff3c4' }, pin);
      NS('circle', { r: 3, fill: '#7a5410' }, pin); }
    function draw() { drawHoles(); drawPin(); }
    function home(msg, cl) { phase = 'x'; px = 0; py = 0; drawPin(); if (msg) say(cl || '', msg); }
    function status() { var sg = stage(); if (sg === 'done') return;
      if (sg === 'string') { var l = lastPin(); say('', bent ? statusBent() : 'Every pin is in. Drag the chalk string from its reel at the origin to the last pin, ' + P(l) + '.'); return; }
      if (sg === 'snap') { say('', 'The string lies straight through every pin. Pull it up from the middle, then let go to snap it.'); return; }
      if (sg === 'read') { say('', 'Read the line at ' + RX + ': drag the pin across ' + RX + ', then up until it sits on the chalk line.'); return; }
      var t = T(); if (SEC) { say('', host.getAttribute('data-ask') || 'Work out where the missing hole goes, then drag the pin across first and up.'); return; } say('', (PTS.length > 1 ? 'Hole ' + (st.n + 1) + ' of ' + PTS.length + ': ' : '') + P(t) + '. ' + (t[0] || t[1] ? 'Drag the brass pin across ' + t[0] + ', let go, then ' + upT(t[1]) + '.' : 'That is the origin: across 0, up 0. Tap the pin where it stands.')); }
    function statusBent() { var b = badPin(); return 'The string bends at ' + P(b) + ': that pin is off the line. Check it against the table, then drag that pin up or down to its place.'; }
    function finish() { st.done = 1; ST[key] = st; save(); host.classList.add('done'); draw(); say('ok', host.getAttribute('data-done') || (JOIN ? 'Every hole is pricked, and the dust shows the outline on the plaster.' : STR ? 'The chalk line is snapped.' : 'Every hole is in the right place.')); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); }
    function next() { ST[key] = st; save(); var sg = stage(); drawHoles(); if (sg === 'done') { home(); finish(); return true; } home(); return false; }
    function release() {            // let go: snap to the nearest grid line and judge it
      var t = T(); if (!t) return; var rd = stage() === 'read';
      if (phase === 'x') { px = Math.max(0, Math.min(MAX, Math.round(px))); py = 0;
        if (px === 0 && t[0] !== 0) { home(); status(); return; }
        if (px !== t[0]) { var bad = px; tweenHome(function () { if (rd) { say('bad', 'That is ' + bad + ' across. To read the line at ' + RX + ', slide the pin across ' + RX + ' first.'); return; } if (SEC) { say('bad', 'Not ' + bad + ' across. ' + HINT); return; } say('bad', 'That is ' + bad + ' across. In ' + P(t) + ' the first number tells how far across: slide the pin across ' + t[0] + ' first.' + (bad === R(t[1]) ? ' You used the second number first; it tells how far up.' : '')); }); return; }
        if (t[1] !== 0) { phase = 'y'; drawPin(); say('', rd ? 'Across ' + RX + '. Now slide the pin up until it sits on the chalk line.' : SEC ? 'Across ' + t[0] + '. Now slide the pin up to the missing corner.' : (t[0] ? 'Across ' + t[0] + '.' : 'Across 0: stay on the y-axis.') + ' Now slide the pin straight ' + upT(t[1]) + '.'); return; }
      } else if (rd) {
        if (Math.abs(py - t[1]) > .35) { py = Math.max(0, Math.min(MAX, Math.round(py))); drawPin(); say(py ? 'bad' : '', py > t[1] ? 'Too high: the pin has gone past the chalk line. Slide it down until it sits on the line.' : 'Keep going: slide the pin up until it sits on the chalk line.'); return; }
        py = t[1]; st.rd = 1; next(); say('ok', host.getAttribute('data-done') || 'The pin sits on the line. Follow the dashed line across to the y-axis and read the value.'); return;
      } else {
        py = Math.max(0, Math.min(MAX, Math.round(py)));
        if (py === 0) { drawPin(); say('', 'Still on the bottom line. Slide the pin ' + upT(t[1]) + '.'); return; }
        if (py !== t[1]) { var b2 = py; py = 0; drawPin(); if (SEC) { say('bad', 'Across ' + t[0] + ' is right, but not ' + (YS === 1 ? b2 + ' up' : 'up to ' + R(b2)) + '. ' + HINT); return; } say('bad', 'Across ' + t[0] + ' is right, but that is ' + (YS === 1 ? b2 + ' up' : 'up to ' + R(b2) + (b2 === R(t[1]) ? ': you counted squares, but each square up counts ' + YS : '')) + '. The second number in ' + P(t) + ' is ' + R(t[1]) + ': slide ' + upT(t[1]) + '.'); return; }
      }
      st.n++; if (next()) return;
      if (stage() === 'string') { say('ok', 'Pricked ' + P(t) + '. Every pin is in. Now drag the chalk string from its reel at the origin to the last pin, ' + P(lastPin()) + '.'); return; }
      var nx = T(); say('ok', 'Pricked ' + P(t) + '. ' + (PTS.length - st.n) + ' to go: ' + P(nx) + ' next' + (nx[0] || nx[1] ? ', across first.' : ': the origin. Tap the pin where it stands.'));
    }
    function stretch(end) {         // the string is let go at end (svg units) or, from the keyboard, laid on the last pin
      var l = lastPin(), e = end || [gx(l[0]), gy(l[1])]; sEnd = null;
      if (Math.hypot(e[0] - gx(l[0]), e[1] - gy(l[1])) > CS * .6) { drawString(); say('', 'Stretch the string all the way to the last pin, ' + P(l) + '.'); return; }
      var b = badPin(); if (b) { bent = true; fixI = null; PIN0.forEach(function (p, i) { if (p[0] === b[0] && st.fix[i] === b[1]) fixI = i; }); drawHoles(); drawString(); say('bad', statusBent()); return; }
      bent = false; fixI = null; st.str = 1; ST[key] = st; save(); drawHoles(); drawString(); say('ok', 'The string lies straight through every pin, because each step across adds the same amount. Now pull it up from the middle and let go to snap it.');
    }
    function snap() { st.str = 2; pull = 0; var done = next(); if (!done) status(); if (!done && stage() === 'read') say('ok', 'Snap! The chalk line is on the plaster. Now read it at ' + RX + ': drag the pin across ' + RX + ', then up until it sits on the line.'); }
    function tweenHome(after) { var x0 = px; phase = 'x'; py = 0; if (!x0) { home(); after(); return; }
      tween(260, function (k) { px = x0 * (1 - k); drawPin(); }, function () { home(); after(); }); }
    function pt(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    var drag = null, off = [0, 0];               // off: where the hand holds the pin, from its point (the head sits up and to the right)
    svg.addEventListener('pointerdown', function (e) { if (st.done || !interactive) return; var q = pt(e), sg = stage(), k = null;
      if ((sg === 'pins' || sg === 'read') && e.target.closest('.copin')) { k = 'pin'; off = [q[0] - gx(px), q[1] - gy(py)]; }
      else if (sg === 'string' && e.target.closest('.coreel')) { k = 'reel'; bent = false; }
      else if (sg === 'string' && e.target.closest('.cohole.pn')) { k = 'fix'; fixI = +e.target.closest('.cohole.pn').getAttribute('data-i'); }
      else if (sg === 'snap' && e.target.closest('.cosnap')) k = 'snap';
      if (!k) return; e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {} drag = { k: k, y0: q[1] }; host.classList.add('held'); });
    svg.addEventListener('pointermove', function (e) { if (!drag) return; var p = pt(e);
      if (drag.k === 'reel') { sEnd = p; drawString(); return; }
      if (drag.k === 'fix') { st.fix[fixI] = Math.max(0, Math.min(MAX, (B - p[1]) / CS)); drawHoles(); return; }
      if (drag.k === 'snap') { pull = Math.max(0, Math.min(30, (drag.y0 - p[1]) / 2)); drawString(); return; }
      p = [p[0] - off[0], p[1] - off[1]];
      if (phase === 'x') { px = Math.max(0, Math.min(MAX, (p[0] - L) / CS)); py = 0;
        if (T()[0] === 0 && px < .4 && (B - p[1]) / CS > .6) { phase = 'y'; px = 0; say('', 'Across 0: stay on the y-axis. Now slide the pin ' + upT(T()[1]) + '.'); } } else { py = Math.max(0, Math.min(MAX, (B - p[1]) / CS)); } drawPin(); });
    function end(e) { if (!drag) return; var k = drag.k; drag = null; host.classList.remove('held');
      if (k === 'pin') release();
      else if (k === 'reel') stretch(pt(e));
      else if (k === 'fix') { st.fix[fixI] = Math.round(st.fix[fixI]); ST[key] = st; save(); bent = false; drawHoles(); drawString(); say('', 'The pin is at ' + P([PIN0[fixI][0], st.fix[fixI]]) + '. Stretch the string again.'); }
      else if (k === 'snap') { if (pull > 9) snap(); else { pull = 0; drawString(); say('', 'Pull the string up a little farther, then let go.'); } } }
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', function () { drag = null; sEnd = null; pull = 0; host.classList.remove('held'); drawPin(); });
    svg.addEventListener('keydown', function (e) { if (st.done || !interactive) return; var k = e.key, sg = stage();
      if (sg === 'string') { if (bent && fixI != null && (k === 'ArrowUp' || k === 'ArrowDown')) { e.preventDefault(); st.fix[fixI] = Math.max(0, Math.min(MAX, Math.round(st.fix[fixI]) + (k === 'ArrowUp' ? 1 : -1))); ST[key] = st; save(); drawHoles(); say('', 'The pin is at ' + P([PIN0[fixI][0], st.fix[fixI]]) + '. Press Enter to stretch the string again.'); }
        else if (k === 'Enter' || k === ' ') { e.preventDefault(); bent = false; stretch(); } return; }
      if (sg === 'snap') { if (k === 'Enter' || k === ' ') { e.preventDefault(); snap(); } return; }
      if (phase === 'x' && (k === 'ArrowRight' || k === 'ArrowLeft')) { e.preventDefault(); px = Math.max(0, Math.min(MAX, Math.round(px) + (k === 'ArrowRight' ? 1 : -1))); drawPin(); say('', px + ' across. Press Enter to lock it.'); }
      else if (phase === 'y' && (k === 'ArrowUp' || k === 'ArrowDown')) { e.preventDefault(); py = Math.max(0, Math.min(MAX, Math.round(py) + (k === 'ArrowUp' ? 1 : -1))); drawPin(); say('', px + ' across, ' + (YS === 1 ? py + ' up' : 'up to ' + R(py)) + '. Press Enter to ' + (sg === 'read' ? 'check it' : 'prick the hole') + '.'); }
      else if (phase === 'y' && (k === 'ArrowRight' || k === 'ArrowLeft')) { e.preventDefault(); say('', 'The pin only slides up this line now. Press Escape to send it back to 0.'); }
      else if (k === 'Enter' || k === ' ') { e.preventDefault(); release(); }
      else if (k === 'Escape') { e.preventDefault(); home(); status(); } });
    host._co = { st: st, PTS: PTS, PIN0: PIN0, MAX: MAX, YS: YS, W: W, H: H, gx: gx, gy: gy, phase: function () { return phase; }, pin: function () { return [px, py]; }, stage: stage, slope: slope, lastPin: lastPin, bent: function () { return bent; }, fixI: function () { return fixI; } };
    grid(); draw();
    if (!interactive) { host.classList.add('done', 'static'); svg.removeAttribute('tabindex'); svg.setAttribute('class', 'bd-cosvg'); svg.setAttribute('role', 'img'); fb.remove(); }
    else if (st.done) { host.classList.add('done'); say('ok', host.getAttribute('data-done') || 'Every hole is in the right place.'); }
    else status();
  }

  /* ── the drawing board (5.11.08, standing rule 4): draw a triangle from a plan with a ruler, a pencil and a protractor,
       the way a draftsman does it on paper.
       <div class="bd-draw" id="d1" data-plan="6.3,46,63" [data-name] [data-done]></div>
         data-plan: base (cm), the angle at the left end A, the angle at the right end B.
         1 base: lay the ruler with its 0 on A along the guide line; put the pencil's tip on the edge at A and slide it to the
           length (it reads to the millimetre); 2 angle at A: drag the protractor so its centre hole sits on A, turn it so its
           straight edge lies along the base, then drag the pencil to the rim at the angle (a mark); 3 side from A: lay the
           ruler from A through the mark and draw; 4–5 the same at B. The sides meet at the top corner.
       <div class="bd-draw" id="d2" data-sss="8.7,3.4,4.1"></div>
         Can it close? A base with two paper strips pinned at its ends (left strip, right strip). Turn each strip by its tip;
         the tips snap together if they can meet. If they can't, laying both flat along the base shows the gap.
       <div class="bd-draw" id="d6" data-quad="6.2,72,3.9" [data-name] [data-done]></div>
         A parallelogram ABCD from its plan: base AB (cm), the angle at A, side AD (cm). 1 base AB as above; 2 the angle at A;
         3 side AD: ruler from A through the mark, pencil slid to the length (millimetres, like the base): its end is D;
         4 the angle at B, 180 minus the angle at A (marked on the scale that starts at 0 on the base); 5 side BC, the same
         length as AD: its end is C; 6 join D to C: ruler with its 0 on D along to C, pencil slid to the base's length.
       State: ST['draw-'+id]. ── */
  function Draw(host) {
    var id = host.id, key = 'draw-' + id, st = ST[key] || {};
    var nm = host.getAttribute('data-name') || 'the drawing';
    function rad(d) { return d * Math.PI / 180; }
    function nrm(a) { a %= 360; return a < 0 ? a + 360 : a; }
    function dif(a, b) { var d = nrm(a - b); return d > 180 ? d - 360 : d; }
    function f(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
    function u(a) { return [Math.cos(rad(a)), -Math.sin(rad(a))]; }
    function dirP(p, q) { return nrm(Math.atan2(p[1] - q[1], q[0] - p[0]) * 180 / Math.PI); }
    var K = 48, W = 640, fb;
    function say(cl, s) { fb.className = 'bd-fb' + (cl ? ' ' + cl : ''); fb.textContent = s; }
    function cueOn(e) { $$('.cue', host).forEach(function (n) { n.classList.remove('cue'); }); if (e) e.classList.add('cue'); }
    function pt(svg, H, e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    function finish(msg) { st.done = 1; ST[key] = st; save(); host.classList.add('done'); say('ok', msg); cueOn(null); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); }

    /* ── Can it close? ── */
    if (host.getAttribute('data-sss')) {
      var L3 = host.getAttribute('data-sss').split(',').map(Number), b = L3[0], la = L3[1], lc = L3[2], can = la + lc > b && Math.abs(la - lc) < b;
      var H0 = 330, Ax = W / 2 - b * K / 2, Bx = W / 2 + b * K / 2, Yb = 270, A = [Ax, Yb], B = [Bx, Yb];
      if (st.ta == null) { st.ta = 120; st.tc = 60; }            // strip angles (from the base, measured inside)
      var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H0, class: 'bd-rsvg bd-dwsvg', role: 'application', tabindex: 0,
        'aria-label': 'A base of ' + b + ' cm with two paper strips pinned at its ends, ' + la + ' cm on the left and ' + lc + ' cm on the right. Turn each strip by dragging its tip and try to make the tips meet. Keyboard: Tab to a strip and use the arrow keys to turn it.' }, host);
      NS('path', { d: 'M' + f(A) + ' L' + f(B), stroke: '#14213D', 'stroke-width': 5, 'stroke-linecap': 'round' }, svg);
      NS('text', { x: W / 2, y: Yb + 30, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 900, fill: '#14213D', text: b + ' cm' }, svg);
      var gapG = NS('g', { 'pointer-events': 'none' }, svg);
      function strip(len, col, lab, flip) { var g = NS('g', { class: 'dstrip', tabindex: 0, role: 'slider', 'aria-label': 'The ' + lab + ' strip, ' + len + ' cm. Arrow keys turn it.' }, svg);
        NS('rect', { x: -6, y: -9, width: len * K + 12, height: 18, rx: 4, fill: col, stroke: '#5a4630', 'stroke-width': 1.5 }, g);
        NS('text', { x: len * K / 2, y: 5, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900, fill: '#14213D', transform: flip ? 'rotate(180 ' + (len * K / 2) + ' 0)' : '', text: len + ' cm' }, g);
        NS('circle', { cx: len * K, cy: 0, r: 11, fill: '#F2B705', stroke: '#14213D', 'stroke-width': 2 }, g);
        NS('circle', { cx: 0, cy: 0, r: 4, fill: '#14213D' }, g); return g; }
      var SA = strip(la, 'rgba(243,215,122,.95)', 'left'), SC = strip(lc, 'rgba(169,220,185,.95)', 'right', 1);
      fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); host.appendChild(fb);
      function tips() { var ta = [A[0] + la * K * Math.cos(rad(st.ta)), Yb - la * K * Math.sin(rad(st.ta))], tc = [B[0] - lc * K * Math.cos(rad(st.tc)), Yb - lc * K * Math.sin(rad(st.tc))]; return [ta, tc]; }
      function draw() {
        SA.setAttribute('transform', 'translate(' + f(A) + ') rotate(' + (-st.ta).toFixed(2) + ')');
        SC.setAttribute('transform', 'translate(' + f(B) + ') rotate(' + (-(180 - st.tc)).toFixed(2) + ')');
        gapG.innerHTML = ''; var T = tips();
        if (st.done && !can) { NS('path', { d: 'M' + f(T[0]) + ' L' + f(T[1]), stroke: '#b03a2e', 'stroke-width': 4, 'stroke-dasharray': '5 4' }, gapG);
          NS('text', { x: (T[0][0] + T[1][0]) / 2, y: Yb - 22, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 900, fill: '#b03a2e', text: 'gap: ' + (Math.round((b - la - lc) * 10) / 10) + ' cm' }, gapG); }
        if (st.done && can) NS('path', { d: 'M' + f(A) + ' L' + f(T[0]) + ' L' + f(B) + 'Z', fill: 'rgba(30,122,76,.12)', stroke: '#1e7a4c', 'stroke-width': 3 }, gapG);
        if (st.done) { var y0 = Math.max(0, Math.min(T[0][1], T[1][1]) - 50); svg.setAttribute('viewBox', '0 ' + y0.toFixed(0) + ' ' + W + ' ' + (H0 - 20 - y0).toFixed(0)); }
        cueOn(st.done ? null : st.ta > 0 ? SA : SC);
      }
      function check(final) {
        var T = tips(), d = Math.hypot(T[0][0] - T[1][0], T[0][1] - T[1][1]);
        if (can && d < 10) { var ang = Math.acos((la * la + b * b - lc * lc) / (2 * la * b)) * 180 / Math.PI, angc = Math.acos((lc * lc + b * b - la * la) / (2 * lc * b)) * 180 / Math.PI; st.ta = ang; st.tc = angc; draw();
          finish(host.getAttribute('data-done') || 'The tips meet: these three lengths close up into a triangle. ' + la + ' + ' + lc + ' is longer than ' + b + '.'); draw(); return; }
        if (!can && st.ta <= 1 && st.tc <= 1) { st.ta = 0; st.tc = 0; draw();
          finish(host.getAttribute('data-done') || 'Even lying flat along the base, the two strips reach only ' + la + ' + ' + lc + ' = ' + (Math.round((la + lc) * 10) / 10) + ' cm of the ' + b + ' cm base. The tips can never meet, so these lengths cannot make a triangle.'); draw(); return; }
        ST[key] = st; save(); draw();
        if (final) say('', can ? 'Keep turning the strips until their tips meet above the base.' : 'The tips don’t meet. Turn both strips all the way down, flat along the base, to see how close they can get.');
      }
      var drag = null;
      [[SA, 'a'], [SC, 'c']].forEach(function (s) {
        s[0].addEventListener('pointerdown', function (e) { if (st.done) return; e.preventDefault(); e.stopPropagation(); drag = s[1]; try { s[0].setPointerCapture(e.pointerId); } catch (x) {} });
        s[0].addEventListener('pointermove', function (e) { if (drag !== s[1]) return; var p = pt(svg, H0, e);
          if (s[1] === 'a') st.ta = Math.max(0, Math.min(180, Math.atan2(Yb - p[1], p[0] - A[0]) * 180 / Math.PI)); else st.tc = Math.max(0, Math.min(180, Math.atan2(Yb - p[1], B[0] - p[0]) * 180 / Math.PI));
          if (st.ta < 3) st.ta = 0; if (st.tc < 3) st.tc = 0; check(false); });
        s[0].addEventListener('pointerup', function () { if (drag) { drag = null; if (!st.done) check(true); } });
        s[0].addEventListener('pointercancel', function () { drag = null; });
        s[0].addEventListener('keydown', function (e) { if (st.done) return; var k = e.key, d = e.shiftKey ? 1 : 5, key2 = s[1] === 'a' ? 'ta' : 'tc';
          if (k === 'ArrowLeft' || k === 'ArrowDown') st[key2] = Math.max(0, st[key2] - d); else if (k === 'ArrowRight' || k === 'ArrowUp') st[key2] = Math.min(180, st[key2] + d); else return; e.preventDefault(); check(true); });
      });
      host._draw = { A: A, B: B, K: K, W: W, H: H0, st: st, can: can, tips: tips, set: function (a, c) { st.ta = a; st.tc = c; check(true); } };
      if (st.done) host.classList.add('done'); draw(); if (st.done) say('ok', can ? 'The tips meet: these three lengths make a triangle.' : 'These three lengths cannot make a triangle: the strips can’t reach each other.'); else say('', 'Turn each strip by dragging its gold tip. Can the two tips meet?');
      return;
    }

    /* ── the drawing board: a triangle from its base and the angle at each end (or, with data-quad, a parallelogram
         from its base, the angle at A and the side AD) ── */
    var QD = !!host.getAttribute('data-quad');
    var P = (host.getAttribute('data-quad') || host.getAttribute('data-plan') || '6,50,60').split(',').map(Number), BL = P[0], AA = P[1], AB = QD ? 180 - AA : P[2], SL = QD ? P[2] : 0;
    var TA = Math.tan(rad(AA)), TB = Math.tan(rad(AB)), hx = QD ? SL * Math.cos(rad(AA)) : BL * TB / (TA + TB), hy = QD ? SL * Math.sin(rad(AA)) : hx * TA;      // the top corner (D for a parallelogram), in cm, from A
    var TOP = 150, Yb = TOP + hy * K + 20, H = Math.round(Yb + 300), Ax = (W - (BL + (QD ? Math.max(0, hx) : 0)) * K) / 2 - 20 - (QD ? Math.min(0, hx) * K : 0), A = [Ax, Yb], B = [Ax + BL * K, Yb], C = [Ax + hx * K, Yb - hy * K];
    var D = C; if (QD) C = [B[0] + hx * K, Yb - hy * K];               // a parallelogram: D above A, C above B
    var RL = 10.5 * K, RHt = 36, HU = 2.4 * K, HV = RHt + 22, RP = 2.7 * K, TRAYY = Yb + 60;
    function home() { st.r = { x: 34, y: TRAYY + 16, th: 0 }; st.p = { x: W - 130, y: H - 24 }; st.q = { x: W - 330, y: H - 12, th: 0 }; st.on = null; }
    if (!st.r) { home(); st.ph = 0; st.len = 0; st.mk = {}; }
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-tsvg bd-dwsvg', role: 'application', tabindex: 0,
      'aria-label': nm + ': a sheet of paper with a start point A and a faint guide line, a ruler, a pencil and a protractor. ' + (QD ? 'Draw the base AB with the ruler and pencil, mark the angle at A with the protractor and draw side AD to its length through the mark, do the same at B for side BC, then join D to C. ' : 'Draw the base with the ruler and pencil, put the protractor on each end to mark the angle, then draw each side along the ruler through its mark. ') +
        'Keyboard: Tab to a tool and use the arrow keys to move it; Tab to a round handle and use the arrow keys to turn it. On the ruler’s edge the pencil’s arrow keys slide it a millimetre at a time.' }, host);
    NS('rect', { x: 0, y: 0, width: W, height: TRAYY - 4, rx: 14, fill: '#fffdf6' }, svg);
    NS('rect', { x: 0, y: TRAYY - 4, width: W, height: H - TRAYY + 4, rx: 14, fill: '#f3eee2' }, svg);
    NS('path', { d: 'M' + (Ax - 30) + ' ' + Yb + ' H' + (W - 20), stroke: '#c9d6e8', 'stroke-width': 2, 'stroke-dasharray': '6 6' }, svg);
    var inkG = NS('g', { 'pointer-events': 'none' }, svg), hiG = NS('g', { 'pointer-events': 'none' }, svg);
    var Adot = NS('circle', { cx: A[0], cy: A[1], r: 5, fill: '#14213D' }, svg); NS('text', { x: A[0] - 12, y: A[1] + 22, 'font-size': 16, 'font-weight': 900, fill: '#14213D', text: 'A' }, svg);
    var Blab = NS('text', { x: B[0] + 4, y: B[1] + 22, 'font-size': 16, 'font-weight': 900, fill: '#14213D', text: '' }, svg);
    /* the protractor: centre hole at (0,0), straight edge along local x, curved edge up */
    var Q = NS('g', { class: 'tr-prot' }, svg);
    var qbody = NS('path', { class: 'tqbody', d: 'M' + (-RP - 8) + ' 6 L' + (RP + 8) + ' 6 L' + (RP + 8) + ' 0 A' + (RP + 8) + ' ' + (RP + 8) + ' 0 0 0 ' + (-RP - 8) + ' 0 Z', fill: 'rgba(214,232,250,.8)', stroke: '#5b7fae', 'stroke-width': 2, tabindex: 0, role: 'slider', 'aria-label': 'The protractor. Arrow keys move it.' }, Q);
    for (var t = 0; t <= 180; t++) { var big = t % 10 === 0, mid = t % 5 === 0, Lk = big ? 14 : mid ? 9 : 5, c1 = [Math.cos(rad(t)) * RP, -Math.sin(rad(t)) * RP], c2 = [Math.cos(rad(t)) * (RP - Lk), -Math.sin(rad(t)) * (RP - Lk)];
      NS('path', { d: 'M' + f(c1) + ' L' + f(c2), stroke: '#2b4d7a', 'stroke-width': big ? 1.4 : .8, 'pointer-events': 'none' }, Q);
      if (big && t % 20 === 0 || t === 90 || t === 0 || t === 180) { var po = [Math.cos(rad(t)) * (RP - 26), -Math.sin(rad(t)) * (RP - 26) + 4], pi = [Math.cos(rad(t)) * (RP - 46), -Math.sin(rad(t)) * (RP - 46) + 4];
        NS('text', { x: po[0], y: po[1], 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 900, fill: '#14213D', 'pointer-events': 'none', text: t }, Q);
        NS('text', { x: pi[0], y: pi[1], 'text-anchor': 'middle', 'font-size': 10, 'font-weight': 800, fill: '#9a6a12', 'pointer-events': 'none', text: 180 - t }, Q); } }
    NS('circle', { cx: 0, cy: 0, r: 5, fill: 'none', stroke: '#b03a2e', 'stroke-width': 2, 'pointer-events': 'none' }, Q);
    NS('path', { d: 'M0 -9 V9 M-9 0 H9', stroke: '#b03a2e', 'stroke-width': 1.2, 'pointer-events': 'none' }, Q);
    var qh = NS('g', { class: 'tqhdl', tabindex: 0, role: 'slider', 'aria-label': 'The protractor handle. Arrow keys turn the protractor.' }, Q);
    NS('circle', { cx: 0, cy: -RP - 26, r: 15, fill: '#F2B705', stroke: '#14213D', 'stroke-width': 2 }, qh);
    NS('path', { d: 'M-7 ' + (-RP - 29) + ' A7 7 0 1 1 5 ' + (-RP - 22) + ' M5 ' + (-RP - 22) + ' l0 -6 M5 ' + (-RP - 22) + ' l-6 1', fill: 'none', stroke: '#14213D', 'stroke-width': 2, 'stroke-linecap': 'round', 'pointer-events': 'none' }, qh);
    /* the ruler: measuring edge along local +x from 0, body below */
    var R = NS('g', { class: 'tr-ruler' }, svg);
    var rbody = NS('path', { class: 'trbody', d: 'M-14 0 H' + (RL + 14) + ' V' + RHt + ' H-14Z', fill: 'rgba(250,236,190,.92)', stroke: '#8a6417', 'stroke-width': 2, tabindex: 0, role: 'slider', 'aria-label': 'The ruler. Arrow keys move it.' }, R);
    for (var m = 0; m <= 105; m++) { var uu = m * K / 10, bg = m % 10 === 0, md = m % 5 === 0;
      NS('path', { d: 'M' + uu.toFixed(1) + ' 0 V' + (bg ? 15 : md ? 10 : 6), stroke: '#3a2700', 'stroke-width': bg ? 1.6 : 1, 'pointer-events': 'none' }, R);
      if (bg) NS('text', { x: uu, y: 29, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 900, fill: '#3a2700', 'pointer-events': 'none', text: m / 10 }, R); }
    NS('text', { x: RL - 8, y: 29, 'text-anchor': 'end', 'font-size': 10, 'font-weight': 800, fill: '#8a6417', 'pointer-events': 'none', text: 'cm' }, R);
    var rh = NS('g', { class: 'trhdl', tabindex: 0, role: 'slider', 'aria-label': 'The ruler handle. Arrow keys turn the ruler.' }, R);
    NS('path', { d: 'M' + HU + ' ' + RHt + ' V' + (HV - 14), stroke: '#8a6417', 'stroke-width': 3, 'pointer-events': 'none' }, rh);
    NS('circle', { cx: HU, cy: HV, r: 16, fill: '#F2B705', stroke: '#14213D', 'stroke-width': 2 }, rh);
    NS('path', { d: 'M' + (HU - 8) + ' ' + (HV - 3) + ' A8 8 0 1 1 ' + (HU + 6) + ' ' + (HV + 5) + ' M' + (HU + 6) + ' ' + (HV + 5) + ' l0 -7 M' + (HU + 6) + ' ' + (HV + 5) + ' l-7 1', fill: 'none', stroke: '#14213D', 'stroke-width': 2.2, 'stroke-linecap': 'round', 'pointer-events': 'none' }, rh);
    /* the pencil: tip at (0,0), leaning up and to the right */
    var Pn = NS('g', { class: 'tr-pencil' }, svg), pbody = NS('g', { class: 'dpen', tabindex: 0, role: 'slider', 'aria-label': 'The pencil. Arrow keys move it; on the ruler’s edge they slide it along.' }, Pn), pg = NS('g', { transform: 'rotate(-50)' }, pbody);
    NS('path', { d: 'M24 -8 H118 V8 H24 Z', fill: '#F2B705', stroke: '#14213D', 'stroke-width': 2 }, pg); NS('path', { d: 'M118 -8 H134 V8 H118 Z', fill: '#e58fa0', stroke: '#14213D', 'stroke-width': 2 }, pg);
    NS('path', { d: 'M0 0 L24 -8 V8 Z', fill: '#f1d9b0', stroke: '#14213D', 'stroke-width': 2, 'stroke-linejoin': 'round' }, pg); NS('path', { d: 'M0 0 L8 -2.7 V2.7 Z', fill: '#14213D' }, pg);
    NS('rect', { x: -6, y: -40, width: 150, height: 80, fill: 'transparent' }, pg);
    fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); host.appendChild(fb);
    var V = [A, B];
    function vtx() { return st.ph < 3 ? A : QD && st.ph >= 5 ? D : B; }   // the corner the current step works at
    function vnm() { return st.ph < 3 ? 'A' : QD && st.ph >= 5 ? 'D' : 'B'; }
    function isLen() { return st.ph === 0 || QD && (st.ph === 2 || st.ph === 4 || st.ph === 5); }     // a step that stops at a length
    function wantL() { return st.ph === 0 || st.ph === 5 ? BL : SL; }
    function want() { return st.ph < 3 ? AA : 180 - AB; }              // the mark's direction from the base, measured from A's side
    function at(p, q, tol) { return Math.hypot(p.x - q[0], p.y - q[1]) < (tol || 0.5); }
    function rulerOK() {                                                // the ruler lies where this step needs it
      if (st.ph === 0) return at(st.r, A) && Math.abs(dif(st.r.th, 0)) < 0.3;
      if (st.ph === 2) return at(st.r, A) && Math.abs(dif(st.r.th, AA)) < 0.3;
      if (st.ph === 4) return at(st.r, B) && Math.abs(dif(st.r.th, 180 - AB)) < 0.3;
      if (QD && st.ph === 5) return at(st.r, D) && Math.abs(dif(st.r.th, 0)) < 0.3;
      return false;
    }
    function protOK() { return (st.ph === 1 || st.ph === 3) && at(st.q, vtx()) && Math.abs(dif(st.q.th, 0)) < 0.3; }
    function draw() {
      R.setAttribute('transform', 'translate(' + st.r.x.toFixed(1) + ' ' + st.r.y.toFixed(1) + ') rotate(' + (-st.r.th).toFixed(2) + ')');
      Q.setAttribute('transform', 'translate(' + st.q.x.toFixed(1) + ' ' + st.q.y.toFixed(1) + ') rotate(' + (-st.q.th).toFixed(2) + ')');
      Pn.setAttribute('transform', 'translate(' + st.p.x.toFixed(1) + ' ' + st.p.y.toFixed(1) + ')');
      R.style.display = Pn.style.display = Q.style.display = st.done ? 'none' : '';
      inkG.innerHTML = ''; hiG.innerHTML = '';
      var bl = st.ph === 0 ? (st.on ? st.on.t : 0) : BL * K;
      if (bl > 0) NS('path', { d: 'M' + f(A) + ' H' + (A[0] + bl).toFixed(1), stroke: '#1f3f8f', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, inkG);
      if (st.ph >= 1) { NS('circle', { cx: B[0], cy: B[1], r: 5, fill: '#14213D' }, inkG); Blab.textContent = 'B'; } else Blab.textContent = '';
      Object.keys(st.mk).forEach(function (k) { var v = k === 'A' ? A : B, a = st.mk[k], q = [v[0] + Math.cos(rad(a)) * (RP + 3), v[1] - Math.sin(rad(a)) * (RP + 3)];
        NS('path', { d: 'M' + (q[0] - 5) + ' ' + (q[1] - 5) + ' L' + (q[0] + 5) + ' ' + (q[1] + 5) + ' M' + (q[0] + 5) + ' ' + (q[1] - 5) + ' L' + (q[0] - 5) + ' ' + (q[1] + 5), stroke: '#b03a2e', 'stroke-width': 3, 'stroke-linecap': 'round' }, inkG); });
      function side(v, a, t) { var w = u(a); NS('path', { d: 'M' + f(v) + ' L' + f([v[0] + w[0] * t, v[1] + w[1] * t]), stroke: '#1f3f8f', 'stroke-width': 3.5, 'stroke-linecap': 'round' }, inkG); }
      if (st.ph >= 3) side(A, AA, QD ? SL * K : st.sa); else if (st.ph === 2 && st.on) side(A, AA, st.on.t);
      if (st.ph >= 5) side(B, 180 - AB, Math.hypot(C[0] - B[0], C[1] - B[1])); else if (st.ph === 4 && st.on) side(B, 180 - AB, st.on.t);
      if (QD) {
        if (st.ph >= 3) { NS('circle', { cx: D[0], cy: D[1], r: 5, fill: '#14213D' }, inkG); NS('text', { x: D[0] - 8, y: D[1] - 12, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 900, fill: '#14213D', text: 'D' }, inkG); }
        if (st.ph >= 5) { NS('circle', { cx: C[0], cy: C[1], r: 5, fill: '#14213D' }, inkG); NS('text', { x: C[0] + 10, y: C[1] - 12, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 900, fill: '#14213D', text: 'C' }, inkG); }
        if (st.done) side(D, 0, BL * K); else if (st.ph === 5 && st.on) side(D, 0, st.on.t);
      }
      if (st.done && QD) { NS('path', { d: 'M' + f(A) + ' L' + f(B) + ' L' + f(C) + ' L' + f(D) + 'Z', fill: 'rgba(243,215,122,.45)', stroke: '#14213D', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, inkG);
        var qa = [A[0] + Math.cos(rad(AA / 2)) * 42, A[1] - Math.sin(rad(AA / 2)) * 42 + 5], qb = [B[0] + Math.cos(rad(180 - AB / 2)) * 40, B[1] - Math.sin(rad(180 - AB / 2)) * 40 + 5];
        NS('text', { x: qa[0], y: qa[1], 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 900, fill: '#14213D', text: AA + '°' }, inkG);
        NS('text', { x: qb[0], y: qb[1], 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 900, fill: '#14213D', text: AB + '°' }, inkG);
        NS('text', { x: (A[0] + B[0]) / 2, y: Yb + 24, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 900, fill: '#14213D', text: BL + ' cm' }, inkG);
        NS('text', { x: (A[0] + D[0]) / 2 - 12, y: (A[1] + D[1]) / 2, 'text-anchor': 'end', 'font-size': 15, 'font-weight': 900, fill: '#14213D', text: SL + ' cm' }, inkG);
        NS('text', { x: (D[0] + C[0]) / 2, y: D[1] - 12, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 900, fill: '#b03a2e', text: '?' }, inkG);
        var yq = [D[1] - 40, Yb + 40]; svg.setAttribute('viewBox', '0 ' + Math.max(0, yq[0]).toFixed(0) + ' ' + W + ' ' + (yq[1] - Math.max(0, yq[0])).toFixed(0)); }
      else if (st.done) { NS('path', { d: 'M' + f(A) + ' L' + f(B) + ' L' + f(C) + 'Z', fill: 'rgba(243,215,122,.45)', stroke: '#14213D', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }, inkG);
        [[A, AA + '°', AA / 2], [B, AB + '°', 180 - AB / 2]].forEach(function (x) { var q = [x[0][0] + Math.cos(rad(x[2])) * 42, x[0][1] - Math.sin(rad(x[2])) * 42 + 5]; NS('text', { x: q[0], y: q[1], 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 900, fill: '#14213D', text: x[1] }, inkG); });
        NS('text', { x: C[0], y: C[1] + 40, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 900, fill: '#b03a2e', text: '?' }, inkG);
        NS('text', { x: (A[0] + B[0]) / 2, y: Yb + 24, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 900, fill: '#14213D', text: BL + ' cm' }, inkG);
        NS('text', { x: C[0], y: C[1] - 12, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 900, fill: '#14213D', text: 'C' }, inkG);
        var ys = [C[1] - 40, Yb + 40]; svg.setAttribute('viewBox', '0 ' + Math.max(0, ys[0]).toFixed(0) + ' ' + W + ' ' + (ys[1] - Math.max(0, ys[0])).toFixed(0)); }
      var hv = vtx();
      if (!st.done) NS('circle', { cx: hv[0], cy: hv[1], r: 18, fill: 'rgba(242,183,5,.25)', stroke: '#F2B705', 'stroke-width': 4, 'stroke-dasharray': '7 5' }, hiG);
      var cue = null;
      if (!st.done) { if (st.ph === 1 || st.ph === 3) cue = protOK() ? pbody : at(st.q, vtx()) ? qh : qbody; else cue = st.on || rulerOK() ? pbody : at(st.r, vtx()) ? rh : rbody; }
      cueOn(cue);
    }
    function status() {
      if (st.done) return; var nmv = vnm();
      if (QD && (st.ph === 2 || st.ph === 4)) { var sn = st.ph === 2 ? 'AD' : 'BC'; say('', st.on ? 'Slide the pencil along the ruler’s edge and stop at ' + SL + ' cm.' : rulerOK() ? 'Put the pencil’s tip on the ruler’s edge at ' + nmv + ' and slide it along to ' + SL + ' cm.' : at(st.r, vtx()) ? 'Turn the ruler until its edge runs from ' + nmv + ' through the red mark.' : 'Draw side ' + sn + ': drag the ruler so its 0 sits on ' + nmv + '.'); return; }
      if (QD && st.ph === 5) { say('', st.on ? 'Slide the pencil along the ruler’s edge from D to C. It should stop at ' + BL + ' cm.' : rulerOK() ? 'Put the pencil’s tip on the ruler’s edge at D and slide it along to C.' : at(st.r, D) ? 'Turn the ruler with its round handle until its edge runs from D through C.' : 'Close the shape: drag the ruler so its 0 sits on D.'); return; }
      if (st.ph === 0) say('', st.on ? 'Slide the pencil along the ruler’s edge and stop at ' + BL + ' cm.' : rulerOK() ? 'Now put the pencil’s tip on the ruler’s edge at A and slide it along to ' + BL + ' cm.' : at(st.r, A) ? 'Turn the ruler with its round handle until its edge lies along the dashed guide line.' : 'Draw the base first: drag the ruler so its 0 sits on A.');
      else if (st.ph === 1 || st.ph === 3) say('', protOK() ? 'Now drag the pencil to the curved edge of the protractor and make a mark at ' + (st.ph === 1 ? AA : AB) + '°, on the scale that starts at 0 on the base.' : at(st.q, vtx()) ? 'Turn the protractor with its round handle until its straight edge lies along the base, curved edge up.' : 'Now the angle at ' + nmv + ': drag the protractor so its centre hole sits on ' + nmv + '.');
      else say('', st.on ? 'Keep drawing along the ruler’s edge, out past where the other side will cross.' : rulerOK() ? 'Put the pencil’s tip on the ruler’s edge at ' + nmv + ' and draw along it.' : at(st.r, vtx()) ? 'Turn the ruler until its edge runs from ' + nmv + ' through the red mark.' : 'Draw the side from ' + nmv + ': drag the ruler so its 0 sits on ' + nmv + '.');
    }
    function store() { ST[key] = st; save(); }
    function clamp(t) { t.x = Math.max(8, Math.min(W - 8, t.x)); t.y = Math.max(8, Math.min(H - 8, t.y)); }
    function snapR(tol) { var v = vtx(); (QD ? [A, B, D] : [A, B]).forEach(function (q) { if (Math.hypot(st.r.x - q[0], st.r.y - q[1]) < 18) { st.r.x = q[0]; st.r.y = q[1]; } });
      var dirs = [0, 180]; Object.keys(st.mk).forEach(function (k) { dirs.push(st.mk[k]); }); dirs.forEach(function (d) { if (Math.abs(dif(st.r.th, d)) < (tol || 5)) st.r.th = d; }); }
    function moveR(x, y) { st.on = null; st.r.x = x; st.r.y = y; clamp(st.r); snapR(); store(); draw(); status(); }
    function turnR(th, kb) { st.on = null; st.r.th = nrm(th); snapR(kb ? 1 : 5); store(); draw(); status(); }
    function moveQ(x, y) { st.q.x = x; st.q.y = y; clamp(st.q); [A, B].forEach(function (q) { if (Math.hypot(st.q.x - q[0], st.q.y - q[1]) < 18) { st.q.x = q[0]; st.q.y = q[1]; } }); if (Math.abs(dif(st.q.th, 0)) < 5) st.q.th = 0; store(); draw(); status(); }
    function turnQ(th, kb) { st.q.th = nrm(th); if (Math.abs(dif(st.q.th, 0)) < (kb ? 1 : 5)) st.q.th = 0;
      store(); draw(); if (Math.abs(dif(st.q.th, 180)) < 8 && at(st.q, vtx())) say('bad', 'The curved edge points down, away from where the stone goes. Turn it the other way, curved edge up.'); else status(); }
    var MM = K / 10;
    function moveP(x, y, up) {
      var v = vtx();
      if (st.on) {          /* on the ruler's edge: slide only along it */
        var w = u(st.on.th), t = (x - v[0]) * w[0] + (y - v[1]) * w[1], max = st.ph === 0 || st.ph === 2 || QD ? RL : Math.hypot(C[0] - B[0], C[1] - B[1]);
        t = Math.max(0, Math.min(max, t)); if (isLen()) t = Math.round(t / MM) * MM;
        st.on.t = t; st.p.x = v[0] + w[0] * t; st.p.y = v[1] + w[1] * t;
        if (QD && st.ph > 0) {
          if (!up) { store(); draw(); return; }
          var mq = Math.round(t / MM), wq = Math.round(wantL() * 10), sq = st.ph === 2 ? 'AD' : st.ph === 4 ? 'BC' : 'DC';
          if (mq === wq) { st.on = null;
            if (st.ph === 5) { st.ph = 6; store(); draw(); finish(host.getAttribute('data-done') || 'DC is ' + BL + ' cm, the same as AB. The four sides close: ABCD is drawn from its plan.'); draw(); return 'next'; }
            st.ph++; home(); store(); draw(); say('ok', st.ph === 3 ? 'AD is ' + SL + ' cm. Its end is D. Now the angle at B.' : 'BC is ' + SL + ' cm. Its end is C. Now join D to C.'); return 'next'; }
          store(); draw(); if (mq > 0) say('bad', 'The line is ' + (mq / 10) + ' cm. ' + sq + ' must be ' + wantL() + ' cm: slide the pencil ' + (mq < wq ? 'farther' : 'back') + ' along the edge and let go at ' + wantL() + '.'); return;
        }
        if (st.ph === 2 && t >= Math.hypot(C[0] - A[0], C[1] - A[1]) + 14) { st.sa = t; st.on = null; st.ph = 3; home(); store(); draw(); say('ok', 'The side from A is drawn, long enough to reach the top corner. Now the angle at B.'); return 'next'; }
        if (st.ph === 4 && t >= max - 3) { st.on = null; st.ph = 5; store(); draw(); finish(host.getAttribute('data-done') || 'The two sides cross: that point is the top corner, C. The triangle is drawn from its plan.'); draw(); return 'next'; }
        if (st.ph === 0 && up) {
          var mm = Math.round(t / MM), want0 = Math.round(BL * 10);
          if (mm === want0) { st.on = null; st.ph = 1; home(); store(); draw(); say('ok', 'The base is ' + BL + ' cm. Its right end is B. Now the angle at A.'); return 'next'; }
          store(); draw(); if (mm > 0) say('bad', 'The line is ' + (mm / 10) + ' cm. The plan says ' + BL + ' cm: slide the pencil ' + (mm < want0 ? 'farther' : 'back') + ' along the edge and let go at ' + BL + '.'); return;
        }
        store(); draw(); return;
      }
      st.p.x = x; st.p.y = y; clamp(st.p);
      if ((st.ph === 1 || st.ph === 3) && protOK()) {    /* a mark on the protractor's rim */
        var d = Math.hypot(st.p.x - v[0], st.p.y - v[1]), a = Math.round(Math.atan2(v[1] - st.p.y, st.p.x - v[0]) * 180 / Math.PI);
        if (up && d > RP - 18 && d < RP + 16 && a >= 0 && a <= 180) {
          var w0 = want(), here = st.ph === 1 ? a : 180 - a, nmv = st.ph === 1 ? 'A' : 'B';
          if (a === w0) { st.mk[nmv] = a; st.ph++; home(); store(); draw(); say('ok', 'The mark is at ' + (st.ph === 2 ? AA : AB) + '°. Now lay the ruler from ' + nmv + ' through the mark and draw the side.'); return 'next'; }
          store(); draw(); say('bad', Math.abs(a - (180 - w0)) <= 1 ? 'That mark makes ' + here + '° with the base, not ' + (st.ph === 1 ? AA : AB) + '°: you read the other scale. Read the scale that starts at 0 where the base runs, under ' + nmv + '’s side.' : 'That mark makes ' + here + '° with the base. The plan says ' + (st.ph === 1 ? AA : AB) + '°.'); return;
        }
      }
      if (rulerOK() && Math.hypot(st.p.x - v[0], st.p.y - v[1]) < 20) { st.on = { th: st.r.th, t: 0 }; st.p.x = v[0]; st.p.y = v[1]; }
      else if (Math.hypot(st.p.x - v[0], st.p.y - v[1]) < 20 && (st.ph === 0 || st.ph === 2 || st.ph === 4 || QD && st.ph === 5) && up) { store(); draw(); say('bad', 'Lay the ruler first. The pencil follows the ruler’s edge, so the line comes out straight and in the right direction.'); return; }
      store(); draw(); if (up) status();
    }
    var drag = null;
    function grab(node, k) {
      node.addEventListener('pointerdown', function (e) { if (st.done) return; e.preventDefault(); e.stopPropagation(); var p = pt(svg, H, e), t = k === 'p' ? st.p : k[0] === 'r' ? st.r : st.q; drag = { k: k, dx: t.x - p[0], dy: t.y - p[1] }; try { node.setPointerCapture(e.pointerId); } catch (x) {} });
      node.addEventListener('pointermove', function (e) { if (!drag || drag.k !== k || st.done) return; var p = pt(svg, H, e);
        if (k === 'rm') moveR(p[0] + drag.dx, p[1] + drag.dy); else if (k === 'qm') moveQ(p[0] + drag.dx, p[1] + drag.dy);
        else if (k === 'p') { if (moveP(p[0] + drag.dx, p[1] + drag.dy, false) === 'next') drag = null; }
        else if (k === 'rt') turnR(Math.atan2(st.r.y - p[1], p[0] - st.r.x) * 180 / Math.PI - Math.atan2(-HV, HU) * 180 / Math.PI);
        else turnQ(Math.atan2(st.q.y - p[1], p[0] - st.q.x) * 180 / Math.PI - 90); });
      node.addEventListener('pointerup', function () { if (drag && drag.k === k) { drag = null; if (k === 'p' && !st.done) moveP(st.p.x, st.p.y, true); } });
      node.addEventListener('pointercancel', function () { drag = null; });
    }
    grab(rbody, 'rm'); grab(rh, 'rt'); grab(qbody, 'qm'); grab(qh, 'qt'); grab(pbody, 'p');
    function keys(node, fn) { node.addEventListener('keydown', function (e) { if (st.done) return; if (fn(e)) { e.preventDefault(); e.stopPropagation(); } }); }
    function mv(t, mover, e) { var s = e.shiftKey ? 1 : 8, k = e.key; if (k === 'ArrowLeft') mover(t.x - s, t.y); else if (k === 'ArrowRight') mover(t.x + s, t.y); else if (k === 'ArrowUp') mover(t.x, t.y - s); else if (k === 'ArrowDown') mover(t.x, t.y + s); else return false; return true; }
    function tn(t, turner, e) { var s = e.shiftKey ? 5 : 1, k = e.key; if (k === 'ArrowLeft' || k === 'ArrowUp') turner(t.th + s, 1); else if (k === 'ArrowRight' || k === 'ArrowDown') turner(t.th - s, 1); else return false; return true; }
    keys(rbody, function (e) { return mv(st.r, moveR, e); }); keys(rh, function (e) { return tn(st.r, turnR, e); });
    keys(qbody, function (e) { return mv(st.q, moveQ, e); }); keys(qh, function (e) { return tn(st.q, turnQ, e); });
    keys(pbody, function (e) {
      var k = e.key;
      if (st.on) { var v = vtx(), w = u(st.on.th), s = e.shiftKey ? MM * 10 : isLen() ? MM : 12, t = st.on.t + ((k === 'ArrowRight' || k === 'ArrowUp') ? s : (k === 'ArrowLeft' || k === 'ArrowDown') ? -s : NaN);
        if (k === 'Enter' || k === ' ') { moveP(st.p.x, st.p.y, true); return true; }
        if (isNaN(t)) return false; moveP(v[0] + w[0] * t, v[1] + w[1] * t, !isLen()); return true; }
      if (k === 'Enter' || k === ' ') { moveP(st.p.x, st.p.y, true); return true; }
      return mv(st.p, function (x, y) { moveP(x, y, false); }, e);
    });
    host._draw = { A: A, B: B, C: C, D: QD ? D : null, QD: QD, BL: BL, SL: SL, AA: AA, AB: AB, K: K, W: W, H: H, RP: RP, HU: HU, HV: HV, st: st, moveR: moveR, turnR: turnR, moveQ: moveQ, turnQ: turnQ, moveP: moveP, vtx: vtx, want: want, rulerOK: rulerOK, protOK: protOK };
    if (st.done) host.classList.add('done'); draw(); if (st.done) say('ok', host.getAttribute('data-done') || (QD ? 'The parallelogram is drawn from its plan.' : 'The triangle is drawn from its plan.')); else status();
  }

  /* ── the ratio rows (5.13.01, standing rule 4): marble blocks in labeled rows, one block for each thing counted.
       <div class="bd-ratio" id="R1" data-rows="Front|Side" data-n="8,17" [data-pre] [data-loop] [data-static] [data-show="6"]
            [data-unit="blocks"] [data-name] [data-done]></div>
         build (no data-pre): a pile of 10 marble blocks waits below the rows. Grab a block in the pile and drag it onto a row:
           it carries that block and every block above it (grab the bottom one to carry 10). Blocks snap onto the end of the row.
           Grab a block in a row to carry it and the blocks after it; drop it off the rows to put it back on the pile.
           A row may not go past its count (data-n); the readout shows the ratio in row order. Goal g-build.
         data-pre: the rows start full. data-loop: then a rope loop sits around the first block of the top row. Drag its knob
           along the row: it snaps to a whole number of blocks. Let go: if that group size leaves blocks over in either row, the
           loop springs back and says which row; if it fits both rows, every row is looped into equal groups and the groups are
           counted. The goal (g-loop, done) is the greatest group size that fits both rows: the simplest form. A smaller common
           size stays drawn, with a message that the group counts can still be grouped.
         data-static (+ data-show="k"): a picture only, with loops of k.
       Keyboard: Tab to a row; + or Enter adds a block from the pile, - or Backspace puts one back. Tab to the loop knob:
       Left and Right change the group size, Enter lets go. State ST['ra-'+id] = { c: [counts], k: loop size, done }. ── */
  function Ratio(host) {
    if (host.hasAttribute('data-copy')) return RCopy(host);
    if (host.hasAttribute('data-deal')) return RDeal(host);
    if (host.hasAttribute('data-cover')) return RCover(host);
    var id = host.id, key = 'ra-' + id, st = ST[key] || {};
    var ROWS = (host.getAttribute('data-rows') || 'A|B').split('|'), N = (host.getAttribute('data-n') || '3,5').split(',').map(Number), R = ROWS.length;
    var PRE = host.hasAttribute('data-pre'), LOOP = host.hasAttribute('data-loop'), STAT = host.hasAttribute('data-static'), SHOW = +(host.getAttribute('data-show') || 0);
    var unit = host.getAttribute('data-unit') || 'blocks', nm = host.getAttribute('data-name') || 'Rows of marble blocks';
    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    var G = N.reduce(function (a, b) { return gcd(a, b); }), KMAX = Math.min.apply(null, N);
    if (!st.c) st.c = PRE || STAT ? N.slice() : N.map(function () { return 0; });
    if (!st.k) st.k = 1;
    var BUILD = !PRE && !STAT, PILE = 10;
    var W = 680, LX = 150, AX = 160, AW = 500, RH = 72, TOP = 26, BH = 40;
    var bw = Math.min(30, AW / Math.max.apply(null, N)), gap = bw > 12 ? 2 : bw > 6 ? 1 : .6;
    var PY = TOP + R * RH + 30, H = BUILD ? PY + 260 : TOP + R * RH + 10;
    var PX = 40, PBW = 54, PBH = 20;                                          // the pile: a stack of blocks at the bottom left
    function ry(i) { return TOP + i * RH; }
    function bx(j) { return AX + j * bw; }
    var COL = [['#efeae0', '#8a8170'], ['#e3c597', '#8a6a3a'], ['#c9d6e3', '#4f6a86']];
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-rasvg', role: STAT ? 'img' : 'application', tabindex: STAT ? -1 : 0,
      'aria-label': nm + '. ' + ROWS.map(function (r, i) { return r + ': ' + (STAT || PRE ? N[i] + ' ' + unit : 'empty'); }).join('; ') + '.' +
        (BUILD ? ' A pile of marble blocks waits below the rows. Drag blocks from the pile onto each row; grab low in the pile to carry more at once. Keyboard: Tab to a row, press + to add a block, - to take one back.' : '') +
        (LOOP ? ' A rope loop sits around the first block of the top row. Drag its knob along the row to loop equal groups, and let go. Keyboard: Tab to the knob, Left and Right arrows change the group size, Enter lets go.' : '') }, host);
    if (STAT) svg.removeAttribute('tabindex');
    var rd = el('p', 'bd-rread'); host.appendChild(rd);
    var fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); if (!STAT) host.appendChild(fb);
    function say(cl, s) { fb.className = 'bd-fb' + (cl ? ' ' + cl : ''); fb.textContent = s; }
    var gB = NS('g', {}, svg), gL = NS('g', {}, svg), gP = NS('g', {}, svg), gF = NS('g', { 'pointer-events': 'none' }, svg);
    function block(g, x, y, w, i, extra) {
      var c = COL[i % COL.length], r = NS('g', extra || {}, g);
      NS('rect', { x: x + gap / 2, y: y, width: Math.max(1, w - gap), height: BH, rx: Math.min(4, w / 4), fill: c[0], stroke: c[1], 'stroke-width': w > 10 ? 1.6 : .8 }, r);
      if (w > 14) NS('path', { d: 'M' + (x + w * .25) + ' ' + (y + BH * .35) + ' q' + (w * .25) + ' -3 ' + (w * .5) + ' 0', fill: 'none', stroke: c[1], 'stroke-width': .8, opacity: .45 }, r);
      return r;
    }
    function built() { return st.c.every(function (x, i) { return x === N[i]; }); }
    function phase() { if (st.done) return 'done'; if (BUILD && !built()) return 'build'; if (LOOP) return 'loop'; return 'done'; }
    function k() { return st.k; }
    function fits(kk) { return N.every(function (n) { return n % kk === 0; }); }
    var live = null;                                                             // loop size while dragging
    function draw() {
      gB.innerHTML = ''; gL.innerHTML = ''; gP.innerHTML = '';
      H = BUILD && phase() === 'build' ? PY + 260 : TOP + R * RH + 10; svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); if (host._ra) host._ra.H = H;
      for (var i = 0; i < R; i++) {
        var y = ry(i), full = st.c[i] === N[i] && BUILD;
        var rg = NS('g', { class: 'rarow', 'data-i': i, tabindex: BUILD && !st.done ? 0 : -1, role: BUILD ? 'button' : 'presentation', 'aria-label': ROWS[i] + ': ' + st.c[i] + ' ' + unit + '.' + (BUILD && !st.done ? ' Press + to add a block from the pile, - to put one back.' : '') }, gB);
        NS('rect', { x: 8, y: y - 8, width: W - 16, height: BH + 16, rx: 10, fill: 'transparent', class: 'raband' }, rg);
        NS('text', { x: LX - 6, y: y + 18, 'text-anchor': 'end', 'font-size': 17, 'font-weight': 900, fill: '#14213D', text: ROWS[i] }, rg);
        NS('text', { x: LX - 6, y: y + 38, 'text-anchor': 'end', 'font-size': 15, 'font-weight': 900, fill: full ? '#1e7a4c' : '#6b4700', text: st.c[i] + (full ? ' ✓' : '') }, rg);
        NS('path', { d: 'M' + (AX - 4) + ' ' + (y + BH + 3) + ' H' + (AX + AW + 4), stroke: '#c9b48a', 'stroke-width': 3, 'stroke-linecap': 'round' }, rg);
        if (BUILD && st.c[i] < N[i] && !st.done) NS('rect', { x: bx(st.c[i]) + gap / 2, y: y, width: Math.max(1, bw - gap), height: BH, rx: 3, fill: 'none', stroke: '#b9a77f', 'stroke-width': 1.4, 'stroke-dasharray': '4 3', class: 'raslot' }, rg);
        for (var j = 0; j < st.c[i]; j++) block(rg, bx(j), y, bw, i, { class: 'rablk', 'data-i': i, 'data-j': j });
      }
      // loops
      if (STAT && SHOW || LOOP && phase() !== 'build') {
        var kk = STAT ? SHOW : st.done ? st.k : (live || st.k), all = STAT || st.done || (!live && st.k > 1 && fits(st.k));
        if (all && kk > 1) { for (var r = 0; r < R; r++) for (var q = 0; q * kk < N[r]; q++) if (STAT || st.done || r || q) rope(gL, r, q * kk, kk, false);
          for (var r2 = 0; r2 < R; r2++) NS('text', { x: AX + AW + 8, y: ry(r2) - 12, 'text-anchor': 'end', 'font-size': 14, 'font-weight': 900, fill: '#7a4b1b', text: N[r2] / kk + ' group' + (N[r2] / kk === 1 ? '' : 's') + ' of ' + kk }, gL); }
        if (!STAT && !st.done) rope(gL, 0, 0, kk || 1, true);
      }
      if (BUILD && !st.done) pile();
      read(); cue();
    }
    function rope(g, r, j0, kk, knob) {
      var x0 = bx(j0) - 3, x1 = bx(j0 + kk) + 3, y = ry(r) - 6;
      NS('rect', { x: x0, y: y, width: x1 - x0, height: BH + 12, rx: 12, fill: 'none', stroke: '#7a4b1b', 'stroke-width': 3.2, 'stroke-dasharray': knob ? '' : '7 3', class: 'rarope' }, g);
      if (knob) {
        var kg = NS('g', { class: 'raknob', tabindex: st.done ? -1 : 0, role: 'slider', 'aria-label': 'Rope loop around ' + kk + ' block' + (kk === 1 ? '' : 's') + '. Drag the knob along the row, or use the Left and Right arrows, then let go or press Enter.',
          'aria-valuemin': 1, 'aria-valuemax': KMAX, 'aria-valuenow': kk }, g);
        NS('circle', { cx: x1, cy: y + (BH + 12) / 2, r: 22, fill: 'transparent' }, kg);
        NS('circle', { cx: x1, cy: y + (BH + 12) / 2, r: 10, fill: '#c9954a', stroke: '#5a3a12', 'stroke-width': 2.4 }, kg);
        NS('text', { x: (x0 + x1) / 2, y: y - 6, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 900, fill: '#7a4b1b', text: 'loop of ' + kk }, g);
      }
    }
    function pile() {
      var g = NS('g', { class: 'rapile' }, gP);
      NS('text', { x: PX + PBW / 2, y: PY + 232, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 900, fill: '#6b4700', text: 'the pile' }, g);
      NS('ellipse', { cx: PX + PBW / 2, cy: PY + 214, rx: 46, ry: 7, fill: '#e9dcc0', stroke: '#b9a77f', 'stroke-width': 2 }, g);
      for (var p = 0; p < PILE; p++) { var y = PY + 212 - (p + 1) * PBH, b = NS('g', { class: 'rapb', 'data-p': p }, g);
        NS('rect', { x: PX, y: y + 1, width: PBW, height: PBH - 2, rx: 3, fill: '#efeae0', stroke: '#8a8170', 'stroke-width': 1.4 }, b); }
      NS('text', { x: PX + PBW + 22, y: PY + 110, 'font-size': 14, 'font-weight': 800, fill: '#6b4700', text: 'Grab low to carry more.' }, g);
    }
    function ratio(a) { return a.join(' : '); }
    function read() {
      var ph = phase(), t = '<b>' + ROWS.join(' : ') + '</b> = ' + ratio(st.c);
      if (STAT && SHOW) t += ' &#8594; groups of ' + SHOW + ': <b>' + ratio(N.map(function (n) { return n / SHOW; })) + '</b>';
      else if ((ph === 'done' || ph === 'loop') && LOOP && st.k > 1 && fits(st.k)) t += ' &#8594; groups of ' + st.k + ': <b>' + ratio(N.map(function (n) { return n / st.k; })) + '</b>';
      rd.innerHTML = t;
    }
    function cueOn(e) { $$('.cue', host).forEach(function (n) { n.classList.remove('cue'); }); if (e) e.classList.add('cue'); }
    function cue() {
      var ph = phase();
      if (ph === 'build') { cueOn($('.rapb[data-p="0"]', svg)); return; }
      if (ph === 'loop') { cueOn($('.raknob', svg)); return; }
      cueOn(null);
    }
    var TODO = { build: 'Drag marble blocks from the pile onto each row, one block for each thing you count. Grab low in the pile to carry more blocks at once.',
      loop: 'Drag the knob of the rope loop along the top row to loop a group of blocks. Let go when you think that size makes equal groups in every row.' };
    function status() { var ph = phase(); if (TODO[ph]) say('', TODO[ph]); }
    function goal(g) { host.classList.add('g-' + g); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); }
    function finish(msg) { st.done = 1; ST[key] = st; save(); host.classList.add('done'); draw(); say('ok', msg + (host.getAttribute('data-done') ? ' ' + host.getAttribute('data-done') : '')); goal('loop'); }
    function afterBuild() {
      if (!built()) return false;
      host.classList.add('g-build');
      var m = 'Every row is built: ' + ROWS.join(' : ') + ' = ' + ratio(st.c) + '.';
      if (!LOOP) { st.done = 1; ST[key] = st; save(); host.classList.add('done'); draw(); say('ok', m + (host.getAttribute('data-done') ? ' ' + host.getAttribute('data-done') : '')); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); return true; }
      draw(); say('ok', m + ' ' + TODO.loop); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); return true;
    }
    function add(i, n) {                                                       // n blocks from the pile onto row i
      if (st.done || phase() !== 'build') return false;
      if (st.c[i] + n > N[i]) { say('bad', 'That would put ' + (st.c[i] + n) + ' ' + unit + ' in the ' + ROWS[i] + ' row, more than it needs. Carry fewer, or drag some back to the pile. Count again.'); draw(); return false; }
      st.c[i] += n; ST[key] = st; save(); draw();
      if (!afterBuild()) say('', st.c[i] === N[i] ? 'The ' + ROWS[i] + ' row is full: ' + N[i] + ' ' + unit + '. ' + (R > 2 ? 'Now another row.' : R > 1 ? 'Now the other row.' : '') : 'The ' + ROWS[i] + ' row has ' + st.c[i] + '. Keep going.');
      return true;
    }
    function rem(i, n) { if (st.done || phase() !== 'build') return false; n = Math.min(n, st.c[i]); if (n <= 0) return false; st.c[i] -= n; ST[key] = st; save(); draw(); say('', n + ' back on the pile. The ' + ROWS[i] + ' row has ' + st.c[i] + '.'); return true; }
    function move(i, t, n) { if (st.done || phase() !== 'build') return false; if (st.c[t] + n > N[t]) { say('bad', 'That would put ' + (st.c[t] + n) + ' ' + unit + ' in the ' + ROWS[t] + ' row, more than it needs.'); draw(); return false; }
      st.c[i] -= n; st.c[t] += n; ST[key] = st; save(); draw(); if (!afterBuild()) status(); return true; }
    function loop(kk) {                                                        // let go of the loop at size kk
      if (st.done || phase() !== 'loop') return false; live = null;
      kk = Math.max(1, Math.min(KMAX, Math.round(kk)));
      if (kk === 1) { st.k = 1; ST[key] = st; save(); draw(); say('bad', 'A loop around 1 block does not group anything: every number can be cut into groups of 1. Stretch the loop over more blocks.'); return false; }
      var bad = []; N.forEach(function (n, i) { if (n % kk) bad.push(i); });
      if (bad.length) { var b = bad[0], q = Math.floor(N[b] / kk), r = N[b] % kk;
        st.k = 1; ST[key] = st; save(); draw();
        say('bad', 'Groups of ' + kk + ' do not come out even: the ' + ROWS[b] + ' row has ' + N[b] + ' = ' + q + ' group' + (q === 1 ? '' : 's') + ' of ' + kk + ' with ' + r + ' left over. The loops must fit every row exactly, so try another size.'); return false; }
      st.k = kk; ST[key] = st; save();
      var gs = N.map(function (n) { return n / kk; });
      if (kk === G) { finish('Groups of ' + kk + ' fit every row exactly: ' + ratio(gs) + '. No bigger loop fits both rows, so ' + ratio(N) + ' = ' + ratio(gs) + ' in simplest form.'); return true; }
      draw(); say('bad', 'Groups of ' + kk + ' fit every row: ' + ratio(gs) + '. But ' + gs.join(' and ') + ' can still both be cut into equal groups, so this is not the simplest form yet. Stretch the loop over more blocks.');
      host.classList.add('g-even'); return false;
    }
    /* ── pointer ── */
    function pt(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    function rowAt(p) { for (var i = 0; i < R; i++) if (p[1] > ry(i) - 14 && p[1] < ry(i) + BH + 14 && p[0] > 8) return i; return null; }
    var drag = null;
    function fly(p) { gF.innerHTML = ''; if (!drag || drag.kind === 'knob') return;
      var w = Math.max(bw, 16); for (var q = 0; q < Math.min(drag.n, 10); q++) block(gF, p[0] - w / 2 + q * 3, p[1] - BH / 2 - q * 3, w, drag.from === 'P' ? 0 : drag.from);
      NS('text', { x: p[0] + w / 2 + 34, y: p[1] - 18, 'font-size': 16, 'font-weight': 900, fill: '#6b4700', text: '× ' + drag.n }, gF); }
    svg.addEventListener('pointerdown', function (e) {
      if (STAT || st.done) return; var p = pt(e), ph = phase();
      var kn = e.target.closest('.raknob'), pb = e.target.closest('.rapb'), rb = e.target.closest('.rablk');
      if (ph === 'loop' && kn) { drag = { kind: 'knob' }; }
      else if (ph === 'build' && pb) { var pp = +pb.getAttribute('data-p'); drag = { kind: 'blk', from: 'P', n: PILE - pp }; }
      else if (ph === 'build' && rb) { var i = +rb.getAttribute('data-i'), j = +rb.getAttribute('data-j'); drag = { kind: 'blk', from: i, n: st.c[i] - j }; }
      else return;
      e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {} host.classList.add('held'); drag.p = p; fly(p);
    });
    svg.addEventListener('pointermove', function (e) { if (!drag) return; var p = pt(e); drag.p = p;
      if (drag.kind === 'knob') { var kk = Math.max(1, Math.min(KMAX, Math.round((p[0] - AX) / bw))); if (kk !== live) { live = kk; draw(); } }
      else fly(p); });
    function end() { if (!drag) return; var d = drag; drag = null; gF.innerHTML = ''; host.classList.remove('held');
      if (d.kind === 'knob') { loop(live || st.k); return; }
      var t = rowAt(d.p);
      if (d.from === 'P') { if (t !== null) add(t, d.n); else draw(); }
      else if (t === null) rem(d.from, d.n);
      else if (t !== d.from) move(d.from, t, d.n); else draw(); }
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    /* ── keyboard ── */
    svg.addEventListener('keydown', function (e) {
      if (STAT || st.done) return; var ph = phase(), rg = e.target.closest && e.target.closest('.rarow'), kn = e.target.closest && e.target.closest('.raknob');
      if (ph === 'build' && rg) { var i = +rg.getAttribute('data-i');
        if (e.key === '+' || e.key === '=' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); add(i, 1); }
        else if (e.key === '-' || e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); rem(i, 1); }
        else return; var f = $('.rarow[data-i="' + i + '"]', svg); if (f) f.focus(); return; }
      if (ph === 'loop' && (kn || e.target === svg)) {
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); live = Math.min(KMAX, (live || st.k) + 1); draw(); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); live = Math.max(1, (live || st.k) - 1); draw(); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); loop(live || st.k); }
        else return; var f2 = $('.raknob', svg); if (f2 && !st.done) f2.focus(); }
    });
    host._ra = { st: st, N: N, G: G, add: add, rem: rem, move: move, loop: loop, phase: phase, bx: bx, ry: ry, bw: bw, W: W, H: H, AX: AX, PX: PX, PY: PY, PBH: PBH, PBW: PBW, BH: BH };
    draw();
    if (STAT) return;
    if (st.done) { host.classList.add('done', 'g-build', 'g-loop'); say('ok', host.getAttribute('data-done') || 'Done.'); }
    else { if (built() && BUILD) host.classList.add('g-build'); status(); }
  }

  /* ── copy the group (5.13.02, standing rule 4): equivalent ratios as copies of one group of blocks.
       <div class="bd-ratio" id="Q1" data-rows="Front|Side" data-n="4,9" data-copy="8" [data-name] [data-done] [data-unit]></div>
       The ratio is one framed group (a row of A blocks, a row of B blocks on one line). Pull the tab under the stack down:
       copies of the whole group come out one under another, as many as you pull; push it back up to put copies away.
       Every line shows its running totals, so the stack is a ratio table (×1, ×2, ×3 …). data-copy="k": done at k copies
       (too many → it says by how much, and you push back up). data-copy alone: free. data-static + data-show="1,2,3,11":
       a picture of those lines (a ⋮ line stands for the skipped ones). Keyboard: Tab to the tab, Down / + adds a copy,
       Up / − puts one away. State ST['rc-'+id] = { k, done }. ── */
  function RCopy(host) {
    var id = host.id, key = 'rc-' + id, st = ST[key] || {};
    var ROWS = (host.getAttribute('data-rows') || 'A|B').split('|'), N = (host.getAttribute('data-n') || '2,3').split(',').map(Number);
    var STAT = host.hasAttribute('data-static'), TGT = +(host.getAttribute('data-copy') || 0), nm = host.getAttribute('data-name') || 'Copies of a group of blocks';
    var SHOW = STAT ? (host.getAttribute('data-show') || '1').split(',').map(Number) : null, TN = N.length, FRZ = host.hasAttribute('data-frozen') ? +host.getAttribute('data-frozen') : -1;   // FRZ: a term left uncopied (a slip picture)
    var SUM = N.reduce(function (a, b) { return a + b; }, 0);
    if (!st.k) st.k = 1;
    var CAP = STAT ? 0 : TGT ? TGT + 3 : 20;
    var TN0 = N.length, CMP = TN0 > 2 && (host.clientWidth || (host.closest('.bd-card') || {}).clientWidth || document.documentElement.clientWidth || 680) < 520;   // three terms on a phone: a narrower drawing
    var W = CMP ? 430 : 680, X0 = CMP ? 34 : 70, AW = CMP ? 270 : 400, LH = 32, BH = 24, TOP = 56, TX = CMP ? 368 : 590;
    var bw = Math.min(22, (AW - 16 * (TN - 1)) / SUM), gapAB = 16;
    function xs(t) { var x = X0; for (var u = 0; u < t; u++) x += N[u] * bw + gapAB; return x; }
    var GW = SUM * bw + gapAB * (TN - 1);
    function tot(m) { return N.map(function (n, t) { return t === FRZ && m > 1 ? n : n * m; }); }
    var lines = STAT ? SHOW.length + (SHOW.some(function (v, i) { return i && v !== SHOW[i - 1] + 1; }) ? 1 : 0) : CAP;
    var H = TOP + lines * LH + (STAT ? 14 : 64);
    var COL = TN > 2 ? [['#3f5f9a', '#24396a'], ['#c8664a', '#7d3a24'], ['#d8a547', '#86601a']] : [['#efeae0', '#8a8170'], ['#e3c597', '#8a6a3a']];
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-rasvg bd-rcsvg', role: STAT ? 'img' : 'application',
      'aria-label': nm + '. One group: ' + N.map(function (n, t) { return n + ' ' + ROWS[t]; }).join(TN > 2 ? ', ' : ' and ') + '.' + (STAT ? '' : ' Pull the tab under the group down to make copies of the whole group; each line shows the running totals. Keyboard: Tab to the tab, Down arrow adds a copy, Up arrow puts one away.') }, host);
    var rd = el('p', 'bd-rread'); host.appendChild(rd);
    var fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); if (!STAT) host.appendChild(fb);
    function say(cl, s) { fb.className = 'bd-fb' + (cl ? ' ' + cl : ''); fb.textContent = s; }
    var g = NS('g', {}, svg), gT = NS('g', {}, svg);
    function blk(x, y, i) { NS('rect', { x: x + 1, y: y, width: Math.max(1, bw - 2), height: BH, rx: 3, fill: COL[i][0], stroke: COL[i][1], 'stroke-width': 1.4 }, g); }
    function line(row, mult, y, first) {
      NS('rect', { x: X0 - 6, y: y - 4, width: GW + 12, height: BH + 8, rx: 7, fill: first ? 'rgba(242,183,5,.12)' : 'none', stroke: '#7a4b1b', 'stroke-width': first ? 2.6 : 1.4, 'stroke-dasharray': first ? '' : '5 3' }, g);
      for (var t = 0; t < TN; t++) if (!(t === FRZ && mult > 1)) for (var a = 0; a < N[t]; a++) blk(xs(t) + a * bw, y, t);
      NS('text', { x: X0 - 14, y: y + 18, 'text-anchor': 'end', 'font-size': 15, 'font-weight': 900, fill: '#6b4700', text: '×' + mult }, g);
      if (TN > 2) { NS('text', { x: TX, y: y + 18, 'text-anchor': 'middle', 'font-size': CMP ? 16 : 17, 'font-weight': 900, fill: '#14213D', text: tot(mult).join(' : ') }, g); return; }
      NS('text', { x: 560, y: y + 18, 'text-anchor': 'end', 'font-size': 17, 'font-weight': 900, fill: '#14213D', text: N[0] * mult }, g);
      NS('text', { x: 580, y: y + 18, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 900, fill: '#7a4b1b', text: ':' }, g);
      NS('text', { x: 600, y: y + 18, 'text-anchor': 'start', 'font-size': 17, 'font-weight': 900, fill: '#14213D', text: N[1] * mult }, g);
    }
    var live = null;
    function draw() {
      g.innerHTML = ''; gT.innerHTML = '';
      for (var t = 0; t < TN; t++) NS('text', { x: xs(t) + N[t] * bw / 2, y: 30, 'text-anchor': 'middle', 'font-size': TN > 2 ? 14 : 15, 'font-weight': 900, fill: '#14213D', text: ROWS[t] }, g);
      if (!CMP) NS('text', { x: TN > 2 ? TX : 580, y: 30, 'text-anchor': 'middle', 'font-size': TN > 2 ? 13 : 15, 'font-weight': 900, fill: '#14213D', text: ROWS.join(' : ') }, g);
      NS('path', { d: TN > 2 ? 'M' + (TX - 72) + ' 40 H' + (TX + 72) : 'M520 40 H660', stroke: '#c9b48a', 'stroke-width': 2 }, g);
      if (STAT) { var y = TOP, prev = 0; SHOW.forEach(function (m) { if (prev && m !== prev + 1) { NS('text', { x: X0 + 60, y: y + 18, 'font-size': 20, 'font-weight': 900, fill: '#7a4b1b', text: '⋮' }, g); NS('text', { x: TN > 2 ? TX : 580, y: y + 18, 'text-anchor': 'middle', 'font-size': 20, 'font-weight': 900, fill: '#7a4b1b', text: '⋮' }, g); y += LH; } line(0, m, y, m === 1); y += LH; prev = m; }); read(); return; }
      var k = live || st.k;
      for (var m = 1; m <= k; m++) line(0, m, TOP + (m - 1) * LH, m === 1);
      // the pull tab under the stack
      var ty = TOP + k * LH + 2, tg = NS('g', { class: 'rctab', tabindex: st.done ? -1 : 0, role: 'slider', 'aria-label': 'Pull tab: ' + k + ' cop' + (k === 1 ? 'y' : 'ies') + ' of the group. Drag down for more copies, up to put some away. Keyboard: Down and Up arrows.', 'aria-valuemin': 1, 'aria-valuemax': CAP, 'aria-valuenow': k }, gT);
      NS('rect', { x: X0 - 6, y: ty - 6, width: GW + 12, height: 36, fill: 'transparent' }, tg);
      NS('rect', { x: X0 + GW / 2 - 46, y: ty, width: 92, height: 22, rx: 11, fill: '#c9954a', stroke: '#5a3a12', 'stroke-width': 2 }, tg);
      NS('text', { x: X0 + GW / 2, y: ty + 16, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 900, fill: '#fff', text: st.done ? 'done' : 'pull ▼▲' }, tg);
      read(); cue();
    }
    function read() { var k = STAT ? SHOW[SHOW.length - 1] : (live || st.k); rd.innerHTML = '×' + k + ': <b>' + ROWS.join(' : ') + '</b> = ' + tot(k).join(' : '); }
    function cue() { $$('.cue', host).forEach(function (n) { n.classList.remove('cue'); }); var t = $('.rctab', svg); if (t && !st.done) t.classList.add('cue'); }
    var TODO = 'Pull the tab under the group down to make copies of the whole group. Each line adds one more group: watch both totals grow together.';
    function setK(k, end) {
      if (st.done) return; k = Math.max(1, Math.min(CAP, Math.round(k)));
      if (!end) { if (k !== live) { live = k; draw(); } return; }
      live = null; st.k = k; ST[key] = st; save(); draw();
      if (TGT && k === TGT) { st.done = 1; ST[key] = st; save(); host.classList.add('done'); draw();
        say('ok', TGT + ' copies of the group: ' + ROWS.join(' : ') + ' = ' + tot(TGT).join(' : ') + '. ' + (TN > 2 ? 'All three numbers' : 'Both numbers') + ' were multiplied by ' + TGT + ', so it is the same comparison as ' + N.join(' : ') + '.' + (host.getAttribute('data-done') ? ' ' + host.getAttribute('data-done') : ''));
        host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); return; }
      if (TGT && k > TGT) { say('bad', k + ' copies give ' + N[0] * k + ' ' + ROWS[0].toLowerCase() + ', too many. Push the tab back up ' + (k - TGT) + ' line' + (k - TGT === 1 ? '' : 's') + '.'); return; }
      say('', '×' + k + ': ' + tot(k).join(' : ') + '. ' + (TGT ? 'Keep pulling.' : 'Pull more, or push back up.'));
    }
    function pt(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    var drag = null;
    if (!STAT) {
      svg.addEventListener('pointerdown', function (e) { if (st.done || !e.target.closest('.rctab')) return; e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {} drag = 1; host.classList.add('held'); });
      svg.addEventListener('pointermove', function (e) { if (!drag) return; var p = pt(e); setK((p[1] - TOP) / LH, false); });
      var end = function () { if (!drag) return; drag = null; host.classList.remove('held'); setK(live || st.k, true); };
      svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
      svg.addEventListener('keydown', function (e) { if (st.done || !(e.target.closest && e.target.closest('.rctab'))) return;
        if (e.key === 'ArrowDown' || e.key === '+' || e.key === '=') { e.preventDefault(); setK(st.k + 1, true); }
        else if (e.key === 'ArrowUp' || e.key === '-') { e.preventDefault(); setK(st.k - 1, true); } else return;
        var f = $('.rctab', svg); if (f) f.focus(); });
    }
    host._rc = { st: st, N: N, TGT: TGT, setK: setK, W: W, get H() { return H; }, TOP: TOP, LH: LH };
    draw();
    if (STAT) return;
    if (st.done) { host.classList.add('done'); say('ok', host.getAttribute('data-done') || 'Done.'); } else say('', TODO);
  }

  /* ── deal (5.13.03, standing rule 4): find one unit by dealing the known amount into the boxes of its row.
       <div class="bd-ratio" id="D1" data-rows="Drum wagons|Wall wagons" data-n="7,11" data-deal="56" data-known="0"
            [data-unit="wagons"] [data-total] [data-wrong="message"] [data-name] [data-done]></div>
       Each row is a line of equal boxes (one box = 1 unit of the ratio). The known amount (data-deal) waits in a tray of
       counters, rows of 10. Grab a counter in the tray: you carry it and every counter after it (grab the first to carry
       them all). Drop the handful on a row: the counters are dealt one per box in turn, like dealing cards. Only the known
       row (data-known) takes them; dropping on another row says whose counters these are (data-wrong). When the tray is
       empty every box of the known row holds the same number: 1 unit. Then every box of the other row shows that value too.
       The readout names 1 unit and the multiplication for the other row (the product is the student's to find).
       data-total: a bracket around both rows marks the total (both rows together).
       data-static (+ data-into="i"): a picture of data-deal already dealt into row i, the other row showing the same value.
       data-read: the readout line under a picture (e.g. a character's wrong deal), in place of the computed one.
       Keyboard: Tab to a row; Enter, + or Space deals one round (one counter per box). State ST['rd-'+id] = { t, done }.
       The total bracket (5.13.05): data-known="all" means data-deal is the TOTAL of every row. A folded wooden bracket hangs
       beside the top row: drag its knob down until it spans every row and it snaps on, labeled "total = T". Let go short and it
       folds back, saying which rows it left out (the total belongs to all of them). Counters dropped before the bracket is on are
       sent back ("bracket the total first"). Once it is on, a drop on any row deals one per box across ALL the boxes in turn
       (a + b + c boxes); when the tray is empty every box holds 1 unit. Keyboard: Enter on the bracket stretches it; Enter on a
       row deals one round (one counter per box, every row). data-static + data-into="all": the finished picture. State adds b. ── */
  function RDeal(host) {
    var id = host.id, key = 'rd-' + id, st = ST[key] || {};
    var ROWS = (host.getAttribute('data-rows') || 'A|B').split('|'), N = (host.getAttribute('data-n') || '2,3').split(',').map(Number), R = ROWS.length;
    var T = +(host.getAttribute('data-deal') || 0), STAT = host.hasAttribute('data-static');
    var KA = host.getAttribute(STAT ? 'data-into' : 'data-known'), ALL = KA === 'all', KN = ALL ? 0 : +(KA || 0), TOT = ALL || host.hasAttribute('data-total');
    var unit = host.getAttribute('data-unit') || 'counters', nm = host.getAttribute('data-name') || 'Dealing into equal boxes';
    if (STAT) { st = { t: T, done: 1, b: 1 }; }
    if (!st.t) st.t = 0;
    var CMP = (host.clientWidth || (host.closest('.bd-card') || {}).clientWidth || document.documentElement.clientWidth || 680) < 520;                                 // phones: names above the rows, a narrower drawing
    var W = CMP ? 420 : 680, LX = 150, AX = CMP ? 10 : 160, AW = CMP ? (TOT ? 372 : 400) : (TOT ? 466 : 500), RH = CMP ? 124 : 104, TOP = CMP ? 44 : 30, BH = 80;
    var bw = Math.min(58, AW / Math.max.apply(null, N)), bg = bw > 30 ? 4 : 2;
    var DS = CMP ? 21 : 22, PY0 = TOP + R * RH + (CMP ? 30 : 8), PX0 = CMP ? 26 : 196;
    var COL = R > 2 ? [['#dfe8f5', '#3f5f9a'], ['#f6ddd5', '#b0533a'], ['#f7ebcf', '#a87418']] : [['#f4e7c9', '#8a6a3a'], ['#dfe8f1', '#4f6a86'], ['#e9f1e2', '#4f7a3f']];   // three rows: the paint colors (5.13.04)
    function ry(i) { return TOP + i * RH; }
    function bx(j) { return AX + j * bw; }
    function left() { return T - st.t; }
    function others() { var k = []; for (var q = 0; q < R; q++) if (q !== KN) k.push(q); return k; }
    var P = N.reduce(function (a, b) { return a + b; }, 0);                     // all the boxes (bracket mode)
    var ALLR = R > 2 ? 'all ' + (['', '', 'two', 'three', 'four', 'five'][R] || R) + ' rows' : 'both rows';
    function val() { return T / (ALL ? P : N[KN]); }
    function inBox(j) { var n = N[KN]; return Math.floor(st.t / n) + (j < st.t % n ? 1 : 0); }
    function gi(i, j) { var k = j; for (var q = 0; q < i; q++) k += N[q]; return k; }   // a box's place in the dealing order
    function inAll(i, j) { var k = gi(i, j); return Math.floor(st.t / P) + (k < st.t % P ? 1 : 0); }
    function trayLines() { return Math.max(1, Math.ceil(left() / 10)); }
    function H() { return st.done || STAT ? TOP + R * RH - (CMP ? 20 : 0) : PY0 + trayLines() * DS + (CMP ? 70 : 52); }
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H(), class: 'bd-rsvg bd-rasvg bd-rdsvg', role: STAT ? 'img' : 'application',
      'aria-label': nm + '. ' + ROWS.map(function (r, i) { return r + ': ' + N[i] + ' equal boxes'; }).join('; ') + '. ' +
        (ALL ? (STAT ? 'The total, ' + T + ' ' + unit + ', bracketed over every row and dealt into all ' + P + ' boxes: ' + val() + ' in each box.' :
          'The total, ' + T + ' ' + unit + ', waits in the tray, and a folded bracket hangs beside the top row. Drag the bracket down over every row, then drag the counters onto the rows to deal them one per box into all ' + P + ' boxes. Keyboard: Enter on the bracket stretches it; Enter on a row deals one round.') :
        STAT ? T + ' ' + unit + ' dealt into the ' + ROWS[KN] + ' boxes: ' + val() + ' in each box.' :
          T + ' ' + unit + ' wait in the tray. Drag them onto the ' + ROWS[KN] + ' row to deal them one per box in turn; grab the first counter to carry them all. Keyboard: Tab to a row and press Enter to deal one round.') }, host);
    var rd = el('p', 'bd-rread'); host.appendChild(rd);
    var fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); if (!STAT) host.appendChild(fb);
    function say(cl, s) { fb.className = 'bd-fb' + (cl ? ' ' + cl : ''); fb.textContent = s; }
    var gB = NS('g', {}, svg), gP = NS('g', {}, svg), gF = NS('g', { 'pointer-events': 'none' }, svg);
    var fresh = {};
    function dots(g, x, y, w, n, c, faint) {                                   // n counters inside a box at (x, y)
      var A = BH - 32, fit = function (k) { return Math.min(5.5, (w - 8) / (k * 2.5), A / (Math.ceil(n / k) * 2.5)); };   // the biggest dots that show all n above the number
      var cols = w >= 30 && fit(3) > fit(2) ? 3 : 2, r = Math.max(2.2, fit(cols)), sp = r * 2.5, rows = Math.max(1, Math.floor(A / sp)), cap = cols * rows;
      var ox = x + (w - (cols - 1) * sp) / 2;
      for (var q = 0; q < Math.min(n, cap); q++) NS('circle', { cx: ox + (q % cols) * sp, cy: y + 6 + r * 1.25 + Math.floor(q / cols) * sp, r: r, fill: faint ? 'none' : c[1], stroke: c[1], 'stroke-width': faint ? 1.4 : 0, opacity: faint ? .75 : .9 }, g);
    }
    function draw() {
      gB.innerHTML = ''; gP.innerHTML = '';
      svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H()); if (host._rd) host._rd.H = H();
      var done = st.done, v = done ? val() : 0;
      for (var i = 0; i < R; i++) {
        var y = ry(i), kn = ALL || i === KN, c = COL[i % COL.length];
        var rg = NS('g', { class: 'rarow rdrow', 'data-i': i, tabindex: STAT || done ? -1 : 0, role: STAT ? 'presentation' : 'button',
          'aria-label': ROWS[i] + ': ' + N[i] + ' boxes' + (kn && st.t ? ', ' + (ALL ? 'dealt so far: ' + st.t + ' of ' + T + ' over all the rows' : st.t + ' dealt so far') : '') + (done ? ', ' + v + ' in each box' : '') + '.' + (!STAT && !done ? ' Press Enter to deal one round here.' : '') }, gB);
        NS('rect', { x: 4, y: y - (CMP ? 30 : 8), width: W - 8, height: BH + (CMP ? 38 : 16), rx: 10, fill: 'transparent', class: 'raband' }, rg);
        if (CMP) { var tl = NS('text', { x: AX, y: y - 12, 'font-size': 17, 'font-weight': 900, fill: '#14213D', text: ROWS[i] }, rg); NS('tspan', { 'font-size': 14, 'font-weight': 800, fill: '#6b4700', text: ' · ' + N[i] + ' box' + (N[i] === 1 ? '' : 'es') }, tl); }
        else { NS('text', { x: LX - 8, y: y + 30, 'text-anchor': 'end', 'font-size': 16, 'font-weight': 900, fill: '#14213D', text: ROWS[i] }, rg);
          NS('text', { x: LX - 8, y: y + 52, 'text-anchor': 'end', 'font-size': 13, 'font-weight': 800, fill: '#6b4700', text: N[i] + ' box' + (N[i] === 1 ? '' : 'es') }, rg); }
        for (var j = 0; j < N[i]; j++) {
          var x = bx(j) + bg / 2, w = bw - bg, n = ALL ? inAll(i, j) : kn ? inBox(j) : (done ? v : 0);
          var b = NS('g', { class: 'rdbox' + (kn && fresh[ALL ? gi(i, j) : j] ? ' rdnew' : ''), 'data-i': i, 'data-j': j }, rg);
          NS('rect', { x: x, y: y, width: w, height: BH, rx: 6, fill: n ? c[0] : '#fffdf7', stroke: c[1], 'stroke-width': 1.8, 'stroke-dasharray': !kn && !done ? '5 3' : '' }, b);
          if (n) dots(b, x, y, w, n, c, !kn);
          if (n) NS('text', { x: x + w / 2, y: y + BH - 7, 'text-anchor': 'middle', 'font-size': w > 30 ? 15 : 12, 'font-weight': 900, fill: kn ? '#14213D' : '#4f6a86', text: n }, b);
        }
      }
      if (ALL) bracket();
      else if (TOT) {
        var bx0 = AX + AW + 10, y0 = ry(0), y1 = ry(R - 1) + BH;
        NS('path', { d: 'M' + bx0 + ' ' + y0 + ' h8 V' + y1 + ' h-8 M' + (bx0 + 8) + ' ' + (y0 + y1) / 2 + ' h7', fill: 'none', stroke: '#7a4b1b', 'stroke-width': 2.6 }, gB);
        NS('text', { x: CMP ? bx0 + 16 : bx0 + 2, y: y0 - (CMP ? 30 : 10), 'text-anchor': CMP ? 'end' : 'start', 'font-size': 12, 'font-weight': 900, fill: '#7a4b1b', text: 'total' }, gB);
      }
      if (!STAT && !done) tray();
      fresh = {}; read(); cue();
    }
    function bracket() {                                                        // the total bracket: folded (one row long, a knob to pull) or on
      var bx0 = AX + AW + 10, y0 = ry(0), full = ry(R - 1) + BH, on = st.b || STAT, y1 = on ? full : (bkY !== null ? bkY : y0 + BH);
      var g = NS('g', { class: 'rbk' + (on ? ' on' : ''), tabindex: on || STAT ? -1 : 0, role: STAT ? 'presentation' : 'button',
        'aria-label': on ? 'The bracket is over every row: total = ' + T + ' ' + unit + '.' : 'The total bracket, folded beside the top row. Press Enter to stretch it over every row.' }, gB);
      NS('path', { d: 'M' + bx0 + ' ' + y0 + ' h9 V' + y1 + ' h-9 M' + (bx0 + 9) + ' ' + (y0 + y1) / 2 + ' h7', fill: 'none', stroke: '#7a4b1b', 'stroke-width': on ? 3 : 2.6 }, g);
      if (on) { var lx = CMP ? bx0 + 18 : bx0 + 2;
        NS('text', { x: lx, y: y0 - (CMP ? 30 : 10), 'text-anchor': CMP ? 'end' : 'start', 'font-size': 13, 'font-weight': 900, fill: '#7a4b1b', text: 'total = ' + T }, g); return; }
      if (!STAT && !st.done) { var k = NS('g', { class: 'rbknob' + (bkY === null ? ' cue' : '') }, g);
        NS('circle', { cx: bx0 + 9, cy: y1, r: 16, fill: 'transparent' }, k);
        NS('circle', { cx: bx0 + 9, cy: y1, r: 9, fill: '#c9952e', stroke: '#7a4b1b', 'stroke-width': 2.4 }, k);
        NS('path', { d: 'M' + (bx0 + 5) + ' ' + (y1 + 1) + ' l4 4 4 -4', fill: 'none', stroke: '#3f2c10', 'stroke-width': 2 }, k);
        NS('text', { x: CMP ? bx0 + 18 : bx0 + 2, y: y0 - (CMP ? 30 : 10), 'text-anchor': CMP ? 'end' : 'start', 'font-size': 12, 'font-weight': 900, fill: '#7a4b1b', text: 'total' }, g); }
    }
    var bkY = null;                                                            // the knob while it is being pulled
    function stretch(y) {                                                      // let go of the knob at y (or stretch fully: y = null)
      if (st.b || st.done || STAT) return false;
      var full = ry(R - 1) + BH; if (y === null || y === undefined) y = full;
      bkY = null;
      if (y >= full - BH * .4) { st.b = 1; ST[key] = st; save(); draw();
        say('ok', 'The bracket is on: all ' + T + ' ' + unit + ' belong to ' + ALLR + ' together. Now deal them into every box: ' + N.join(' + ') + ' = ' + P + ' boxes.');
        host.classList.add('g-bracket'); document.dispatchEvent(new CustomEvent('bd-check')); return true; }
      var reach = 0; for (var i = 0; i < R; i++) if (y >= ry(i) + BH * .5) reach = i + 1;
      draw();
      document.dispatchEvent(new CustomEvent('bd-check'));
      say('bad', host.getAttribute('data-short') || ('That bracket reaches only the ' + (reach <= 1 ? ROWS[0] + ' row' : ROWS.slice(0, reach).join(' and ') + ' rows') + '. The ' + T + ' ' + unit + ' are the total of ' + ALLR + ', so stretch the bracket down over every row.'));
      return false;
    }
    function tray() {
      var g = NS('g', { class: 'rdtray' }, gP), L = left(), lines = trayLines();
      NS('rect', { x: PX0 - 16, y: PY0, width: 10 * DS + 22, height: lines * DS + 14, rx: 12, fill: '#efe5cf', stroke: '#b9a77f', 'stroke-width': 2 }, g);
      for (var p = 0; p < L; p++) { var cg = NS('g', { class: 'rdc', 'data-p': p }, g);
        NS('circle', { cx: PX0 + (p % 10) * DS, cy: PY0 + 14 + Math.floor(p / 10) * DS, r: 8, fill: ALL ? '#8a6a3a' : COL[KN][1], stroke: '#3f2c10', 'stroke-width': 1.2 }, cg); }
      if (CMP) { NS('text', { x: PX0 - 16, y: PY0 - 10, 'font-size': 16, 'font-weight': 900, fill: '#14213D', text: L + ' ' + unit + (L ? ' to deal' : '') }, g);
        if (L) NS('text', { x: PX0 - 16, y: PY0 + lines * DS + 36, 'font-size': 14, 'font-weight': 800, fill: '#6b4700', text: 'Grab the first counter to carry them all.' }, g); return; }
      NS('text', { x: PX0 - 24, y: PY0 + 20, 'text-anchor': 'end', 'font-size': 15, 'font-weight': 900, fill: '#14213D', text: L + ' ' + unit }, g);
      NS('text', { x: PX0 - 24, y: PY0 + 38, 'text-anchor': 'end', 'font-size': 12, 'font-weight': 800, fill: '#6b4700', text: L ? 'to deal' : '' }, g);
      if (L) NS('text', { x: PX0 + 10 * DS + 18, y: PY0 + 20, 'font-size': 12.5, 'font-weight': 800, fill: '#6b4700', text: 'Grab the first counter to carry them all.' }, g);
    }
    function read() {
      if (STAT && host.getAttribute('data-read')) { rd.innerHTML = host.getAttribute('data-read'); return; }
      if (st.done && ALL) { var va = val(); rd.innerHTML = T + ' &#247; ' + P + ' boxes (' + N.join(' + ') + ') = <b>' + va + '</b> in each box, so <b>1 unit = ' + va + '</b>. ' + ROWS.map(function (r, q) { return r + ': ' + N[q] + ' unit' + (N[q] === 1 ? '' : 's') + ' of ' + va; }).join(' &#183; '); return; }
      if (ALL) { rd.innerHTML = '<b>' + ROWS.join(' : ') + '</b> = ' + N.join(' : ') + ' &#183; total ' + T + ' ' + unit + (st.b ? ' &#183; dealt so far: ' + st.t + ' of ' + T : ' &#183; bracket every row first'); return; }
      if (st.done) { var v = val(); rd.innerHTML = T + ' &#247; ' + N[KN] + ' boxes = <b>' + v + '</b> in each box, so <b>1 unit = ' + v + '</b>. ' + others().map(function (q) { return ROWS[q] + ': ' + N[q] + ' unit' + (N[q] === 1 ? '' : 's') + ' of ' + v + ' = ' + N[q] + ' &#215; ' + v + '.'; }).join(' '); return; }
      rd.innerHTML = '<b>' + ROWS.join(' : ') + '</b> = ' + N.join(' : ') + ' &#183; ' + T + ' ' + unit + ' belong to the ' + ROWS[KN] + ' row &#183; dealt so far: ' + st.t;
    }
    function cue() { $$('.cue', host).forEach(function (n) { n.classList.remove('cue'); }); if (!STAT && !st.done) { var c = ALL && !st.b ? $('.rbknob', svg) : $('.rdc[data-p="0"]', svg); if (c) c.classList.add('cue'); } }
    var TODO = ALL ? 'The ' + T + ' ' + unit + ' are the total of ' + ALLR + '. Drag the bracket\u2019s knob down over every row, then drag the ' + unit + ' from the tray onto the rows: they are dealt one per box into all ' + P + ' boxes.' : 'Drag the ' + unit + ' from the tray onto the ' + ROWS[KN] + ' row. They are dealt one per box in turn, so every box gets its fair share. Grab the first counter to carry them all, or a later one to carry fewer.';
    function goal() { host.classList.add('g-deal'); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); }
    function wrong(i) {
      draw(); say('bad', host.getAttribute('data-wrong') || ('These ' + T + ' ' + unit + ' are counted in the ' + ROWS[KN] + ' row, not the ' + ROWS[i] + ' row. Deal them into the ' + N[KN] + ' ' + ROWS[KN] + ' boxes.'));
      host.classList.add('g-wrong'); return false;
    }
    function deal(i, n) {                                                       // deal n counters onto row i
      if (STAT || st.done) return false;
      if (ALL && !st.b) { draw(); document.dispatchEvent(new CustomEvent('bd-check')); say('bad', 'First bracket the total. These ' + T + ' ' + unit + ' belong to ' + (R > 2 ? 'all the rows' : 'both rows') + ' together: drag the bracket\u2019s knob down over every row.'); return false; }
      if (!ALL && i !== KN) return wrong(i);
      n = Math.max(0, Math.min(n, left())); if (!n) return false;
      for (var q = 0; q < n; q++) fresh[(st.t + q) % (ALL ? P : N[KN])] = 1;
      st.t += n; ST[key] = st; save();
      if (!left() && ALL) { st.done = 1; ST[key] = st; save(); host.classList.add('done'); draw();
        say('ok', T + ' ' + unit + ' dealt into all ' + P + ' boxes: ' + val() + ' in every box. One box is 1 unit, so 1 unit = ' + val() + '. ' + (host.getAttribute('data-done') || ''));
        goal(); return true; }
      if (!left()) { st.done = 1; ST[key] = st; save(); host.classList.add('done'); draw();
        var v = val(), os = others();
        say('ok', T + ' ' + unit + ' dealt into ' + N[KN] + ' boxes: ' + v + ' in every box. One box is 1 unit, so 1 unit = ' + v + '. Every box of the ratio is the same size, so each ' + os.map(function (q) { return ROWS[q]; }).join(' box and each ') + ' box is worth ' + v + ' too: ' + os.map(function (q) { return N[q] + ' box' + (N[q] === 1 ? '' : 'es') + ' of ' + v; }).join(' and ') + '.' + (host.getAttribute('data-done') ? ' ' + host.getAttribute('data-done') : ''));
        goal(); return true; }
      draw();
      if (ALL) document.dispatchEvent(new CustomEvent('bd-check'));
      var lo = Math.floor(st.t / (ALL ? P : N[KN])), hi = st.t % (ALL ? P : N[KN]) ? lo + 1 : lo;
      say('', lo === hi ? 'Every box has ' + lo + ' so far. ' + left() + ' still in the tray: keep dealing.' : 'Dealt ' + st.t + ' of ' + T + '. Some boxes have ' + hi + ', some ' + lo + ': keep dealing in turn until the tray is empty.');
      return true;
    }
    /* ── pointer ── */
    function pt(e) { var r = svg.getBoundingClientRect(), h = H(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * h]; }
    function rowAt(p) { for (var i = 0; i < R; i++) if (p[1] > ry(i) - (CMP ? 32 : 14) && p[1] < ry(i) + BH + 14 && p[0] > 2) return i; return null; }
    var drag = null;
    function fly(p) { gF.innerHTML = ''; if (!drag) return;
      for (var q = 0; q < Math.min(drag.n, 12); q++) NS('circle', { cx: p[0] + (q % 4) * 7 - 10, cy: p[1] - Math.floor(q / 4) * 7, r: 8, fill: ALL ? '#8a6a3a' : COL[KN][1], stroke: '#3f2c10', 'stroke-width': 1.2 }, gF);
      NS('text', { x: p[0] + 30, y: p[1] - 14, 'font-size': 16, 'font-weight': 900, fill: '#6b4700', text: '× ' + drag.n }, gF); }
    if (!STAT) {
      svg.addEventListener('pointerdown', function (e) {
        if (st.done) return; var p = pt(e);
        if (ALL && !st.b && e.target.closest('.rbknob')) { drag = { bk: 1, p: p }; e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {} host.classList.add('held'); return; }
        var c = e.target.closest('.rdc'); if (!c) return;
        drag = { n: left() - +c.getAttribute('data-p'), p: p };
        e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {} host.classList.add('held'); fly(p);
      });
      svg.addEventListener('pointermove', function (e) { if (!drag) return; drag.p = pt(e);
        if (drag.bk) { bkY = Math.max(ry(0) + 20, Math.min(drag.p[1], ry(R - 1) + BH + 30)); draw(); return; } fly(drag.p); });
      var end = function () { if (!drag) return; var d = drag; drag = null; gF.innerHTML = ''; host.classList.remove('held');
        if (d.bk) { stretch(bkY === null ? d.p[1] : bkY); return; }
        var t = rowAt(d.p); if (t === null) { draw(); return; } deal(t, d.n); };
      svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
      svg.addEventListener('keydown', function (e) {
        if (st.done) return;
        if (ALL && e.target.closest && e.target.closest('.rbk') && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown')) { e.preventDefault(); stretch(null); var r0 = $('.rdrow', svg); if (r0) r0.focus(); return; }
        var rg = e.target.closest && e.target.closest('.rdrow'); if (!rg) return;
        if (e.key === 'Enter' || e.key === ' ' || e.key === '+' || e.key === '=') { e.preventDefault(); var i = +rg.getAttribute('data-i'); deal(i, ALL ? P : N[KN]);
          var f = $('.rdrow[data-i="' + i + '"]', svg); if (f && !st.done) f.focus(); } });
    }
    host._rd = { st: st, N: N, T: T, KN: KN, ALL: ALL, P: P, stretch: stretch, knob: function () { return [AX + AW + 19, ry(0) + BH]; }, full: function () { return ry(R - 1) + BH; }, deal: deal, val: val, left: left, ry: ry, bx: bx, bw: bw, BH: BH, W: W, H: H(), AX: AX,
      dot: function (p) { return [PX0 + (p % 10) * DS, PY0 + 14 + Math.floor(p / 10) * DS]; } };
    draw();
    if (STAT) return;
    if (st.done) { host.classList.add('done', 'g-deal'); say('ok', host.getAttribute('data-done') || 'Dealt: 1 unit = ' + val() + '.'); }
    else if (ALL && st.b) { host.classList.add('g-bracket'); say('', 'The bracket is on. Drag the ' + unit + ' from the tray onto the rows: they are dealt one per box into all ' + P + ' boxes.'); }
    else say('', TODO);
  }

  /* ── the double rope line (5.14.01, standing rule 4): the TG's line model as two measuring ropes.
       <div class="bd-rate" id="R1" data-top="Bricks" data-bot="Days" data-a="966" data-b="7" data-to="1"
            [data-tu="bricks"] [data-bu="days"] [data-name] [data-done]></div>
       Two ropes lie one above the other (top: data-top, bottom: data-bot), knotted at every whole step of the bottom
       quantity (0 … b). A wooden end-peg stands at the known pair: a on the top rope lined up with b on the bottom rope.
       Drag the peg left along the ropes: the knot it is over is named ("3 days"), and when the step divides b an arrow
       shows "÷ n" on both ropes. Let go over the data-to knot → the peg stays there, the ÷ arrows stay, and the top tag
       reads "? tu" (the student works out the unit rate in the boxes below). Let go over another knot → it springs back
       with a message naming that knot. Keyboard: Tab to the peg, ← / → move it knot by knot, Enter lets go.
       data-static + data-show="k": the picture with the peg at knot k (data-val="v" writes v on the top tag);
       data-knots="0,2,4,6" + data-tlab="0,114,228,342" draws a slip picture with only those knots (unequal or too-big jumps).
       5.14.02, stretching on: data-max="m" knots the ropes on past b, up to m, and data-to can lie past b.
         · direct route (data-to a multiple of b): drag the peg right; the arrow reads "× n" on both ropes.
         · unit-rate route (data-via="1"): drag the peg back to 1 (÷ b), let go, then drag it out to data-to (× to).
           The ÷ arrows stay under the × arrows; data-done1 = the message at 1; static data-val1 = the top tag at 1.
       5.14.03, read the other way: data-goal="g" (a total on the top rope) replaces data-to (the knot is g × b ÷ a). A gold goal
         tag names the total; while the peg moves out, the top tag under it counts the running amount; let go where it reads g.
       5.14.04, a fixed amount plus a rate: data-fix="F" data-fixl="Cart fee" puts a wooden fee block in a tray under the ropes.
         Drag it onto the 0 knot of the top rope (it is added once, before the first step): it hangs there, the top rope's 0 reads F,
         and the peg's tag reads "? + F tu" (static data-val="v": "v + F = v+F tu"). A drop on the bottom rope or on another knot springs
         back with a message (data-fixb / data-fixk override them; {k} = the knot). Peg and block in either order; done when both.
         Keyboard: Tab to the block, Enter hangs it. data-fixon = already hung (no tray); with data-goal the knot is (g − F) × b ÷ a and
         the running tag counts F + the jumps. State adds { pk (peg reached), fx (block hung) }.
       State ST['rt-'+id] = { at, done [, leg] [, pk, fx] }. ── */
  function Rate(host) {
    var id = host.id, key = 'rt-' + id, STAT = host.hasAttribute('data-static'), st = STAT ? {} : (ST[key] || {});
    var TOPN = host.getAttribute('data-top') || 'Top', BOTN = host.getAttribute('data-bot') || 'Bottom';
    var A = +(host.getAttribute('data-a') || 0), B = +(host.getAttribute('data-b') || 1), TO = +(host.getAttribute('data-to') || 1);
    var TU = host.getAttribute('data-tu') || TOPN.toLowerCase(), BU = host.getAttribute('data-bu') || BOTN.toLowerCase();
    var BU1 = host.getAttribute('data-bu1') || BU.replace(/s$/, '');
    var nm = host.getAttribute('data-name') || 'A double rope line';
    var KN = host.getAttribute('data-knots'), TL = host.getAttribute('data-tlab');
    KN = KN ? KN.split(',').map(Number) : null; TL = TL ? TL.split(',') : null;
    var MXA = +(host.getAttribute('data-max') || 0), STR = MXA > B, MX = Math.max(B, MXA), VIA = STR && host.getAttribute('data-via') === '1';
    var GL = host.getAttribute('data-goal'); GL = GL ? +GL : null; if (GL) TO = Math.round(GL * B / A);   // read the other way (5.14.03)
    function amt(k) { var v = A * k / B; return Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : +v.toFixed(2); }
    var FX = +(host.getAttribute('data-fix') || 0), FXL = host.getAttribute('data-fixl') || 'Fixed amount', FXON = host.hasAttribute('data-fixon'), fl = FXL.toLowerCase();   // a fixed amount (5.14.04)
    if (FX && GL) TO = Math.round((GL - FX) * B / A);
    function tot(k) { var v = amt(k) + (FX && st.fx ? FX : 0); return Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : +v.toFixed(2); }
    if (TO > MX) TO = MX;
    if (STAT) { st = { at: +(host.getAttribute('data-show') || B), done: 1, leg: 1 }; }
    if (FX && (FXON || (STAT && FXON))) st.fx = 1;
    function pd() { return st.done || st.pk; }                                // the peg has reached its knot
    if (!VIA) delete st.leg;
    function org() { return VIA && st.leg ? 1 : B; }                           // where the peg starts this leg
    function goal() { return VIA && !st.leg ? 1 : TO; }                         // where this leg has to end
    if (st.at == null) st.at = org();
    var CMP = (host.clientWidth || (host.closest('.bd-card') || {}).clientWidth || document.documentElement.clientWidth || 680) < 520;
    var EX = STR && !KN ? (VIA ? 60 : 30) : 0;                                         // stretched ropes: arrows ride above and below the tags (two rows on the unit-rate route)
    var W = CMP ? 420 : 680, X0 = CMP ? 34 : 70, X1 = W - (CMP ? 40 : 70), YT = (CMP ? 92 : 84) + EX, YB = YT + 74, H = YB + (CMP ? 92 : 84) + (STR ? EX + 8 : 0);
    var TR = FX && !FXON && !STAT ? 62 : 0; H += TR;                                 // the tray for the fee block
    function kx(k) { return X0 + (X1 - X0) * k / MX; }
    function un(n, u, u1) { return n + ' ' + (n === 1 ? u1 : u); }
    var how = GL ? (VIA ? 'Drag the wooden peg left along the ropes to the knot for 1 ' + BU1 + ', let go, then drag it right until the top rope reads ' + GL + ' ' + TU + '.'
                       : 'Drag the wooden peg right along the ropes until the top rope reads ' + GL + ' ' + TU + '.')
            : STR ? (VIA ? 'Drag the wooden peg left along the ropes to the knot for 1 ' + BU1 + ', let go, then drag it right to the knot for ' + un(TO, BU, BU1) + '.'
                         : 'Drag the wooden peg ' + (TO > B ? 'right' : 'left') + ' along the ropes to the knot for ' + un(TO, BU, BU1) + '.')
                  : 'Drag the wooden peg left along the ropes to the knot for ' + un(TO, BU, BU1) + '.';
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-rtsvg', role: STAT ? 'img' : 'application',
      'aria-label': nm + '. Two ropes lined up: ' + TOPN + ' on the top rope, ' + BOTN + ' on the bottom rope. ' + A + ' ' + TU + ' lines up with ' + un(B, BU, BU1) + '. ' +
        (STAT ? (KN ? 'Knots at ' + KN.join(', ') + ' ' + BU + '.' : 'The peg stands at ' + un(st.at, BU, BU1) + '.') : how + ' Keyboard: Tab to the peg, use the arrow keys to move it knot by knot, and press Enter to let go.') }, host);
    var rd = el('p', 'bd-rread'); host.appendChild(rd);
    var fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); if (!STAT) host.appendChild(fb);
    function say(cl, s) { fb.className = 'bd-fb' + (cl ? ' ' + cl : ''); fb.textContent = s; }
    var gR = NS('g', {}, svg), gP = NS('g', {}, svg);
    var hold = null, fh = null;                                                // the peg's x while it is dragged; the fee block's [x, y] while it is dragged
    var BW = FX ? Math.round((FXL.length + String(FX).length + TU.length + 4) * 7.4 + 20) : 0, TY = H - TR + 10;
    function block(g, x, y, cl) { var bg = NS('g', cl || {}, g);
      NS('rect', { x: x, y: y, width: BW, height: 28, rx: 5, fill: '#c58b4a', stroke: '#6b3d12', 'stroke-width': 2 }, bg);
      NS('path', { d: 'M' + (x + 6) + ' ' + (y + 9) + ' H' + (x + BW - 6) + ' M' + (x + 6) + ' ' + (y + 19) + ' H' + (x + BW - 6), stroke: '#b27a3e', 'stroke-width': 1.2 }, bg);
      NS('text', { x: x + BW / 2, y: y + 19, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 900, fill: '#fffaf0', text: FXL + ' \u00b7 ' + FX + ' ' + TU }, bg); return bg; }
    function near(x) { var k = Math.round((x - X0) / (X1 - X0) * MX); return Math.max(0, Math.min(MX, k)); }
    function arrow(o, k, y, up, lv) {                                          // ÷ arrow back from knot o to knot k, or × arrow out to it
      if (k === o || k <= 0 || o <= 0) return;
      var mul = k > o; if (mul ? k % o : o % k) return;
      var off = STR ? (up ? 52 : 76) + (lv || 0) * 32 : 34, x1 = kx(o) + (mul ? 8 : -8), x2 = kx(k) + (mul ? -8 : 8), yy = up ? y - off : y + off, mid = (x1 + x2) / 2, bend = up ? -16 : 16;
      NS('path', { d: 'M' + x1 + ' ' + yy + ' Q' + mid + ' ' + (yy + bend) + ' ' + x2 + ' ' + yy, fill: 'none', stroke: mul ? '#1e7a4c' : '#b03a2e', 'stroke-width': 2.4, 'marker-end': 'url(#' + id + (mul ? 'am' : 'ah') + ')' }, gP);
      NS('text', { x: mid, y: yy + bend + (up ? -6 : 16), 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 900, fill: mul ? '#1e7a4c' : '#b03a2e', text: (mul ? '× ' + (k / o) : '÷ ' + (o / k)) }, gP);
    }
    function arrows(o, k, lv) { arrow(o, k, YT, true, lv); arrow(o, k, YB, false, lv); }
    function tag(x, y, t, cl) { var w = Math.max(54, t.length * 8.6 + 16); x = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x));
      NS('rect', { x: x - w / 2, y: y - 14, width: w, height: 26, rx: 7, fill: cl === 'q' ? '#fff6dc' : '#fffaf0', stroke: cl === 'q' ? '#c9952e' : '#7a4b1b', 'stroke-width': 2 }, gP);
      NS('text', { x: x, y: y + 5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 900, fill: '#14213D', text: t }, gP); }
    function rope(y) { NS('path', { d: 'M' + (X0 - 14) + ' ' + y + ' H' + (X1 + 14), stroke: '#a8874f', 'stroke-width': 7, 'stroke-linecap': 'round' }, gR);
      NS('path', { d: 'M' + (X0 - 14) + ' ' + y + ' H' + (X1 + 14), stroke: '#d9bf8a', 'stroke-width': 3, 'stroke-dasharray': '7 5' }, gR); }
    function v1() { return host.getAttribute('data-val1') || '?'; }
    function draw() {
      gR.innerHTML = ''; gP.innerHTML = '';
      var defs = NS('defs', {}, gR), mk = NS('marker', { id: id + 'ah', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, defs);
      NS('path', { d: 'M0 0 L10 5 L0 10 z', fill: '#b03a2e' }, mk);
      if (STR) { var mm = NS('marker', { id: id + 'am', viewBox: '0 0 10 10', refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto-start-reverse' }, defs); NS('path', { d: 'M0 0 L10 5 L0 10 z', fill: '#1e7a4c' }, mm); }
      NS('text', { x: 6, y: YT - (CMP ? 52 : 46) - EX, 'font-size': 14, 'font-weight': 900, fill: '#6b4700', text: TOPN }, gR);
      NS('text', { x: 6, y: YB + (CMP ? 64 : 58) + EX, 'font-size': 14, 'font-weight': 900, fill: '#6b4700', text: BOTN }, gR);
      rope(YT); rope(YB);
      if (GL && !KN) tag(X1, YT - (CMP ? 52 : 46) - EX - 4, 'Goal: ' + GL + ' ' + TU, 'q');
      var ks = KN || Array.apply(null, Array(MX + 1)).map(function (_, i) { return i; });
      ks.forEach(function (k, i) { var x = kx(k);
        NS('path', { d: 'M' + x + ' ' + (YT - 9) + ' V' + (YT + 9) + ' M' + x + ' ' + (YB - 9) + ' V' + (YB + 9), stroke: '#5a3a12', 'stroke-width': 3, 'stroke-linecap': 'round' }, gR);
        NS('circle', { cx: x, cy: YT, r: 4.5, fill: '#7a4b1b' }, gR); NS('circle', { cx: x, cy: YB, r: 4.5, fill: '#7a4b1b' }, gR);
        NS('text', { x: x, y: YB + 28, 'text-anchor': 'middle', 'font-size': CMP ? 13 : 14, 'font-weight': 800, fill: '#14213D', text: k }, gR);
        if (TL && TL[i] != null && TL[i] !== '') NS('text', { x: x, y: YT - 18, 'text-anchor': 'middle', 'font-size': CMP ? 13 : 14, 'font-weight': 800, fill: '#14213D', text: TL[i] }, gR);
        if (KN && i) { var x0 = kx(ks[i - 1]); NS('path', { d: 'M' + (x0 + 6) + ' ' + (YB + 44) + ' Q' + (x0 + x) / 2 + ' ' + (YB + 60) + ' ' + (x - 6) + ' ' + (YB + 44), fill: 'none', stroke: '#1f5fbf', 'stroke-width': 2 }, gR); }
      });
      if (!TL) NS('text', FX && st.fx ? { x: kx(0) - 16, y: YT + 5, 'text-anchor': 'end', 'font-size': 15, 'font-weight': 900, fill: '#8a5a00', text: String(FX) }   // the hung fee: the top rope starts at F (written left of the rope's start)
                                    : { x: kx(0), y: YT - 18, 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 800, fill: '#14213D', text: '0' }, gR);
      if (KN) return read();
      if (FX && st.fx) { NS('path', { d: 'M' + kx(0) + ' ' + YT + ' V' + (YT + 20), stroke: '#6b3d12', 'stroke-width': 2.4 }, gR); block(gR, kx(0) - 10, YT + 20, { class: 'rtfixed' }); }   // the fee hangs at 0
      // the known pair: the end-peg's place (a ghost once the peg has moved)
      var moved = pd() || st.leg || hold !== null;
      tag(kx(B), YT - 30, A + ' ' + TU); tag(kx(B), YB + 52, un(B, BU, BU1));
      if (moved) NS('path', { d: 'M' + kx(B) + ' ' + (YT - 16) + ' V' + (YB + 16), stroke: '#7a4b1b', 'stroke-width': 3, 'stroke-dasharray': '4 4', opacity: .6 }, gP);
      if (VIA && st.leg) {                                                    // the first leg stays: ÷ b back to 1, and the tag at 1
        arrows(B, 1, 0); tag(kx(1), YT - 30, v1() + ' ' + TU); tag(kx(1), YB + 52, un(1, BU, BU1));
        if (!st.done) NS('path', { d: 'M' + kx(1) + ' ' + (YT - 16) + ' V' + (YB + 16), stroke: '#7a4b1b', 'stroke-width': 3, 'stroke-dasharray': '4 4', opacity: hold !== null ? .6 : 0 }, gP);
      }
      var lv = VIA && st.leg ? 1 : 0, px = hold !== null ? hold : kx(st.at), k = near(px);
      if (hold !== null) arrows(org(), k, lv);
      if (hold !== null && GL && k > org() && k !== B) tag(kx(k), YT - 30, tot(k) + ' ' + TU, 'q');   // the running amount on the top rope
      if (pd()) { arrows(org(), st.at, lv); var VV = host.getAttribute('data-val');
        tag(kx(st.at), YT - 30, GL ? GL + ' ' + TU : FX && st.fx ? (VV || '?') + ' + ' + FX + (VV ? ' = ' + (+VV + FX) : '') + ' ' + TU : (VV || '?') + ' ' + TU); tag(kx(st.at), YB + 52, un(st.at, BU, BU1)); }
      var pg = NS('g', { class: 'rtpeg' + (STAT || pd() ? '' : ' cue'), tabindex: STAT || pd() ? -1 : 0, role: STAT ? 'presentation' : 'slider',
        'aria-label': 'The wooden peg, at ' + un(k, BU, BU1) + '.', 'aria-valuemin': 0, 'aria-valuemax': MX, 'aria-valuenow': k }, gP);
      NS('rect', { x: px - 22, y: YT - 22, width: 44, height: YB - YT + 44, fill: 'transparent' }, pg);
      NS('rect', { x: px - 6, y: YT - 18, width: 12, height: YB - YT + 36, rx: 4, fill: '#a0662a', stroke: '#5a3a12', 'stroke-width': 2 }, pg);
      NS('circle', { cx: px, cy: YT - 20, r: 9, fill: '#c9952e', stroke: '#5a3a12', 'stroke-width': 2 }, pg);
      if (hold !== null) NS('text', { x: px, y: YB + 52, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 900, fill: '#1f5fbf', text: un(k, BU, BU1) }, gP);
      if (TR && !st.fx) {                                                      // the tray and the fee block (5.14.04)
        NS('rect', { x: X0 - 24, y: TY - 8, width: BW + 28, height: 44, rx: 9, fill: '#f3ead6', stroke: '#a8874f', 'stroke-width': 2, 'stroke-dasharray': '6 4' }, gP);
        NS('text', { x: X0 + BW + 14, y: TY + 19, 'font-size': 14, 'font-weight': 800, fill: '#6b4700', text: CMP ? 'Drag it onto 0 \u2191' : 'Drag it onto 0 on the ' + TOPN.toLowerCase() + ' rope \u2191' }, gP);
        if (!fh) { var fb2 = block(gP, X0 - 10, TY, { class: 'rtfix' + (st.done ? '' : ' cue'), tabindex: 0, role: 'button', 'aria-label': 'The ' + fl + ' block, ' + FX + ' ' + TU + '. Press Enter to hang it at 0 on the ' + TOPN.toLowerCase() + ' rope.' }); }
        else { block(gP, fh[0], fh[1], { class: 'rtfly', 'pointer-events': 'none' }); NS('circle', { cx: fh[0] + 10, cy: fh[1], r: 5, fill: '#6b3d12', 'pointer-events': 'none' }, gP); }   // the hook at the block's left end
      }
      read();
    }
    function read() {
      if (KN) { rd.innerHTML = host.getAttribute('data-read') || ''; return; }
      var V = host.getAttribute('data-val') || (GL && !FX ? String(GL) : null), pair = A + ' ' + TU + ' ↔ ' + un(B, BU, BU1);
      if (VIA && st.leg) {
        var one = ' &#183; &#247; ' + B + ' on both ropes &#183; 1 ' + BU1 + ' ↔ <b>' + v1() + ' ' + TU + '</b>' + (host.getAttribute('data-val1') ? '' : ' (' + A + ' &#247; ' + B + ')');
        rd.innerHTML = pair + one + (st.done ? ' &#183; &#215; ' + TO + ' on both ropes &#183; ' + un(TO, BU, BU1) + ' ↔ <b>' + (V || '?') + ' ' + TU + '</b>' : (GL ? ' &#183; now stretch out until the top rope reads ' + GL + ' ' + TU + '.' : ' &#183; now stretch out to ' + un(TO, BU, BU1) + '.'));
      }
      else if (st.done && st.at > B) rd.innerHTML = pair + ' &#183; &#215; ' + (st.at / B) + ' on both ropes &#183; ' + un(st.at, BU, BU1) + ' ↔ <b>' + (V || '?') + ' ' + TU + '</b>' + (V ? '' : ' (' + A + ' &#215; ' + (st.at / B) + ')');
      else if (st.done) rd.innerHTML = A + ' ' + TU + ' ↔ ' + un(B, BU, BU1) + ' &#183; &#247; ' + (B / st.at) + ' on both ropes &#183; ' + un(st.at, BU, BU1) + ' ↔ <b>' + (V || '?') + ' ' + TU + '</b>' + (V ? '' : ' (' + A + ' &#247; ' + (B / st.at) + ')');
      else rd.innerHTML = '<b>' + A + ' ' + TU + '</b> lines up with <b>' + un(B, BU, BU1) + '</b>.' + (GL ? ' Goal: <b>' + GL + ' ' + TU + '</b> on the top rope.' : '');
      if (FX && !VIA) {                                                        // the fixed amount, added once
        if (st.pk && !st.done) rd.innerHTML = pair + ' &#183; &#215; ' + (st.at / B) + ' on both ropes &#183; ' + un(st.at, BU, BU1) + ' ↔ <b>' + (host.getAttribute('data-val') || '?') + ' ' + TU + '</b>';
        var VX = host.getAttribute('data-val');
        rd.innerHTML += st.fx ? ' &#183; + <b>' + FX + ' ' + TU + '</b> (' + fl + ', added once)' + (pd() && GL ? ' = <b>' + GL + ' ' + TU + '</b>' : pd() && VX ? ' = <b>' + (+VX + FX) + ' ' + TU + '</b>' : '') : ' &#183; ' + FXL + ': ' + FX + ' ' + TU + ', added once.';
      }
    }
    function times(o, k) {                                                    // what a wrong knot would have given
      if (k <= 0 || k === o) return '';
      if (k < o && o % k === 0) return 'Dividing by ' + (o / k) + ' gives the ' + TU + ' for ' + un(k, BU, BU1) + '. ';
      if (k > o && k % o === 0) return 'Multiplying by ' + (k / o) + ' gives the ' + TU + ' for ' + un(k, BU, BU1) + '. ';
      return '';
    }
    function fin(msg) { st.done = 1; if (FX) st.pk = 1; ST[key] = st; save(); host.classList.add('done', 'g-rate'); draw(); say('ok', msg); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); return true; }
    function fxdone() { return host.getAttribute('data-done') || ('The peg is on ' + un(st.at, BU, BU1) + ' and the ' + fl + ' hangs at 0: the ' + TU + ' for the ' + BU + ' plus ' + FX + ' ' + TU + ', added once.'); }
    function hang(t) {                                                         // t: 0 = the right place; 'b' = the bottom rope; k = another knot
      if (STAT || st.done || st.fx || !FX) return false;
      fh = null;
      if (t === 0) { st.fx = 1; host.classList.add('g-ratefx');
        if (st.pk) return fin(fxdone());
        ST[key] = st; save(); draw();
        say('ok', host.getAttribute('data-fixdone') || ('The ' + fl + ' hangs at 0: it is added once, before the first ' + BU1 + ', so the ' + TOPN.toLowerCase() + ' rope now starts at ' + FX + '. Now drag the peg ' + (GL ? 'until the top rope reads ' + GL + ' ' + TU : 'out to the knot for ' + un(TO, BU, BU1)) + '.'));
        document.dispatchEvent(new CustomEvent('bd-check')); return true; }
      draw();
      if (t === 'b') say('bad', host.getAttribute('data-fixb') || ('The ' + fl + ' is counted in ' + TU + ', not in ' + BU + ': hang it on the ' + TOPN.toLowerCase() + ' rope, at 0.'));
      else say('bad', (host.getAttribute('data-fixk') || ('The ' + fl + ' is added once, before the first ' + BU1 + ', not at {k}: hang it at 0.')).replace('{k}', un(t, BU, BU1)));
      document.dispatchEvent(new CustomEvent('bd-check')); return false;
    }
    function drop(k) {
      if (STAT || pd()) return false;
      hold = null;
      var o = org(), g = goal();
      if (k === g && VIA && !st.leg) { st.leg = 1; st.at = 1; ST[key] = st; save(); host.classList.add('g-rate1'); draw();
        say('ok', host.getAttribute('data-done1') || ('The peg is on 1 ' + BU1 + ': you divided by ' + B + ' on both ropes. Now drag the peg right, ' + (GL ? 'until the top rope reads ' + GL + ' ' + TU : 'out to the knot for ' + un(TO, BU, BU1)) + '.'));
        document.dispatchEvent(new CustomEvent('bd-check')); return false; }
      if (k === g && FX && !st.fx) { st.at = k; st.pk = 1; ST[key] = st; save(); host.classList.add('g-ratepk'); draw();
        say('ok', (host.getAttribute('data-donepk') || ('The peg is on ' + un(k, BU, BU1) + ': that is the ' + TU + ' for the ' + BU + '.')) + ' Now hang the ' + fl + ': drag the block onto 0 on the ' + TOPN.toLowerCase() + ' rope.');
        document.dispatchEvent(new CustomEvent('bd-check')); return false; }
      if (k === g && FX) { st.at = k; return fin(fxdone()); }
      if (k === g) { st.at = k; st.done = 1; ST[key] = st; save(); host.classList.add('done', 'g-rate'); draw();
        var n = k > o ? k / o : o / k, verb = k > o ? 'multiplied' : 'divided', v2 = k > o ? 'multiply' : 'divide';
        say('ok', (host.getAttribute('data-done') || (GL ? 'The peg is on ' + un(k, BU, BU1) + ': the top rope reads ' + GL + ' ' + TU + '. So ' + GL + ' ' + TU + ' take ' + un(k, BU, BU1) + '.' : 'The peg is on ' + un(k, BU, BU1) + '. You ' + verb + ' ' + un(o, BU, BU1) + ' by ' + n + ', so ' + v2 + ' the ' + (VIA && st.leg ? TU + ' for 1 ' + BU1 : A + ' ' + TU) + ' by ' + n + ' too: that is the number of ' + TU + ' for ' + un(k, BU, BU1) + '.')));
        host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); return true; }
      st.at = o; draw();
      var dir = g < o ? 'left' : 'right';
      if (k === o) say('', 'The peg is back at ' + un(o, BU, BU1) + '. Drag it ' + dir + ' along the ropes ' + (GL && g === TO ? 'until the top rope reads ' + GL + ' ' + TU : 'to the knot for ' + un(g, BU, BU1)) + '.');
      else if (GL && !(VIA && !st.leg)) say('bad', 'That knot is ' + un(k, BU, BU1) + ': the top rope reads ' + tot(k) + ' ' + TU + ', not ' + GL + ' ' + TU + '. ' + (tot(k) < GL ? 'Stretch further out.' : 'That is past the goal: come back.') + ' Slide the peg until the top rope reads ' + GL + ' ' + TU + '.');
      else if (GL) say('bad', 'That knot is ' + un(k, BU, BU1) + ', not 1 ' + BU1 + '. ' + times(o, k) + 'Find the amount for 1 ' + BU1 + ' first: slide the peg left to the knot for 1 ' + BU1 + '.');
      else if (!STR) say('bad', 'That knot is ' + un(k, BU, BU1) + ', not ' + TO + '. ' + (k > 0 && B % k === 0 ? 'Dividing by ' + (B / k) + ' gives the ' + TU + ' for ' + un(k, BU, BU1) + '. ' : '') + 'Slide the peg to the knot for ' + un(TO, BU, BU1) + '.');
      else if (VIA && !st.leg) say('bad', 'That knot is ' + un(k, BU, BU1) + ', not 1 ' + BU1 + '. ' + times(o, k) + (TO % B ? un(B, BU, BU1) + (B === 1 ? ' doesn’t' : ' don’t') + ' stretch to ' + un(TO, BU, BU1) + ' in equal jumps of ' + B + ', so go back to 1 ' + BU1 + ' first. ' : '') + 'Slide the peg left to the knot for 1 ' + BU1 + '.');
      else say('bad', 'That knot is ' + un(k, BU, BU1) + ', not ' + TO + '. ' + times(o, k) + 'Slide the peg ' + dir + ' to the knot for ' + un(TO, BU, BU1) + '.');
      document.dispatchEvent(new CustomEvent('bd-check'));
      return false;
    }
    if (!STAT) {
      var drag = false;
      function pt(e) { var r = svg.getBoundingClientRect(); return (e.clientX - r.left) / r.width * W; }
      function pt2(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
      var fdrag = false, fo = [0, 0];
      function fwhere(p) { var x = p[0] + 10, y = p[1] + 14, k = near(x);       // where a dropped fee block lands: its hook (left end) decides the knot
        if (y > YT - 34 && y < YT + 54 && x > X0 - 50 && x < X1 + 30) return x < kx(0) + (kx(1) - kx(0)) * .6 ? 0 : k;
        if (y > YB - 28 && y < YB + 40 && x > X0 - 40 && x < X1 + 30) return 'b';
        return null; }
      svg.addEventListener('pointerdown', function (e) { if (!FX || st.fx || st.done || !e.target.closest('.rtfix')) return; fdrag = true; var q = pt2(e); fo = [q[0] - (X0 - 10), q[1] - TY]; fh = [X0 - 10, TY]; e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {} host.classList.add('held'); draw(); });
      svg.addEventListener('pointermove', function (e) { if (!fdrag) return; var q = pt2(e); fh = [q[0] - fo[0], q[1] - fo[1]]; draw(); });
      var fend = function () { if (!fdrag) return; fdrag = false; host.classList.remove('held'); var w = fwhere(fh); fh = null;
        if (w === null) { draw(); say('', 'Drag the ' + fl + ' block up onto the 0 knot of the ' + TOPN.toLowerCase() + ' rope.'); } else hang(w); };
      svg.addEventListener('pointerup', fend); svg.addEventListener('pointercancel', fend);
      svg.addEventListener('pointerdown', function (e) { if (pd() || !e.target.closest('.rtpeg')) return; drag = true; hold = pt(e); e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {} host.classList.add('held'); draw(); });
      svg.addEventListener('pointermove', function (e) { if (!drag) return; hold = Math.max(X0, Math.min(X1, pt(e))); draw(); });
      var end = function () { if (!drag) return; drag = false; host.classList.remove('held'); drop(near(hold)); };
      svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
      svg.addEventListener('keydown', function (e) {
        if (FX && !st.fx && e.target.closest && e.target.closest('.rtfix') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); hang(0); var pp = $('.rtpeg', svg); if (pp && !pd()) pp.focus(); return; }
        if (pd() || !(e.target.closest && e.target.closest('.rtpeg'))) return;
        var k = hold === null ? st.at : near(hold);
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); hold = kx(Math.max(0, k - 1)); draw(); var p = $('.rtpeg', svg); if (p) p.focus(); }
        else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); hold = kx(Math.min(MX, k + 1)); draw(); var q = $('.rtpeg', svg); if (q) q.focus(); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drop(k); var r = $('.rtpeg', svg); if (r && !pd()) r.focus(); else { var fk = $('.rtfix', svg); if (fk) fk.focus(); } }
      });
    }
    host._rt = { st: st, drop: drop, kx: kx, YT: YT, YB: YB, W: W, H: H, A: A, B: B, TO: TO, MX: MX, VIA: VIA, goal: goal, FX: FX, hang: hang, tray: function () { return [X0 - 10 + BW / 2, TY + 14]; }, BW: BW };
    draw();
    if (STAT) return;
    if (FX && st.fx) host.classList.add('g-ratefx');
    if (FX && st.pk && !st.done) { host.classList.add('g-ratepk'); say('ok', (host.getAttribute('data-donepk') || ('The peg is on ' + un(st.at, BU, BU1) + ': that is the ' + TU + ' for the ' + BU + '.')) + ' Now hang the ' + fl + ': drag the block onto 0 on the ' + TOPN.toLowerCase() + ' rope.'); }
    else if (FX && st.fx && !st.done && !FXON) say('ok', host.getAttribute('data-fixdone') || ('The ' + fl + ' hangs at 0. Now drag the peg ' + (GL ? 'until the top rope reads ' + GL + ' ' + TU : 'out to the knot for ' + un(TO, BU, BU1)) + '.'));
    else if (FX && !st.done && !FXON) say('', how + ' Then drag the ' + fl + ' block onto 0 on the ' + TOPN.toLowerCase() + ' rope: it is added once.');
    else if (st.done) { host.classList.add('done', 'g-rate'); say('ok', host.getAttribute('data-done') || 'The peg is on ' + un(st.at, BU, BU1) + '.'); }
    else if (VIA && st.leg) { host.classList.add('g-rate1'); say('ok', host.getAttribute('data-done1') || 'The peg is on 1 ' + BU1 + '. Now drag it right, ' + (GL ? 'until the top rope reads ' + GL + ' ' + TU : 'out to the knot for ' + un(TO, BU, BU1)) + '.'); }
    else if (GL) say('', how + ' Each knot you pass adds the same amount on the top rope.');
    else if (STR) say('', how + (VIA ? ' Watch the arrows: what do you divide by, and what do you multiply by?' : ' Watch the arrow: what do you multiply by?'));
    else say('', 'Drag the wooden peg left along the ropes to the knot for ' + un(TO, BU, BU1) + '. Watch the arrow: what do you divide by?');
  }

  /* ── the 100-tile marble floor (5.15.01, standing rule 4): percent = out of 100, as a trial floor of 10 rows of 10 tiles.
       <div class="bd-pct" id="F1" data-to="39" [data-unit="tiles"] [data-name] [data-done] [data-read]></div>
       Drag from the first tile along the floor: the tiles are laid row by row (as a mason lays them) up to the tile under
       the finger; a full row shows its running count (10, 20, …) at its end; the tag counts "34 of 100 tiles". Let go on
       data-to → done ("39 of 100 tiles = 39% · not laid: 61 tiles = 61%"). Let go elsewhere → the tiles stay, with a hint
       that names the count as a percent and the rows + tiles still needed. Keyboard: Tab to the floor, ← / → one tile,
       ↑ / ↓ one row of 10, Enter lets go. data-static + data-show="k": a picture with k tiles laid (data-read = the readout).
       5.15.02, block frames: data-frames="2,4,5,10,20,25,50" — once the tiles are laid, a tray of wooden block frames
       appears; drag one onto the floor and the whole floor splits into equal blocks (runs of b tiles in laying order,
       alternate tints, block borders); tags "56 laid tiles = 14 blocks of 4 · the floor = 25 blocks of 4". Done only at the
       largest frame that fits both (simplest form); a frame that leaves tiles over, or a smaller one that fits, is answered
       with a message and stays on the floor. Keyboard: Tab to a frame, Enter. data-frame="b" (static or start) = a frame
       already on the floor; data-done1 = the message when the tiles are laid.
       5.15.03, the decimal point: data-dec — once the tiles are laid, a place board shows 0 | tens digit | ones digit of the count
       (ones, tenths, hundredths: a full row is 1 tenth, a tile 1 hundredth) with four gaps; drag the brass point chip into a gap
       (or Tab to a gap, Enter). Done only between the ones and the tenths (0.83); every other gap is answered with what it reads.
       data-pt="g" (static or start) = the point already placed; data-start = the first message (e.g. "Lay 0.94 of the floor").
       5.15.04, fraction strips: data-strips="2,4,5,10,20,25,50" data-den="25" data-to="68" — first drag the strip with the
       denominator's number of parts onto the floor (a wrong strip is answered and left in the tray); then the floor shows the
       parts (runs of 100/den tiles, block borders) and the drag shades whole parts only; done at data-to tiles. Keyboard:
       Tab to a strip, Enter; then arrows move one part (← →) or about a row (↑ ↓), Enter lets go. data-strip="d" = static.
       State ST['pc-'+id] = { k, done [, lay, f, pt, s, ws] }. ── */
  function Pct(host) {
    var id = host.id, key = 'pc-' + id, STAT = host.hasAttribute('data-static'), st = STAT ? { k: +(host.getAttribute('data-show') || 0), done: 1 } : (ST[key] || { k: 0 });
    var TO = +(host.getAttribute('data-to') || 0), U = host.getAttribute('data-unit') || 'tiles', U1 = U.replace(/s$/, ''), PL = host.getAttribute('data-place') || 'floor', nm = host.getAttribute('data-name') || 'A trial floor of 100 tiles, 10 rows of 10';
    var FR = host.getAttribute('data-frames'); FR = FR ? FR.split(',').map(Number) : null;
    if (host.getAttribute('data-frame') && st.f == null) st.f = +host.getAttribute('data-frame');
    var STR = host.getAttribute('data-strips'); STR = STR ? STR.split(',').map(Number) : null;      // 5.15.04: fraction strips
    var DN = +(host.getAttribute('data-den') || 0);
    if (host.getAttribute('data-strip') && st.s == null) st.s = +host.getAttribute('data-strip');
    if (!STR && host.getAttribute('data-strip')) STR = [+host.getAttribute('data-strip')];
    var DEC = host.hasAttribute('data-dec'), TWO = FR || DEC || STR;                 // 5.15.03: the decimal point
    if (host.getAttribute('data-pt') && st.pt == null) st.pt = +host.getAttribute('data-pt');
    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    var CMP = (host.clientWidth || (host.closest('.bd-card') || {}).clientWidth || document.documentElement.clientWidth || 680) < 520;
    var TRH = TWO && !STAT ? (CMP ? (DEC ? 150 : 118) : 0) : DEC && STAT && CMP ? 76 : 0;
    var W = CMP ? 420 : 680, S = CMP ? 30 : 32, GX = CMP ? 36 : 40, GY = 14, GW = S * 10, H = GY + GW + (CMP ? 96 : 22) + TRH;
    var TX = CMP ? GX : GX + GW + (TWO ? 44 : 56), TY = CMP ? GY + GW + 30 : GY + 60;
    var FY = CMP ? GY + GW + 116 : TY + 128, FW = 54;                           // the tray of block frames
    var BY = CMP ? GY + GW + 104 : TY + 110, DW = 44, GP = 26, CHY = BY + 84;    // the place board (digit boxes, gaps) and the point chip
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-pcsvg', role: STAT ? 'img' : 'slider', tabindex: STAT ? -1 : 0,
      'aria-label': nm + '. ' + (STAT ? st.k + ' of 100 ' + U + ' are laid.' + (st.f ? ' The ' + PL + ' is split into blocks of ' + st.f + '.' : '') : 'Drag from the first ' + U1 + ' along the ' + PL + ' to lay ' + U + ' row by row, ' + (TO ? 'until ' + TO + ' ' + U + ' are laid' : 'and let go') + '. Keyboard: left and right arrows lay or lift one tile, up and down one row of 10, Enter lets go.' + (FR ? ' Then drag a block frame onto the ' + PL + '; keyboard: Tab to a frame and press Enter.' : '') + (DEC ? ' Then drag the decimal point into the right place on the board; keyboard: Tab to a place and press Enter.' : '')),
      'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': st.k }, host);
    var rd = el('p', 'bd-rread'); host.appendChild(rd);
    var fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); if (!STAT) host.appendChild(fb);
    function say(cl, t) { fb.className = 'bd-fb' + (cl ? ' ' + cl : ''); fb.textContent = t; }
    var hold = null, fh = null, ph = null;
    function PS() { return st.s ? 100 / st.s : 1; }                            // tiles in one part of the strip on the floor
    function canLay() { return !STAT && !st.done && (STR ? !!st.s : !laid()); }
    function laid() { if (STR) return false; return TWO ? st.lay || STAT || host.hasAttribute('data-frame') : st.done; }
    function dg(k) { return ['0', String(Math.floor(k / 10)), String(k % 10)]; }
    function dec(k) { return '0.' + Math.floor(k / 10) + (k % 10); }
    function rd2(k, g) { var d = dg(k); return g === 0 ? '0.0' + d[1] + d[2] : g === 1 ? '0.' + d[1] + d[2] : g === 2 ? (d[1] === '0' ? '0.' + d[2] : d[1] + '.' + d[2]) : String(k); }
    function gx(g) { return TX + g * (GP + DW) + GP / 2; }
    function rows(k) { var r = Math.floor(k / 10), t = k % 10; return (r ? r + ' full row' + (r === 1 ? '' : 's') + ' of 10' : '') + (r && t ? ' and ' : '') + (t ? t + ' more' : ''); }
    function frac(k, b) { return (k / b) + '/' + (100 / b); }
    function draw() {
      svg.innerHTML = ''; var k = hold !== null ? hold : st.k, f = STR ? (st.s ? PS() : null) : hold === null ? st.f : null;
      NS('rect', { x: GX - 6, y: GY - 6, width: GW + 12, height: GW + 12, rx: 6, fill: '#bda57a', stroke: '#7a6040', 'stroke-width': 2 }, svg);
      for (var i = 0; i < 100; i++) { var r = Math.floor(i / 10), c = i % 10, x = GX + c * S, y = GY + r * S, on = i < k, odd = f && Math.floor(i / f) % 2;
        var ov = f && on && i >= k - k % f;                                   // laid stones a frame leaves over
        var t = NS('rect', { x: x + 1.5, y: y + 1.5, width: S - 3, height: S - 3, rx: 2, class: 'pctile' + (canLay() && i === k ? ' cue' : ''), 'data-i': i,
          fill: ov ? '#f6d5cf' : on ? (odd ? '#e4e8ee' : '#fbf9f4') : (odd ? '#c6ad80' : '#d9c7a3'), stroke: ov ? '#b03a2e' : on ? '#a39b8a' : '#c4ad82', 'stroke-width': ov ? 2.4 : on ? 1.4 : 1, 'stroke-dasharray': on || f ? '' : '3 3' }, svg);
        if (on && (i * 7) % 5 === 0) NS('path', { d: 'M' + (x + 6) + ' ' + (y + S * .7) + ' Q' + (x + S / 2) + ' ' + (y + S * .45) + ' ' + (x + S - 6) + ' ' + (y + S * .55), stroke: '#c8c1b3', 'stroke-width': 1.2, fill: 'none', 'pointer-events': 'none' }, svg); }
      if (f) { var d = '';                                                     // block borders: between neighbors in different blocks
        for (var j = 0; j < 100; j++) { var rr2 = Math.floor(j / 10), cc = j % 10, xx = GX + cc * S, yy = GY + rr2 * S;
          if (cc < 9 && Math.floor(j / f) !== Math.floor((j + 1) / f)) d += 'M' + (xx + S) + ' ' + yy + ' V' + (yy + S) + ' ';
          if (rr2 < 9 && Math.floor(j / f) !== Math.floor((j + 10) / f)) d += 'M' + xx + ' ' + (yy + S) + ' H' + (xx + S) + ' '; }
        NS('path', { d: d, stroke: '#6b3d12', 'stroke-width': 3, 'stroke-linecap': 'round', fill: 'none', 'pointer-events': 'none' }, svg); }
      else for (var rr = 1; rr <= 10; rr++) if (k >= rr * 10) NS('text', { x: GX + GW + 10, y: GY + rr * S - S / 2 + 5, 'font-size': 13, 'font-weight': 900, fill: '#6b4700', text: rr * 10 }, svg);   // running count at each full row
      var done = st.done && hold === null, pc = done || (FR && laid() && hold === null) ? k + '%' : '';
      function tg(y, t, q) { var fs = Math.max(13, Math.min(15, (W - TX - 24) / (t.length * .56))), w = Math.max(80, t.length * fs * .56 + 18); NS('rect', { x: TX, y: y - 16, width: w, height: 28, rx: 7, fill: q ? '#fff6dc' : '#fffaf0', stroke: q ? '#c9952e' : '#7a4b1b', 'stroke-width': 2 }, svg);
        NS('text', { x: TX + 10, y: y + 4, 'font-size': fs, 'font-weight': 900, fill: '#14213D', text: t }, svg); }
      if (STR) { var pp = PS();
        if (st.s) { tg(TY, (k / pp) + ' part' + (k / pp === 1 ? '' : 's') + ' \u00d7 ' + pp + ' = ' + k + ' ' + U + (done ? ' = ' + k + '%' : ''), true); tg(TY + (CMP ? 36 : 44), 'Strip: ' + st.s + ' parts of ' + pp + ' ' + U); }
        else { tg(TY, (DN ? 'The fraction is in ' + DN + 'ths' : 'Pick a strip'), true); tg(TY + (CMP ? 36 : 44), 'The ' + PL + ': 100 ' + U); } }
      else if (f) { var fits = k % f === 0;
        tg(TY, k + ' laid = ' + (fits ? (k / f) + ' blocks of ' + f : Math.floor(k / f) + ' blocks of ' + f + ' + ' + (k % f) + ' over'), true);
        tg(TY + (CMP ? 36 : 44), 'The ' + PL + ' = ' + (100 / f) + ' blocks of ' + f); }
      else if (DEC) { tg(TY, 'Laid: ' + k + ' of 100 ' + U + (laid() && hold === null ? ' = ' + k + '%' : ''), true);
        tg(TY + (CMP ? 36 : 44), laid() && hold === null || hold !== null || k ? Math.floor(k / 10) + ' tenths + ' + (k % 10) + ' hundredths' : 'A row is 1 tenth, a ' + U1 + ' 1 hundredth'); }
      else { tg(TY, 'Laid: ' + k + ' of 100 ' + U + (pc ? ' = ' + pc : ''), true);
        tg(TY + (CMP ? 36 : 44), 'Not laid: ' + (100 - k) + ' ' + U + (done && !FR ? ' = ' + (100 - k) + '%' : '')); }
      if (!CMP && TO && !STAT && !TWO) NS('text', { x: TX, y: TY + 96, 'font-size': 14, 'font-weight': 800, fill: '#6b4700', text: 'Each ' + U1 + ' is 1 of 100: 1%.' }, svg);
      if (!STAT && !st.done && (FR ? laid() : STR && !st.s)) {                    // the tray of block frames / fraction strips
        NS('text', { x: TX, y: FY - 14, 'font-size': 14, 'font-weight': 900, fill: '#6b4700', text: (STR ? 'Fraction strips' : 'Block frames') + ': drag one onto the ' + PL }, svg);
        (FR || STR).forEach(function (b, n) { var p = fpos(n), on = (STR ? st.ws : st.f) === b;
          var fg = NS('g', { class: 'pcframe' + (n === 0 ? ' cue' : ''), 'data-b': b, tabindex: 0, role: 'button', 'aria-label': (STR ? 'Fraction strip of ' + b + ' equal parts' : 'Block frame of ' + b + ' ' + U) + (on ? ', on the ' + PL : '') + '. Press Enter to put it on the ' + PL + '.' }, svg);
          NS('rect', { x: p[0], y: p[1], width: FW - 8, height: 40, rx: 6, fill: on ? '#f3e3b8' : '#c58b4a', stroke: '#6b3d12', 'stroke-width': 2 }, fg);
          NS('rect', { x: p[0] + 6, y: p[1] + 6, width: FW - 20, height: 28, rx: 3, fill: on ? '#fffaf0' : '#e8d3a8', stroke: '#6b3d12', 'stroke-width': 1.2 }, fg);
          NS('text', { x: p[0] + (FW - 8) / 2, y: p[1] + 26, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 900, fill: '#14213D', text: b }, fg); });
        if (fh) { NS('rect', { x: fh[1] - 23, y: fh[2] - 20, width: FW - 8, height: 40, rx: 6, fill: '#c58b4a', stroke: '#6b3d12', 'stroke-width': 2, opacity: .85, 'pointer-events': 'none' }, svg);
          NS('text', { x: fh[1], y: fh[2] + 6, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 900, fill: '#fffaf0', text: fh[0], 'pointer-events': 'none' }, svg); }
      }
      if (DEC && (laid() || STAT) && hold === null) {                          // the place board: ones . tenths hundredths
        var d3 = dg(k), lab = ['ones', 'tenths', 'hundredths'], ok = st.pt === 1;
        for (var q = 0; q < 3; q++) { var bx = TX + GP + q * (GP + DW);
          NS('text', { x: bx + DW / 2, y: BY - 6, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 800, fill: '#6b4700', text: lab[q] }, svg);
          NS('rect', { x: bx, y: BY, width: DW, height: 44, rx: 6, fill: ok && q ? '#eaf6ee' : '#fffaf0', stroke: '#7a4b1b', 'stroke-width': 2 }, svg);
          NS('text', { x: bx + DW / 2, y: BY + 31, 'text-anchor': 'middle', 'font-size': 26, 'font-weight': 900, fill: '#14213D', text: d3[q] }, svg); }
        for (var g = 0; g < 4; g++) { var on2 = st.pt === g;
          var gg = NS('g', { class: 'pcgap', 'data-g': g, tabindex: STAT || st.done ? -1 : 0, role: STAT ? 'presentation' : 'button', 'aria-label': 'Put the decimal point ' + ['before the ones digit', 'between the ones and the tenths', 'between the tenths and the hundredths', 'after the hundredths'][g] + '. It reads ' + rd2(k, g) + '.' }, svg);
          NS('rect', { x: gx(g) - GP / 2 + 2, y: BY, width: GP - 4, height: 44, rx: 4, fill: on2 ? (g === 1 ? '#d8f0df' : '#f6d5cf') : 'rgba(255,255,255,0)', stroke: STAT || st.done ? 'none' : '#c9a86a', 'stroke-dasharray': '3 3' }, gg);
          if (on2) NS('circle', { cx: gx(g), cy: BY + 36, r: 6, fill: g === 1 ? '#1e7a4c' : '#b03a2e', stroke: '#6b4700', 'stroke-width': 1.5 }, gg); }
        if (!STAT && !st.done) {
          NS('text', { x: TX, y: CHY - 10, 'font-size': 14, 'font-weight': 900, fill: '#6b4700', text: 'Drag the decimal point onto the board' }, svg);
          var cg = NS('g', { class: 'pcpt cue', tabindex: -1 }, svg);
          NS('rect', { x: TX, y: CHY, width: 46, height: 40, rx: 8, fill: '#c58b4a', stroke: '#6b3d12', 'stroke-width': 2 }, cg);
          NS('circle', { cx: TX + 23, cy: CHY + 20, r: 8, fill: '#f2c14e', stroke: '#6b3d12', 'stroke-width': 2 }, cg);
          if (ph) NS('circle', { cx: ph[0], cy: ph[1], r: 9, fill: '#f2c14e', stroke: '#6b3d12', 'stroke-width': 2, opacity: .9, 'pointer-events': 'none' }, svg); }
      }
      var R = host.getAttribute('data-read');
      if (R && STAT) rd.innerHTML = R;
      else if (STR && st.done && hold === null) rd.innerHTML = (k / PS()) + '/' + st.s + ' = ' + (k / PS()) + ' parts of ' + PS() + ' ' + U + ' = <b>' + k + '/100 = ' + k + '%</b>';
      else if (STR && st.s) rd.innerHTML = (k / PS()) + ' of ' + st.s + ' parts shaded: ' + k + ' of 100 ' + U + '.';
      else if (STR) rd.innerHTML = 'Pick the strip with the right number of equal parts' + (DN ? ': the fraction is in ' + DN + 'ths.' : '.');
      else if (FR && f && k % f === 0) rd.innerHTML = k + '% = ' + k + '/100 &#183; blocks of ' + f + ': <b>' + frac(k, f) + '</b>' + (st.done ? ' &#183; simplest form' : '');
      else if (DEC && st.done && hold === null) rd.innerHTML = '<b>' + k + '%</b> = ' + Math.floor(k / 10) + ' tenths ' + (k % 10) + ' hundredths = <b>' + dec(k) + '</b>' + (k % 10 ? '' : ' = 0.' + (k / 10));
      else if (DEC && laid() && hold === null) rd.innerHTML = k + ' of 100 ' + U + ' = <b>' + k + '%</b> = ' + k + ' hundredths.' + (st.pt != null ? ' The board reads ' + rd2(k, st.pt) + '.' : ' Where does the decimal point go?');
      else if (FR && laid()) rd.innerHTML = k + ' of 100 ' + U + ' laid = <b>' + k + '%</b> = ' + k + '/100.' + (f ? ' Blocks of ' + f + ' leave ' + (k % f) + ' over.' : ' Now group them into equal blocks.');
      else rd.innerHTML = done ? '<b>' + k + '</b> of 100 ' + U + ' = <b>' + k + '%</b> &#183; not laid: ' + (100 - k) + ' ' + U + ' = ' + (100 - k) + '% &#183; ' + k + '% + ' + (100 - k) + '% = 100%' : k + ' of 100 ' + U + ' laid' + (k ? ' (' + rows(k) + ')' : '') + '.';
      svg.setAttribute('aria-valuenow', k);
    }
    function fpos(n) { var per = 4; return [TX + (n % per) * FW, FY + Math.floor(n / per) * 48]; }
    function idx(e) { var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
      var c = Math.floor((x - GX) / S), rw = Math.floor((y - GY) / S); if (rw < 0) return 0; if (rw > 9) return 100; c = Math.max(-1, Math.min(9, c)); return snap(Math.max(0, Math.min(100, rw * 10 + c + 1))); }
    function snap(k) { return STR && st.s ? Math.min(100, Math.ceil(k / PS()) * PS()) : k; }
    function pt(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    function drop(k) {
      if (STAT || st.done || (TWO && !STR && st.lay) || (STR && !st.s)) return false; hold = null; st.k = k; ST[key] = st; save();
      if (k === TO && FR) { st.lay = 1; ST[key] = st; save(); host.classList.add('g-laid'); draw();
        say('ok', host.getAttribute('data-done1') || (k + ' ' + U + ' are laid: ' + k + '% = ' + k + '/100. Now drag a block frame onto the ' + PL + ': find the biggest equal block that fills both the laid part and the whole ' + PL + '.'));
        document.dispatchEvent(new CustomEvent('bd-check')); return false; }
      if (k === TO && DEC) { st.lay = 1; ST[key] = st; save(); host.classList.add('g-laid'); draw();
        say('ok', host.getAttribute('data-done1') || (k + ' ' + U + ' are laid: ' + Math.floor(k / 10) + ' full rows (' + Math.floor(k / 10) + ' tenths) and ' + (k % 10) + ' more (' + (k % 10) + ' hundredths). Now drag the decimal point into the right place on the board.'));
        document.dispatchEvent(new CustomEvent('bd-check')); return false; }
      if (k === TO) { st.done = 1; ST[key] = st; save(); host.classList.add('done', 'g-pct'); draw();
        say('ok', host.getAttribute('data-done') || (k + ' ' + U + ' out of 100 are laid: ' + k + '%. The ' + (100 - k) + ' ' + U + ' not laid are ' + (100 - k) + '%, and ' + k + '% + ' + (100 - k) + '% = 100%, the whole ' + PL + '.'));
        host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); return true; }
      draw();
      if (STR) say('bad', 'That is ' + (k / PS()) + ' part' + (k / PS() === 1 ? '' : 's') + ' of ' + st.s + ': ' + (k / PS()) + ' \u00d7 ' + PS() + ' = ' + k + ' ' + U + ', ' + k + '%. ' + (TO ? 'You need ' + (TO / PS()) + ' parts. ' + (k < TO ? 'Keep shading.' : 'Drag back to lift some.') : ''));
      else if (DEC) say('bad', 'That is ' + k + ' ' + (k === 1 ? U1 : U) + ': ' + Math.floor(k / 10) + ' tenths and ' + (k % 10) + ' hundredths, ' + dec(k) + '. ' + (TO ? 'You need ' + dec(TO) + ': ' + rows(TO) + '. ' + (k < TO ? 'Keep laying.' : 'Lift some ' + U + ': drag back.') : ''));
      else say('bad', 'That is ' + k + ' ' + (k === 1 ? U1 : U) + ': ' + k + ' out of 100 is ' + k + '%. ' + (TO ? 'You need ' + TO + ': ' + rows(TO) + '. ' + (k < TO ? 'Keep laying.' : 'Lift some ' + U + ': drag back.') : ''));
      document.dispatchEvent(new CustomEvent('bd-check')); return false;
    }
    function place(g) {                                                       // put the decimal point in gap g of the board
      if (STAT || st.done || !laid()) return false; ph = null; st.pt = g; ST[key] = st; save();
      var k = st.k, a = Math.floor(k / 10), b = k % 10, W1 = 'whole ' + PL;
      if (g !== 1) { draw();
        say('bad', 'That reads ' + rd2(k, g) + ': ' + (g === 3 ? k + ' ' + W1 + 's. The laid part is less than one ' + W1 + ', so the ones place is 0.' :
          g === 2 ? (a ? a + ' ' + W1 + (a === 1 ? '' : 's') + ' and ' + b + ' tenths. The laid part is less than one ' + W1 + ', so the ones place is 0.' : b + ' tenths, as if ' + b + ' full rows were laid. Only ' + b + ' ' + (b === 1 ? U1 : U) + ' are laid, and each one is 1 hundredth.') :
          (a ? 'the ' + a + ' would be hundredths, only ' + a + ' ' + (a === 1 ? U1 : U) + '. But ' + a + ' full rows are laid, and each row is 1 tenth.' : 'the ' + b + ' would be thousandths, less than one ' + U1 + '. Each ' + U1 + ' is 1 hundredth.')) + ' Try another place.');
        document.dispatchEvent(new CustomEvent('bd-check')); return false; }
      st.done = 1; ST[key] = st; save(); host.classList.add('done', 'g-pct'); draw();
      say('ok', host.getAttribute('data-done') || (a + ' rows = ' + a + ' tenths and ' + b + ' ' + (b === 1 ? U1 : U) + ' = ' + b + ' hundredths, so ' + k + '% = ' + dec(k) + '.'));
      host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); return true;
    }
    function strip(b) {                                                       // put a fraction strip on the floor
      if (STAT || st.done || st.s) return false; fh = null;
      if (DN && b !== DN) { st.ws = b; ST[key] = st; save(); draw(); say('bad', 'That strip has ' + b + ' equal parts, but the fraction is in ' + DN + 'ths: the whole is cut into ' + DN + ' equal parts. Try another strip.'); document.dispatchEvent(new CustomEvent('bd-check')); return false; }
      st.s = b; st.ws = null; st.k = 0; ST[key] = st; save(); host.classList.add('g-laid'); draw();
      say('ok', host.getAttribute('data-done1') || ('The strip cuts the ' + PL + ' into ' + b + ' equal parts: each part covers 100 \u00f7 ' + b + ' = ' + PS() + ' ' + U + '. Now drag along the ' + PL + ' to shade ' + (TO / PS()) + ' parts.'));
      document.dispatchEvent(new CustomEvent('bd-check')); return false;
    }
    function frame(b) {                                                       // put a block frame on the floor
      if (STR) return strip(b);
      if (STAT || st.done || !laid()) return false; fh = null; st.f = b; ST[key] = st; save();
      var k = st.k, g = gcd(k, 100);
      if (k % b) { draw(); say('bad', k + ' laid ' + U + ' make ' + Math.floor(k / b) + ' blocks of ' + b + ' and ' + (k % b) + ' ' + (k % b === 1 ? U1 : U) + ' left over. A frame must fill the laid part exactly: try another.'); document.dispatchEvent(new CustomEvent('bd-check')); return false; }
      if (b !== g) { draw(); say('bad', k + '% = ' + frac(k, b) + ' with blocks of ' + b + '. Both numbers can still be split into bigger equal blocks: try a bigger frame.'); document.dispatchEvent(new CustomEvent('bd-check')); return false; }
      st.done = 1; ST[key] = st; save(); host.classList.add('done', 'g-pct'); draw();
      say('ok', host.getAttribute('data-done') || (k + '% = ' + k + '/100 = ' + frac(k, b) + ': ' + (k / b) + ' blocks of ' + b + ' out of ' + (100 / b) + '. No bigger frame fits both, so ' + frac(k, b) + ' is in simplest form.'));
      host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); return true;
    }
    if (!STAT) {
      var drag = false, fdrag = null, pdrag = false;
      svg.addEventListener('pointerdown', function (e) { if (st.done) return;
        if (DEC && laid() && e.target.closest && e.target.closest('.pcpt')) { pdrag = true; ph = pt(e); e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {} host.classList.add('held'); draw(); return; }
        var fg = e.target.closest && e.target.closest('.pcframe');
        if (fg && (STR ? !st.s : laid())) { var q = pt(e); fdrag = +fg.getAttribute('data-b'); fh = [fdrag, q[0], q[1]]; e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {} host.classList.add('held'); draw(); return; }
        if (!canLay()) return;
        drag = true; hold = idx(e); e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {} host.classList.add('held'); draw(); });
      svg.addEventListener('pointermove', function (e) { if (pdrag) { ph = pt(e); draw(); return; } if (fdrag) { var q = pt(e); fh = [fdrag, q[0], q[1]]; draw(); return; } if (!drag) return; var k = idx(e); if (k !== hold) { hold = k; draw(); } });
      var end = function () {
        if (pdrag) { pdrag = false; var q2 = ph; ph = null; host.classList.remove('held'); var best = -1, bd = 1e9;
          for (var g = 0; g < 4; g++) { var dd = Math.abs(q2[0] - gx(g)); if (dd < bd) { bd = dd; best = g; } }
          if (bd < GP / 2 + DW / 2 && q2[1] > BY - 30 && q2[1] < BY + 74) place(best); else { draw(); say('', 'Drag the decimal point onto the board, between two digits.'); } return; }
        if (fdrag) { var b = fdrag, q = fh; fdrag = null; fh = null; host.classList.remove('held');
          if (q[1] > GX - 10 && q[1] < GX + GW + 10 && q[2] > GY - 10 && q[2] < GY + GW + 10) frame(b); else { draw(); say('', 'Drag the frame onto the ' + PL + '.'); } return; }
        if (!drag) return; drag = false; host.classList.remove('held'); drop(hold); };
      svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
      svg.addEventListener('keydown', function (e) { if (st.done) return;
        var gp = e.target.closest && e.target.closest('.pcgap');
        if (gp && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); var g = +gp.getAttribute('data-g'); place(g); var ng = $('.pcgap[data-g="' + g + '"]', svg); if (ng && !st.done) ng.focus(); else svg.focus(); return; }
        var fg = e.target.closest && e.target.closest('.pcframe');
        if (fg && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); var b = +fg.getAttribute('data-b'); frame(b); if (STR && st.s) { svg.focus(); return; } var nf = $('.pcframe[data-b="' + b + '"]', svg); if (nf) nf.focus(); return; }
        if (!canLay()) return;
        var k = hold === null ? st.k : hold, m = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 10, ArrowUp: -10 }[e.key];
        if (m && STR) m = m > 0 ? Math.max(PS(), m > 1 ? 10 : 1) : -Math.max(PS(), m < -1 ? 10 : 1);
        if (m) { e.preventDefault(); hold = Math.max(0, Math.min(100, STR ? Math.max(0, Math.ceil((k + m) / PS()) * PS()) : k + m)); if (STR && m < 0) hold = Math.max(0, Math.floor((k + m) / PS()) * PS()); draw(); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drop(k); if (FR && st.lay) { var f0 = $('.pcframe', svg); if (f0) f0.focus(); } if (DEC && st.lay) { var g0 = $('.pcgap', svg); if (g0) g0.focus(); } } });
    }
    host._pc = { st: st, drop: drop, frame: frame, strip: strip, place: place, gap: function (g) { return [gx(g), BY + 22]; }, chip: function () { return [TX + 23, CHY + 20]; }, W: W, H: H, S: S, GX: GX, GY: GY, tile: function (i) { return [GX + (i % 10) * S + S / 2, GY + Math.floor(i / 10) * S + S / 2]; },
      fr: function (b) { var n = (FR || STR) ? (FR || STR).indexOf(b) : -1, p = fpos(n); return [p[0] + (FW - 8) / 2, p[1] + 20]; } };
    draw();
    if (STAT) return;
    if (st.done) { host.classList.add('done', 'g-pct'); say('ok', host.getAttribute('data-done') || (STR ? (st.k / PS()) + '/' + st.s + ' = ' + st.k + '%.' : DEC ? st.k + '% = ' + dec(st.k) + '.' : FR && st.f ? st.k + '% = ' + frac(st.k, st.f) + '.' : st.k + ' of 100 ' + U + ' = ' + st.k + '%.')); }
    else if (STR && st.s) { host.classList.add('g-laid'); say('ok', 'Each part of the strip covers ' + PS() + ' ' + U + '. Drag along the ' + PL + ' to shade ' + (TO / PS()) + ' parts.'); }
    else if (STR) say('', host.getAttribute('data-start') || ('Pick the fraction strip with the right number of equal parts and drag it onto the ' + PL + '.'));
    else if (DEC && laid()) { host.classList.add('g-laid'); say('ok', host.getAttribute('data-done1') || (st.k + ' ' + U + ' are laid. Now drag the decimal point into the right place on the board.')); }
    else if (FR && laid()) { host.classList.add('g-laid'); say('ok', host.getAttribute('data-done1') || (st.k + ' ' + U + ' are laid: ' + st.k + '% = ' + st.k + '/100. Now drag a block frame onto the ' + PL + '.')); }
    else if (host.getAttribute('data-start')) say('', host.getAttribute('data-start'));
    else say('', 'Drag from the first ' + U1 + ' along the ' + PL + ' to lay ' + U + ' row by row' + (TO ? ' until ' + TO + ' ' + U + ' are laid' : '') + '. Each full row is 10 ' + U + '.');
  }

  /* ── the benchmark beam (5.15.05, standing rule 4): percent of a quantity.
       <div class="bd-beam" id="B1" data-q="430" data-to="70" [data-half] [data-left] [data-unit="stones"] [data-name] [data-done] [data-read]></div>
       A wooden beam: the whole (data-q) is written under 100%, and the beam is cut into ten 10% sections (data-half: and half-
       sections of 5%). Drag from the left end along the beam: a brass bracket covers the beam up to the finger, snapped to 10%
       (or 5%) steps; let go on data-to → done: each covered section shows its value (q/10) and the tag reads "70% = 7 × 43 =
       301". Let go elsewhere → the bracket stays, with a message naming the sections it covers and the ones needed. data-left:
       when done, the rest of the beam is marked "100% − 70% = 30%" with its value (word problems: what is left).
       Find the whole (5.15.06): data-part="24" — the bracket's value is known and the whole is hidden ("100% = ?"); when the
       bracket covers data-to, the tags read "30% = 24 · 10% = 24 ÷ 3 = 8 · 100% = 80". Keyboard: Tab to the beam, ← / → one
       step, Enter lets go. data-static + data-show="p": a picture with the bracket at p% (data-vals: show section values).
       State ST['bm-'+id] = { p, done }. ── */
  function Beam(host) {
    var id = host.id, key = 'bm-' + id, STAT = host.hasAttribute('data-static'), st = STAT ? { p: +(host.getAttribute('data-show') || 0), done: host.hasAttribute('data-vals') ? 1 : 0 } : (ST[key] || { p: 0 });
    var Q = +(host.getAttribute('data-q') || 0), TO = +(host.getAttribute('data-to') || 0), HALF = host.hasAttribute('data-half'), LEFT = host.hasAttribute('data-left');
    var PART = host.getAttribute('data-part'), U = host.getAttribute('data-unit') || '', nm = host.getAttribute('data-name') || 'A beam cut into ten 10% sections';
    var STEP = HALF ? 5 : 10, TEN = Q / 10;
    var CMP = (host.clientWidth || (host.closest('.bd-card') || {}).clientWidth || document.documentElement.clientWidth || 680) < 520;
    var W = CMP ? 420 : 680, X0 = CMP ? 22 : 40, BW = W - 2 * X0, BY = 64, BH = CMP ? 44 : 48, TY = BY + BH + 84, H = TY + 58;
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-bmsvg', role: STAT ? 'img' : 'slider', tabindex: STAT ? -1 : 0,
      'aria-label': nm + '. ' + (PART ? 'The whole is not known. ' : 'The whole, 100%, is ' + Q + (U ? ' ' + U : '') + '. ') + (STAT ? 'The bracket covers ' + st.p + '%.' : 'Drag from the left end along the beam to cover ' + (TO ? TO + '%' : 'a percent') + ' with the bracket. Keyboard: left and right arrows move the bracket ' + STEP + '%, Enter lets go.'),
      'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': st.p }, host);
    var rd = el('p', 'bd-rread'); host.appendChild(rd);
    var fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); if (!STAT) host.appendChild(fb);
    function say(cl, t) { fb.className = 'bd-fb' + (cl ? ' ' + cl : ''); fb.textContent = t; }
    function fmt(n) { return String(Math.round(n * 100) / 100); }
    function px(p) { return X0 + BW * p / 100; }
    function secs(p) { var n = Math.floor(p / 10), h = p % 10; return (n ? n + ' section' + (n === 1 ? '' : 's') + ' of 10%' : '') + (n && h ? ' and ' : '') + (h ? 'half a section (5%)' : ''); }
    function val(p) { return PART ? +PART / TO * p : Q * p / 100; }
    var hold = null;
    function draw() {
      svg.innerHTML = ''; var p = hold !== null ? hold : st.p, done = st.done && hold === null, W0 = PART ? +PART * 100 / TO : Q;
      for (var t = 0; t <= 100; t += 10) { NS('text', { x: px(t), y: BY - 12, 'text-anchor': 'middle', 'font-size': CMP ? 11 : 13, 'font-weight': 800, fill: '#6b4700', text: t + '%' }, svg); }
      NS('rect', { x: X0, y: BY, width: BW, height: BH, rx: 5, fill: '#c9a26b', stroke: '#6b3d12', 'stroke-width': 2.5 }, svg);
      for (var g = 0; g < 4; g++) NS('path', { d: 'M' + (X0 + 6) + ' ' + (BY + 9 + g * BH / 4.4) + ' Q' + (X0 + BW / 2) + ' ' + (BY + 5 + g * BH / 4.4) + ' ' + (X0 + BW - 6) + ' ' + (BY + 11 + g * BH / 4.4), stroke: '#b48a52', 'stroke-width': 1.2, fill: 'none', 'pointer-events': 'none' }, svg);   // wood grain
      if (p > 0) NS('rect', { x: X0, y: BY - 4, width: px(p) - X0, height: BH + 8, rx: 4, fill: 'rgba(242,193,78,.55)', stroke: '#8a5a00', 'stroke-width': 3, class: 'bmbr' }, svg);
      if (done && LEFT && p < 100) NS('rect', { x: px(p), y: BY, width: px(100) - px(p), height: BH, fill: 'url(#bmhatch)', stroke: 'none' }, svg);
      for (var k = 1; k < 10; k++) NS('path', { d: 'M' + px(k * 10) + ' ' + BY + ' V' + (BY + BH), stroke: '#6b3d12', 'stroke-width': 2 }, svg);
      if (HALF) for (var h2 = 5; h2 < 100; h2 += 10) if (!done || h2 > p) NS('path', { d: 'M' + px(h2) + ' ' + (BY + BH * .3) + ' V' + (BY + BH * .7), stroke: '#6b3d12', 'stroke-width': 1.2, 'stroke-dasharray': '3 3' }, svg);
      if (done) for (var s2 = 0; s2 + 10 <= p; s2 += 10) NS('text', { x: px(s2 + 5), y: BY + BH / 2 + 6, 'text-anchor': 'middle', 'font-size': CMP ? 13 : 16, 'font-weight': 900, fill: '#14213D', text: fmt(val(10)) }, svg);
      if (done && p % 10) NS('text', { x: px(p - 2.5), y: BY + BH / 2 + 5, 'text-anchor': 'middle', 'font-size': CMP ? 10 : 12, 'font-weight': 900, fill: '#14213D', text: fmt(val(5)) }, svg);
      if (!STAT && !done && hold === null && !st.p) NS('rect', { x: X0 + 2, y: BY + 2, width: BW / 20, height: BH - 4, rx: 3, fill: 'rgba(255,255,255,.35)', class: 'cue' }, svg);
      if (p > 0) { var lab = p + '%' + (done ? ' = ' + fmt(val(p)) : ''), lx = Math.max(X0 + 30, Math.min(px(p) - 4, W - 30));
        NS('path', { d: 'M' + X0 + ' ' + (BY + BH + 10) + ' V' + (BY + BH + 16) + ' H' + px(p) + ' V' + (BY + BH + 10), stroke: '#8a5a00', 'stroke-width': 2.5, fill: 'none' }, svg);
        NS('text', { x: (X0 + px(p)) / 2, y: BY + BH + 34, 'text-anchor': 'middle', 'font-size': CMP ? 14 : 16, 'font-weight': 900, fill: '#8a5a00', text: lab }, svg); }
      if (done && LEFT && p < 100) NS('text', { x: (px(p) + px(100)) / 2, y: BY + BH + 34, 'text-anchor': 'middle', 'font-size': CMP ? 12 : 14, 'font-weight': 900, fill: '#6b3d12', text: (100 - p) + '% left = ' + fmt(val(100 - p)) }, svg);
      NS('text', { x: px(100), y: BY + BH + 52, 'text-anchor': 'end', 'font-size': CMP ? 13 : 15, 'font-weight': 900, fill: '#14213D', text: '100% = ' + (PART && !done ? '?' : fmt(W0)) + (U ? ' ' + U : '') }, svg);
      function tg(x, y, t, q) { var fs = Math.max(10, Math.min(15, (W - x - 26) / (t.length * .56))), w = t.length * fs * .56 + 18; NS('rect', { x: x, y: y - 16, width: w, height: 28, rx: 7, fill: q ? '#fff6dc' : '#fffaf0', stroke: q ? '#c9952e' : '#7a4b1b', 'stroke-width': 2 }, svg);
        NS('text', { x: x + 9, y: y + 4, 'font-size': fs, 'font-weight': 900, fill: '#14213D', text: t }, svg); return w; }
      var nS = Math.floor(p / 10), t1 = 'Bracket: ' + (p ? (nS ? nS + ' × 10%' : '') + (p % 10 ? (nS ? ' + ' : '') + '5%' : '') + ' = ' + p + '%' : 'drag from the left end'), t2;
      if (PART) t2 = done ? p + '% = ' + PART + ' · 10% = ' + PART + ' ÷ ' + (p / 10) + ' = ' + fmt(val(10)) + ' · 100% = ' + fmt(W0) : p + '% is the part you know: ' + PART + (U ? ' ' + U : '');
      else t2 = done ? '10% = ' + fmt(TEN) + ' · ' + p + '% = ' + (Math.floor(p / 10) ? Math.floor(p / 10) + ' × ' + fmt(TEN) : '') + (p % 10 ? (Math.floor(p / 10) ? ' + ' : '') + fmt(TEN / 2) : '') + ' = ' + fmt(val(p)) : '10% = ' + Q + ' ÷ 10 = ?';
      tg(X0, TY, t1, true); tg(X0, TY + 36, t2, false);
      var R = host.getAttribute('data-read');
      rd.innerHTML = R && STAT ? R : done ? (PART ? '<b>' + p + '%</b> = ' + PART + ' &#183; 10% = ' + fmt(val(10)) + ' &#183; the whole = <b>' + fmt(W0) + '</b>' : '<b>' + p + '% of ' + Q + '</b> = ' + fmt(val(p)) + (LEFT ? ' &#183; left: ' + (100 - p) + '% = ' + fmt(val(100 - p)) : '')) : (p ? 'The bracket covers ' + p + '% of the beam.' : 'The beam is the whole' + (PART ? '' : ': ' + Q + (U ? ' ' + U : '')) + '.');
      svg.setAttribute('aria-valuenow', p);
    }
    var defs = '<pattern id="bmhatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="rgba(255,255,255,.25)"/><path d="M0 0 V8" stroke="#6b3d12" stroke-width="2" opacity=".35"/></pattern>';
    var _d = draw; draw = function () { _d(); var df = NS('defs', {}, svg); df.innerHTML = defs; svg.insertBefore(df, svg.firstChild); };
    function at(e) { var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W; var p = (x - X0) / BW * 100; return Math.max(0, Math.min(100, Math.ceil(p / STEP - 1e-6) * STEP)); }
    function drop(p) {
      if (STAT || st.done) return false; hold = null; st.p = p; ST[key] = st; save();
      if (p === TO) { st.done = 1; ST[key] = st; save(); host.classList.add('done', 'g-beam'); draw();
        say('ok', host.getAttribute('data-done') || (PART ? p + '% is ' + PART + ', so 10% is ' + PART + ' ÷ ' + (p / 10) + ' = ' + fmt(val(10)) + ', and 100% is 10 × ' + fmt(val(10)) + ' = ' + fmt(val(100)) + '.' : '10% of ' + Q + ' is ' + fmt(TEN) + ', so ' + p + '% is ' + secs(p) + ': ' + fmt(val(p)) + '.'));
        host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); return true; }
      draw();
      say('bad', 'The bracket covers ' + (p ? secs(p) + ': ' + p + '%' : 'nothing yet') + '. ' + (TO ? 'You need ' + TO + '%: ' + secs(TO) + '. ' + (p < TO ? 'Drag further along the beam.' : 'Drag back a little.') : ''));
      document.dispatchEvent(new CustomEvent('bd-check')); return false;
    }
    if (!STAT) {
      var drag = false;
      svg.addEventListener('pointerdown', function (e) { if (st.done) return; drag = true; hold = at(e); e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {} host.classList.add('held'); draw(); });
      svg.addEventListener('pointermove', function (e) { if (!drag) return; var p = at(e); if (p !== hold) { hold = p; draw(); } });
      var end = function () { if (!drag) return; drag = false; host.classList.remove('held'); drop(hold); };
      svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
      svg.addEventListener('keydown', function (e) { if (st.done) return; var p = hold === null ? st.p : hold, m = { ArrowRight: STEP, ArrowLeft: -STEP, ArrowUp: STEP, ArrowDown: -STEP }[e.key];
        if (m) { e.preventDefault(); hold = Math.max(0, Math.min(100, p + m)); draw(); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drop(p); } });
    }
    host._bm = { st: st, drop: drop, W: W, H: H, X0: X0, BW: BW, BY: BY, BH: BH, x: px };
    draw();
    if (STAT) return;
    if (st.done) { host.classList.add('done', 'g-beam'); say('ok', host.getAttribute('data-done') || (st.p + '% = ' + fmt(val(st.p)) + '.')); }
    else say('', host.getAttribute('data-start') || ('Drag from the left end along the beam to cover ' + (TO ? TO + '%' : 'the percent') + '. Each section is 10%' + (HALF ? '; a half section is 5%' : '') + '.'));
  }

  /* ── the cover cloth (5.13.04, standing rule 4): compare any two quantities of a three-part ratio.
       <div class="bd-ratio" id="C1" data-rows="Blue|Red|Ochre" data-n="4,9,11" data-cover="1" [data-unit="jars"] [data-name] [data-done]></div>
       The rows stand full of jars. A folded cloth waits beside them: drag it onto a row and it covers that row; the readout
       then names the pair that is left, in row order (blue : ochre = 4 : 11). Drag the cloth off the rows (or onto another
       row) to move it. data-cover="i": done when row i is covered; data-cover alone: free. data-static + data-show="i":
       a picture with row i covered. Keyboard: Tab to a row, Enter covers it (Enter again uncovers).
       State ST['cv-'+id] = { c: covered row or -1, done }. ── */
  function RCover(host) {
    var id = host.id, key = 'cv-' + id, st = ST[key] || {};
    var ROWS = (host.getAttribute('data-rows') || 'A|B|C').split('|'), N = (host.getAttribute('data-n') || '1,2,3').split(',').map(Number), R = ROWS.length;
    var STAT = host.hasAttribute('data-static'), TG = host.getAttribute('data-cover'), TGT = TG === '' || TG === null ? -1 : +TG;
    var unit = host.getAttribute('data-unit') || 'jars', nm = host.getAttribute('data-name') || 'Three rows with a cloth to cover one';
    if (STAT) st = { c: +(host.getAttribute('data-show') || 0), done: 1 };
    if (st.c === undefined) st.c = -1;
    function gcd(a, b) { return b ? gcd(b, a % b) : a; }
    var CMP = (host.clientWidth || (host.closest('.bd-card') || {}).clientWidth || document.documentElement.clientWidth || 680) < 520;
    var W = CMP ? 420 : 680, LX = 130, AX = CMP ? 10 : 140, AW = CMP ? 400 : 420, RH = CMP ? 78 : 64, TOP = CMP ? 34 : 18, BH = 40;
    var bw = Math.min(34, AW / Math.max.apply(null, N)), gap = bw > 12 ? 3 : 1;
    var CX = CMP ? 140 : 590, CY = TOP + R * RH + (CMP ? 24 : -R * RH / 2 - 22), CW = 92, CH = 46;     // the folded cloth's home
    var H = STAT ? TOP + R * RH : (CMP ? TOP + R * RH + 80 : TOP + R * RH + 6);
    var COL = [['#3f5f9a', '#24396a'], ['#c8664a', '#7d3a24'], ['#d8a547', '#86601a'], ['#7a9a5a', '#44602e']];
    function ry(i) { return TOP + i * RH; }
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-rasvg bd-cvsvg', role: STAT ? 'img' : 'application',
      'aria-label': nm + '. ' + ROWS.map(function (r, i) { return r + ': ' + N[i] + ' ' + unit; }).join('; ') + '.' + (STAT ? (st.c >= 0 ? ' The ' + ROWS[st.c] + ' row is covered.' : '') : ' Drag the cloth onto a row to cover it and compare the other two. Keyboard: Tab to a row, Enter covers it.') }, host);
    var rd = el('p', 'bd-rread'); host.appendChild(rd);
    var fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); if (!STAT) host.appendChild(fb);
    function say(cl, s) { fb.className = 'bd-fb' + (cl ? ' ' + cl : ''); fb.textContent = s; }
    var gB = NS('g', {}, svg), gC = NS('g', {}, svg);
    function jar(g, x, y, w, c) {
      NS('rect', { x: x + gap / 2, y: y + 6, width: Math.max(1, w - gap), height: BH - 6, rx: Math.min(6, w / 3), fill: c[0], stroke: c[1], 'stroke-width': 1.4 }, g);
      NS('rect', { x: x + gap / 2 + w * .18, y: y, width: Math.max(1, w * .64 - gap), height: 7, rx: 2, fill: '#efe3c6', stroke: c[1], 'stroke-width': 1 }, g);
    }
    function cloth(g, x, y, w, h, over) {
      NS('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: '#efe6d2', stroke: '#8a7350', 'stroke-width': 2, class: 'cvcloth-r' }, g);
      for (var k = 1; k < 4; k++) NS('path', { d: 'M' + (x + 6) + ' ' + (y + h * k / 4) + ' Q' + (x + w / 2) + ' ' + (y + h * k / 4 + 4) + ' ' + (x + w - 6) + ' ' + (y + h * k / 4), fill: 'none', stroke: '#c9b48a', 'stroke-width': 1.4 }, g);
      NS('text', { x: x + w / 2, y: y + h / 2 + 5, 'text-anchor': 'middle', 'font-size': over ? 15 : 14, 'font-weight': 900, fill: '#6b4700', text: over ? 'covered' : 'cloth' }, g);
    }
    function pair() { var k = []; for (var i = 0; i < R; i++) if (i !== st.c) k.push(i); return k; }
    function draw() {
      gB.innerHTML = ''; gC.innerHTML = '';
      for (var i = 0; i < R; i++) {
        var y = ry(i), rg = NS('g', { class: 'rarow cvrow', 'data-i': i, tabindex: STAT ? -1 : 0, role: STAT ? 'presentation' : 'button',
          'aria-label': ROWS[i] + ': ' + N[i] + ' ' + unit + (st.c === i ? ', covered' : '') + '.' + (STAT ? '' : ' Press Enter to ' + (st.c === i ? 'uncover' : 'cover') + ' this row.') }, gB);
        NS('rect', { x: 4, y: y - (CMP ? 26 : 6), width: W - 8, height: BH + (CMP ? 32 : 12), rx: 10, fill: 'transparent', class: 'raband' }, rg);
        if (CMP) { var tl = NS('text', { x: AX, y: y - 8, 'font-size': 16, 'font-weight': 900, fill: '#14213D', text: ROWS[i] }, rg); NS('tspan', { 'font-size': 14, 'font-weight': 800, fill: '#6b4700', text: ' · ' + N[i] }, tl); }
        else { NS('text', { x: LX - 8, y: y + 20, 'text-anchor': 'end', 'font-size': 16, 'font-weight': 900, fill: '#14213D', text: ROWS[i] }, rg);
          NS('text', { x: LX - 8, y: y + 38, 'text-anchor': 'end', 'font-size': 14, 'font-weight': 900, fill: '#6b4700', text: N[i] + ' ' + unit }, rg); }
        for (var j = 0; j < N[i]; j++) jar(rg, AX + j * bw, y, bw, COL[i % COL.length]);
        if (st.c === i) cloth(rg, AX - 6, y - 4, N[i] * bw + 12, BH + 8, true);
      }
      if (!STAT && !st.done && st.c < 0) { var cg = NS('g', { class: 'cvcloth cue' }, gC); cloth(cg, CX - CW / 2, CY - CH / 2, CW, CH, false); }
      else if (!STAT && !st.done) { var cg2 = NS('g', { class: 'cvcloth' }, gC); NS('rect', { x: CX - CW / 2, y: CY - CH / 2, width: CW, height: CH, rx: 8, fill: 'none', stroke: '#c9b48a', 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }, cg2); }
      read();
    }
    function read() {
      if (st.c < 0) { rd.innerHTML = '<b>' + ROWS.join(' : ') + '</b> = ' + N.join(' : '); return; }
      var k = pair(), a = N[k[0]], b = N[k[1]], g = gcd(a, b);
      rd.innerHTML = ROWS[st.c] + ' covered: <b>' + ROWS[k[0]] + ' : ' + ROWS[k[1]] + '</b> = ' + a + ' : ' + b + (g > 1 ? ' = ' + a / g + ' : ' + b / g : '') + ' &#183; the whole batch is still ' + N.join(' : ');
    }
    function cover(i) {
      if (STAT || st.done) return false;
      st.c = i; ST[key] = st; save(); draw();
      if (i < 0) { say('', 'The cloth is off: all three rows show again, ' + N.join(' : ') + '.'); return true; }
      var k = pair(), msg = 'The ' + ROWS[i] + ' row is covered. ' + ROWS[k[0]] + ' to ' + ROWS[k[1]].toLowerCase() + ' is ' + N[k[0]] + ' : ' + N[k[1]] + ', in that order. The covered row did not change the other two.';
      if (TGT >= 0 && i === TGT) { st.done = 1; ST[key] = st; save(); host.classList.add('done', 'g-cover'); draw(); say('ok', msg + (host.getAttribute('data-done') ? ' ' + host.getAttribute('data-done') : '')); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); return true; }
      if (TGT >= 0) { say('bad', msg + ' But the job is about ' + pairName(TGT) + ': cover the ' + ROWS[TGT] + ' row instead.'); return false; }
      say('ok', msg); host.classList.add('g-cover'); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); return true;
    }
    function pairName(t) { var k = []; for (var i = 0; i < R; i++) if (i !== t) k.push(ROWS[i].toLowerCase()); return k.join(' and '); }
    function pt(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    function rowAt(p) { for (var i = 0; i < R; i++) if (p[1] > ry(i) - (CMP ? 26 : 10) && p[1] < ry(i) + BH + 10 && p[0] > 2 && p[0] < AX + AW + 20) return i; return null; }
    var drag = null, fly = NS('g', { 'pointer-events': 'none' }, svg);
    if (!STAT) {
      svg.addEventListener('pointerdown', function (e) {
        if (st.done) return; var c = e.target.closest('.cvcloth'), r = e.target.closest('.cvrow'), p = pt(e);
        if (c && st.c < 0) drag = { from: -1 }; else if (r && +r.getAttribute('data-i') === st.c && st.c >= 0 && e.target.closest('.cvcloth-r, text')) drag = { from: st.c };
        else if (r && st.c >= 0 && +r.getAttribute('data-i') === st.c) drag = { from: st.c }; else return;
        e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (x) {} host.classList.add('held'); drag.p = p;
      });
      svg.addEventListener('pointermove', function (e) { if (!drag) return; drag.p = pt(e); fly.innerHTML = ''; cloth(fly, drag.p[0] - CW / 2, drag.p[1] - CH / 2, CW, CH, false); });
      var end = function () { if (!drag) return; var d = drag; drag = null; fly.innerHTML = ''; host.classList.remove('held'); var t = rowAt(d.p);
        if (t === null) { if (d.from >= 0) cover(-1); else draw(); } else if (t !== d.from) cover(t); else draw(); };
      svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
      svg.addEventListener('keydown', function (e) { if (st.done) return; var r = e.target.closest && e.target.closest('.cvrow'); if (!r) return;
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); var i = +r.getAttribute('data-i'); cover(st.c === i ? -1 : i); var f = $('.cvrow[data-i="' + i + '"]', svg); if (f && !st.done) f.focus(); } });
    }
    host._cv = { st: st, N: N, cover: cover, ry: ry, W: W, H: H, AX: AX, bw: bw, BH: BH, home: [CX, CY] };
    draw();
    if (STAT) return;
    if (st.done) { host.classList.add('done', 'g-cover'); say('ok', host.getAttribute('data-done') || 'Covered.'); }
    else say('', TGT >= 0 ? 'Drag the cloth onto the ' + ROWS[TGT] + ' row to cover it. Then read the two rows that are left, in order.' : 'Drag the cloth onto any row to cover it, and read the two rows that are left.');
  }

  /* ── the family of four-sided shapes (5.11.05, standing rule 4): drag each shape card into the smallest box it belongs in.
       <div class="bd-sort" id="o1" data-cards="sq/45:the lozenge|tr:the gable piece" [data-name]></div>
       Types: q (no parallel sides), tr (1 pair), pg (2 pairs), re (2 pairs + 4 square corners), rh (2 pairs + 4 equal sides), sq (all).
       A type may carry a turn (sq/45). The boxes nest: Quadrilaterals ⊃ Trapezoids ⊃ Parallelograms ⊃ Rectangles, Rhombuses; Squares = both.
       A card dropped in a box it does not fit, or in a bigger box than it needs, goes back with the reason.
       State: ST['sort-'+id] = {at: {i: box}, done}. ── */
  function Sort(host) {
    var id = host.id, key = 'sort-' + id, st = ST[key] || {}; st.at = st.at || {};
    var cards = (host.getAttribute('data-cards') || '').split('|').map(function (s) { var p = s.split(':'), t = p[0].split('/'); return { t: t[0], turn: +(t[1] || 0), n: p[1] || 'the shape' }; });
    var W = 640, CW = 92, CH = 74, DT = 12, DB = 300, TRY = DB + 20, H = TRY + 20 + Math.ceil(cards.length / 6) * (CH + 12) + 6;
    var BOX = {     // region rectangles [x0, y0, x1, y1]; R and H overlap in S
      Q: [6, DT, 634, DB], T: [104, DT + 30, 626, DB - 8], P: [202, DT + 60, 618, DB - 16], R: [300, DT + 92, 512, DB - 24], H: [412, DT + 92, 610, DB - 24] };
    var LAB = { Q: 'Quadrilaterals', T: 'Trapezoids', P: 'Parallelograms', R: 'Rectangles', H: 'Rhombuses', S: 'Squares' };
    var RULE = { Q: '4 sides', T: '1 or 2 pairs ∥', P: '2 pairs ∥', R: '4 square corners', H: '4 equal sides', S: 'both' };
    var HAS = { q: { par: 0 }, tr: { par: 1 }, pg: { par: 2 }, re: { par: 2, sq: 1 }, rh: { par: 2, eq: 1 }, sq: { par: 2, sq: 1, eq: 1 } };
    var HOME = { q: 'Q', tr: 'T', pg: 'P', re: 'R', rh: 'H', sq: 'S' };
    var NOUN = { q: 'a quadrilateral', tr: 'a trapezoid', pg: 'a parallelogram', re: 'a rectangle', rh: 'a rhombus', sq: 'a square' };
    var svg = NS('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'bd-rsvg bd-osvg', role: 'application', tabindex: 0,
      'aria-label': (host.getAttribute('data-name') || 'The family of four-sided shapes') + ': nested boxes. Quadrilaterals holds Trapezoids, which holds Parallelograms, which holds Rectangles and Rhombuses; where those two overlap is Squares. Drag each shape card into the smallest box it belongs in. Keyboard: Tab to a card and press 1 to 6 to put it in Quadrilaterals, Trapezoids, Parallelograms, Rectangles, Rhombuses or Squares.' }, host);
    var FILL = { Q: '#f6f1e4', T: '#eef3e2', P: '#e4eef5', R: 'rgba(242,214,160,.55)', H: 'rgba(205,190,235,.55)' };
    ['Q', 'T', 'P', 'R', 'H'].forEach(function (k) { var b = BOX[k]; NS('rect', { x: b[0], y: b[1], width: b[2] - b[0], height: b[3] - b[1], rx: 14, fill: FILL[k], stroke: '#5a6680', 'stroke-width': 2 }, svg); });
    var S = [BOX.H[0], BOX.R[1], BOX.R[2], BOX.R[3]]; BOX.S = S;
    NS('rect', { x: S[0], y: S[1], width: S[2] - S[0], height: S[3] - S[1], fill: 'none', stroke: '#5a6680', 'stroke-width': 2, 'stroke-dasharray': '6 4' }, svg);
    var LX = { Q: [12, DT + 18], T: [110, DT + 48], P: [208, DT + 78], R: [306, DT + 110], S: [418, DT + 110], H: [518, DT + 110] };
    Object.keys(LX).forEach(function (k) { NS('text', { x: LX[k][0], y: LX[k][1], 'font-size': 13, 'font-weight': 900, fill: '#14213D', text: LAB[k] }, svg);
      NS('text', { x: LX[k][0], y: LX[k][1] + 14, 'font-size': 10.5, 'font-weight': 700, fill: '#5a6680', text: RULE[k] }, svg); });
    var hiG = NS('g', { 'pointer-events': 'none' }, svg);
    NS('rect', { x: 6, y: TRY, width: W - 12, height: H - TRY - 4, rx: 12, fill: '#f3eee2' }, svg);
    /* each card: a little stone with its marks (ticks = equal sides, arrows = parallel sides, small squares = square corners) */
    function shape(t) {
      if (t === 'q') return [[0, 18], [18, 2], [0, -22], [-18, 2]];
      if (t === 'tr') return [[-30, 16], [30, 16], [14, -16], [-18, -16]];
      if (t === 'pg') return [[-32, 16], [18, 16], [32, -16], [-18, -16]];
      if (t === 're') return [[-30, 16], [30, 16], [30, -16], [-30, -16]];
      if (t === 'rh') return [[-30, 14], [6, 14], [30, -14], [-6, -14]];
      return [[-19, 19], [19, 19], [19, -19], [-19, -19]];
    }
    var G = cards.map(function (c, i) {
      var g = NS('g', { class: 'socard', tabindex: 0, role: 'button', 'aria-label': c.n + ', a shape card. Drag it into the smallest box it belongs in, or press 1 to 6.' }, svg);
      NS('rect', { x: -CW / 2, y: -CH / 2, width: CW, height: CH, rx: 10, fill: '#fffdf6', stroke: '#8a6417', 'stroke-width': 2 }, g);
      var p = shape(c.t), a = c.turn * Math.PI / 180;
      p = p.map(function (v) { return [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a) - 6]; });
      NS('path', { d: 'M' + p.map(function (v) { return v[0].toFixed(1) + ' ' + v[1].toFixed(1); }).join(' L') + 'Z', fill: '#e8dcc0', stroke: '#14213D', 'stroke-width': 2, 'stroke-linejoin': 'round' }, g);
      var h = HAS[c.t];
      function midOf(s) { var A = p[s], B = p[(s + 1) % 4]; return [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, B[0] - A[0], B[1] - A[1]]; }
      function tick(s, n) { var m = midOf(s), L = Math.hypot(m[2], m[3]), ux = m[2] / L, uy = m[3] / L; for (var k = 0; k < n; k++) { var o = (k - (n - 1) / 2) * 4; NS('path', { d: 'M' + (m[0] + ux * o - uy * 5).toFixed(1) + ' ' + (m[1] + uy * o + ux * 5).toFixed(1) + ' l' + (uy * 10).toFixed(1) + ' ' + (-ux * 10).toFixed(1), stroke: '#b03a2e', 'stroke-width': 1.8 }, g); } }
      function arr(s, n) { var m = midOf(s), L = Math.hypot(m[2], m[3]), ux = m[2] / L, uy = m[3] / L; if (s >= 2) { ux = -ux; uy = -uy; } for (var k = 0; k < n; k++) { var cx = m[0] + ux * (k * 6 - (n - 1) * 3), cy = m[1] + uy * (k * 6 - (n - 1) * 3); NS('path', { d: 'M' + (cx - ux * 5 - uy * 4).toFixed(1) + ' ' + (cy - uy * 5 + ux * 4).toFixed(1) + ' L' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' L' + (cx - ux * 5 + uy * 4).toFixed(1) + ' ' + (cy - uy * 5 - ux * 4).toFixed(1), fill: 'none', stroke: '#1f5fa8', 'stroke-width': 1.8 }, g); } }
      if (h.par >= 1) { arr(0, 1); arr(2, 1); } if (h.par === 2) { arr(1, 2); arr(3, 2); }
      if (h.eq) [0, 1, 2, 3].forEach(function (s) { tick(s, 1); }); else if (h.par === 2) { tick(0, 1); tick(2, 1); tick(1, 2); tick(3, 2); }
      if (h.sq) p.forEach(function (v, j) { var A = p[(j + 1) % 4], B = p[(j + 3) % 4], a1 = [A[0] - v[0], A[1] - v[1]], b1 = [B[0] - v[0], B[1] - v[1]], la = Math.hypot(a1[0], a1[1]), lb = Math.hypot(b1[0], b1[1]);
        a1 = [a1[0] / la * 6, a1[1] / la * 6]; b1 = [b1[0] / lb * 6, b1[1] / lb * 6];
        NS('path', { d: 'M' + (v[0] + a1[0]).toFixed(1) + ' ' + (v[1] + a1[1]).toFixed(1) + ' l' + b1[0].toFixed(1) + ' ' + b1[1].toFixed(1) + ' l' + (-a1[0]).toFixed(1) + ' ' + (-a1[1]).toFixed(1), fill: 'none', stroke: '#1e7a4c', 'stroke-width': 1.6 }, g); });
      NS('text', { x: 0, y: CH / 2 - 7, 'text-anchor': 'middle', 'font-size': 10.5, 'font-weight': 800, fill: '#14213D', text: c.n.replace(/^the /, '') }, g);
      g._home = [12 + CW / 2 + (i % 6) * (CW + 9), TRY + 10 + CH / 2 + Math.floor(i / 6) * (CH + 12)];
      return g;
    });
    var fb = el('p', 'bd-fb'); fb.setAttribute('role', 'status'); host.appendChild(fb);
    function say(cl, s) { fb.className = 'bd-fb' + (cl ? ' ' + cl : ''); fb.textContent = s; }
    function inside(b, x, y) { return x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]; }
    function boxAt(x, y) { var o = ['S', 'R', 'H', 'P', 'T', 'Q']; for (var i = 0; i < o.length; i++) if (inside(BOX[o[i]], x, y)) return o[i]; return null; }
    var SLOT = { Q: [55, 160], T: [153, 190], P: [251, 220], R: [356, 225], S: [462, 225], H: [561, 225] };
    function spot(k, i) { var n = 0; Object.keys(st.at).forEach(function (j) { if (st.at[j] === k && +j < i) n++; }); return [SLOT[k][0], SLOT[k][1] - n * (CH * .62 + 6)]; }
    function put(g, x, y, sc) { g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (sc || 1) + ')'); g._x = x; g._y = y; }
    function draw() { G.forEach(function (g, i) { if (st.at[i]) { var p = spot(st.at[i], i); put(g, p[0], p[1], .62); g.classList.add('ok'); } else { put(g, g._home[0], g._home[1], 1); g.classList.remove('ok'); } });
      var nx = G.filter(function (g, i) { return !st.at[i]; })[0]; $$('.cue', host).forEach(function (n) { n.classList.remove('cue'); }); if (nx && !st.done) nx.classList.add('cue'); }
    function why(c, k) {        // why card c does not fit box k, or fits a smaller one
      var h = HAS[c.t], need = { Q: {}, T: { par: 1 }, P: { par: 2 }, R: { par: 2, sq: 1 }, H: { par: 2, eq: 1 }, S: { par: 2, sq: 1, eq: 1 } }[k];
      var nm = c.n.charAt(0).toUpperCase() + c.n.slice(1);
      if ((need.par || 0) > h.par) return nm + ' has ' + (h.par === 0 ? 'no parallel sides' : 'only 1 pair of parallel sides (the arrows)') + '. ' + LAB[k] + ' need ' + (need.par === 2 ? '2 pairs' : 'at least 1 pair') + ', so it does not fit there.';
      if (need.sq && !h.sq) return nm + ' has no square corners. ' + LAB[k] + ' need 4 square corners, so it does not fit there.';
      if (need.eq && !h.eq) return nm + '’s sides are not all equal (look at the tick marks). ' + LAB[k] + ' need 4 equal sides, so it does not fit there.';
      var more = h.eq && h.sq ? '4 equal sides and 4 square corners' : h.sq ? '4 square corners' : h.eq ? '4 equal sides' : h.par === 2 ? '2 pairs of parallel sides' : '1 pair of parallel sides';
      return 'True: ' + c.n + ' is one of the ' + LAB[k].toLowerCase() + '. But it also has ' + more + ', so it fits a smaller box inside this one. Put it in the smallest box it fits.';
    }
    function drop(i, k) {
      var c = cards[i]; hiG.innerHTML = '';
      if (!k) { draw(); return; }
      if (HOME[c.t] === k) { st.at[i] = k; ST[key] = st; save(); draw();
        var path = { Q: 'a quadrilateral', T: 'a trapezoid and a quadrilateral', P: 'a parallelogram, a trapezoid and a quadrilateral', R: 'a rectangle, a parallelogram, a trapezoid and a quadrilateral', H: 'a rhombus, a parallelogram, a trapezoid and a quadrilateral', S: 'a square, a rectangle, a rhombus, a parallelogram, a trapezoid and a quadrilateral' }[k];
        var msg = 'Yes. ' + c.n.charAt(0).toUpperCase() + c.n.slice(1) + ' sits in ' + LAB[k] + (k === 'S' ? ', where Rectangles and Rhombuses overlap' : '') + '. Every box around it holds it too, so it is ' + path + '.';
        if (cards.every(function (x, j) { return st.at[j]; })) { st.done = 1; ST[key] = st; save(); host.classList.add('done'); draw(); say('ok', msg + (cards.length > 1 ? ' Every card is in its smallest box.' : '')); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); }
        else say('ok', msg);
        return; }
      draw(); say('bad', why(c, k));
    }
    function pt(e) { var r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; }
    var drag = null;
    G.forEach(function (g, i) {
      g.addEventListener('pointerdown', function (e) { if (st.done || st.at[i]) return; e.preventDefault(); e.stopPropagation(); var p = pt(e); drag = { i: i, dx: g._x - p[0], dy: g._y - p[1] }; svg.appendChild(g); try { g.setPointerCapture(e.pointerId); } catch (x) {} });
      g.addEventListener('pointermove', function (e) { if (!drag || drag.i !== i) return; var p = pt(e), x = p[0] + drag.dx, y = p[1] + drag.dy; put(g, x, y, 1);
        var k = boxAt(x, y); hiG.innerHTML = ''; if (k) { var b = BOX[k]; NS('rect', { x: b[0] + 2, y: b[1] + 2, width: b[2] - b[0] - 4, height: b[3] - b[1] - 4, rx: 12, fill: 'none', stroke: '#F2B705', 'stroke-width': 4 }, hiG); } });
      g.addEventListener('pointerup', function () { if (!drag || drag.i !== i) return; drag = null; drop(i, boxAt(g._x, g._y)); });
      g.addEventListener('pointercancel', function () { drag = null; draw(); });
      g.addEventListener('keydown', function (e) { if (st.done || st.at[i]) return; var k = { 1: 'Q', 2: 'T', 3: 'P', 4: 'R', 5: 'H', 6: 'S' }[e.key]; if (!k) return; e.preventDefault(); drop(i, k); });
    });
    host._sort = { BOX: BOX, W: W, H: H, cards: cards, st: st, drop: drop, home: function (i) { return G[i]._home; }, center: function (k) { var b = BOX[k]; return k === 'S' ? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2 + 30] : k === 'H' ? [(BOX.R[2] + b[2]) / 2, (b[1] + b[3]) / 2 + 30] : k === 'R' ? [(b[0] + BOX.H[0]) / 2, (b[1] + b[3]) / 2 + 30] : [(b[0] + ({ Q: BOX.T, T: BOX.P, P: BOX.R }[k][0])) / 2, (b[1] + b[3]) / 2 + 40]; } };
    draw();
    if (st.done) { host.classList.add('done'); say('ok', 'Every card is in its smallest box.'); }
    else say('', cards.length > 1 ? 'Drag each card into the smallest box it belongs in.' : 'Drag the card into the smallest box it belongs in.');
  }

  /* ── same amount: shade hundredths, then cut each into 10 thousandths ── */
  function Hund(host) {
    if (!host) return;
    var sh = ST.hund || [], cut = !!ST.hundCut;
    host.innerHTML = '<div class="bd-grid-wrap"><svg class="bd-gsvg" viewBox="0 0 420 420" role="application" aria-label="A whole cut into 100 equal squares. Tap to shade."></svg>' +
      '<div><div class="bd-num" aria-live="polite" style="font-size:40px"></div><p class="bd-fb blk" role="status"></p><button type="button" class="bd-btn cut">✂ Divide each shaded hundredth into 10 equal parts</button></div></div>';
    var svg = $('svg', host), num = $('.bd-num', host), fb = $('.blk', host), btn = $('.cut', host);
    function draw() {
      svg.innerHTML = '';
      for (var r = 0; r < 10; r++) for (var c = 0; c < 10; c++) { var k = r * 10 + c, on = sh.indexOf(k) >= 0, x = 10 + c * 40, y = 10 + r * 40;
        NS('rect', { x: x, y: y, width: 40, height: 40, fill: on ? '#7ec9a2' : '#fff', stroke: '#9db8a8', class: 'c', 'data-k': k, style: 'cursor:pointer' }, svg);
        if (on && cut) for (var q = 1; q < 10; q++) NS('line', { x1: x + q * 4, y1: y, x2: x + q * 4, y2: y + 40, stroke: '#b0336a', 'stroke-width': 1 }, svg); }
      var n = sh.length;
      num.innerHTML = cut ? '0.0<span class="h">' + Math.floor(n / 10 * 10) / 10 * 0 + '</span>' : '';
      num.innerHTML = '0.0<span class="h">' + n + '</span> <small style="font-size:16px">= ' + n + ' hundredth' + (n === 1 ? '' : 's') + '</small>';
      btn.hidden = cut || n !== 6;
      fb.className = 'bd-fb blk'; fb.textContent = cut ? 'Each hundredth is divided into 10 thousandths. Count the slices.' : n < 6 ? 'Shade ' + (6 - n) + ' more.' : n > 6 ? 'Too many. Tap to unshade.' : 'Now press Divide.';
      host.classList.toggle('done', cut && n === 6);
    }
    svg.addEventListener('click', function (e) { if (cut) return; var r = e.target.closest('.c'); if (!r) return; var k = +r.getAttribute('data-k'), i = sh.indexOf(k); i >= 0 ? sh.splice(i, 1) : sh.push(k); ST.hund = sh; save(); draw(); });
    btn.addEventListener('click', function () { cut = true; ST.hundCut = 1; save(); draw(); document.dispatchEvent(new CustomEvent('bd-done')); });
    draw();
  }
  /* ── lesson stations: one at a time, remembered ── */
  function stations() {
    var path = $('.bd-path'); if (!path) return;
    function go(n) { $$('.bd-station').forEach(function (s) { s.hidden = s.getAttribute('data-st') !== String(n); }); $$('button', path).forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-st') === String(n)); b.setAttribute('aria-current', b.getAttribute('data-st') === String(n) ? 'step' : 'false'); }); ST.station = n; save(); dispatchEvent(new Event('resize')); }
    $$('button', path).forEach(function (b) { b.addEventListener('click', function () { go(b.getAttribute('data-st')); }); });
    $$('.bd-nextst').forEach(function (b) { b.addEventListener('click', function () { var t = b.getAttribute('data-go'); if (t === 'swyk') { $('.bd-tab[data-tab=swyk]').click(); } else { go(t); } $('.bd-tabs').scrollIntoView({ block: 'start' }); }); });
    go(ST.station || 1);
  }
  /* ── gather work for Canvas ── */
  function gather() {
    var g = $('#gather'); if (!g) return; var out = $('#gathered');
    var pr = $('#prove'); if (pr) { if (ST.prove) pr.value = ST.prove; pr.addEventListener('input', function () { ST.prove = pr.value; save(); }); }
    g.addEventListener('click', function () {
      var t = [((($('.bd-chip.lead') || {}).textContent || '').split('·')[0].trim() + ' ' + (($('.bd-title') || {}).textContent || '')).trim(), ''];
      $$('.bd-job').forEach(function (j) { var sec = j.closest('.bd-sec'), h = $('h2', sec); var vals = $$('.bd-eq', j).map(function (p) { var c = p.cloneNode(true); $$('.bd-afb,.bd-stephd,.bd-go', c).forEach(function (x) { x.remove(); }); var cs = $$('select', c); $$('select', p).forEach(function (sl, i) { cs[i].replaceWith(document.createTextNode('[' + (sl.value || ' ') + ']')); }); var ci = $$('input', c); $$('input', p).forEach(function (inp, i) { ci[i].replaceWith(document.createTextNode('[' + (inp.value || ' ') + ']')); }); $$('.bd-fr', c).forEach(function (f) { f.replaceWith(document.createTextNode(f.textContent.replace('][', ']/['))); }); return c.textContent.replace(/\s+/g, ' ').trim(); }); if (vals.length) { t.push(h.textContent.trim()); vals.forEach(function (v) { t.push('  ' + v); }); } });
      var cwv = $('#crew-w'); if (cwv && cwv.value) t.push('', 'Math Crew: ' + cwv.value);
      var opv = $('#onepic'); if (opv && opv.value) t.push('', 'Big idea: ' + opv.value);
      if (pr) t.push('', 'Prove it: ' + pr.value);
      out.value = t.join('\n');
    });
    $('#copy').addEventListener('click', function () { if (!out.value) g.click(); out.select(); try { document.execCommand('copy'); } catch (e) {} });
    $('#print').addEventListener('click', function () { print(); });
  }
  function predictionBack() {
    var box = $('#bd-predict-back'); if (!box) return;
    if (CFG.predict) { var P = CFG.predict, sh = function () { box.style.display = 'grid'; box.innerHTML = '<div class="bd-face" style="width:64px;height:64px">' + face('') + '</div><div><b>' + G().name + ':</b> ' + P.html(ST[P.key || 'w1-predict']) + '</div>'; };
      document.addEventListener('bd-done', function (e) { if (e.target.id === P.on || (e.target.closest && e.target.closest('#' + P.on))) sh(); else setTimeout(function () { if (P.onSteps && stepsDone(P.onSteps)) sh(); }, 80); });   /* a job that ends on a hands-on piece (5.11.05's sort) */ document.addEventListener('bd-check', function () { setTimeout(function () { if (P.onSteps && stepsDone(P.onSteps)) sh(); }, 80); });
      if ((ST['disc-' + P.on] && ST['disc-' + P.on].done) || (ST['sh-' + P.on] && ST['sh-' + P.on].done) || (ST['pt-' + P.on] && ST['pt-' + P.on].s >= 3) || (P.onSteps && ST['st-' + P.onSteps] === -1)) sh(); return; }
    function show() { var p = ST['w1-predict']; var map = { one: 'one digit', two: 'two digits', three: 'three digits', ns: 'you weren’t sure yet' };
      box.innerHTML = '<div class="bd-face" style="width:64px;height:64px">' + face('') + '</div><div><b>' + G().name + ':</b> ' + (p ? (p === 'ns' ? 'Before you zoomed, you weren’t sure. ' : 'Before you zoomed, you thought we would need ' + map[p] + ' after the point. ') : '') + 'You needed <b>three</b>: 2 tenths, 5 hundredths and 3 thousandths. What do you think now: why did it take three zooms?</div>'; }
    document.addEventListener('bd-done', function (e) { if (e.target.id === 'zoom-north') { box.style.display = 'grid'; show(); } });
    if (ST['zoom-north'] && ST['zoom-north'].done) { box.style.display = 'grid'; show(); }
  }


  /* ── shared shell: tabs, chips, progress (jobs finished, never tabs visited) ── */
  function shell() {
    /* The book, Essential Question and objectives are open on the Warm-Up. On the Lesson and Show What You Know tabs they
       fold into one slim bar with Show / Hide, remembered per tab (Bethany, 10 Nov 2026; same as G3). */
    var foldBar = null;
    function fold(t) {
      var bk = $('.bd-board'), intro = $('.bd-intro'); if (!bk && !intro) return;
      if (!foldBar) {
        var ttl = ($('.bd-chap-t') || {}).textContent || 'The book', eq = ($('.bd-intro .bd-eq h3') || {}).textContent || '';
        foldBar = document.createElement('div'); foldBar.className = 'bd-fold'; foldBar.hidden = true;
        foldBar.innerHTML = '<span class="ic" aria-hidden="true">📖</span><span class="tx"><b></b><small></small></span><button type="button" class="bd-btn sm bd-foldbtn" aria-expanded="false"></button>';
        $('b', foldBar).textContent = ttl; $('small', foldBar).textContent = (eq ? eq + ' · ' : '') + 'Today\u2019s objectives';
        (bk || intro).parentNode.insertBefore(foldBar, bk || intro);
        $('button', foldBar).addEventListener('click', function () { ST.unfold = ST.unfold || {}; ST.unfold[ST.tab] = !ST.unfold[ST.tab]; save(); fold(ST.tab); dispatchEvent(new Event('resize')); });
      }
      var later = t !== 'warmup', open = !later || !!(ST.unfold && ST.unfold[t]);
      foldBar.hidden = !later; document.body.classList.toggle('bd-folded', !open);
      var b = $('button', foldBar); b.textContent = open ? 'Hide ▴' : 'Show ▾'; b.setAttribute('aria-expanded', open);
    }
    function show(t, el) {
      $$('.bd-tab').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === t); });
      $$('.bd-panel').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== t; });
      ST.tab = t; save(); fold(t); dispatchEvent(new Event('resize'));
      var tabs = $('.bd-tabs'); if (el) setTimeout(function () { el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }, 30);
      else if (tabs.getBoundingClientRect().top < 0) tabs.scrollIntoView({ block: 'start' });
    }
    $$('.bd-tab').forEach(function (b) { b.addEventListener('click', function () { show(b.getAttribute('data-tab')); }); });
    document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (!a) return; var tgt = $(a.getAttribute('href')); var p = tgt && tgt.closest('.bd-panel'); if (p && p.hidden) { e.preventDefault(); show(p.getAttribute('data-panel'), tgt); } });
    if (ST.tab) show(ST.tab);
    $$('[data-pop]').forEach(function (b) { b.addEventListener('click', function () { var p = $(b.getAttribute('data-pop')); var o = p.classList.toggle('open'); b.setAttribute('aria-expanded', o); }); });
    var mo = $('#bd-motion'); mo && mo.addEventListener('click', function () { var on = mo.getAttribute('aria-pressed') !== 'true'; mo.setAttribute('aria-pressed', on); $('b', mo).textContent = on ? 'on' : 'off'; document.body.classList.toggle('bd-still', !on); });
    var wi = $('#bd-wins'); wi && wi.addEventListener('click', function () { var on = wi.getAttribute('aria-pressed') !== 'true'; wi.setAttribute('aria-pressed', on); $('b', wi).textContent = on ? 'ON' : 'OFF'; $$('.bd-win').forEach(function (w) { w.closest('.bd-sec').hidden = !on; }); });
    var g = $('#bd-guide'); if (g) { if (IMGS().full) { g.classList.remove('ph'); g.classList.add('full'); g.innerHTML = '<img src="' + IMGS().full + '" alt="' + G().guideAlt + '">'; } else g.innerHTML = G().fallback; }
  }
  function stepsDone(id) { var g = $('.bd-steps[data-id="' + id + '"]'); return g && g.classList.contains('all'); }
  var JOBS = (CFG.jobs || ['s1', 's2b', 's3', 's4', 's5', 's6', 's7', 'j8']).map(function (id) { return id === 'j8' ? function () { return $$('#j8 .bd-ans').every(function (e) { return e.classList.contains('ok'); }) && $$('#j8 .bd-sel').every(function (e) { return e.classList.contains('ok'); }) && ($('#prove') || {}).value && $('#prove').value.trim().length > 15; } : function () { return stepsDone(id); }; });
  function progress() {
    var n = JOBS.filter(function (f) { return f(); }).length, p = $('.bd-prog');
    if (p) { $('.bar i', p).style.width = (n / JOBS.length * 100) + '%'; $('.n', p).textContent = n + ' of ' + JOBS.length + ' jobs'; }
    var L = JOBS.length, t = { warmup: JOBS[0](), learn: JOBS.slice(1, L - 1).every(function (f) { return f(); }), swyk: JOBS[L - 1]() };
    $$('.bd-tab').forEach(function (b) { b.classList.toggle('done', !!t[b.getAttribute('data-tab')]); });
  }


  /* ── the book opens: cover swings, pages flip to today ── */
  function book() {
    var b = $('.bd-board'), cov = b && $('.bd-cover', b); if (!cov) return;
    var still = function () { return reduced || document.body.classList.contains('bd-still'); };
    if (still()) { b.classList.add('done'); return; }
    b.classList.add('closed'); var opened = false;
    function open() {
      if (opened) return; opened = true;
      b.classList.add('opening'); b.classList.remove('closed');
      var leaves = $$('.bd-leaf', b), t0 = 1250;
      setTimeout(function () { b.classList.add('flip'); }, t0);
      leaves.forEach(function (lf, k) { lf.style.zIndex = 7 - k;
        setTimeout(function () { lf.classList.add('go'); }, t0 + k * 170);
        setTimeout(function () { lf.classList.add('gone'); }, t0 + k * 170 + 620); });
      setTimeout(function () { b.classList.remove('opening', 'flip'); b.classList.add('done'); }, t0 + leaves.length * 170 + 700);
    }
    cov.addEventListener('click', open);
    var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { if (es[0].isIntersecting) { setTimeout(open, 1100); io.disconnect(); } }, { threshold: .6 }) : null;
    io ? io.observe(b) : setTimeout(open, 1200);
  }


  /* ── the guide's helper: when scrolling stops he appears beside the work in view (never in two places at once) ── */
  function helper(spots) {
    decAll(spots);
    var I = IMGS(); if (!I.full) return;
    var h = el('div', 'bd-helper'); h.innerHTML = '<button type="button" class="who" aria-label="' + G().askAria + '"><img class="stand" src="' + I.full + '" alt=""><img class="facei" src="' + (I.face || I.full) + '" alt=""><span class="ask">Ask me</span></button>';
    var card = el('div', 'bd-hcard'); card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', G().cardAria); card.hidden = true;
    document.body.appendChild(h); document.body.appendChild(card);
    var who = $('.who', h), cur = null, t = null, wrap = $('.wrap');
    /* Porter, 2 Dec 2026: in Canvas the lesson frame is too narrow for a lane on each side, so the standing guide never showed.
       Wide screens keep the centred page with the guide in the right margin; a frame from 700 px up shifts the page left
       (html.bd-gutter) to make a lane on the right for the guide; only phones get the small face in the corner. */
    function lane() { var W = innerWidth, room = (W - Math.min(980, W)) / 2, gut = room < 150 && W >= 700;
      document.documentElement.classList.toggle('bd-gutter', gut); h.classList.toggle('lane', room >= 150 || gut); }
    function spot() { var V = view(), y = V.top + V.h * .45, best = spots[0], el0 = null; spots.forEach(function (s) { var e = $(s.sel); if (!e || e.closest('[hidden]')) return; var r = e.getBoundingClientRect(); if (r.top < y) { best = s; el0 = e; } }); return { s: best, e: el0 }; }
    function settle() {
      var sp = spot(); if (sp.s !== cur) { cur = sp.s; if (!card.hidden) open(); }
      if (h.classList.contains('lane')) {
        var r = wrap.getBoundingClientRect(), V = view(), top = V.top + V.h * .42;
        if (sp.e) { var er = sp.e.getBoundingClientRect(); top = Math.min(Math.max(er.top + 20, V.top + 80), er.bottom - 120); }
        var hh = h.offsetHeight || 200, lo = V.top + (V.h > hh + 170 ? 80 : 12), hi = V.top + V.h - hh - 12;   /* always fully on screen (2 Dec 2026) */
        top = Math.max(lo, Math.min(top, hi));
        h.style.left = (r.right + 14) + 'px'; h.style.top = top + 'px';
        card.style.left = ''; card.style.top = (top + 10) + 'px'; card.style.right = (innerWidth - r.right + 6) + 'px';
      } else if (tallFrame() && VIS) { var V2 = view(); h.style.left = ''; h.style.bottom = 'auto'; h.style.top = (V2.top + V2.h - 90) + 'px'; card.style.right = ''; card.style.bottom = 'auto'; card.style.top = Math.max(V2.top + 10, V2.top + V2.h - 110 - (card.offsetHeight || 260)) + 'px'; }
      else { h.style.left = h.style.top = h.style.bottom = ''; card.style.top = card.style.right = card.style.bottom = ''; }
      h.classList.add('show');
    }
    function onScroll() { clearTimeout(t); t = setTimeout(settle, 120); }   /* the guide stays on screen and glides along (2 Dec 2026) */
    function open() {
      var s = cur || spot().s;
      card.innerHTML = '<div class="hd"><span class="f">' + face('') + '</span><div><b>' + G().name + '</b><small>' + G().role + '</small></div><button type="button" class="x" aria-label="Close">✕</button></div><p class="tip">' + s.say + '</p>' +
        ((s.ask || []).length ? '<div class="askme">Ask me</div>' + s.ask.map(function (a) { return '<details><summary>' + a.q + '</summary><p>' + a.a + '</p></details>'; }).join('') : '');
      card.hidden = false; if (tallFrame() && VIS && !h.classList.contains('lane')) settle(); $('.x', card).addEventListener('click', close); $('.x', card).focus({ preventScroll: true });
    }
    function close() { card.hidden = true; who.focus({ preventScroll: true }); }
    who.addEventListener('click', function () { card.hidden ? open() : close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !card.hidden) close(); });
    addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', function () { lane(); onScroll(); });
    document.addEventListener('click', function (e) { if (e.target.closest('.bd-tab')) onScroll(); });
    var bk = $('.bd-board'); if (bk && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { document.body.classList.toggle('bd-onbook', es[0].isIntersecting); }, { threshold: .25 }).observe(bk);
    visCbs.push(onScroll);
    lane(); settle();
  }


  /* ── From the museum: gallery wall, gilded frame, magnifier hunt, brass placard ── */
  function Museum(host, c) {
    decAll(c);
    var got = ST[c.id] || {}, Z = 2.6;
    host.innerHTML = '<div class="bd-wall"><span class="bd-kick2">From the museum</span><div class="bd-gframe"><div class="in"><div class="stage" tabindex="0" role="application" aria-label="' + c.alt + '. Move the magnifier with the mouse, a finger, or the arrow keys.">' +
      '<img src="' + c.img + '" alt="' + c.alt + '"><div class="lens" aria-hidden="true"></div></div></div></div>' +
      '<div class="bd-plaque"><b>' + c.title + '</b><small>' + c.meta + '</small><p class="intro">' + c.intro + '</p><ul class="finds"></ul><p class="msg" role="status"></p></div></div>';
    var st = $('.stage', host), lens = $('.lens', host), img = $('img', st), ul = $('.finds', host), msg = $('.msg', host), kx = .5, ky = .5;
    lens.style.backgroundImage = 'url(' + c.img + ')';
    c.finds.forEach(function (f, k) {
      var li = el('li', got[k] ? 'on' : '', '<span>' + f.name + (got[k] ? ': ' + f.say : '') + '</span>'); ul.appendChild(li);
      var m = el('div', 'found' + (got[k] ? ' on' : '')); m.style.left = f.x * 100 + '%'; m.style.top = f.y * 100 + '%'; st.appendChild(m); f.li = li; f.m = m;
    });
    function check() { if (Object.keys(got).length === c.finds.length) msg.textContent = c.done; }
    function at(x, y) {
      var r = st.getBoundingClientRect(), L = lens.offsetWidth / 2;
      lens.style.display = 'block'; lens.style.left = x * r.width + 'px'; lens.style.top = y * r.height + 'px';
      lens.style.backgroundSize = r.width * Z + 'px ' + r.height * Z + 'px';
      lens.style.backgroundPosition = (-x * r.width * Z + L) + 'px ' + (-y * r.height * Z + L) + 'px';
      c.finds.forEach(function (f, k) { if (got[k]) return; if (Math.hypot(x - f.x, (y - f.y) * r.height / r.width) < .055) {
        got[k] = 1; ST[c.id] = got; save(); f.li.classList.add('on'); f.li.firstChild.textContent = f.name + ': ' + f.say; f.m.classList.add('on'); check(); } });
    }
    function ev(e) { var r = st.getBoundingClientRect(); at((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }
    st.addEventListener('pointermove', ev); st.addEventListener('pointerdown', ev);
    st.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') lens.style.display = 'none'; });
    st.addEventListener('keydown', function (e) { var d = { ArrowLeft: [-.03, 0], ArrowRight: [.03, 0], ArrowUp: [0, -.03], ArrowDown: [0, .03] }[e.key]; if (!d) return; e.preventDefault(); kx = Math.min(1, Math.max(0, kx + d[0])); ky = Math.min(1, Math.max(0, ky + d[1])); at(kx, ky); });
    st.addEventListener('focus', function () { at(kx, ky); });
    check();
  }


  /* ── direct instruction: worked examples revealed one step at a time; Hemiunu lines; Math Crew ── */
  var CREW = {"atlas": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAUCAYAAACEYr13AAABZklEQVR4AaSSIUhDURiF/71kE0SwWAxicsUkCAa70SCaRINFEIUZBJE5DSsGkRVBMA0nK0axiKaBiIoYtLwiuGEwDja+C//lv3uPx2CD8/7zzjn/udzxIhnwlyjIj490stB7XlDAYrWyJlkgY0uCAoyHxrdkgYxFRCP4uN3tcPLczIRkgQxZdkD0ErdyNB4e1aRfbGxfsiLsBleIm//O4NEPJ+cLWKhVinJaKjhkcRYVvoAFxNmlHRmdX4cGsLpmCfgCXhSTY8NKg5mmuwL+jIWVggvXz/flqVp23D7Q8NDIsgN3BRAEjOWtY4k/35ACoOGRIaumL1Bh6vpdSvk92RxaDICGpzmdvoCP4u7qRJqvDfUSE48MWTV9gQq/B6tKEzPN8wXci/uxxUlMC9XIkFXPFyCo0a7fy0+xHADNZuAgKECw+Hu+EGC1Xp5aMN26EaBhONB3OxMFXOPs8SsH4AAO4HYZ3gUAAP//gnUhqAAAAAZJREFUAwCT7fUpk9TrQwAAAABJRU5ErkJggg==", "felix": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAUCAYAAACEYr13AAABj0lEQVR4AXyRO0gDYRCEN2lFfIAP0CSVID4CipX2IhYqYpHeJoUIdlbaWoiiaCGIhZWFiEGwErTRUkPSpBIxaiESrrKwMPIt7M9/uZwHczs3Mzt3P5eUhivb31k3KY6bz4wUBMluscU4zqLBFbAE2n8/hcV0elC/xOcskWEatACRoMHMxmk+efO0oPRWS/DmVCota/dPCrgPX7dlphbQ2JqZkKWzApqc5+Z1xt3IsoOvBZBq9VU2hzOyOzUm8HK5qNM4OkAH7ABXEAQ12ckNycZMr+I/zqLBFbCAuHX5KMtHt9AQfN2yBFwBD4aBnjajodlM1wL+wv51ScP56RFZXxhX7t/Q8NDIsgPXAggCxuldRV4+vpBCQMMjQ9ZMV2BC/TgvhZU52VucDAENz3I2XQH/dXU2K9+Vd/MiE48MWTNdgQkt21dGI7OZ5wo4F+djizcxfZhGhqx5rgDBjL6bLuk4+AkBzc/AQagAwUdQPBHga428acFo7UKAheHAnv0ZKeAYhw/PCQAHcAD3l+F/AAAA//904nhhAAAABklEQVQDALqp1imH1FmKAAAAAElFTkSuQmCC", "hazel": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAUCAYAAACEYr13AAABd0lEQVR4AYySTyjDYRjHn+2glCgOu6xdJBd2ILW708rFmfxJIg5yVtRKrkoTiTgoLg4ucnBlUdJqJ3HQLqK1loscps9bz9vzbmNbffZ+3+/zfb+/91e/qDT5JePdVfgrVldA2HKQSAlYz5b5Ag0QtmjYeppl5gvYzHX2Sq780RRy5CEoGO7/llY4rLxIvliK+AKutDsSZ98Si4kO4Qzh4Ab59zKeoxVNMEoTT+fAzH5WhjKbjv80B/UW/gYcYJAcnZD2gTFkgPU1S8AXsFH6Yl0qg7WR7wse19dc+PpsR/I3p07bPzxmeMcLyywOX8AulZ6W8alV+XwusA3AY0bGDoICBnfnbdIT25ZqZT4AjxkZS1CQuzqR+8KPnQeaGRlrRvmilh6KAgxWMlWWhuhs7+1LgLPuBgjQ9+NJtQ3qkSELZFwBAtTcuJyV9NZkAJ7NoCEowLCUn44ErFerGxYMli4ENIwG3du1roDXyN6+RgANaEDbw+hfAAAA//9vAI8zAAAABklEQVQDAIZd6ynlDI0hAAAAAElFTkSuQmCC", "cora": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAUCAYAAACEYr13AAABgElEQVR4AYyRMS9DYRSGz71DY0FY2sFgERMJC4nFQgyYzFisEv4Av4BEYpJgMBvKaJaYKKPEhHSoixp0EO19TnK+nNveNG369L7fe97z9t42lvQ1OTLchFT29CYLhGPEX1QQQGNyzcNmZIGM3kHtuy7QHiDkYYEMWUDHj69JVBroE7AwgzxsThbY1TtA5C1082xHC7g12rst+Fm13hB28LQAAfZcvWpyoYDlhdGCTA01FPTZzqIA2vssGqHgan9Nvbvqv1xUPlUfnZcFOHjfsvihgIMxVhxUub25KqCH9MP8VIa3FvCLbh1ca3imFAuQ4NsBjQcUkmUHXwsQGAyeklhW5qe1jLCBx4wMWXYgFHCA8sa4zPb/SvHjOQMeMzKeUMD/erK7LPdvP36e0czIkLVBKDBj7+bdZMc1bxYKeC6ejy2+iavHPDJkbRYKMGxwWFuS9cpcBjyfQUOmAMPz9XAq4L12nVswkVwKWBgNdvbXjgIe4/j2JQI0oAHtl9EtAAAA///gp/9wAAAABklEQVQDAK3R5Snkk2p0AAAAAElFTkSuQmCC"}, CREWC = { atlas: '#1F8FB4', felix: '#1E8C5A', hazel: '#9A7A00', cora: '#C2601F' };
  function cap(w) { return w.charAt(0).toUpperCase() + w.slice(1); }
  function teach() {
    $$('[data-face]').forEach(function (f) { f.innerHTML = face(''); });
    $$('.bd-ex').forEach(function (ex, idx) {
      var key = 'ex-' + idx, list = $$('.bd-exs', ex), n = list.length, shown = Math.min(n, ST[key] || 1);
      ex.insertBefore(el('div', 'bd-exhd', '<span class="k">' + (ex.classList.contains('bd-mini-ex') ? '👀 Watch how' : '📖 Learn it') + '</span><b>' + ex.getAttribute('data-title').replace(/^Watch how: /, '') + '</b>'), ex.firstChild);
      list.forEach(function (s, k) { s.insertBefore(el('span', 'bd-exn', String(k + 1)), s.firstChild); });
      var btn = el('button', 'bd-btn bd-exbtn'); btn.type = 'button'; ex.appendChild(btn);
      function show() { list.forEach(function (s, k) { s.hidden = k >= shown; s.classList.toggle('new', k === shown - 1); }); btn.textContent = shown < n ? 'Next step ▸ (' + shown + ' of ' + n + ')' : '✓ Got it'; btn.disabled = shown >= n; ex.classList.toggle('all', shown >= n); }
      btn.addEventListener('click', function () { if (shown < n) { shown++; ST[key] = shown; save(); show(); } });
      show();
    });
    $$('.bd-mate[data-who]').forEach(function (t) { var w = t.getAttribute('data-who'); t.style.setProperty('--c', CREWC[w]); t.innerHTML = '<img alt="" src="' + CREW[w] + '"><div><b>' + cap(w) + '</b><span>' + t.innerHTML + '</span></div>'; });
    $$('.bd-tipbtn[data-who]').forEach(function (b) {
      var w = b.getAttribute('data-who'); b.style.setProperty('--c', CREWC[w]); b.setAttribute('aria-expanded', 'false');
      b.innerHTML = '<img alt="" src="' + CREW[w] + '"><span>💬 ' + cap(w) + ' has a tip</span>';
      var tip = el('div', 'bd-tiptx', '<img alt="" src="' + CREW[w] + '"><div><b>' + cap(w) + ':</b> ' + b.getAttribute('data-tip') + '</div>'); tip.style.setProperty('--c', CREWC[w]); tip.hidden = true; b.insertAdjacentElement('afterend', tip);
      b.addEventListener('click', function () { tip.hidden = !tip.hidden; b.setAttribute('aria-expanded', !tip.hidden); });
    });
    var op = $('#onepic'); if (op) { if (ST.onepic) op.value = ST.onepic; op.addEventListener('input', function () { ST.onepic = op.value; save(); }); }
    var cw = $('#crew-w'); if (cw) { if (ST.crew) cw.value = ST.crew; cw.addEventListener('input', function () { ST.crew = cw.value; save(); }); }
    $$('.bd-mdet').forEach(function (d) { var op = $('.op', d); d.addEventListener('toggle', function () { op.textContent = d.open ? 'Close' : 'Open'; }); });
  }


  /* ── selects (word answers) ── */
  function selects() {
    $$('.bd-sel').forEach(function (sel, k) {
      var key = 'sel-' + k, fb = el('span', 'bd-afb'); sel.insertAdjacentElement('afterend', fb);
      function chk() { if (!sel.value) { sel.className = 'bd-sel'; fb.textContent = ''; return; } var ok = sel.value === sel.getAttribute('data-a'); sel.className = 'bd-sel ' + (ok ? 'ok' : 'bad'); fb.className = 'bd-afb' + (ok ? '' : ' bad'); fb.textContent = ok ? '' : (sel.getAttribute('data-hint') || 'Look at the place of the last digit.'); document.dispatchEvent(new CustomEvent('bd-check')); }
      if (ST[key]) sel.value = ST[key];
      sel.addEventListener('change', function () { ST[key] = sel.value; save(); chk(); }); if (sel.value) chk();
    });
  }
  /* ── guided build: shade a length one place at a time (tenths → hundredths → thousandths) ── */
  function Build(host) {
    if (!host) return;
    var T = String(host.getAttribute('data-target')).padStart(3, '0'), D = T.split('').map(Number), st = ST.build || { lvl: 0, sh: 0 }, busy = false;
    host.innerHTML = '<div class="bd-bwrap"><svg class="bd-zsvg" viewBox="0 0 1000 300" role="application" aria-label="A bar to shade. Tap a part."></svg>' +
      '<div class="bd-readout"><div class="bd-num" aria-live="polite"></div><button type="button" class="bd-btn gold zin" hidden>🔍 Zoom in ▸</button></div><p class="bd-fb" role="status"></p></div>';
    var svg = $('svg', host), num = $('.bd-num', host), zin = $('.zin', host), fb = $('.bd-fb', host);
    var X0 = 60, X1 = 940, W = X1 - X0;
    function digits() { var d = D.map(function (v, k) { return k < st.lvl ? v : (k === st.lvl ? st.sh : null); }); return d; }
    function draw(fade) {
      svg.innerHTML = ''; var L = Math.min(st.lvl, 2), P = PLACE[L], g = NS('g', {}, svg);
      var whole = ['1 meter', '1 tenth of a meter', '1 hundredth of a meter'][L];
      NS('text', { x: 500, y: 32, 'text-anchor': 'middle', 'font-size': 19, 'font-weight': 800, fill: '#3a2700', text: st.lvl >= 3 ? 'Your rope: tenths, hundredths and thousandths together.' : whole.charAt(0).toUpperCase() + whole.slice(1) + ' divided into 10 equal parts. Each part is 1 ' + P.name + ' (' + P.each + ' m).' }, g);
      // what's already built, as a small strip
      var hist = D.slice(0, Math.min(st.lvl, 3)).map(function (v, k) { return v + ' ' + PLACE[k].name + (v === 1 ? '' : 's'); }).join(' + ');
      NS('text', { x: 500, y: 62, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: '#5B6478', text: st.lvl ? 'Built so far: ' + hist : 'Nothing built yet.' }, g);
      if (st.lvl < 3) for (var s = 0; s < 10; s++) {
        var on = s < st.sh, r = NS('rect', { x: X0 + s * W / 10, y: 90, width: W / 10, height: 70, fill: on ? P.col : P.fill[s % 2], 'fill-opacity': on ? .85 : 1, stroke: '#8a6417', 'stroke-width': 1.5, class: 'seg', 'data-s': s, style: 'cursor:pointer' }, g);
        NS('text', { x: X0 + (s + .5) * W / 10, y: 190, 'text-anchor': 'middle', 'font-size': 16, 'font-weight': 700, fill: '#5B6478', text: s + 1 }, g);
      }
      if (st.lvl < 3 && st.sh === D[st.lvl] && st.lvl < 2) NS('rect', { x: X0 + D[st.lvl] * W / 10, y: 86, width: W / 10, height: 78, fill: 'none', stroke: '#1f3f8f', 'stroke-width': 4, 'stroke-dasharray': '8 5', rx: 4 }, g);
      if (st.lvl >= 3) { [0, 1, 2].forEach(function (k) { var y = 90 + k * 60; for (var q = 0; q < 10; q++) NS('rect', { x: X0 + q * W / 10, y: y, width: W / 10, height: 36, fill: q < D[k] ? PLACE[k].col : PLACE[k].fill[q % 2], 'fill-opacity': q < D[k] ? .85 : 1, stroke: '#8a6417' }, g); NS('text', { x: X0, y: y - 6, 'font-size': 15, 'font-weight': 800, fill: PLACE[k].col, text: D[k] + ' ' + PLACE[k].name + (D[k] === 1 ? '' : 's') }, g); }); }
      if (fade && !reduced) { g.style.opacity = 0; tween(450, function (k) { g.style.opacity = k; }); }
      var d = digits(), cls = ['t', 'h', 'th'];
      num.innerHTML = '<span class="d o">0</span>.' + d.map(function (v, k) { return v == null ? '<span class="d blank">_</span>' : '<span class="d ' + cls[k] + '">' + v + '</span>'; }).join('') + '<span class="u">m</span>';
      zin.hidden = !(st.lvl < 2 && st.sh === D[st.lvl]);
      var nm = st.lvl < 3 ? PLACE[st.lvl].name : '';
      fb.className = 'bd-fb'; fb.textContent = st.lvl >= 3 ? 'You built 0.' + T + ' m: ' + D[0] + ' tenths, ' + D[1] + ' hundredths, ' + D[2] + ' thousandths.' : st.sh === D[st.lvl] ? (st.lvl < 2 ? D[st.lvl] + ' ' + nm + 's. The rest of the rope is inside the next part (dashed). Press Zoom in.' : '') : st.sh > D[st.lvl] ? 'Too many. Tap the ' + D[st.lvl] + (D[st.lvl] === 1 ? 'st' : D[st.lvl] === 2 ? 'nd' : D[st.lvl] === 3 ? 'rd' : 'th') + ' part.' : '';
      ['l1', 'l2', 'l3'].forEach(function (c, k) { host.classList.toggle(c, st.lvl > k || (st.lvl === k && st.sh === D[k])); });
      if (st.lvl === 2 && st.sh === D[2]) { st.lvl = 3; ST.build = st; save(); setTimeout(function () { draw(true); document.dispatchEvent(new CustomEvent('bd-done')); }, 600); return; }
      host.classList.toggle('done', st.lvl >= 3);
    }
    svg.addEventListener('click', function (e) { if (busy || st.lvl >= 3) return; var r = e.target.closest('.seg'); if (!r) return; var s = +r.getAttribute('data-s'); st.sh = st.sh === s + 1 ? s : s + 1; ST.build = st; save(); draw(); document.dispatchEvent(new CustomEvent('bd-done')); });
    zin.addEventListener('click', function () {
      if (busy) return; busy = true; var g = $('g', svg), cx = X0 + (D[st.lvl] + .5) * W / 10;
      tween(800, function (k) { var sc = 1 + 9 * k; g.setAttribute('transform', 'translate(' + (cx * (1 - sc) + (500 - cx) * k) + ',0) scale(' + sc + ',1)'); g.style.opacity = 1 - k * .85; },
        function () { st.lvl++; st.sh = 0; ST.build = st; save(); busy = false; draw(true); document.dispatchEvent(new CustomEvent('bd-done')); });
    });
    draw();
  }

  /* ── place-value discs: a chart Ones | Tenths | Hundredths | Thousandths; add, take away, break 1 into 10, trade 10 for 1 ── */
  var DCOL = [{ n: 'ones', N: 'Ones', c: 'o', lab: '1', v: 1000 }, { n: 'tenths', N: 'Tenths', c: 't', lab: '0.1', v: 100 }, { n: 'hundredths', N: 'Hundredths', c: 'h', lab: '0.01', v: 10 }, { n: 'thousandths', N: 'Thousandths', c: 'th', lab: '0.001', v: 1 }];
  /* never show a trailing zero: 1.050 reads as 1.05, 2.000 reads as 2 (OAO rule; same fix as Shift.result, 30 Nov 2026) */
  function dval(c) { var t = c[0] * 1000 + c[1] * 100 + c[2] * 10 + c[3], w = Math.floor(t / 1000), f = String(t % 1000).padStart(3, '0').replace(/0+$/, ''); return f ? w + '.' + f : String(w); }
  /* data-groups="n": a sharing chart (dividing a decimal by a whole number, 5.10.05, 30 Nov 2026).
     The chart starts with the dividend (data-start). Each place has Share ▸ (deal the largest equal amount into every tray,
     the leftover stays) and Break 1 into 10 ▸ (trade a leftover down). A place cannot be shared while a place to its left
     still has a leftover. Trays show each group's share; data-target = one group's digits. Stage classes on the host:
     .sh0–.sh3 (that place shared), .lo (a leftover is waiting), .done. The button to press now carries .cue. */
  var PL1 = ['one', 'tenth', 'hundredth', 'thousandth'];
  function pl(n, k) { return n + ' ' + PL1[k] + (n === 1 ? '' : 's'); }
  function Share(host) {
    var id = host.id, n = Math.max(2, Math.min(9, +host.getAttribute('data-groups') || 2)), T = (host.getAttribute('data-target') || '').split(',').filter(Boolean).map(Number), S0 = (host.getAttribute('data-start') || '0,0,0,0').split(',').map(Number);
    var unit = host.getAttribute('data-unit') || '', gn = host.getAttribute('data-gname') || 'group', gns = host.getAttribute('data-gnames') || gn + 's';
    var st = ST['disc-' + id] || {}; if (!st.c || !st.g || !st.sh) st = { c: S0.slice(), g: [0, 0, 0, 0], sh: [0, 0, 0, 0] };
    var c = st.c, g = st.g, sh = st.sh, last = 3; while (last > 0 && S0[last] === 0 && T[last] === 0) last--;
    /* the dividend's last digit; a leftover traded past it goes into a place the dividend does not have: write a 0 there (5.10.06) */
    var dlast = 3; while (dlast > 0 && S0[dlast] === 0) dlast--;
    var dtxt = dval(S0);
    function withZeros(k) { var t = dtxt.indexOf('.') < 0 ? dtxt + '.' : dtxt; return t + Array(k - dlast + 1).join('0'); }
    host.classList.add('bd-share');
    host.innerHTML = '<div class="bd-dmat" role="group" aria-label="Place-value chart: the amount to share into ' + n + ' equal ' + gns + '">' + DCOL.map(function (d, k) {
      return '<div class="col ' + d.c + '" data-k="' + k + '"><div class="hd">' + d.N + (k === 0 ? '<b class="pt" aria-hidden="true">•</b>' : '') + '</div><div class="pile" aria-live="polite"></div>' +
        '<div class="tr"><button type="button" class="shr">Share ' + d.N.toLowerCase() + ' ▾</button>' + (k < 3 ? '<button type="button" class="brk">Break 1 into 10 ▸</button>' : '') + '</div></div>';
    }).join('') + '</div><div class="bd-trays" role="group" aria-label="' + n + ' ' + gns + '">' + Array.apply(null, Array(n)).map(function (_, i) {
      return '<div class="tray"><div class="tn">' + gn.charAt(0).toUpperCase() + gn.slice(1) + ' ' + (i + 1) + '</div><div class="tg">' + DCOL.map(function (d) { return '<span class="tp ' + d.c + '"></span>'; }).join('') + '</div><div class="tv"></div></div>';
    }).join('') + '</div><div class="bd-dout"><div class="bd-num" aria-live="polite"></div><p class="bd-fb" role="status"></p></div>';
    var num = $('.bd-num', host), fb = $('.bd-fb', host), msg = '';
    function left(k) { for (var j = 0; j < k; j++) if (c[j] > 0) return j; return -1; }
    function nextCue() {
      for (var k = 0; k <= 3; k++) {
        if (sh[k] && c[k] > 0) return k < 3 ? ['brk', k] : null;
        if (!sh[k] && (c[k] > 0 || k <= last)) return ['shr', k];
      }
      return null;
    }
    function draw(pop) {
      $$('.col', host).forEach(function (col, k) {
        var d = DCOL[k], p = $('.pile', col);
        p.innerHTML = Array.apply(null, Array(Math.min(c[k], 20))).map(function (_, i) { return '<i class="dk ' + d.c + (pop === k && i === c[k] - 1 ? ' pop' : '') + '">' + d.lab + '</i>'; }).join('') + (c[k] > 20 ? '<small>+' + (c[k] - 20) + '</small>' : '');
        if (k > dlast && (c[k] > 0 || sh[k])) p.insertAdjacentHTML('afterbegin', '<span class="z0">0 added</span>');
        p.setAttribute('aria-label', c[k] + ' ' + d.lab + ' discs left to share');
        $('.brk', col) && ($('.brk', col).disabled = c[k] === 0);
        $('.shr', col).disabled = !!sh[k] && c[k] < n;
        col.classList.toggle('shared', !!sh[k]);
      });
      $$('.tray', host).forEach(function (tr) {
        $$('.tp', tr).forEach(function (sp, k) { sp.innerHTML = Array.apply(null, Array(Math.min(g[k], 12))).map(function () { return '<i class="dk ' + DCOL[k].c + '">' + DCOL[k].lab + '</i>'; }).join('') + (g[k] > 12 ? '<small>+' + (g[k] - 12) + '</small>' : ''); });
        $('.tv', tr).innerHTML = (sh.some(Boolean) ? dval(g) + (unit ? '<span class="u">' + unit + '</span>' : '') : '');
      });
      var rest = c.some(function (v) { return v > 0; });
      num.innerHTML = '<small class="wt">Left to share: </small><span class="d">' + dval(c) + '</span>' + (unit ? '<span class="u">' + unit + '</span>' : '');
      var ok = T.length === 4 && !rest && T.every(function (v, k) { return g[k] === v; }) && sh.slice(0, last + 1).every(Boolean);
      if (ok) $$('.tr button', host).forEach(function (bt) { bt.disabled = true; });
      for (var k = 0; k < 4; k++) host.classList.toggle('sh' + k, !!sh[k]);
      host.classList.toggle('lo', rest && sh.some(Boolean));
      fb.className = 'bd-fb' + (ok ? ' ok' : '');
      fb.textContent = ok ? (host.getAttribute('data-ok') || ('Each ' + gn + ' gets ' + dval(g) + unit + '. Nothing is left over.')) : msg;
      $$('.cue', host).forEach(function (b) { b.classList.remove('cue'); });
      var nc = ok ? null : nextCue(); if (nc) { var cb = $('.col[data-k="' + nc[1] + '"] .' + nc[0], host); if (cb) cb.classList.add('cue'); }
      st.done = ok; host.classList.toggle('done', ok);
      host._c = c; host._g = g; host._T = T;
      ST['disc-' + id] = st; save();
    }
    host.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled || !host.contains(b)) return; var k = +b.closest('.col').getAttribute('data-k'), pop = k;
      if (b.classList.contains('shr')) {
        var j = left(k);
        if (j >= 0) { msg = pl(c[j], j) + ' still left over. Do not throw ' + (c[j] === 1 ? 'it' : 'them') + ' away: break ' + (c[j] === 1 ? 'it' : 'them') + ' into ' + pl(c[j] * 10, j + 1) + ' first, or a ' + gn + ' comes up short.'; draw(); return; }
        var q = Math.floor(c[k] / n), had = c[k];
        g[k] += q; c[k] -= q * n; sh[k] = 1;
        msg = q === 0 ? (had === 0 ? 'No ' + DCOL[k].n + ' to share: each ' + gn + ' gets 0 ' + DCOL[k].n + '. Write 0 in the ' + DCOL[k].n + ' place so it is not skipped.' : pl(had, k) + ' cannot be shared into ' + n + ' ' + gns + ': each gets 0 ' + DCOL[k].n + '. Write 0 there, then break ' + (had === 1 ? 'it' : 'them') + ' into ' + pl(had * 10, k + 1) + '.')
          : 'Each ' + gn + ' gets ' + pl(q, k) + '. ' + (c[k] ? pl(c[k], k) + ' left over: break ' + (c[k] === 1 ? 'it' : 'them') + ' into ' + pl(c[k] * 10, k + 1) + '.' + (k >= dlast && k < 3 ? ' ' + dtxt + ' has no ' + DCOL[k + 1].n + ', so write a 0 there first: ' + withZeros(k + 1) + '.' : '') : 'Nothing left over in the ' + DCOL[k].n + '.');
        if (c[k] && k === 3) msg = pl(c[k], k) + ' left over and no smaller place on this chart.';
      } else if (b.classList.contains('brk')) { c[k]--; c[k + 1] += 10; pop = k + 1; msg = '1 ' + PL1[k] + ' = 10 ' + PL1[k + 1] + 's.' + (k >= dlast ? ' The 0 you wrote (' + withZeros(k + 1) + ') holds the new place.' : '') + ' Now there are ' + pl(c[k + 1], k + 1) + ' to share.'; }
      else return;
      draw(pop); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true }));
    });
    draw();
  }
  function Discs(host) {
    if (host.hasAttribute('data-groups')) return Share(host);
    var id = host.id, T = (host.getAttribute('data-target') || '').split(',').filter(Boolean).map(Number), S0 = (host.getAttribute('data-start') || '0,0,0,0').split(',').map(Number);
    var show = host.getAttribute('data-mode') === 'show', trade = host.hasAttribute('data-trade'), tonly = host.hasAttribute('data-tradeonly'), unit = host.getAttribute('data-unit') || '';
    /* data-sub: a take-away chart (subtracting). No + buttons; − and Break 1 into 10 do the work (5.10.02, 30 Nov 2026). */
    var sub = host.hasAttribute('data-sub'); if (sub) trade = true;
    var st = show ? { c: S0.slice() } : (ST['disc-' + id] || { c: S0.slice() }), c = st.c;
    host.innerHTML = '<div class="bd-dmat" role="group" aria-label="Place-value chart with discs">' + DCOL.map(function (d, k) {
      return '<div class="col ' + d.c + '" data-k="' + k + '"><div class="hd">' + d.N + (k === 0 ? '<b class="pt" aria-hidden="true">•</b>' : '') + '</div><div class="pile" aria-live="polite"></div>' +
        (show ? '' : '<div class="ctl">' + (tonly ? '' : '<button type="button" class="mn" aria-label="Take away one ' + d.lab + ' disc">−</button>' + (sub ? '' : '<button type="button" class="pl" aria-label="Add one ' + d.lab + ' disc">+</button>')) + '</div>' +
          (trade ? '<div class="tr">' + (k < 3 ? '<button type="button" class="brk">Break 1 into 10 ▸</button>' : '') + (k > 0 ? '<button type="button" class="bun">◂ Trade 10 for 1</button>' : '') + '</div>' : '')) + '</div>';
    }).join('') + '</div>' + (show ? '' : '<div class="bd-dout"><div class="bd-num" aria-live="polite"></div><p class="bd-fb" role="status"></p></div>');
    var num = $('.bd-num', host), fb = $('.bd-fb', host);
    function draw(pop) {
      $$('.col', host).forEach(function (col, k) {
        var d = DCOL[k], p = $('.pile', col);
        p.innerHTML = Array.apply(null, Array(Math.min(c[k], 20))).map(function (_, i) { return '<i class="dk ' + d.c + (pop === k && i === c[k] - 1 ? ' pop' : '') + '">' + d.lab + '</i>'; }).join('') + (c[k] > 20 ? '<small>+' + (c[k] - 20) + '</small>' : '');
        p.setAttribute('aria-label', c[k] + ' ' + d.lab + ' discs');
        if (!show) { var mn = $('.mn', col), br = $('.brk', col), bu = $('.bun', col); if (mn) mn.disabled = c[k] === 0; if (br) br.disabled = c[k] === 0; if (bu) bu.disabled = c[k] < 10; }
      });
      if (show) return;
      var small = c.every(function (v, k) { return k === 0 ? v < 10 : v < 10; });
      var last = 3; while (last > 0 && c[last] === 0) last--;
      /* On a trade-only chart the number stays hidden while a place still holds ten or more:
         the student has to do the trading before the answer appears (audit, 30 Nov 2026). */
      num.innerHTML = small ? '<span class="d o">' + c[0] + '</span>' + (last > 0 ? '.' : '') + [1, 2, 3].filter(function (k) { return k <= last; }).map(function (k) { return '<span class="d ' + DCOL[k].c + '">' + c[k] + '</span>'; }).join('') + (unit ? '<span class="u">' + unit + '</span>' : '')
        : tonly ? '<span class="d wait">?</span><small class="wt">A place is holding ten or more. Trade first.</small>'
        : '<span class="d">' + dval(c) + '</span>' + (unit ? '<span class="u">' + unit + '</span>' : '');
      num.setAttribute('aria-label', small ? 'The chart reads ' + dval(c) : 'Not yet a number: a place is holding ten or more.');
      var ok = T.length === 4 && T.every(function (v, k) { return c[k] === v; }), pre = 0;
      for (var k = 0; k < 4 && T.length === 4; k++) { if (c[k] === T[k]) pre = k + 1; else break; }
      DCOL.forEach(function (_, k) { host.classList.toggle('c' + k, pre > k); });
      var over = -1; if (T.length === 4) for (var j = 0; j < 4; j++) if (c[j] > T[j] && !trade) { over = j; break; }
      var short = -1; if (sub && T.length === 4 && !ok) for (var q = 3; q >= 0; q--) { if (c[q] !== T[q]) { if (c[q] < T[q]) short = q; break; } }
      fb.className = 'bd-fb' + (ok ? ' ok' : ''); fb.textContent = ok ? (host.getAttribute('data-ok') || 'That matches.') : over >= 0 ? 'Too many ' + DCOL[over].n + '. Take one away.' : short > 0 ? 'Not enough ' + DCOL[short].n + ' to take away. Break 1 from the place to the left.' : '';
      host._c = c; host._T = T;
      if (ok !== !!st.done) { st.done = ok; }
      host.classList.toggle('done', ok);
      ST['disc-' + id] = st; save();
    }
    if (!show) host.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled) return; var k = +b.closest('.col').getAttribute('data-k'), pop = k;
      if (b.classList.contains('pl')) { if (c[k] >= 19) return; c[k]++; }
      else if (b.classList.contains('mn')) c[k]--;
      else if (b.classList.contains('brk')) { c[k]--; c[k + 1] += 10; pop = k + 1; }
      else if (b.classList.contains('bun')) { c[k] -= 10; c[k - 1]++; pop = k - 1; }
      else return;
      draw(pop); host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true }));
    });
    draw();
  }

  /* ── compare chart: numbers lined up by place; tap places left to right until the digits differ ── */
  var PN = ['ones', 'tenths', 'hundredths', 'thousandths'];
  function Cmp(host) {
    var id = host.id, nums = host.getAttribute('data-nums').split(','), labs = (host.getAttribute('data-labels') || '').split(',');
    var fill = host.hasAttribute('data-fill'), unit = host.getAttribute('data-unit') || '';
    var rows = nums.map(function (n) { var p = n.split('.'); var f = (p[1] || ''); return [p[0]].concat([0, 1, 2].map(function (k) { return f[k] != null ? f[k] : null; })); });
    var blanks = rows.some(function (r) { return r.some(function (d) { return d == null; }); });
    var st = ST['cmp-' + id] || { filled: false, chk: 0 }; if (!fill || !blanks) st.filled = true;
    function dig(r, k) { var d = r[k]; return d == null ? (st.filled ? '0' : null) : d; }
    function need() { var dmax = 0; for (var i = 0; i < rows.length; i++) for (var j = i + 1; j < rows.length; j++) { var d = 4; for (var k = 0; k < 4; k++) { if (+(rows[i][k] || 0) !== +(rows[j][k] || 0)) { d = k; break; } } dmax = Math.max(dmax, d === 4 ? 3 : d); } return dmax + 1; }
    var N = need(), EQ = rows.length === 2 && [0, 1, 2, 3].every(function (k) { return +(rows[0][k] || 0) === +(rows[1][k] || 0); });
    host.innerHTML = '<div class="bd-cgrid" style="grid-template-columns:auto repeat(4,minmax(0,1fr))"><div class="cl"></div>' + PN.map(function (p, k) { return '<button type="button" class="ch ' + ['o', 't', 'h', 'th'][k] + '" data-k="' + k + '">' + p.charAt(0).toUpperCase() + p.slice(1) + (k === 0 ? '<b class="pt">•</b>' : '') + '</button>'; }).join('') +
      rows.map(function (r, i) { return '<div class="cl">' + (labs[i] || '') + '</div>' + [0, 1, 2, 3].map(function (k) { return '<div class="cc ' + ['o', 't', 'h', 'th'][k] + '" data-k="' + k + '" data-r="' + i + '"></div>'; }).join(''); }).join('') + '</div>' +
      '<div class="bd-crow">' + (fill && blanks ? '<button type="button" class="bd-btn ghost zf">✏️ Write a 0 in each empty place</button>' : '') + '<p class="bd-fb" role="status"></p></div>';
    var fb = $('.bd-fb', host), zf = $('.zf', host);
    function draw(msg, bad) {
      $$('.cc', host).forEach(function (c) { var r = rows[+c.getAttribute('data-r')], k = +c.getAttribute('data-k'), d = dig(r, k); c.textContent = d == null ? '' : d; c.classList.toggle('blank', d == null); c.classList.toggle('ghost', r[k] == null && st.filled); });
      $$('.ch', host).forEach(function (b) { var k = +b.getAttribute('data-k'); b.classList.toggle('same', k < st.chk && (k < N - 1 || EQ)); b.classList.toggle('diff', !EQ && k === N - 1 && st.chk >= N); });
      $$('.cc', host).forEach(function (c) { var k = +c.getAttribute('data-k'); c.classList.toggle('same', k < st.chk && (k < N - 1 || EQ)); c.classList.toggle('diff', !EQ && k === N - 1 && st.chk >= N); });
      if (zf) zf.hidden = st.filled;
      host.classList.toggle('filled', !!st.filled); host.classList.toggle('done', st.chk >= N);
      if (msg != null) { fb.className = 'bd-fb' + (bad ? ' bad' : st.chk >= N ? ' ok' : ''); fb.innerHTML = msg; }
      ST['cmp-' + id] = st; save();
    }
    if (zf) zf.addEventListener('click', function () { st.filled = true; draw('Zeros fill the empty places. The values do not change.'); document.dispatchEvent(new CustomEvent('bd-done')); });
    host.addEventListener('click', function (e) {
      var c = e.target.closest('.ch,.cc'); if (!c) return; var k = +c.getAttribute('data-k');
      if (!st.filled) return draw('First write a 0 in each empty place, so every number has the same places.', true);
      if (st.chk >= N) return;
      if (k > st.chk) return draw('Start at the left. Check the ' + PN[st.chk] + ' place first.', true);
      if (k < st.chk) return;
      st.chk++; var ds = rows.map(function (r) { return dig(r, k); });
      var msg = st.chk >= N ? (N === 4 && ds.every(function (d) { return d === ds[0]; }) ? 'Every place is the same. The numbers are equal.' : PN[k].charAt(0).toUpperCase() + PN[k].slice(1) + ': ' + ds.join(', ') + (rows.length > 2 ? '. Now you have checked enough places to put them all in order.' : '. Different! This place decides.'))
        : PN[k].charAt(0).toUpperCase() + PN[k].slice(1) + ': ' + ds.join(', ') + (ds.every(function (d) { return d === ds[0]; }) ? '. Same. Move one place right.' : '. Some are different. Keep going to sort the rest.');
      draw(msg); document.dispatchEvent(new CustomEvent('bd-done'));
    });
    draw(st.chk ? '' : 'Tap a place to compare it.');
  }
  /* ── number line to thousandths: tap where each number goes ── */
  function NLine(host) {
    var id = host.id, lo = Math.round(parseFloat(host.getAttribute('data-lo')) * 1000), hi = Math.round(parseFloat(host.getAttribute('data-hi')) * 1000), unit = host.getAttribute('data-unit') || '';
    var pts = host.getAttribute('data-pts').split(',').map(function (p) { var q = p.split(':'); return { v: Math.round(parseFloat(q[0]) * 1000), s: q[0], lab: q[1] || q[0] }; });
    var st = ST['nl-' + id] || { n: 0 }, span = hi - lo, nar, VW, X0, X1, W, FS, pend = null, COL = ['#1f3f8f', '#b0336a', '#1e8c5a', '#9a6a00'];
    host.innerHTML = '<p class="bd-nlq"></p><svg class="bd-nlsvg" role="application" aria-label="Number line from ' + (lo / 1000) + ' to ' + (hi / 1000) + '. Tap a tick mark."></svg>' +
      '<div class="bd-nlpick" hidden><button type="button" class="bd-btn ghost lt" aria-label="One tick left">◀</button><b class="rd"></b><button type="button" class="bd-btn ghost rt" aria-label="One tick right">▶</button><button type="button" class="bd-btn gold go">Place it ✓</button></div><p class="bd-fb" role="status"></p>';
    var svg = $('svg', host), q = $('.bd-nlq', host), fb = $('.bd-fb', host), pick = $('.bd-nlpick', host);
    function layout() { nar = host.clientWidth > 0 && host.clientWidth < 560; VW = nar ? 520 : 1000; FS = nar ? 1.5 : 1; X0 = nar ? 34 : 40; X1 = VW - X0; W = X1 - X0; svg.setAttribute('viewBox', '0 0 ' + VW + ' 190'); }
    function x(v) { return X0 + (v - lo) / span * W; }
    function fmt(v) { return (v / 1000).toFixed(3); }
    function draw() {
      svg.innerHTML = ''; NS('line', { x1: X0, y1: 110, x2: X1, y2: 110, stroke: '#3a2700', 'stroke-width': 3 }, svg);
      for (var v = lo; v <= hi; v++) { var big = v % 10 === 0, mid = v % 5 === 0; NS('line', { x1: x(v), y1: 110 - (big ? 24 : mid ? 15 : 9), x2: x(v), y2: 110 + (big ? 24 : mid ? 15 : 9), stroke: big ? '#3a2700' : '#8a6417', 'stroke-width': big ? 3 : 1.6 }, svg);
        if (big) NS('text', { x: x(v), y: 162, 'text-anchor': 'middle', 'font-size': 22 * (nar ? 1.15 : 1), 'font-weight': 900, fill: '#3a2700', text: (v / 1000).toFixed(2) }, svg);
        NS('rect', { x: x(v) - W / span / 2, y: 60, width: W / span, height: 100, fill: 'transparent', class: 'tk', 'data-v': v, style: 'cursor:pointer' }, svg); }
      if (pend != null) NS('path', { d: 'M' + x(pend) + ' 104 l-10 -18 h20 z', fill: '#8a8f9c' }, svg);
      pts.slice(0, st.n).forEach(function (p, i) { var c = COL[i % 4], y = i % 2 ? 54 : 30; NS('path', { d: 'M' + x(p.v) + ' 104 l-9 -16 h18 z', fill: c }, svg);
        var tx = Math.min(VW - 70, Math.max(70, x(p.v)));
        NS('text', { x: tx, y: y, 'text-anchor': 'middle', 'font-size': 18 * (nar ? 1.2 : 1), 'font-weight': 900, fill: c, text: p.lab + (p.lab !== p.s ? ' (' + p.s + ')' : '') }, svg);
        NS('line', { x1: x(p.v), y1: y + 6, x2: x(p.v), y2: 86, stroke: c, 'stroke-width': 1.5, 'stroke-dasharray': '3 3' }, svg); });
      var cur = pts[st.n]; q.innerHTML = cur ? 'Tap where <b>' + cur.lab + (cur.lab !== cur.s ? ' (' + cur.s + (unit ? ' ' + unit : '') + ')' : '') + '</b> goes.' : 'All placed. The greater number is farther right.';
      pick.hidden = pend == null || st.n >= pts.length; if (pend != null) $('.rd', pick).textContent = fmt(pend);
      host.classList.toggle('done', st.n >= pts.length); ST['nl-' + id] = st; save();
    }
    function place(v) {
      var p = pts[st.n]; if (!p) return;
      if (v === p.v) { st.n++; pend = null; fb.className = 'bd-fb ok'; fb.textContent = p.s + ' is ' + Math.round(v - lo) + ' small ticks past ' + (lo / 1000).toFixed(2) + '.'; draw(); document.dispatchEvent(new CustomEvent('bd-done')); }
      else { fb.className = 'bd-fb bad'; fb.textContent = 'That tick is ' + fmt(v) + '. Each small tick is 0.001. ' + ((p.s.split('.')[1] || '').length < 3 ? 'Write ' + p.s + ' with three places first: ' + fmt(p.v) + '.' : 'Count the small ticks from ' + (Math.floor(p.v / 10) / 100).toFixed(2) + '.'); }
    }
    svg.addEventListener('click', function (e) { var t = e.target.closest('.tk'); if (!t || st.n >= pts.length) return; var v = +t.getAttribute('data-v'); if (nar) { pend = v; fb.textContent = ''; draw(); } else place(v); });
    $('.lt', pick).addEventListener('click', function () { pend = Math.max(lo, pend - 1); draw(); });
    $('.rt', pick).addEventListener('click', function () { pend = Math.min(hi, pend + 1); draw(); });
    $('.go', pick).addEventListener('click', function () { place(pend); });
    layout(); draw(); function sync() { if (!host.clientWidth) return; var o = nar; layout(); if (o !== nar) { pend = null; draw(); } } if ('ResizeObserver' in window) new ResizeObserver(sync).observe(host); addEventListener('resize', sync);
  }

  /* ── rounding line: the two benchmarks at the rounding place, the halfway mark; place the number, pick the nearer benchmark ── */
  function Rnd(host) {
    var id = host.id, P = +host.getAttribute('data-place'), num = host.getAttribute('data-num'), unit = host.getAttribute('data-unit') || '';
    var N = Math.round(parseFloat(num) * 1000), S = Math.pow(10, 3 - P), lo = Math.floor(N / S) * S, hi = lo + S, mid = lo + S / 2, sub = S / 10, tap = N % sub === 0;
    var PNm = ['whole number', 'tenth', 'hundredth'][P];
    var st = ST['rnd-' + id] || { ph: tap ? 0 : 1 }, X0 = 60, X1 = 940, W = X1 - X0;
    function f(v) { return (v / 1000).toFixed(P); }
    function x(v) { return X0 + (v - lo) / S * W; }
    host.innerHTML = '<p class="bd-nlq"></p><svg class="bd-nlsvg" viewBox="0 0 1000 200" role="application" aria-label="Number line from ' + f(lo) + ' to ' + f(hi) + '"></svg>' +
      '<div class="bd-rbtn"><button type="button" class="bd-btn ghost dn"></button><button type="button" class="bd-btn ghost up"></button></div><p class="bd-fb" role="status"></p>';
    var svg = $('svg', host), q = $('.bd-nlq', host), fb = $('.bd-fb', host), dn = $('.dn', host), up = $('.up', host);
    dn.textContent = '◀ Round to ' + f(lo); up.textContent = 'Round to ' + f(hi) + ' ▶';
    function draw() {
      var k = host.clientWidth && host.clientWidth < 560 ? 1.9 : 1; svg.setAttribute('viewBox', '0 0 1000 ' + (k > 1 ? 240 : 200));
      svg.innerHTML = ''; NS('line', { x1: X0, y1: 120, x2: X1, y2: 120, stroke: '#3a2700', 'stroke-width': 4 }, svg);
      for (var i = 0; i <= 10; i++) { var v = lo + i * sub, end = i === 0 || i === 10, half = i === 5;
        NS('line', { x1: x(v), y1: 120 - (end ? 30 : half ? 22 : 12), x2: x(v), y2: 120 + (end ? 30 : half ? 22 : 12), stroke: half ? '#c0392b' : '#3a2700', 'stroke-width': end ? 4 : half ? 3 : 2, 'stroke-dasharray': half ? '6 4' : '' }, svg);
        if (tap && st.ph === 0) NS('rect', { x: x(v) - W / 20, y: 70, width: W / 10, height: 100, fill: 'transparent', class: 'tk', 'data-v': v, style: 'cursor:pointer' }, svg); }
      [lo, hi].forEach(function (v) { NS('text', { x: x(v), y: k > 1 ? 222 : 182, 'text-anchor': 'middle', 'font-size': 30 * k, 'font-weight': 900, fill: '#1F2A44', text: f(v) }, svg); });
      NS('text', { x: x(mid), y: k > 1 ? 222 : 182, 'text-anchor': 'middle', 'font-size': 18 * k, 'font-weight': 800, fill: '#c0392b', text: 'halfway ' + (mid / 1000).toFixed(P + 1) }, svg);
      if (st.ph >= 1) { NS('path', { d: 'M' + x(N) + ' 112 l-12 -22 h24 z', fill: '#1f3f8f' }, svg); NS('text', { x: Math.min(900, Math.max(100, x(N))), y: 60, 'text-anchor': 'middle', 'font-size': 28 * k, 'font-weight': 900, fill: '#1f3f8f', text: num + (unit ? ' ' + unit : '') }, svg); }
      if (st.ph >= 2) { var tgt = N >= mid ? hi : lo; NS('path', { d: 'M' + x(N) + ' 135 Q ' + (x(N) + x(tgt)) / 2 + ' 175 ' + x(tgt) + ' 140', fill: 'none', stroke: '#1e8c5a', 'stroke-width': 4, 'marker-end': '' }, svg); NS('circle', { cx: x(tgt), cy: 120, r: 12, fill: '#1e8c5a' }, svg); }
      q.innerHTML = st.ph === 0 ? 'Tap where <b>' + num + '</b> goes.' : st.ph === 1 ? 'Is ' + num + ' closer to ' + f(lo) + ' or ' + f(hi) + '? Round to the nearest ' + PNm + '.' : num + ' ≈ <b>' + f(N >= mid ? hi : lo) + '</b> (nearest ' + PNm + ')';
      $('.bd-rbtn', host).hidden = st.ph !== 1; host.classList.toggle('done', st.ph >= 2); ST['rnd-' + id] = st; save();
    }
    svg.addEventListener('click', function (e) { var t = e.target.closest('.tk'); if (!t || st.ph !== 0) return; var v = +t.getAttribute('data-v');
      if (v === N) { st.ph = 1; fb.className = 'bd-fb ok'; fb.textContent = num + ' is ' + ((N - lo) / sub) + ' small ticks past ' + f(lo) + '.'; draw(); document.dispatchEvent(new CustomEvent('bd-done')); }
      else { fb.className = 'bd-fb bad'; fb.textContent = 'That tick is ' + (v / 1000).toFixed(P + 1) + '. Count the small ticks from ' + f(lo) + '.'; } });
    function pick(v) { var right = N >= mid ? hi : lo;
      if (v === right) { st.ph = 2; fb.className = 'bd-fb ok'; fb.textContent = N === mid ? num + ' is exactly halfway. We round up to ' + f(hi) + '.' : N > mid ? num + ' is past halfway, so it is closer to ' + f(hi) + '.' : num + ' is before halfway, so it is closer to ' + f(lo) + '.'; draw(); document.dispatchEvent(new CustomEvent('bd-done')); }
      else { fb.className = 'bd-fb bad'; fb.textContent = N === mid ? 'It sits exactly on halfway. When a number is halfway, we round up.' : 'Look at the red halfway mark. Which side of it is ' + num + ' on?'; } }
    dn.addEventListener('click', function () { pick(lo); }); up.addEventListener('click', function () { pick(hi); });
    draw(); if ('ResizeObserver' in window) { var lw = 0; new ResizeObserver(function () { var w = host.clientWidth; if (w && (w < 560) !== (lw < 560 && lw > 0) ) draw(); lw = w; }).observe(host); }
  }

  /* Canvas tall frame (pilot check, Nov 2026): Canvas holds the lesson in a tall iframe, so position:fixed lands at the
     bottom of the lesson and this page never scrolls. view() is the part of the lesson the student can actually see
     (an IntersectionObserver reports it across the frame); the helper, its help card and the picture lightbox use it. */
  var VIS = null, visCbs = [];
  /* OAOFrame (top of this file) tells us the visible band: one observer on the whole body can't (its visible share stays the
     same while the student scrolls through the middle), so it watches strips down the page (10 Nov 2026) */
  function tallFrame() { return !!(window.OAOFrame && OAOFrame.tall()); }
  function view() { return VIS && tallFrame() ? { top: VIS.top, h: VIS.bottom - VIS.top } : { top: 0, h: innerHeight }; }
  (function watchVis() {
    if (!window.OAOFrame) return;
    OAOFrame.on(function (v) { VIS = OAOFrame.tall() ? { top: v.top, bottom: v.bottom } : null; visCbs.forEach(function (f) { f(); }); });
  })();

  /* ── slide chart: ×/÷ by 10, 100, 1,000. Digits slide across a FIXED decimal point.
       Reusable (5.09.05 multiply, 5.09.06 divide, 5.10.03 × 0.1 / × 0.01): data-op="mul" (default) or "div";
       data-by="10,100,1000" (one value = that slide is required; several = explore);
       data-num="0.316"; data-cols optional (left→right place names). ── */
  var SPLACE = { Thousands: 3, Hundreds: 2, Tens: 1, Ones: 0, Tenths: -1, Hundredths: -2, Thousandths: -3, 'Ten-thousandths': -4 };
  function splaceClass(e) { return e >= 0 ? 'o' : e === -1 ? 't' : e === -2 ? 'h' : 'th'; }
  function Shift(host) {
    var id = host.id, start = host.getAttribute('data-num') || '0';
    var by = (host.getAttribute('data-by') || '10,100,1000').split(',').map(function (s) { return parseFloat(s); });  // 0.1 and 0.01 allowed (5.10.03)
    var op = host.getAttribute('data-op') === 'div' ? 'div' : 'mul';
    var ckeys = (host.getAttribute('data-cols') || (op === 'mul' ? 'Hundreds,Tens,Ones,Tenths,Hundredths,Thousandths' : 'Tens,Ones,Tenths,Hundredths,Thousandths,Ten-thousandths')).split(',');
    var cols = ckeys.map(function (k) { return { n: k, e: SPLACE[k], c: splaceClass(SPLACE[k]) }; });
    var st = ST['sh-' + id] || { done: false };
    // readout only: 1,500 reads like the lesson text. digitsOf() still gets the raw string.
    function grp(v) { var q = String(v).split('.'); q[0] = q[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return q.join('.'); }
    function digitsOf(s) {
      var p = String(s).split('.'), ip = p[0] || '0', fp = p[1] || '', a = [], i;
      for (i = 0; i < ip.length; i++) a.push({ e: ip.length - 1 - i, d: ip.charAt(i) });
      for (i = 0; i < fp.length; i++) a.push({ e: -(i + 1), d: fp.charAt(i) });
      return a;
    }
    var gt = 'grid-template-columns:repeat(' + cols.length + ',minmax(0,1fr))';
    host.innerHTML = '<div class="bd-shift-in">' +
      '<div class="bd-shiftchart"><div class="rowh" style="' + gt + '">' +
        cols.map(function (c) { return '<span class="hd ' + c.c + '">' + c.n.replace(/(Hundred|housand)ths/, '$1&shy;ths') + '</span>'; }).join('') + '</div>' +  // soft hyphen: long names wrap on a phone
      '<div class="rowc" style="' + gt + '">' +
        cols.map(function (c) { return '<span class="cell ' + c.c + '" data-e="' + c.e + '"></span>'; }).join('') +
        '<span class="post" aria-hidden="true">.</span></div></div>' +
      '<div class="bd-shiftctrl">' + by.map(function (m) { return '<button type="button" class="bd-btn gold sx" data-m="' + m + '">' + (op === 'div' ? '÷' : '×') + ' ' + m.toLocaleString('en-US') + '</button>'; }).join('') +
        ' <button type="button" class="bd-btn ghost rs" hidden>↺ Try another</button></div>' +
      '<div class="bd-shiftnum" aria-live="polite">' + grp(start) + '</div><p class="bd-fb" role="status"></p></div>';
    var cellsRow = $('.rowc', host), numEl = $('.bd-shiftnum', host), fb = $('.bd-fb', host), rs = $('.rs', host), post = $('.post', host);
    function cells() { return $$('.cell', cellsRow); }
    function cIndex(e) { for (var i = 0; i < cols.length; i++) if (cols[i].e === e) return i; return -1; }
    function layoutPost() {
      var oi = cIndex(0); if (oi < 0) { post.style.display = 'none'; return; }
      var row = cellsRow.getBoundingClientRect(), cell = cells()[oi].getBoundingClientRect();
      post.style.left = (cell.right - row.left - 5) + 'px';
    }
    function render(toks) {
      cells().forEach(function (cell) { var t = $('.tok', cell); if (t) t.remove(); });
      toks.forEach(function (t) { var i = cIndex(t.e); if (i < 0) return; var s = document.createElement('span'); s.className = 'tok'; s.textContent = t.d; cells()[i].appendChild(s); });
      layoutPost();
    }
    function result(m) {
      var p = String(start).split('.'), ip = p[0] || '0', fp = p[1] || '';
      var mant = (ip + fp).replace(/^0+(?=\d)/, ''), minE = -fp.length, k = Math.round(Math.log(m) / Math.LN10);
      var e = op === 'mul' ? minE + k : minE - k, hi = e + mant.length - 1, pe, idx, ch, sb = '';
      for (pe = Math.max(hi, 0); pe >= Math.min(e, 0); pe--) {
        idx = hi - pe; ch = (idx >= 0 && idx < mant.length) ? mant.charAt(idx) : '0'; sb += ch;
        if (pe === 0 && Math.min(e, 0) < 0) sb += '.';
      }
      var parts = sb.split('.'); parts[0] = parts[0].replace(/^0+(?=\d)/, ''); if (parts[0] === '') parts[0] = '0';
      // a converted measure often lands on a trailing zero (340 / 100). 3.40 and 3.4 are the same
      // number, and OAO never requires trailing zeros, so trim them off the fractional part.
      if (parts.length > 1) { parts[1] = parts[1].replace(/0+$/, ''); if (parts[1] === '') parts.length = 1; }
      return parts.length > 1 ? parts[0] + '.' + parts[1] : parts[0];
    }
    render(digitsOf(start));
    var busy = false;
    function slide(m) {
      if (busy) return; busy = true;
      var k = Math.round(Math.log(m) / Math.LN10), dir = op === 'mul' ? -1 : 1;
      var cw = cells()[0].getBoundingClientRect().width;
      $$('.tok', cellsRow).forEach(function (t) { t.style.transition = 'transform .55s cubic-bezier(.4,0,.2,1)'; t.style.transform = 'translateX(' + (dir * k * cw) + 'px)'; });
      setTimeout(function () {
        show(m);
      }, 580);
    }
    function show(m) {
        var k = Math.round(Math.log(m) / Math.LN10), res = result(m);
        render(digitsOf(res));
        numEl.innerHTML = grp(start) + ' ' + (op === 'div' ? '÷' : '×') + ' ' + m.toLocaleString('en-US') + ' = <b>' + grp(res) + '</b>';
        fb.className = 'bd-fb ok';
        // × 0.1 / × 0.01 give k < 0: the digits slide right (5.10.03). Same for ÷ 0.1 the other way.
        var nk = Math.abs(k), left = (op === 'mul') === (k > 0);
        fb.innerHTML = 'Every digit slid ' + nk + ' place' + (nk > 1 ? 's' : '') + ' to the <b>' + (left ? 'left' : 'right') + '</b>. The point did not move.';
        rs.hidden = false; busy = false;
        st.done = true; st.m = m; ST['sh-' + id] = st; save();
        host.classList.add('done');
        host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true }));
    }
    host.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.classList.contains('sx')) slide(+b.getAttribute('data-m'));
      else if (b.classList.contains('rs')) { $$('.tok', cellsRow).forEach(function (t) { t.style.transition = 'none'; t.style.transform = ''; }); render(digitsOf(start)); numEl.innerHTML = grp(start); fb.className = 'bd-fb'; fb.textContent = ''; rs.hidden = true; }
    });
    if ('ResizeObserver' in window) { try { new ResizeObserver(function () { layoutPost(); }).observe(host); } catch (e) {} }
    setTimeout(layoutPost, 60);
    // back on the page after a reload: show the finished slide again so the step and its job stay done (5.10.03)
    if (st.done) { if (st.m && by.indexOf(st.m) >= 0) show(st.m); else host.classList.add('done'); }
  }

  /* ── Place the point (5.10.04): multiply as whole numbers, count the places after the points, put the point in.
     data-a / data-b = the factors, data-est = the estimate (optional), data-unit = a unit after the answer.
     Stage classes on the host drive the steps: .s1 points hidden · .s2 places counted · .done point placed.
     The current thing to press carries .cue, so the bouncing hand lands on it. ── */
  function Point(host) {
    var id = host.id, A = host.getAttribute('data-a'), B = host.getAttribute('data-b'), est = host.getAttribute('data-est'), unit = host.getAttribute('data-unit') || '';
    function places(s) { return (String(s).split('.')[1] || '').length; }
    var P = places(A) + places(B), W = String(parseInt(A.replace('.', ''), 10) * parseInt(B.replace('.', ''), 10));
    var st = ST['pt-' + id] || { s: 0, tap: [], z: 0 };
    function grp(v) { var q = String(v).split('.'); q[0] = q[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); return q.join('.'); }
    function wholeOf(s) { return String(parseInt(String(s).replace('.', ''), 10)); }
    function result() {
      var d = W; while (d.length < P) d = '0' + d;
      var ip = d.slice(0, d.length - P).replace(/^0+(?=\d)/, '') || '0', fp = d.slice(d.length - P).replace(/0+$/, '');
      return fp ? ip + '.' + fp : ip;
    }
    // every digit of both factors is a tile; k = its index across both factors; after = digits after the point
    var facs = [A, B].map(function (f, n) { var p = f.split('.'), ip = p[0], fp = p[1] || '', t = [];
      for (var i = 0; i < ip.length; i++) t.push({ d: ip.charAt(i), after: false });
      for (var j = 0; j < fp.length; j++) t.push({ d: fp.charAt(j), after: true });
      return { f: f, t: t, ip: ip.length, n: n }; });
    var K = 0; facs.forEach(function (f) { f.t.forEach(function (t) { t.k = K++; }); });
    function facHtml(f) {
      return '<span class="fac" aria-label="' + f.f + '">' + f.t.map(function (t, i) {
        return (i === f.ip ? '<span class="pp" aria-hidden="true">.</span>' : '') + '<button type="button" class="dg' + (t.after ? ' af' : '') + '" data-k="' + t.k + '" aria-label="digit ' + t.d + (t.after ? ', after the point' : ', before the point') + '">' + t.d + '</button>';
      }).join('') + '</span>';
    }
    host.innerHTML = '<div class="bd-point-in"><div class="pt-row pt-facs">' + facHtml(facs[0]) + '<span class="x" aria-hidden="true">&#215;</span>' + facHtml(facs[1]) + '</div>' +
      '<div class="pt-ctl"><button type="button" class="bd-btn gold hide">Hide the points</button></div>' +
      '<p class="pt-whole" hidden></p>' +
      '<p class="pt-count" hidden aria-live="polite"></p>' +
      '<div class="pt-row pt-prod" role="group" aria-label="The whole-number product. Tap where the point goes." hidden></div>' +
      '<div class="pt-out"><div class="bd-shiftnum" aria-live="polite"></div><p class="bd-fb" role="status"></p></div></div>';
    var fb = $('.bd-fb', host), out = $('.bd-shiftnum', host), prod = $('.pt-prod', host), cnt = $('.pt-count', host), whole = $('.pt-whole', host), hide = $('.hide', host);
    function tapped(n) { return facs[n].t.filter(function (t) { return t.after && st.tap.indexOf(t.k) >= 0; }).length; }
    function say(msg, ok) { fb.className = 'bd-fb' + (ok ? ' ok' : ''); fb.innerHTML = msg || ''; }
    function draw(msg, ok) {
      host.classList.toggle('s1', st.s >= 1); host.classList.toggle('s2', st.s >= 2); host.classList.toggle('done', st.s >= 3);
      $$('.cue', host).forEach(function (e) { e.classList.remove('cue'); });
      hide.hidden = st.s >= 1;
      $$('.dg', host).forEach(function (b) { var k = +b.getAttribute('data-k'), on = st.tap.indexOf(k) >= 0; b.classList.toggle('on', on); b.disabled = st.s !== 1; b.setAttribute('aria-pressed', on); });
      if (st.s >= 1) { whole.hidden = false; whole.innerHTML = 'Without the points: <b>' + wholeOf(A) + ' &#215; ' + wholeOf(B) + '</b>'; }
      if (st.s >= 1) { cnt.hidden = false; var a0 = tapped(0), b0 = tapped(1);
        cnt.innerHTML = 'Places after the point: <b>' + a0 + '</b> in ' + A + ' + <b>' + b0 + '</b> in ' + B + ' = <b>' + (a0 + b0) + '</b>' + (st.s >= 2 ? ' &#10003;' : ''); }
      if (st.s === 0) hide.classList.add('cue');
      if (st.s === 1) { var nx = $$('.dg.af', host).filter(function (b) { return st.tap.indexOf(+b.getAttribute('data-k')) < 0; })[0]; if (nx) nx.classList.add('cue'); }
      prod.hidden = st.s < 2;
      if (st.s >= 2) {
        var digs = (new Array(st.z + 1)).join('0') + W, n = digs.length, h = '';
        if (st.s < 3) {
          h = '<button type="button" class="bd-btn ghost sm z" aria-label="Put a placeholder zero in front">+ 0</button>';
          for (var i = 0; i < n; i++) h += '<button type="button" class="gap" data-r="' + (n - i) + '" aria-label="Put the point here, with ' + (n - i) + ' digits after it"></button><span class="pd' + (i < st.z ? ' zz' : '') + '">' + digs.charAt(i) + '</span>';
          h += '<button type="button" class="gap" data-r="0" aria-label="Put the point at the end, with no digits after it"></button>';
          prod.innerHTML = '<span class="lbl">' + grp(W) + ' &#8594;</span>' + h;
          prod.classList.add('cue');
        } else {
          var r = result(), ones = r.charAt(0) === '0' && digs.length <= P;
          var dd = digs.slice(0, n - P), ff = digs.slice(n - P);
          prod.innerHTML = '<span class="lbl">' + grp(W) + ' &#8594;</span>' + (ones ? '<span class="pd auto" title="A 0 in the ones place">0</span>' : '') + dd.split('').map(function (c, i) { return '<span class="pd' + (i < st.z ? ' zz' : '') + '">' + c + '</span>'; }).join('') +
            '<span class="pp in">.</span>' + ff.split('').map(function (c, i) { return '<span class="pd' + (i + dd.length < st.z ? ' zz' : '') + '">' + c + '</span>'; }).join('');
          out.innerHTML = A + ' &#215; ' + B + ' = <b>' + r + '</b>' + unit;
        }
      }
      if (msg != null) say(msg, ok);
      else if (st.s >= 3) say((st.z ? 'The zero' + (st.z > 1 ? 's hold' : ' holds') + ' the empty place' + (st.z > 1 ? 's' : '') + '. ' : '') + P + ' place' + (P > 1 ? 's' : '') + ' after the point, ' + P + ' in the product.' + (est ? ' Your estimate was about ' + est + ', and ' + result() + ' is close to it.' : ''), true);
      ST['pt-' + id] = st; save();
    }
    // every stage change tells the step list (it listens for bd-done), so the next step opens at once
    function fire() { host.dispatchEvent(new CustomEvent('bd-done', { bubbles: true })); }
    host.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.disabled || st.s >= 3) return;
      if (b.classList.contains('hide')) { st.s = 1; draw('Multiply ' + wholeOf(A) + ' &#215; ' + wholeOf(B) + ' as whole numbers. Then tap every digit that sat after a point.'); fire(); }
      else if (b.classList.contains('dg')) {
        var k = +b.getAttribute('data-k'), t = null; facs.forEach(function (f) { f.t.forEach(function (q) { if (q.k === k) t = q; }); });
        if (!t.after) { draw('That digit sat before the point. Count only the digits after it.'); return; }
        if (st.tap.indexOf(k) < 0) st.tap.push(k);
        var all = tapped(0) + tapped(1) === P;
        if (all) { st.s = 2; draw('The factors have ' + P + ' place' + (P > 1 ? 's' : '') + ' after the point in all, so the product needs ' + P + '. Tap where the point goes, counting ' + P + ' digit' + (P > 1 ? 's' : '') + ' from the right.'); fire(); }
        else { draw(''); fire(); }
      }
      else if (b.classList.contains('z')) {
        if (st.z >= P) { draw('That is enough zeros. Now tap where the point goes.'); return; }
        st.z++; draw('A placeholder zero holds an empty place. Count ' + P + ' digits from the right again.'); fire();
      }
      else if (b.classList.contains('gap')) {
        var r = +b.getAttribute('data-r'), n = W.length + st.z;
        if (r === P) { st.s = 3; draw(null); fire(); return; }
        if (r === n && n < P) draw('There are only ' + n + ' digit' + (n > 1 ? 's' : '') + ', but the product needs ' + P + ' places after the point. Press + 0 to put a placeholder zero in front.');
        else draw('That leaves ' + r + ' digit' + (r === 1 ? '' : 's') + ' after the point. The factors have ' + P + ' places after the point in all, so count ' + P + ' digit' + (P > 1 ? 's' : '') + ' from the right.');
      }
    });
    draw(st.s ? undefined : '');
  }

  window.BD = { Level: Level, LPlot: LPlot, Coord: Coord, MICH: MICH, Hund: Hund, Museum: Museum, helper: helper, Win: Win, Zoom: Zoom, Block: Block, drawSite: drawSite, HEMI: HEMI, VESP: VESP, GUIDES: GUIDES, SITES: SITES, guide: G, site: S, Discs: Discs, Shift: Shift, Point: Point, Prot: Prot, GALI: GALI };
  document.addEventListener('DOMContentLoaded', function () {
    shell(); book(); lightbox(); site(); teach(); Build($('#build')); $$('.bd-discs').forEach(Discs); $$('.bd-cmp').forEach(Cmp); $$('.bd-nl').forEach(NLine); $$('.bd-rnd').forEach(Rnd); $$('.bd-shift').forEach(Shift); $$('.bd-point').forEach(Point); $$('.bd-prot').forEach(Prot); $$('.bd-tri').forEach(Tri); $$('.bd-tear').forEach(Tear); $$('.bd-quad').forEach(Quad); $$('.bd-diag').forEach(Diag); $$('.bd-kite').forEach(Kite); $$('.bd-draw').forEach(Draw); $$('.bd-level').forEach(Level); $$('.bd-lplot').forEach(LPlot); $$('.bd-coord').forEach(Coord); $$('.bd-ratio').forEach(Ratio); $$('.bd-rate').forEach(Rate); $$('.bd-pct').forEach(Pct); $$('.bd-beam').forEach(Beam); $$('.bd-sort').forEach(Sort); answers(); selects(); rulers(); stations(); gather(); predictionBack();
    (window.BD_INIT || []).forEach(function (f) { f(); });
    steps(); progress(); ['bd-check'].forEach(function (ev) { document.addEventListener(ev, function () { setTimeout(progress, 50); }); }); ['click', 'change', 'input', 'bd-done'].forEach(function (ev) { document.addEventListener(ev, function () { setTimeout(progress, 50); }, true); });
  });
})();

/* ── click cues + "Start here" (pilot-week feedback, 10 Nov 2026; the same cues as G3 and G4 math) ──────────
   A 5th grader working alone should never wonder what to click, what to read or what comes next:
   1. a key line under the header: hand = you can click it · 🔊 listen · 👉 do this now · 🔒 opens next;
   2. a small hand inside every button; buttons press down; "JOB 1" / "Do" labels are plain text, not pills;
   3. a bouncing hand on the tool the current step uses (gone on the first touch);
   4. "▶ Start here": a drawer at the very top with the how-to video (Opti) and a Show-me-around tour;
   5. a Continue button at the end of the Warm-Up; tabs, Next station and Continue go to the top of the lesson
      inside Canvas too (the lesson sits in a tall iframe, so the Canvas page is what scrolls).
   Nothing new uses position:fixed (in Canvas's tall iframe it would land at the bottom of the lesson). */
(function () {
  'use strict';
  var HAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 2.6a1.5 1.5 0 0 1 3 0V10h.6V8.2a1.5 1.5 0 0 1 3 0V10h.6V9.2a1.5 1.5 0 0 1 3 0v1.5h.3a1.4 1.4 0 0 1 2.8 0V16c0 3.6-2.6 6-6 6h-1.6c-2.2 0-3.8-.9-5-2.7l-4.1-5.5a1.6 1.6 0 0 1 2.5-2L9 14.6V2.6z"/></svg>';
  var VID = 'assets/video/g5math-howto.mp4', SEEN = 'g5bd-howto-seen';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function el(t, c, h) { var n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; }
  function shown(n) { var r = n.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !n.closest('[hidden]'); }
  function seen() { try { return !!localStorage.getItem(SEEN); } catch (e) { return false; } }
  function markSeen() { try { localStorage.setItem(SEEN, '1'); } catch (e) {} }

  function toTop() {
    try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); }
    try { if (window.top !== window.self) (document.body.firstElementChild || document.body).scrollIntoView({ block: 'start', behavior: 'instant' }); } catch (e) {}
    try { if (window.parent !== window) window.parent.postMessage(JSON.stringify({ subject: 'lti.scrollToTop' }), '*'); } catch (e) {}
  }
  window.BD_TOTOP = toTop;

  function key() {
    var hd = $('.bd-head'); if (!hd || $('.bd-key')) return;
    var k = el('div', 'bd-key', '<span><i class="bd-key-hand"></i> You can click it.</span><span><b>🔊</b> You can listen.</span>' +
      '<span><b>👉</b> The gold box says what to do now.</span><span><b>🔒</b> The next step opens when you finish this one.</span>');
    hd.parentNode.insertBefore(k, hd.nextSibling);
  }

  /* ▶ Start here: a drawer at the very top, before the book and the Essential Question */
  function start() {
    var k = $('.bd-key'); if (!k || $('.bd-start')) return;
    var d = el('details', 'bd-start');
    d.innerHTML = '<summary><span class="t"><b>▶ Start here:</b> how this works</span><span class="s">New to these lessons? Watch Opti for 1 minute.</span></summary>' +
      '<div class="b"><div class="hv" hidden><video controls playsinline preload="metadata"></video></div>' +
      '<p class="ht">Watch Opti show how a lesson works. Or take the tour and click along.</p>' +
      '<div class="bd-row2"><button type="button" class="bd-btn gold tour-go">🧭 Show me around</button><button type="button" class="bd-btn ghost how-x">Close</button></div></div>';
    k.parentNode.insertBefore(d, k.nextSibling);
    d.open = false;                                            /* starts closed (Porter, 2 Dec 2026) */
    var v = $('video', d), hv = $('.hv', d);
    v.addEventListener('loadedmetadata', function () { hv.hidden = false; });
    v.addEventListener('play', markSeen);
    v.src = VID; v.poster = VID.replace(/\.mp4$/, '.jpg');
    d.addEventListener('toggle', function () { if (!d.open) { if (!v.paused) v.pause(); markSeen(); } });
    $('.how-x', d).addEventListener('click', function () { d.open = false; });
    $('.tour-go', d).addEventListener('click', function () { d.open = false; tour(); });
  }

  /* the bouncing hand on the tool the current step uses */
  var DRAG = /\b(drag|slide|move)\b/i;
  function target(step) {
    var need = step.getAttribute('data-need'), host = need ? $(need.split('.')[0]) : null;
    var box = host || step;
    /* Place the point (5.10.04): the piece marks the thing to press now with .cue */
    if (host && host.classList.contains('bd-point')) { var cu = $('.cue', host); if (cu && shown(cu)) return cu; }
    /* a sharing chart (5.10.05): the piece marks Share or Break with .cue */
    if (host && host.classList.contains('bd-share')) { var cs = $('.cue', host); if (cs && shown(cs)) return cs; }
    /* the hands-on protractor (5.11.01): drag it, turn it, then read; the piece marks the thing to do now with .cue */
    if (host && host.classList.contains('bd-prot') && host.hasAttribute('data-place')) { var cq = $('.cue', host); if (cq && shown(cq)) return cq; }
    /* the triangle stone (5.11.03): drag and turn the ruler or the set square; the piece marks the tool to use now with .cue */
    if (host && host.classList.contains('bd-tri')) { var ct = $('.cue', host); if (ct && shown(ct)) return ct; }
    /* torn corners (5.11.04): the corner to move or turn now carries .cue */
    if (host && host.classList.contains('bd-tear')) { var ce = $('.cue', host); if (ce && shown(ce)) return ce; }
    /* the four-sided stone and the family sort (5.11.05): the tool or card to use now carries .cue */
    if (host && (host.classList.contains('bd-quad') || host.classList.contains('bd-sort') || host.classList.contains('bd-diag') || host.classList.contains('bd-kite') || host.classList.contains('bd-draw') || host.classList.contains('bd-level') || host.classList.contains('bd-lplot') || host.classList.contains('bd-coord') || host.classList.contains('bd-ratio') || host.classList.contains('bd-rate') || host.classList.contains('bd-pct') || host.classList.contains('bd-beam'))) { var cz = $('.cue', host); if (cz && shown(cz)) return cz; }
    /* a take-away chart: the smallest place that is still wrong. Short → Break on the nearest place to its left
       that has a disc (renaming across a zero starts at the left); too many → − in that place (5.10.02). */
    if (host && host.hasAttribute('data-sub') && host._c && host._T && host._T.length === 4) {
      var sc = host._c, sT = host._T;
      for (var q = 3; q >= 0; q--) if (sc[q] !== sT[q]) {
        if (sc[q] > sT[q]) { var mb = $('.col[data-k="' + q + '"] button.mn', host); if (mb && !mb.disabled) return mb; }
        else for (var j = q - 1; j >= 0; j--) if (sc[j] > 0) { var bb = $('.col[data-k="' + j + '"] button.brk', host); if (bb && !bb.disabled) return bb; }
        break;
      }
    }
    /* a disc chart: the hand goes on + in the column the step names (#d2.c1 = tenths), never on − (audit, 10 Nov 2026) */
    var plus = $$('button.pl', box).filter(shown); if (plus.length) { var cm = /\.c(\d)$/.exec(need || ''); return plus[cm ? +cm[1] : 0] || plus[0]; }
    /* a trade-only disc chart (adding): the hand goes on an ENABLED Trade button, smallest place first,
       or on the column the step names (#d4.c3 = thousandths). Never on a disabled control (audit, 30 Nov 2026). */
    var live = function (b) { return shown(b) && !b.disabled; };
    var bun = $$('button.bun', box).filter(live);
    if (bun.length) {
      var cb = /\.c(\d)$/.exec(need || '');
      if (cb) { var col = $('.col[data-k="' + cb[1] + '"] button.bun', box); if (col && live(col)) return col; }
      return bun[bun.length - 1];
    }
    var brk = $$('button.brk', box).filter(live); if (brk.length) return brk[0];
    var list = ['.bd-rsvg:not([role=img])', '.bd-zsvg', 'svg[tabindex]', '[role=application]', '[role=slider]', '[role=button]', '[tabindex="0"]', 'button:not(.hint):not(.bd-tipbtn)'];
    for (var i = 0; i < list.length; i++) { var t = $$(list[i], box).filter(function (e) { return shown(e) && !e.disabled; })[0]; if (t) return t; }
    return null;
  }
  function place(h) {
    var m = h.parentNode, t = h._t; if (!m || !t || !t.isConnected || !shown(t)) { h.hidden = true; return; }
    var mr = m.getBoundingClientRect(), r = t.getBoundingClientRect(), wide = r.width > 160;
    if (t.closest && t.closest('.bd-tri, .bd-tear, .bd-quad, .bd-sort, .bd-diag, .bd-kite, .bd-draw, .bd-level, .bd-lplot, .bd-coord, .bd-ratio, .bd-rate, .bd-pct, .bd-beam')) wide = false;      // a turned ruler's box is mostly empty: point at its middle (5.11.03)
    h.hidden = false; h.style.left = (r.left - mr.left + (wide ? Math.min(60, r.width * .1) : r.width / 2) - 6) + 'px'; h.style.top = (r.top - mr.top + r.height * .45) + 'px';
  }
  function cue() {
    $$('.bd-steps').forEach(function (g) {
      var st = $('.bd-step.now', g), old = $('.bd-hand', g);
      if (!st || !shown(st)) { if (old) old.remove(); return; }
      /* Place the point: the thing to press moves as the student works, so follow the piece's .cue (5.10.04) */
      if (old && old._st === st && old._t && old._t.closest('.bd-point, .bd-share, .bd-prot[data-place], .bd-tri, .bd-tear, .bd-quad, .bd-sort, .bd-diag, .bd-kite, .bd-draw, .bd-level, .bd-lplot, .bd-coord, .bd-ratio, .bd-rate, .bd-pct, .bd-beam') && !old._t.classList.contains('cue')) { old.remove(); old = null; }
      if (old && old._t && !old._t.isConnected) { old.remove(); old = null; }     // the piece redrew its .cue (5.13.05's bracket knob, a deal tray): point at the new one
      if (old && old._st === st) { place(old); return; }
      if (old) old.remove();
      if (st._bdTouched) return;
      var t = target(st); if (!t) return;
      if (getComputedStyle(g).position === 'static') g.style.position = 'relative';
      var h = el('span', 'bd-hand' + (DRAG.test(st.getAttribute('data-t') || '') ? ' drag' : ''), HAND); h.setAttribute('aria-hidden', 'true');
      h._t = t; h._st = st; g.appendChild(h); place(h);
      /* a sharing chart takes several presses in one step: keep the hand on its .cue instead of hiding it after the first touch (5.10.05) */
      function gone() { if (!t.isConnected || t.closest('.bd-share, .bd-prot[data-place], .bd-tri, .bd-tear, .bd-quad, .bd-sort, .bd-diag, .bd-kite, .bd-draw, .bd-level, .bd-lplot, .bd-coord, .bd-ratio, .bd-rate, .bd-pct, .bd-beam')) return; st._bdTouched = true; h.remove(); st.removeEventListener('pointerdown', gone, true); st.removeEventListener('keydown', gone, true); }
      st.addEventListener('pointerdown', gone, true); st.addEventListener('keydown', gone, true);
    });
  }

  /* Continue at the end of the Warm-Up (it had none: students had to find the Lesson tab themselves) */
  function cont() {
    var w = $('.bd-panel[data-panel=warmup]'); if (!w || $('.bd-cont', w)) return;
    var b = el('div', 'bd-contw', '<p>Done with the Warm-Up?</p><button type="button" class="bd-btn gold bd-cont">Continue to 📐 Lesson →</button>');
    var credits = $$('details', w).filter(function (d) { return /credit/i.test(d.textContent.slice(0, 40)); })[0];
    w.insertBefore(b, credits || null);
    $('.bd-cont', b).addEventListener('click', function () { var t = $('.bd-tab[data-tab=learn]'); if (t) t.click(); toTop(); });
  }

  function tour() {
    var t0 = $('.bd-tab[data-tab=warmup]'); if (t0) t0.click(); toTop();
    function vis(sel) { return $$(sel).filter(shown)[0]; }
    var S = [
      ['.bd-tabs', 'Your lesson has 3 tabs. Do them in order: <b>Warm-Up</b>, then <b>Lesson</b>, then <b>Show What You Know</b>.'],
      ['.bd-key', 'This key tells you what things mean. <b>See a little hand? You can click it.</b>'],
      ['.bd-chip[data-pop], .bd-chip', 'Press <b>🔊 Read aloud</b> to hear the page read to you.'],
      ['.bd-win .bd-play button', 'Press play to step into the builder\'s window. Then press <b>Next ▶</b> to go on.'],
      ['.bd-step.now .bd-stephd', 'The <b>gold box</b> tells you what to do now. Do one step at a time. The next step opens when you finish.'],
      ['.bd-hand', 'The <b>bouncing hand</b> shows you where to click first.'],
      ['.bd-step.now .hint, button.hint', 'Stuck? Press <b>💡 Hint</b>.'],
      ['.bd-helper .who', 'You can ask ' + G().name + ', too. Click him for a tip about the part you are on.'],
      ['.bd-cont', 'Done with the Warm-Up? Press <b>Continue</b>. The page goes back to the top for you.'],
      ['.bd-prog', 'This bar fills up as you finish your jobs. You are ready. Let\'s build!']
    ].map(function (s) { return { n: vis(s[0]), t: s[1] }; }).filter(function (s) { return s.n; });
    if (!S.length) return;
    var ring = el('div', 'bd-ring'), tip = el('div', 'bd-tourtip'); ring.setAttribute('aria-hidden', 'true');
    tip.setAttribute('role', 'dialog'); tip.setAttribute('aria-label', 'Lesson tour');
    document.body.appendChild(ring); document.body.appendChild(tip);
    var i = 0;
    function go(k) {
      i = k; var s = S[i], n = s.n, pad = 8, stuck = /sticky|fixed/.test(getComputedStyle(n).position);
      if (stuck) { var ps = n.style.position; n.style.position = 'relative'; n.scrollIntoView({ block: 'center', behavior: 'instant' }); n.style.position = ps; }
      else n.scrollIntoView({ block: 'center', behavior: 'instant' });
      var r = n.getBoundingClientRect(), y = r.top + window.scrollY, x = r.left + window.scrollX;
      ring.style.cssText = 'left:' + (x - pad) + 'px;top:' + (y - pad) + 'px;width:' + (r.width + pad * 2) + 'px;height:' + (r.height + pad * 2) + 'px';
      tip.innerHTML = '<div class="tx"><div class="nn">Tour · ' + (i + 1) + ' of ' + S.length + '</div><p>' + s.t + '</p>' +
        '<div class="bd-row2">' + (i ? '<button type="button" class="bd-btn ghost bk">← Back</button>' : '') +
        '<button type="button" class="bd-btn gold nx">' + (i < S.length - 1 ? 'Next →' : '✓ Done') + '</button>' +
        (i < S.length - 1 ? '<button type="button" class="bd-btn ghost sk">Skip tour</button>' : '') + '</div></div>';
      var below = y + r.height + pad + 14, w = Math.min(420, document.documentElement.clientWidth - 24);
      tip.style.width = w + 'px'; tip.style.left = Math.max(12, Math.min(x, document.documentElement.clientWidth - w - 12)) + 'px'; tip.style.top = below + 'px';
      var th = tip.offsetHeight, docH = document.documentElement.scrollHeight;
      if (below + th > Math.min(docH, window.scrollY + innerHeight) && y - pad - 14 - th > 0) tip.style.top = (y - pad - 14 - th) + 'px';
      try { tip.scrollIntoView({ block: 'nearest', behavior: 'instant' }); } catch (e) {}
      $('.nx', tip).onclick = function () { if (i < S.length - 1) go(i + 1); else end(); };
      if ($('.bk', tip)) $('.bk', tip).onclick = function () { go(i - 1); };
      if ($('.sk', tip)) $('.sk', tip).onclick = end;
      try { $('.nx', tip).focus({ preventScroll: true }); } catch (e) {}
    }
    function esc(e) { if (e.key === 'Escape') end(); }
    function end() { ring.remove(); tip.remove(); document.removeEventListener('keydown', esc); markSeen(); toTop(); }
    document.addEventListener('keydown', esc);
    go(0);
  }
  window.BD_TOUR = tour;

  function init() {
    if (!$('.bd-tabs')) return;
    key(); start(); cont();
    /* tabs, Next station and Continue: the very top of the lesson, in Canvas too */
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.bd-tab, .bd-nextst'); if (!b) return;
      setTimeout(function () { toTop(); cue(); }, 60);
    });
    document.addEventListener('bd-check', function () { setTimeout(cue, 60); });
    document.addEventListener('bd-done', function () { setTimeout(cue, 90); });
    /* resize also comes from onestep-math.js every time it opens a part (Next, a row, Back), so run the full cue here:
       it re-places hands that exist and adds the hand on a step that has just come into view (30 Nov 2026). */
    addEventListener('resize', function () { requestAnimationFrame(cue); });
    setTimeout(cue, 300); setTimeout(cue, 1500);
  }
  if (document.readyState === 'complete') setTimeout(init, 150); else window.addEventListener('load', function () { setTimeout(init, 150); });
})();
