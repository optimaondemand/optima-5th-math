# G5 Math VR kit (`tools/vr/`) — one weekly VR page (On Site with the master builder)

Goes with the **last teaching lesson of the week** (skill `g5-math-vr-activity`). Ported 9 Nov 2026 from the
G3 math VR kit (`optima-3rd-math/tools/vr/`); the G3 kit is untouched.

```
python3 check_vr.py weeks/WW/week.json                                   # rules (0 FAIL)
python3 build_vr.py weeks/WW/week.json out/G5-Math-Week-WW-VR-mockup.html
python3 check_vr.py weeks/WW/week.json out/G5-Math-Week-WW-VR-mockup.html   # + reading load per path
node playtest_vr.js out/G5-Math-Week-WW-VR-mockup.html 1150 out/pt       # needs playwright (cloud container)
node playtest_vr.js out/G5-Math-Week-WW-VR-mockup.html 390 out/pt
python3 build_vr.py weeks/WW/week.json ../../vr-WW.html --repo           # live page (assets referenced)
```
playtest prints one line: errors [], steps 7, mark true, help 14/14, game true, hints [...], checks 7/7, seal true,
copyOn true, clipboard true, sideways false.

- Two paths: **On Site** (VR: one photo or one video ≤ 30 s, nothing else) earns a mason's mark; **Drafting Table**
  (no headset: Base 10 mat game → tile equation → math paragraph with live checks → Gathered Answers → Copy → Canvas
  Text Entry) earns an architect's seal. Copy stays locked until the game, every paragraph check and the name are done.
- Decimal point in VR = one **Centimeter Cube** set low (Bethany, 9 Nov 2026). Base 10 here: Block = 1, Flat = 0.1,
  Rod = 0.01, Unit = 0.001. Place colors match the lessons (tenths gold, hundredths green, thousandths pink).
- Kinds: all Number Zero–Nine models count as ONE kind. Limits: 4–8 kinds, ≤ 24 pieces, reading ≤ 650 (FAIL 750).
- `engine/vr.css`, `engine/vr.js`: no week words. Repo copies: `assets/vr/vr.css`, `assets/vr/vr.js`;
  `shared/wf-lesson.css` → `assets/vr/base.css`; `shared/optima-logo.png` → `assets/vr/optima-logo.png`.
  Builder portrait: `guide.img` in week.json (already in `images/builders/`).
- `weeks/WW/`: week.json, credits.json, img/<key>.jpg (≤1280 px, q≈62–70), audio/<guide>-<clip>.mp3
  (brief, step1–7, drafting; no done/badge clip). Repo copies: `assets/vr-WW/`.
- Drafting Table game types: `b10` (week 17: build each number on the place value mat, then the comparison on keys).
  Add a new mechanic DATA-driven next to it and re-run every earlier week's playtest.
- `vr-assets.csv` + `vr-context.md`: the app's asset list and working context. The checker needs exact names.
- `pacing-g5.json`: G5 weeks from the planning table (4 days, CC/SA count).
- `bannedNumbers`: IP/CC/SA and lesson numbers (compared by value, so 0.32 = 0.320).
- Help drawer images: `images/vr-canvas-help-*.jpg` (kit copy here for mockups; the live page needs them at the repo root).
- Pilot: week 17, 5.09.03 VR · Chisel Check (Pyramids of Giza, Hemiunu).

## v2 (weeks 18 to 31) · built 4 Dec 2026 · On Site / Drafting Table
Week 17 stays on v1 (above). Weeks 18 to 31 use v2, ported from the G4 math v2 kit (`optima-4th-math/tools/vr`, commit 30ef74d)
and re-skinned with the pilot's look: a Work Order from the unit's master builder, On Site (VR, earns a mason's mark) and
Drafting Table (no headset, earns an architect's seal). v2 has its own engine files, so `vr-17.html` keeps working.

```
python3 build_week.py WW                       # picks v1 for week 17, v2 otherwise; preview in out/ and the repo page vr-WW.html
python3 leak_sources.py weeks/WW/week.json     # fills bannedNumbers from the unit's IP, CC, SA, lesson pages and builders pages (pdftotext)
python3 check_vr2.py weeks/WW/week.json out/G5-Math-Week-WW-VR.html    # must print 0 FAIL
python3 -m http.server 8765 --bind 127.0.0.1                           # playtest needs http (clipboard)
node playtest_vr2.js http://127.0.0.1:8765/out/G5-Math-Week-WW-VR.html 1150 out/pt   # also 420 and 375
```
- One lesson per week: the week's last teaching lesson in `pacing-g5.json`. The guide is the unit's master builder
  (`images/builders/<key>-face.webp`). Maps: Giza (U9), A City of Rome (U10), Medieval Town (Sunny) for Pisa (U11),
  Sistine Chapel (U12), Mount Olympus for Athens (U13), Great Wall of China (U14), Arabia (Day) for Istanbul (U15).
- **Builds are models in a story** (Porter, 4 Dec 2026). Every week has `story` (2 or 3 sentences, told in the Work Order).
  The VR build acts it out as a visual model that shows the answer without reading numerals: 3 to 8 kinds of models in 2 or 3
  groups, 24 pieces at most (warn above 20). Numerals, signs, letters and whiteboards are a label of 3 pieces at most
  (Number*, the sign models, Percent Symbol, Multiplication Decimal, Greek Letter, Lower Case, Math/Grid Whiteboard).
  Number lines, rulers, scales, clocks, money and Base 10 pieces are real models. "Done when" lists concrete counts.
- VR turn-in: ONE photo, or ONE video of 30 seconds or less (`"allowVideo": true`; video from the headset is confirmed).
- Drafting Table (12 to 18 minutes), the same story and model: 1 a model task on the page (`drafting.model`: `zones` with a
  `count`, `value` or `level` check, `grid`, or `plot`); 2 a game (`odd`, `sort`, `order`, `flip`; 4 choices, one Recheck round,
  choices reshuffle; flip pairs may not share a number); 3 a note per VR model (10 words, a math word, because/shows, own words);
  4 a report of 5 sentences and 60+ words with a number from the model, because/shows, a mix-up sentence and 2 math words.
  The architect's seal and **Copy my drafting sheet** stay locked until all 4 are done.
- `calc_vr.py`: every key comes from code (game cards, model-task targets, report numbers). week.json never holds an answer;
  the checker recomputes every key against the page.
- `bannedNumbers`: one entry per source problem (its numbers). Numbers may repeat (Porter, 4 Dec 2026), but a page sentence may
  not be a duplicate of a source problem. Small whole numbers alone are not evidence of a copy; see `check_vr2.py`.
- Audio: weeks 18 to 25 are voiced, one take each (Hemiunu RcJwmh5i58BVkriS77pp, Vespasian 2qnbMAl08RtkidYFI0Sr, Galileo
  yowh82B72eMNrxcxHgBh, Michelangelo = Rocco G. UEw8Jol3Z7Kb3TdaL0BQ; eleven_multilingual_v2). Clips live in
  `weeks/WW/audio/<guide>-<clip>.mp3` and are copied to `assets/vr-WW/audio/`. Weeks 26 to 31 are scripts only (Ictinus,
  Qi Jiguang and Sinan have no voice yet): the scripts are in each week's `voice`.
- `lessonMechanics`: the builders lessons use tap-the-answer checks (`deck`), so v2 never uses deck.
