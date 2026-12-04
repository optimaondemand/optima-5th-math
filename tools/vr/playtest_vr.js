// Plays one G5 MATH VR page end to end and screenshots each part.
//   node playtest_vr.js <page.html> <width> <outdir>
// Prints one line: errors, steps, mark, help images, game, hints seen, checks, seal, copy, clipboard, sideways.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [file, width = '1150', outdir = 'out/pt'] = process.argv.slice(2);
  const W = +width; fs.mkdirSync(outdir, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/youtube|net::|Failed to load resource/i.test(m.text())) errors.push(m.text()); });
  await page.goto('file://' + path.resolve(file));
  await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await page.reload();
  const shot = async (name, sel) => {
    const p = path.join(outdir, `${W}-${name}.png`);
    if (sel) { const el = await page.$(sel); if (el) { await el.screenshot({ path: p }); return; } }
    await page.screenshot({ path: p, fullPage: false });
  };
  await shot('01-top');
  await shot('02-hook', '.vr-order');
  // On Site: tick the required steps only, then Submitted -> mark
  const n = await page.$$eval('.vr-step', s => s.length);
  await shot('03-step1', '.vr-step[data-step="0"]');
  await shot('04-step3', '.vr-step[data-step="2"]');
  await shot('04b-step6', '.vr-step[data-step="5"]');
  const req = await page.evaluate(() => window.VR.req);
  for (const i of req.slice(0, -1)) await page.click(`.vr-step[data-step="${i}"] .vr-chk`);
  const early = await page.$eval('#vr-badge', e => e.classList.contains('on'));
  await page.click(`.vr-step[data-step="${req[req.length - 1]}"] .vr-chk`);
  await page.check('#vr-sent');
  const mark = !early && await page.$eval('#vr-badge', e => e.classList.contains('on'));
  await shot('05-mark', '#vr-badge');
  // help drawer
  await page.click('#vr-help summary');
  await page.$$eval('#vr-help img', ims => ims.forEach(i => i.loading = 'eager'));
  await page.waitForTimeout(500);
  const helpImgs = await page.$$eval('#vr-help img', ims => ims.filter(i => i.complete && i.naturalWidth > 0).length + '/' + ims.length);
  await shot('06-help', '#vr-help');
  // Drafting Table
  await page.click('.vr-path[data-path="vr-draft"]');
  await page.waitForTimeout(300);
  await shot('07-draft', '#vr-draft .wl-card');
  const G = await page.evaluate(() => window.VR.game);
  const lockedEarly = await page.$eval('#vr-copy', b => b.disabled);
  const hints = [];
  const fb = async () => (await page.$eval('#vr-fb', e => e.textContent)).trim();
  const dig = s => { const f = (s.split('.')[1] || '') + '000'; return [0, +f[0], +f[1], +f[2]]; };
  for (let k = 0; k < G.builds.length; k++) {
    const want = dig(G.builds[k].num);
    if (k === 0) {
      // wrong column: a Flat tapped onto the Hundredths column
      await page.click('.bt-pc[data-p="1"]'); await page.click('.bt-col[data-p="2"]'); hints.push(await fb());
      await shot('08-wrong-col', '#vr-game');
    }
    if (k === 1) {
      // classic mix-up: build 0.32 as 0.032 (rods in tenths' place -> shifted) and check
      for (let i = 0; i < want[1]; i++) { await page.click('.bt-pc[data-p="2"]'); await page.click('.bt-col[data-p="2"]'); }
      for (let i = 0; i < want[2]; i++) { await page.click('.bt-pc[data-p="3"]'); await page.click('.bt-col[data-p="3"]'); }
      await page.click('#bt-check'); hints.push(await fb());
      await shot('09-shifted', '#vr-game');
      await page.click('#bt-clear');
    }
    for (let p = 1; p <= 3; p++) {
      for (let i = 0; i < want[p]; i++) {
        if (k === 0 && p === 1 && i === 0) {
          // first Flat by drag
          const s = await page.$('.bt-pc[data-p="1"]'), c = await page.$('.bt-col[data-p="1"]');
          const sb = await s.boundingBox(), cb = await c.boundingBox();
          await page.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2); await page.mouse.down();
          await page.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2, { steps: 8 }); await page.mouse.up();
        } else { await page.click(`.bt-pc[data-p="${p}"]`); await page.click(`.bt-col[data-p="${p}"]`); }
      }
    }
    if (k === 0) { // one too many units, check, then take one off
      await page.click('.bt-pc[data-p="3"]'); await page.click('.bt-col[data-p="3"]');
      await page.click('#bt-check'); hints.push(await fb()); await shot('10-too-many', '#vr-game');
      await page.click('#bt-undo');
    }
    await page.click('#bt-check');
    await page.waitForTimeout(1800);
  }
  // equation: missing leading 0, wrong sign, then right
  const type = async s => { for (const ch of s) await page.click(`.eq-keys button[data-k="${ch}"]`); };
  const a = G.eq.a, b = G.eq.b, truth = parseFloat(a) < parseFloat(b) ? '<' : '>';
  await type(a.replace(/^0/, '') + truth + b); await page.click('#eq-check'); hints.push(await fb());
  await page.click('#eq-clear');
  await type(a + (truth === '<' ? '>' : '<') + b); await page.click('#eq-check'); hints.push(await fb());
  await shot('11-eq-miss', '#vr-game');
  await page.click('#eq-clear');
  await type(a + truth + b + '0'); await page.click('#eq-check'); // trailing zero is fine
  await shot('12-eq-ok', '#vr-game');
  await page.waitForTimeout(1800);
  const gameOk = await page.evaluate(() => window.VR_TEST.state.g.k > window.VR.game.builds.length);
  // paragraph: a short one first (should stay locked), then a full one
  await page.fill('#vr-para', `I built Chisel A. It is ${a} m.`);
  const shortLocked = await page.$eval('#vr-copy', b => b.disabled);
  const para = `First I built Chisel A with 3 Flats, 1 Rod and 2 Units, so it is ${a} m. Then I built Chisel B with 3 Flats and 2 Rods, so it is ${b} m. I know ${a} ${truth} ${b} because I lined up the places and compared from the left. The tenths are the same, but in the hundredths place 1 is less than 2. Someone might think ${a} is greater because it has more digits, but that is wrong because the place value decides, not how many digits.`;
  await page.fill('#vr-para', para);
  const checks = await page.$$eval('#vr-checks span', s => s.filter(x => x.classList.contains('ok')).length + '/' + s.length);
  const seal = await page.$eval('#vr-stamp', e => e.classList.contains('on'));
  const noName = await page.$eval('#vr-copy', b => b.disabled);
  await page.fill('#vr-name', 'Ava');
  const copyOn = !(await page.$eval('#vr-copy', b => b.disabled));
  await page.click('#vr-copy');
  await page.waitForTimeout(300);
  let clip = ''; try { clip = await page.evaluate(() => navigator.clipboard.readText()); } catch (e) { clip = 'ERR ' + e.message; }
  await shot('13-draft-done', '#vr-draft .wl-card');
  fs.writeFileSync(path.join(outdir, `${W}-clipboard.txt`), clip);
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  await page.screenshot({ path: path.join(outdir, `${W}-14-full.png`), fullPage: true });
  console.log(JSON.stringify({ width: W, errors, steps: n, mark, help: helpImgs, lockedEarly, game: gameOk, hints, shortLocked, checks, seal, noNameLocked: noName, copyOn, clipboard: clip.includes('Ava') && clip.includes(a) && clip.includes(para.slice(0, 30)), sideways }));
  await browser.close();
})();
