// Plays one G5 math VR v2 page (On Site / Drafting Table) the hard way, over http, and screenshots each part.
//   node playtest_vr2.js http://127.0.0.1:8765/out/G5-Math-Week-18-VR.html <width> <outdir>
// Prints one JSON line. Every check in "checks" must be true.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const NOTES = [
  'It goes on the left side because it shows the first group of the whole build.',
  'This sits in the middle of the row and shows how many pieces we add in all.',
  'I set it next to the others because the total of the model comes from them.',
  'Put this one at the end because it shows the answer that we counted together.',
  'It stands under the top row because it shows equal parts of the same whole.',
  'This one is beside the rest because it shows the sum and the difference clearly.',
  'Place it at the bottom because it shows the last part of the model we made.',
  'It goes near the front and shows what is left after we take the parts away.',
];
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const [url, width = '1150', outdir = 'out/pt'] = process.argv.slice(2);
  const W = +width; fs.mkdirSync(outdir, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: 900 } });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(url).origin });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/youtube|net::ERR|Failed to load resource/i.test(m.text())) errors.push(m.text()); });
  await page.goto(url);
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await page.reload();
  const tag = path.basename(url).replace('.html', '') + '-' + W;
  const shot = async (name) => page.screenshot({ path: path.join(outdir, tag + '-' + name + '.png'), fullPage: false });
  const checks = {};
  const V = await page.evaluate(() => window.VR);
  checks.noScroll0 = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
  checks.story = await page.isVisible('#vr-story');
  await shot('top');

  // ---------- On Site: every step, then "I sent it", then the mark
  const nSteps = await page.locator('.vr-step .vr-chk').count();
  checks.markHiddenAtStart = !(await page.isVisible('#vr-badge'));
  for (let i = 0; i < nSteps; i++) await page.locator('.vr-step .vr-chk').nth(i).click();
  await page.locator('#vr-sent').check();
  checks.mark = await page.isVisible('#vr-badge');
  checks.progress = (await page.textContent('#vr-prog-t')).startsWith(nSteps + ' of ' + nSteps);
  const plays = await page.locator('.vr-play').count();
  checks.clips = plays === Object.keys(V.clips || {}).length * 1 || plays >= Object.keys(V.clips || {}).length;
  if (plays) { await page.locator('.vr-play').first().click(); await sleep(300); await page.locator('.vr-play').first().click(); }
  await page.locator('#vr-badge').scrollIntoViewIfNeeded(); await shot('onsite');

  // ---------- Drafting Table
  await page.click('.vr-path[data-path="vr-draft"]');
  await sleep(400);
  checks.copyLockedAtStart = await page.isDisabled('#pc-copy');
  const M = V.model;
  // a wrong check first: the feedback must say "Not yet"
  await page.locator('#m-check').scrollIntoViewIfNeeded();
  await shot('model0');
  await page.click('#m-check');
  checks.modelWrongFeedback = /Not yet/.test(await page.textContent('#m-fb'));
  const frac = s => { const p = String(s).split('/'); return (+p[0]) / (p[1] ? +p[1] : 1); };
  if (M.type === 'zones' && M.mode !== 'move') {
    for (let z = 0; z < M.zones.length; z++) {
      let need = {};
      if (M.check === 'count') need = M.zones[z].want;
      else {   // value: greedy from the biggest piece, 9 at most of each (the trade rule)
        let left = frac(M.zones[z].value);
        const pcs = M.pieces.slice().sort((a, b) => frac(b.v) - frac(a.v));
        for (const p of pcs) { const v = frac(p.v); let n = 0; while (left + 1e-9 >= v && n < 9) { left -= v; n++; } if (n) need[p.id] = n; }
      }
      for (const id of Object.keys(need)) {
        await page.click('.m-tp[data-p="' + id + '"]');
        for (let k = 0; k < need[id]; k++) await page.locator('.m-zone[data-z="' + z + '"]').click({ position: { x: 20, y: 12 } });
      }
    }
  } else if (M.type === 'zones') {    // level: pick up from a tall tower, put down on a short one
    const total = M.zones.reduce((a, z) => a + Object.values(z.start || {}).reduce((x, y) => x + y, 0), 0), target = total / M.zones.length;
    for (let guard = 0; guard < 60; guard++) {
      const counts = await page.evaluate(() => window.VR_TEST.state.m.z.map(c => Object.values(c).reduce((a, b) => a + b, 0)));
      const hi = counts.findIndex(c => c > target), lo = counts.findIndex(c => c < target);
      if (hi < 0) break;
      await page.locator('.m-zone[data-z="' + hi + '"] .m-pc').first().click();
      await page.locator('.m-zone[data-z="' + lo + '"]').click({ position: { x: 20, y: 12 } });
    }
  } else if (M.type === 'grid') {
    await page.click('.m-cell[data-r="' + (M.rows - 1) + '"][data-c="' + (M.cols - 1) + '"]');
  } else if (M.type === 'plot') {
    // a swapped pair first, to see the swap message
    const box = await page.locator('#m-plot').boundingBox();
    const S = 300 / (M.max + 1.2), o = 26, at = (x, y) => ({ x: box.x + (o + x * S) * box.width / 330, y: box.y + (300 - y * S) * box.height / 330 });
    const p0 = M.pts[0];
    if (p0.x !== p0.y) {
      let q = at(p0.y, p0.x); await page.mouse.click(q.x, q.y);
      for (let k = 1; k < M.pts.length; k++) { q = at(M.pts[k].x, M.pts[k].y); await page.mouse.click(q.x, q.y); }
      await page.click('#m-check');
      checks.plotSwapMessage = (await page.textContent('#m-fb')).includes(M.swap);
      await page.click('#m-clear');
    }
    const box2 = await page.locator('#m-plot').boundingBox();
    for (const p of M.pts) { const q = { x: box2.x + (o + p.x * S) * box2.width / 330, y: box2.y + (300 - p.y * S) * box2.height / 330 }; await page.mouse.click(q.x, q.y); }
  }
  await page.click('#m-check');
  await sleep(200);
  checks.model = await page.evaluate(() => window.VR_TEST.done()[0]);
  await page.locator('#vr-model').scrollIntoViewIfNeeded(); await shot('model');

  // ---------- game: one wrong answer on the first card, then right answers; the Recheck round must clear
  const G = V.game, byId = {}; G.cards.forEach(c => { byId[c.id] = c; });
  let wrongDone = false, sawRecheck = false, guard = 0;
  await page.locator('#vr-game').scrollIntoViewIfNeeded();
  while (guard++ < 200) {
    const g = await page.evaluate(() => window.VR_TEST.state.g);
    if (g.phase === 'done') break;
    if (g.phase === 'recheck') sawRecheck = true;
    if (g.phase === 'flip') {
      const tiles = g.flip.tiles;
      if (!wrongDone) {    // flip two tiles that do not match
        const a = tiles.findIndex((t, i) => !g.flip.done.includes(i)), b = tiles.findIndex((t, i) => !g.flip.done.includes(i) && t.p !== tiles[a].p);
        await page.click('.gm-flip button[data-i="' + a + '"]'); await page.click('.gm-flip button[data-i="' + b + '"]'); await sleep(1300); wrongDone = true; continue;
      }
      const a = tiles.findIndex((t, i) => !g.flip.done.includes(i));
      const b = tiles.findIndex((t, i) => i !== a && t.p === tiles[a].p);
      await page.click('.gm-flip button[data-i="' + a + '"]'); await page.click('.gm-flip button[data-i="' + b + '"]'); await sleep(150);
      if (await page.isVisible('#gm-next')) await page.click('#gm-next');
      continue;
    }
    const id = g.phase === 'main' ? g.order[g.i] : g.pile[0], c = byId[id];
    if (G.type === 'sort') {
      if (!wrongDone && g.sub === 0) { const wrong = c.bins[1 - c.keyBin]; await page.click('.gm-bins button[data-v="' + wrong + '"]'); wrongDone = true; await page.click('.gm-bins button[data-v="' + c.bins[c.keyBin] + '"]'); await page.click('#gm-next'); }
      else if (g.sub === 0) { await page.click('.gm-bins button[data-v="' + c.bins[c.keyBin] + '"]'); await page.click('#gm-next'); }
      await page.click('.gm-ch button[data-v="' + c.keyReason.replace(/"/g, '\\"') + '"]'); await page.click('#gm-next');
    } else if (G.type === 'order') {
      if (!wrongDone) { await page.click('.gm-tiles button[data-v="' + c.keyOrder[1] + '"]'); await page.click('#gm-next'); wrongDone = true; continue; }
      for (const v of c.keyOrder) await page.click('.gm-tiles button[data-v="' + v + '"]');
      await page.click('#gm-next');
    } else {
      const cls = G.type === 'odd' ? '.gm-tiles' : '.gm-ch';
      if (!wrongDone) { const w = c.choices.find(x => x !== c.key); await page.click(cls + ' button[data-v="' + w + '"]'); wrongDone = true; }
      await page.click(cls + ' button[data-v="' + c.key + '"]'); await page.click('#gm-next');
    }
  }
  checks.recheck = sawRecheck;
  checks.game = await page.evaluate(() => window.VR_TEST.done()[1]);
  await shot('game');

  // ---------- notes, then a report that meets every check
  const n = await page.locator('#pc-notes textarea').count();
  for (let i = 0; i < n; i++) await page.locator('#pc-notes textarea').nth(i).fill(NOTES[i % NOTES.length] + (i >= NOTES.length ? ' It is note ' + i + '.' : ''));
  checks.notes = await page.evaluate(() => window.VR_TEST.done()[2]);
  const R = V.report, num = R.nums[0], w1 = R.words[0], w2 = R.words[1];
  const rep = 'The answer from my model is ' + num + ' in this story. I used the ' + w1 + ' idea and the ' + w2 + ' idea to build it. ' +
    'The model shows the answer because every piece has its own place in the build. I checked it a second time with the pieces I counted. ' +
    'Someone might think the answer is different, but that mix up skips a step in the model.';
  await page.fill('#pc-rep-text', rep);
  checks.report = await page.evaluate(() => window.VR_TEST.done()[3]);
  checks.copyUnlocked = !(await page.isDisabled('#pc-copy'));
  await page.click('#pc-copy');
  await sleep(300);
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => ''));
  checks.copied = clip.includes(V.canvas) && clip.includes(V.seal) && clip.includes(num);
  checks.stamp = await page.isVisible('#pc-stamp');
  await page.locator('#pc-send').scrollIntoViewIfNeeded(); await shot('send');
  checks.noScroll1 = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);

  // ---------- reload keeps everything
  await page.reload(); await sleep(300);
  checks.reload = await page.evaluate(() => window.VR_TEST.done().every(Boolean));
  checks.reloadPath = await page.isVisible('#vr-draft');
  checks.noErrors = errors.length === 0;
  const ok = Object.values(checks).every(Boolean);
  console.log(JSON.stringify({ page: tag, ok, checks, errors }));
  await browser.close();
  process.exit(ok ? 0 : 1);
})();
