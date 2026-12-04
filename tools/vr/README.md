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
