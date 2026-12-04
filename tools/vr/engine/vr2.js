/* G5 Math VR v2 engine (On Site, Drafting Table). Ported from the G4 v2 engine. No week words: every word comes from window.VR.
   On Site: checklist, guide audio, mason's mark. Drafting Table: 1 model task (zones, grid or plot), 2 game (odd, sort, order, flip;
   one shared Recheck round), 3 a note for every model, 4 a report (5 sentences, 60 words, a number from the model, a mix-up). Copy. */
(function () {
  var V = window.VR || {}, U = V.ui || {}, G = V.game || {}, MD = V.model || {}, RP = V.report || {}, PRE = V.pre || 'g5math-vr2';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function load() { try { return JSON.parse(localStorage.getItem(PRE) || '{}'); } catch (e) { return {}; } }
  var st = load();
  function save() { try { localStorage.setItem(PRE, JSON.stringify(st)); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function words(s) { return String(s || '').match(/[A-Za-z0-9’'\/]+(?:[.,][0-9]+)*/g) || []; }
  function shuffle(a, avoid) {
    var b = a.slice(), tries = 0;
    do {
      for (var i = b.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = b[i]; b[i] = b[j]; b[j] = t; }
      tries++;
    } while (avoid && b.length > 1 && b.join('|') === avoid.join('|') && tries < 20);
    return b;
  }

  /* ---------- top: details pill, path toggle ---------- */
  var db = $('#wl-details-btn'), dd = $('#wl-details');
  if (db && dd) db.addEventListener('click', function () { var o = dd.classList.toggle('open'); db.setAttribute('aria-expanded', o); });
  function showPath(id) {
    $$('.vr-path').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-path') === id); });
    $$('.vr-pane').forEach(function (p) { p.classList.toggle('on', p.id === id); });
    st.path = id; save();
  }
  $$('.vr-path').forEach(function (b) {
    b.addEventListener('click', function () {
      showPath(b.getAttribute('data-path'));
      var p = $('#' + b.getAttribute('data-path')); if (p && p.scrollIntoView) p.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
  if (st.path && $('#' + st.path)) showPath(st.path);

  /* ---------- guide audio (one clip at a time; press again to stop) ---------- */
  var audio = null, playing = null;
  $$('.vr-play').forEach(function (b) {
    b.addEventListener('click', function () {
      var c = b.getAttribute('data-clip');
      if (audio) audio.pause();
      $$('.vr-play').forEach(function (x) { x.classList.remove('on'); });
      if (playing === b) { playing = null; return; }
      audio = new Audio((V.clips || {})[c]); playing = b; b.classList.add('on');
      audio.onended = function () { b.classList.remove('on'); playing = null; };
      audio.play().catch(function () { b.classList.remove('on'); playing = null; });
    });
  });

  /* ---------- On Site checklist and the mason's mark ---------- */
  st.steps = st.steps || [];
  var steps = $$('.vr-step');
  function paintSteps() {
    var n = 0;
    steps.forEach(function (s, i) {
      var d = !!st.steps[i]; if (d) n++;
      s.classList.toggle('done', d);
      var b = $('.vr-chk', s); b.textContent = d ? '✓' : ''; b.setAttribute('aria-pressed', d);
    });
    var t = $('#vr-prog-t'), bar = $('#vr-prog-b');
    if (t) t.textContent = n + ' ' + U.of + ' ' + steps.length + ' ' + U.stepsDone;
    if (bar) bar.style.width = (100 * n / (steps.length || 1)) + '%';
    var sent = $('#vr-sent'); if (sent) sent.checked = !!st.sent;
    var bd = $('#vr-badge'); if (bd) bd.classList.toggle('on', n === steps.length && !!st.sent);
  }
  steps.forEach(function (s, i) { $('.vr-chk', s).addEventListener('click', function () { st.steps[i] = !st.steps[i]; save(); paintSteps(); }); });
  var sentBox = $('#vr-sent');
  if (sentBox) sentBox.addEventListener('change', function () {
    st.sent = sentBox.checked;
    if (st.sent) steps.forEach(function (s, i) { st.steps[i] = true; });
    save(); paintSteps();
  });
  paintSteps();
  var help = $('#vr-help');
  if (help) help.addEventListener('toggle', function () {
    if (!help.open) return;
    var f = $('iframe[data-src]', help); if (f && !f.src) f.src = f.getAttribute('data-src');
  });

  /* ---------- exact fractions for the model task ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a || 1; }
  function fr(s) { var p = String(s).split('/'); var n = +p[0], d = p.length > 1 ? +p[1] : 1, g = gcd(n, d); return [n / g, d / g]; }
  function fadd(a, b) { var n = a[0] * b[1] + b[0] * a[1], d = a[1] * b[1], g = gcd(n, d); return [n / g, d / g]; }
  function fmul(a, k) { var g = gcd(a[0] * k, a[1]); return [a[0] * k / g, a[1] / g]; }
  function feq(a, b) { return a[0] * b[1] === b[0] * a[1]; }
  function flt(a, b) { return a[0] * b[1] < b[0] * a[1]; }
  function fshow(a) {
    for (var p = 0, m = 1; p <= 3; p++, m *= 10) {
      if ((a[0] * m) % a[1] === 0) {
        var n = a[0] * m / a[1]; if (!p) return String(n);
        var s = String(Math.abs(n)); while (s.length <= p) s = '0' + s;
        return (n < 0 ? '-' : '') + s.slice(0, s.length - p) + '.' + s.slice(s.length - p);
      }
    }
    return a[0] + '/' + a[1];
  }

  /* ---------- Drafting Table 1: the model task ---------- */
  var mBox = $('#vr-model');
  st.m = st.m || null;
  function newModel() {
    var m = { done: false, sum: '', sel: null, hand: 0, z: [], grid: null, pts: [] };
    (MD.zones || []).forEach(function (z) { var c = {}; Object.keys(z.start || {}).forEach(function (k) { c[k] = z.start[k]; }); m.z.push(c); });
    return m;
  }
  var MVER = JSON.stringify([MD.type, (MD.zones || []).map(function (z) { return z.label; }), MD.rows, MD.cols, (MD.pts || []).length]);
  if (!st.m || st.m.v !== MVER) { st.m = newModel(); st.m.v = MVER; save(); }
  var mm = st.m;
  function pieceBy(id) { for (var i = 0; i < (MD.pieces || []).length; i++) if (MD.pieces[i].id === id) return MD.pieces[i]; return null; }
  function zoneValue(i) {
    var v = [0, 1], c = mm.z[i] || {};
    Object.keys(c).forEach(function (k) { var p = pieceBy(k); if (p && p.v) v = fadd(v, fmul(fr(p.v), c[k])); });
    return v;
  }
  function zoneTotal(i) { var c = mm.z[i] || {}, n = 0; Object.keys(c).forEach(function (k) { n += c[k]; }); return n; }
  function mSay(cls, t) { var f = $('#m-fb'); if (f) { f.className = 'vr-fb ' + cls; f.textContent = t; } }
  function modelDone() { return !!mm.done; }
  function mFinish() {
    mm.done = true; mm.sum = MD.sum; save();
    renderModel(); mSay('ok', U.mOk); paintAll();
  }
  function renderModel() {
    if (!mBox) return;
    var h = '';
    if (MD.type === 'zones') {
      h += '<div class="m-zones">' + MD.zones.map(function (z, i) {
        var c = mm.z[i] || {}, pcs = '';
        Object.keys(c).forEach(function (k) {
          var p = pieceBy(k); if (!p) return;
          for (var j = 0; j < c[k]; j++) pcs += '<button type="button" class="m-pc" data-z="' + i + '" data-p="' + esc(k) + '" aria-label="' + esc(p.name) + '"' + (mm.done ? ' disabled' : '') + '>' + p.svg + '</button>';
        });
        var tally = (MD.pieces || []).filter(function (p) { return c[p.id]; }).map(function (p) { return c[p.id] + ' ' + esc(p.name); }).join(' · ');
        var val = MD.check === 'value' ? ' <b class="m-val">= ' + esc(fshow(zoneValue(i))) + '</b>' : '';
        return '<div class="m-zone" data-z="' + i + '" role="button" tabindex="0" aria-label="' + esc(z.label) + '"><div class="m-zl">' + esc(z.label) + val + '</div><div class="m-zp">' + pcs + '</div><div class="m-zt">' + (tally || '&nbsp;') + '</div></div>';
      }).join('') + '</div>';
      if (MD.mode === 'move') h += '<div class="m-tray"><span class="m-hand" id="m-hand">' + esc(U.mHand) + ': ' + mm.hand + '</span></div>';
      else h += '<div class="m-tray">' + MD.pieces.map(function (p) {
        return '<button type="button" class="m-tp" data-p="' + esc(p.id) + '" aria-pressed="' + (mm.sel === p.id) + '"' + (mm.done ? ' disabled' : '') + '>' + p.svg + '<span>' + esc(p.name) + '</span></button>';
      }).join('') + '</div>';
      h += '<div class="m-row"><button type="button" class="m-act" id="m-undo"' + (mm.done ? ' disabled' : '') + '>' + esc(U.mUndo) + '</button><button type="button" class="m-act" id="m-clear"' + (mm.done ? ' disabled' : '') + '>' + esc(U.mClear) + '</button><button type="button" class="m-go" id="m-check"' + (mm.done ? ' disabled' : '') + '>' + esc(U.mCheck) + ' ✓</button></div>';
    } else if (MD.type === 'grid') {
      var g = mm.grid || [0, 0], n = MD.n;
      h += '<div class="m-grid" style="--n:' + n + '">';
      for (var r = 0; r < n; r++) for (var q = 0; q < n; q++) h += '<button type="button" class="m-cell' + (r < g[0] && q < g[1] ? ' on' : '') + '" data-r="' + r + '" data-c="' + q + '" aria-label="row ' + (r + 1) + ', column ' + (q + 1) + '"' + (mm.done ? ' disabled' : '') + '></button>';
      h += '</div><div class="m-zt" id="m-gs">' + esc(U.mGridSet) + ': ' + g[0] + ' ' + esc(U.mBy) + ' ' + g[1] + '</div>';
      h += '<div class="m-row"><button type="button" class="m-act" id="m-clear"' + (mm.done ? ' disabled' : '') + '>' + esc(U.mClear) + '</button><button type="button" class="m-go" id="m-check"' + (mm.done ? ' disabled' : '') + '>' + esc(U.mCheck) + ' ✓</button></div>';
    } else if (MD.type === 'plot') {
      var mx = MD.max, S = 300 / (mx + 1.2), o = 26;
      var svg = '<svg viewBox="0 0 330 330" class="m-plot" id="m-plot" role="img" aria-label="Grid from 0 to ' + mx + '"><rect width="330" height="330" fill="#FBF6EA"/>';
      for (var i = 0; i <= mx; i++) {
        svg += '<line x1="' + (o + i * S) + '" y1="' + (300 - mx * S) + '" x2="' + (o + i * S) + '" y2="300" stroke="#d8cbb0"/><line x1="' + o + '" y1="' + (300 - i * S) + '" x2="' + (o + mx * S) + '" y2="' + (300 - i * S) + '" stroke="#d8cbb0"/>';
        svg += '<text x="' + (o + i * S) + '" y="318" text-anchor="middle" font-size="13" font-weight="800">' + i + '</text><text x="12" y="' + (304 - i * S) + '" text-anchor="middle" font-size="13" font-weight="800">' + i + '</text>';
      }
      svg += '<path d="M' + o + ' ' + (300 - mx * S - 8) + ' V300 H' + (o + mx * S + 8) + '" fill="none" stroke="#2B1D12" stroke-width="3"/>';
      mm.pts.forEach(function (p, k) { svg += '<circle cx="' + (o + p[0] * S) + '" cy="' + (300 - p[1] * S) + '" r="9" fill="#a87a43" stroke="#6b4a22" stroke-width="3"/><text x="' + (o + p[0] * S + 12) + '" y="' + (300 - p[1] * S - 10) + '" font-size="14" font-weight="900" fill="#5b2530">' + esc(MD.pts[k].label) + '</text>'; });
      svg += '</svg>';
      var next = mm.pts.length < MD.pts.length ? MD.pts[mm.pts.length] : null;
      h += '<div class="m-zl" id="m-next">' + (next ? esc(next.label) : esc(U.mDone)) + '</div>' + svg;
      h += '<div class="m-row"><button type="button" class="m-act" id="m-undo"' + (mm.done ? ' disabled' : '') + '>' + esc(U.mUndo) + '</button><button type="button" class="m-act" id="m-clear"' + (mm.done ? ' disabled' : '') + '>' + esc(U.mClear) + '</button><button type="button" class="m-go" id="m-check"' + (mm.done ? ' disabled' : '') + '>' + esc(U.mCheck) + ' ✓</button></div>';
    }
    h += '<div class="vr-fb' + (mm.done ? ' ok' : '') + '" id="m-fb" aria-live="polite">' + (mm.done ? esc(U.mOk) : '') + '</div>';
    if (mm.done) h += '<div class="m-sum">' + esc(mm.sum) + '</div>';
    mBox.innerHTML = h;
    if (!mm.done) wireModel();
  }
  function wireModel() {
    if (MD.type === 'zones') {
      $$('.m-tp', mBox).forEach(function (b) { b.addEventListener('click', function () { mm.sel = b.getAttribute('data-p'); save(); $$('.m-tp', mBox).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); mSay('', U.mPick); }); });
      $$('.m-pc', mBox).forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          var i = +b.getAttribute('data-z'), k = b.getAttribute('data-p');
          if (mm.z[i][k] > 0) { mm.z[i][k]--; if (MD.mode === 'move') mm.hand++; mm.last = null; save(); renderModel(); }
        });
      });
      $$('.m-zone', mBox).forEach(function (z) {
        function put() {
          var i = +z.getAttribute('data-z');
          if (MD.mode === 'move') {
            if (mm.hand < 1) { mSay('', U.mPick); return; }
            var k = MD.pieces[0].id; mm.z[i][k] = (mm.z[i][k] || 0) + 1; mm.hand--; save(); renderModel(); return;
          }
          if (!mm.sel) { mSay('', U.mPick); return; }
          if (zoneTotal(i) >= 30) return;
          mm.z[i][mm.sel] = (mm.z[i][mm.sel] || 0) + 1; mm.last = [i, mm.sel]; save(); renderModel();
        }
        z.addEventListener('click', put);
        z.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); put(); } });
      });
      $('#m-undo').addEventListener('click', function () {
        if (MD.mode === 'move') return;
        var L = mm.last;
        if (!L) { for (var i = mm.z.length - 1; i >= 0 && !L; i--) { var ks = Object.keys(mm.z[i]).filter(function (k) { return mm.z[i][k] > 0; }); if (ks.length) L = [i, ks[ks.length - 1]]; } }
        if (L && mm.z[L[0]][L[1]] > 0) { mm.z[L[0]][L[1]]--; mm.last = null; save(); renderModel(); }
      });
      $('#m-clear').addEventListener('click', function () { var keep = mm.v; st.m = mm = newModel(); mm.v = keep; save(); renderModel(); });
      $('#m-check').addEventListener('click', checkZones);
    } else if (MD.type === 'grid') {
      $$('.m-cell', mBox).forEach(function (c) { c.addEventListener('click', function () { mm.grid = [+c.getAttribute('data-r') + 1, +c.getAttribute('data-c') + 1]; save(); renderModel(); }); });
      $('#m-clear').addEventListener('click', function () { mm.grid = null; save(); renderModel(); });
      $('#m-check').addEventListener('click', function () {
        var g = mm.grid || [0, 0];
        if (MD.area ? g[0] * g[1] === MD.rows * MD.cols : ((g[0] === MD.rows && g[1] === MD.cols) || (g[0] === MD.cols && g[1] === MD.rows))) return mFinish();
        mSay('no', U.notYet + ' ' + MD.hint);
      });
    } else if (MD.type === 'plot') {
      var svg = $('#m-plot'), mx = MD.max, S = 300 / (mx + 1.2), o = 26;
      svg.addEventListener('click', function (e) {
        if (mm.pts.length >= MD.pts.length) return;
        var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * 330 / r.width, y = (e.clientY - r.top) * 330 / r.height;
        var gx = Math.round((x - o) / S), gy = Math.round((300 - y) / S);
        if (gx < 0 || gy < 0 || gx > mx || gy > mx) return;
        mm.pts.push([gx, gy]); save(); renderModel();
      });
      $('#m-undo').addEventListener('click', function () { mm.pts.pop(); save(); renderModel(); });
      $('#m-clear').addEventListener('click', function () { mm.pts = []; save(); renderModel(); });
      $('#m-check').addEventListener('click', function () {
        if (mm.pts.length < MD.pts.length) { mSay('no', U.notYet + ' ' + MD.hint); return; }
        for (var k = 0; k < MD.pts.length; k++) {
          var p = mm.pts[k], w = MD.pts[k];
          if (p[0] !== w.x || p[1] !== w.y) {
            if (p[0] === w.y && p[1] === w.x) { mSay('no', U.notYet + ' ' + w.label + ': ' + MD.swap); return; }
            mSay('no', U.notYet + ' ' + w.label + ': ' + MD.hint); return;
          }
        }
        mFinish();
      });
    }
  }
  function checkZones() {
    var Z = MD.zones;
    for (var i = 0; i < Z.length; i++) {
      var z = Z[i], c = mm.z[i] || {};
      if (MD.ten) for (var k in c) if (c[k] >= 10) { mSay('no', U.notYet + ' ' + z.label + ': ' + U.mTen); return; }
      if (MD.check === 'value') {
        var v = zoneValue(i), want = fr(z.value);
        if (!feq(v, want)) { mSay('no', U.notYet + ' ' + z.label + ' ' + (flt(v, want) ? U.mMore : U.mLess) + '. ' + z.hint); return; }
      } else if (MD.check === 'count') {
        var ids = {}; Object.keys(z.want || {}).forEach(function (q) { ids[q] = 1; }); Object.keys(c).forEach(function (q) { ids[q] = 1; });
        for (var q in ids) {
          var have = c[q] || 0, need = (z.want || {})[q] || 0;
          if (have !== need) { var p = pieceBy(q); mSay('no', U.notYet + ' ' + z.label + ' ' + (have < need ? U.mMore : U.mLess) + ': ' + (p ? p.name : q) + '. ' + z.hint); return; }
        }
      }
    }
    if (MD.check === 'level') {
      var t0 = zoneTotal(0);
      if (mm.hand > 0 || Z.some(function (z, j) { return zoneTotal(j) !== t0; })) { mSay('no', U.notYet + ' ' + U.mLevel + ' ' + Z[0].hint); return; }
    }
    mFinish();
  }

  /* ---------- word tests (shared) ---------- */
  var NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen',
    'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety', 'hundred', 'thousand',
    'half', 'halves', 'third', 'thirds', 'fourth', 'fourths', 'fifth', 'fifths', 'sixth', 'sixths', 'eighth', 'eighths', 'tenth', 'tenths', 'hundredth', 'hundredths', 'thousandth', 'thousandths'];
  var DIG = { '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten', '12': 'twelve', '20': 'twenty', '100': 'hundred' };
  var MATH = {}; (V.mathWords || []).forEach(function (w) { MATH[w.toLowerCase()] = 1; });
  function stem(w) { w = w.toLowerCase().replace(/[’']s$/, ''); if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + 'y'; if (w.length > 3 && /(ches|shes|xes|ses)$/.test(w)) return w.slice(0, -2); if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1); return w; }
  function toks(s) { return words(s).map(function (w) { return w.toLowerCase(); }); }
  function isNum(t) { return /\d/.test(t) || NUMW.indexOf(t) >= 0; }
  function isMath(t) { return isNum(t) || !!MATH[t] || !!MATH[stem(t)]; }
  function nameStems(name) {
    var o = {};
    toks(name).forEach(function (t) { o[stem(t)] = 1; o[t] = 1; if (DIG[t]) { o[DIG[t]] = 1; } });
    Object.keys(DIG).forEach(function (d) { if (o[DIG[d]]) o[d] = 1; });
    return o;
  }
  function detail(note, name) { var ns = nameStems(name); return toks(note).filter(function (t) { return !ns[t] && !ns[stem(t)]; }); }
  function sameSet(a, b) {
    var A = {}, B = {}, inter = 0, uni = 0, k;
    a.forEach(function (x) { A[x] = 1; }); b.forEach(function (x) { B[x] = 1; });
    for (k in A) { uni++; if (B[k]) inter++; }
    for (k in B) if (!A[k]) uni++;
    return uni ? inter / uni : 0;
  }

  /* ---------- Drafting Table 2: the game ---------- */
  st.g = st.g || null;
  st.notes = st.notes || {}; st.rep = st.rep || '';
  var CARDS = G.cards || [], BYID = {};
  CARDS.forEach(function (c) { BYID[c.id] = c; });
  function newGame() {
    return { phase: G.type === 'flip' ? 'flip' : 'main', i: 0, order: CARDS.map(function (c) { return c.id; }), wrong: {}, pile: [], solved: {}, flip: { tiles: null, up: [], done: [] }, run: [], sub: 0, last: null };
  }
  if (!st.g || st.g.v !== V.gameVersion) { st.g = newGame(); st.g.v = V.gameVersion; save(); }
  var g = st.g, game = $('#vr-game');

  function gameDone() { return g.phase === 'done'; }
  function current() {
    if (g.phase === 'main') return BYID[g.order[g.i]];
    if (g.phase === 'recheck') return BYID[g.pile[0]];
    return null;
  }
  function pileLine() { return '<div class="gm-pile" id="gm-pile">' + esc(U.pile) + ': ' + g.pile.length + '</div>'; }
  function fbBox() { return '<div class="vr-fb" id="vr-fb" aria-live="polite"></div>'; }
  function say(cls, t) { var f = $('#vr-fb'); if (f) { f.className = 'vr-fb ' + cls; f.textContent = t; } }
  function nextBtn(label) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'gm-next'; b.id = 'gm-next'; b.textContent = label || U.next;
    var f = $('#vr-fb'); f.parentNode.insertBefore(b, f.nextSibling); b.focus({ preventScroll: true });
    return b;
  }
  function advanceMain() {
    g.i++; g.sub = 0; g.run = [];
    if (g.i >= g.order.length) g.phase = g.pile.length ? 'recheck' : 'done';
    save(); render();
  }
  function solve(c) { g.solved[c.id] = c.sum; }
  function wrongHere(c) { if (g.phase === 'main') { g.wrong[c.id] = 1; if (g.pile.indexOf(c.id) < 0) g.pile.push(c.id); } }
  function toBack(c) { g.pile.shift(); g.pile.push(c.id); g.sub = 0; g.run = []; save(); }
  function header() {
    var meta = g.phase === 'main' ? U.card + ' ' + (g.i + 1) + ' ' + U.of + ' ' + g.order.length : U.recheck;
    return '<div class="gm-meta">' + esc(meta) + '</div>';
  }
  function afterRight() { if (g.phase === 'main') advanceMain(); else { if (!g.pile.length) g.phase = 'done'; save(); render(); } }

  /* choice-style card (odd, flip recheck): one right answer, 4 choices, reshuffled every time */
  function renderChoice(c, cls) {
    g.lo = g.lo || {};
    var ord = shuffle(c.choices, g.lo[c.id]); g.lo[c.id] = ord; g.last = { id: c.id, ord: ord }; save();
    game.innerHTML = '<div class="gm-card">' + header() + '<div class="gm-q">' + esc(c.q) + '</div><div class="' + cls + '">' +
      ord.map(function (x) { return '<button type="button" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' + fbBox() + '</div>' + pileLine();
    $$('.' + cls + ' button', game).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-v');
        if (v === c.key) {
          b.classList.add('ok'); $$('.' + cls + ' button', game).forEach(function (x) { x.disabled = true; });
          solve(c);
          if (g.phase === 'recheck') g.pile.shift();
          save(); say('ok', U.ok); paintPile(); paintAll();
          nextBtn().addEventListener('click', afterRight);
        } else {
          b.classList.add('no'); b.disabled = true;
          say('no', U.notYet + ' ' + c.hint);
          if (g.phase === 'main') { wrongHere(c); save(); paintPile(); }
          else { $$('.' + cls + ' button', game).forEach(function (x) { x.disabled = true; }); toBack(c); paintPile(); nextBtn(U.backOfPile).addEventListener('click', render); }
        }
      });
    });
  }
  function paintPile() { var p = $('#gm-pile'); if (p) p.textContent = U.pile + ': ' + g.pile.length; }

  /* sort + why: step 1 pick the side, step 2 pick the reason (reasons reshuffle) */
  function renderSort(c) {
    var step2 = g.sub === 1, opts = step2 ? c.reasons : c.bins;
    g.lo = g.lo || {};
    var ord = step2 ? shuffle(opts, g.lo[c.id]) : opts.slice();
    if (step2) g.lo[c.id] = ord;
    g.last = { id: c.id, ord: ord, sub: g.sub }; save();
    var key = step2 ? c.keyReason : c.bins[c.keyBin];
    var q = step2 ? U.why + ' ' + c.q + ' ' + U.goesIn + ' ' + c.bins[c.keyBin] + '?' : c.q;
    game.innerHTML = '<div class="gm-card">' + header() + '<div class="gm-q">' + esc(q) + '</div>' +
      '<div class="gm-meta">' + esc(step2 ? U.sortStep2 : U.sortStep1) + '</div>' +
      '<div class="' + (step2 ? 'gm-ch' : 'gm-bins') + '">' + ord.map(function (x) { return '<button type="button" data-v="' + esc(x) + '">' + esc(x) + '</button>'; }).join('') + '</div>' + fbBox() + '</div>' + pileLine();
    $$('.gm-card button', game).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-v');
        if (v === key) {
          b.classList.add('ok'); $$('.gm-card button', game).forEach(function (x) { x.disabled = true; });
          if (!step2) { g.sub = 1; save(); say('ok', U.okSort); nextBtn(U.next).addEventListener('click', render); return; }
          solve(c); g.sub = 0;
          if (g.phase === 'recheck') g.pile.shift();
          save(); say('ok', U.ok); paintPile(); paintAll();
          nextBtn().addEventListener('click', afterRight);
        } else {
          b.classList.add('no'); b.disabled = true; say('no', U.notYet + ' ' + c.hint);
          if (g.phase === 'main') { wrongHere(c); save(); paintPile(); }
          else { $$('.gm-card button', game).forEach(function (x) { x.disabled = true; }); toBack(c); paintPile(); nextBtn(U.backOfPile).addEventListener('click', render); }
        }
      });
    });
  }

  /* order: tap in order, one wrong tap means a clean run again */
  function renderOrder(c) {
    g.lo = g.lo || {};
    var prev = g.lo[c.id];
    var ord = (g.run.length && prev) ? prev : shuffle(c.items, prev);
    g.lo[c.id] = ord; g.last = { id: c.id, ord: ord }; save();
    game.innerHTML = '<div class="gm-card">' + header() + '<div class="gm-q">' + esc(c.q) + '</div><div class="gm-tiles">' +
      ord.map(function (x) { var k = g.run.indexOf(x); return '<button type="button" data-v="' + esc(x) + '"' + (k >= 0 ? ' class="picked" disabled' : '') + '>' + (k >= 0 ? '<span class="ord">' + (k + 1) + '</span>' : '') + esc(x) + '</button>'; }).join('') +
      '</div>' + fbBox() + '</div>' + pileLine();
    $$('.gm-tiles button', game).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-v');
        if (v === c.keyOrder[g.run.length]) {
          g.run.push(v); save();
          if (g.run.length === c.keyOrder.length) {
            solve(c); g.run = [];
            if (g.phase === 'recheck') g.pile.shift();
            save();
            b.classList.add('picked'); b.innerHTML = '<span class="ord">' + c.keyOrder.length + '</span>' + esc(v);
            $$('.gm-tiles button', game).forEach(function (x) { x.disabled = true; });
            say('ok', U.ok); paintPile(); paintAll();
            nextBtn().addEventListener('click', afterRight);
            return;
          }
          b.classList.add('picked'); b.disabled = true; b.innerHTML = '<span class="ord">' + g.run.length + '</span>' + esc(v);
        } else {
          g.run = []; save();
          $$('.gm-tiles button', game).forEach(function (x) { x.disabled = true; });
          b.classList.add('no');
          say('no', U.notYet + ' ' + c.hint + ' ' + U.cleanRun);
          if (g.phase === 'main') { wrongHere(c); save(); paintPile(); g.last = null; nextBtn(U.tryAgain).addEventListener('click', render); }
          else { toBack(c); paintPile(); nextBtn(U.backOfPile).addEventListener('click', render); }
        }
      });
    });
  }

  /* flip: memory pairs; then every pair goes to the Recheck round */
  function renderFlip() {
    var F = g.flip;
    if (!F.tiles) { var t = []; (G.pairs || []).forEach(function (p, i) { t.push({ p: i, s: p.a }); t.push({ p: i, s: p.b }); }); F.tiles = shuffle(t); save(); }
    game.innerHTML = '<div class="gm-card"><div class="gm-meta">' + esc(U.flipMeta) + '</div><div class="gm-q">' + esc(G.flipQ) + '</div><div class="gm-flip">' +
      F.tiles.map(function (t, i) { var up = F.up.indexOf(i) >= 0, dn = F.done.indexOf(i) >= 0; return '<button type="button" data-i="' + i + '" class="' + (dn ? 'done' : up ? 'up' : '') + '" aria-label="' + (up || dn ? esc(t.s) : esc(U.card) + ' ' + (i + 1)) + '">' + (up || dn ? esc(t.s) : '?') + '</button>'; }).join('') +
      '</div>' + fbBox() + '</div>';
    $$('.gm-flip button', game).forEach(function (b) {
      b.addEventListener('click', function () {
        var i = +b.getAttribute('data-i');
        if (F.done.indexOf(i) >= 0 || F.up.indexOf(i) >= 0 || F.up.length >= 2) return;
        F.up.push(i); save(); renderFlipKeep();
        if (F.up.length === 2) {
          var a = F.tiles[F.up[0]], c = F.tiles[F.up[1]];
          if (a.p === c.p) { F.done.push(F.up[0], F.up[1]); F.up = []; save(); renderFlipKeep(); say('ok', U.okPair); if (F.done.length === F.tiles.length) { g.phase = 'recheck'; g.pile = CARDS.map(function (x) { return x.id; }); save(); nextBtn(U.startRecheck).addEventListener('click', render); } }
          else { say('no', U.noPair); setTimeout(function () { F.up = []; save(); renderFlipKeep(); }, 1100); }
        }
      });
    });
  }
  function renderFlipKeep() { var f = $('#vr-fb'), keep = f ? [f.className, f.textContent] : null; renderFlip(); if (keep) { var f2 = $('#vr-fb'); f2.className = keep[0]; f2.textContent = keep[1]; } }
  function renderDone() {
    var list = CARDS.map(function (c) { return '<li>' + esc(g.solved[c.id] || '') + '</li>'; }).join('');
    game.innerHTML = '<div class="gm-card"><div class="gm-meta">' + esc(U.gameDoneMeta) + '</div><div class="vr-fb ok">' + esc(U.gameDone) + '</div><ul class="gm-sum">' + list + '</ul></div>';
  }
  function render() {
    if (!game) return;
    if (g.phase === 'recheck' && !g.pile.length) { g.phase = 'done'; save(); }
    if (g.phase === 'flip') renderFlip();
    else if (g.phase === 'done') renderDone();
    else {
      var c = current();
      if (G.type === 'sort') renderSort(c);
      else if (G.type === 'order') renderOrder(c);
      else renderChoice(c, G.type === 'odd' ? 'gm-tiles' : 'gm-ch');
    }
    paintAll();
  }

  /* ---------- Drafting Table 3 and 4: notes and the report ---------- */
  function light(el, list) {
    el.innerHTML = list.map(function (x) { return '<span class="' + (x[1] ? 'ok' : (x[2] ? 'bad' : '')) + '">' + (x[1] ? '✓ ' : '') + esc(x[0]) + '</span>'; }).join('');
  }
  function noteState(name) {
    var t = st.notes[name] || '', w = toks(t), d = detail(t, name), own = true;
    (V.models || []).forEach(function (other) {
      if (other === name) return;
      var o = st.notes[other] || ''; if (!o.trim() || !t.trim()) return;
      if (o.trim().toLowerCase() === t.trim().toLowerCase() || (d.length >= 4 && sameSet(d, detail(o, other)) >= 0.8)) own = false;
    });
    var s = { w: w.length >= (V.noteWords || 10), m: d.some(isMath), y: w.indexOf('because') >= 0 || w.indexOf('shows') >= 0, own: own && w.length > 0 };
    s.ok = s.w && s.m && s.y && s.own;
    return s;
  }
  function sentencesOf(t) {
    return String(t || '').replace(/(\d)\.(\d)/g, '$1,$2').split(/[.!?]+/).filter(function (x) { return words(x).length >= 3; });
  }
  function repState() {
    var t = st.rep || '', low = t.toLowerCase(), ss = sentencesOf(t);
    var nums = (t.match(/\d+(?:[.,]\d+)*/g) || []).map(function (x) { return x.replace(/,(?=\d{3}\b)/g, ''); });
    var s = {
      wc: words(t).length >= (RP.min || 60),
      sent: ss.length >= (RP.sents || 5),
      num: (RP.nums || []).some(function (n) { var m = String(n).replace(/[^0-9.]/g, ''); return nums.some(function (x) { return x === m || parseFloat(x) === parseFloat(m); }); }),
      why: /\b(because|shows)\b/i.test(t),
      mix: /(someone|somebody|a friend|a student|might think|could think|may think|mix.?up|mistake|wrong|might say|could say|by mistake)/i.test(t),
      words: (RP.words || []).filter(function (w) { return new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(low); }).length >= 2
    };
    var dup = {}, rep = false;
    ss.forEach(function (x) { var k = x.trim().toLowerCase(); if (dup[k]) rep = true; dup[k] = 1; });
    s.own = !!t.trim() && !/_{2,}/.test(t) && !rep && !(RP.starters || []).some(function (x) { return low.indexOf(String(x).toLowerCase()) >= 0; });
    s.ok = s.wc && s.sent && s.num && s.why && s.mix && s.words && s.own;
    return s;
  }
  function done() {
    var notesOk = (V.models || []).every(function (n) { return noteState(n).ok; });
    return [modelDone(), gameDone(), notesOk, repState().ok];
  }
  function paintAll() {
    var d = done(), n = d.filter(Boolean).length;
    $$('#pc-check li').forEach(function (li, i) { li.classList.toggle('ok', !!d[i]); $('i', li).textContent = d[i] ? '✓' : ''; });
    var cnt = $('#pc-count'); if (cnt) cnt.textContent = n + ' ' + U.of + ' ' + d.length;
    (V.models || []).forEach(function (name, i) {
      var el = $('#pc-nl-' + i); if (!el) return;
      var s = noteState(name), typed = (st.notes[name] || '').trim().length > 0;
      light(el, [[U.lW10, s.w], [U.lMath, s.m], [U.lWhy, s.y], [U.lOwn, s.own, typed && !s.own]]);
    });
    var rl = $('#pc-repl');
    if (rl) {
      var r = repState(), typed2 = (st.rep || '').trim().length > 0;
      light(rl, [[U.lS5, r.sent], [U.lW60, r.wc], [U.lNum, r.num], [U.lWhy, r.why], [U.lMix, r.mix], [U.lWords, r.words], [U.lOwn, r.own, typed2 && !r.own]]);
    }
    var tot = $('#pc-rtot');
    if (tot) { var tw = words(st.rep).length, ns = sentencesOf(st.rep).length; tot.textContent = tw + ' ' + U.of + ' ' + (RP.min || 60) + ' ' + U.wordsWord + ' · ' + ns + ' ' + U.of + ' ' + (RP.sents || 5) + ' ' + U.sentWord; tot.className = 'pc-legend' + (tw >= (RP.min || 60) && ns >= (RP.sents || 5) ? ' ok' : ''); }
    var all = n === d.length, cp = $('#pc-copy'), lk = $('#pc-lock'), stp = $('#pc-stamp');
    if (cp) cp.disabled = !all;
    if (lk) { lk.textContent = all ? U.unlocked : U.locked + ' ' + n + ' ' + U.of + ' ' + d.length; lk.className = 'pc-lock' + (all ? ' ok' : ''); }
    if (stp) stp.classList.toggle('on', all);
  }
  $$('.pc-note textarea').forEach(function (t) {
    var name = t.getAttribute('data-model'); t.value = st.notes[name] || '';
    t.addEventListener('input', function () { st.notes[name] = t.value; save(); paintAll(); });
  });
  var rt = $('#pc-rep-text'); if (rt) { rt.value = st.rep || ''; rt.addEventListener('input', function () { st.rep = rt.value; save(); paintAll(); }); }
  $$('.pc-help').forEach(function (b) {
    b.addEventListener('click', function () { var box = $('#' + b.getAttribute('aria-controls')); box.hidden = !box.hidden; b.setAttribute('aria-expanded', !box.hidden); });
  });

  /* ---------- Copy my drafting sheet ---------- */
  function sheetText() {
    var L = [], h = function (t) { L.push(''); L.push(t.toUpperCase()); };
    L.push(V.canvas); L.push(U.pcLine + ' · ' + U.weekWord + ' ' + V.week + ' · ' + V.title);
    h(U.hModel); L.push(mm.sum || '');
    h(U.hGame); CARDS.forEach(function (c) { L.push('• ' + (g.solved[c.id] || '')); }); L.push(U.pile + ': 0');
    h(U.hNotes); (V.models || []).forEach(function (n) { L.push(n + ': ' + (st.notes[n] || '').trim()); });
    h(U.hRep); L.push((st.rep || '').trim());
    L.push(''); L.push(V.seal);
    return L.join('\n');
  }
  var cp = $('#pc-copy'), fb = $('#pc-fallback'), fbm = $('#pc-fbmsg');
  function fallback(text) {
    fb.hidden = false; fb.value = text; fb.focus(); fb.select();
    try { fb.setSelectionRange(0, text.length); } catch (e) {}
    fbm.textContent = U.pressCopy;
  }
  if (cp) cp.addEventListener('click', function () {
    if (cp.disabled) return;
    var text = sheetText();
    var ok = function () { fb.hidden = true; fbm.textContent = U.copied; };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, function () { fallback(text); });
      else fallback(text);
    } catch (e) { fallback(text); }
  });

  renderModel();
  if (game) render(); else paintAll();
  paintAll();
  window.VR_TEST = { state: st, render: render, renderModel: renderModel, done: done, text: sheetText, noteState: noteState, repState: repState };
})();
