#!/usr/bin/env bash
# Scaffold the tests for a new lesson (Dec 2026):  bash tools/builders/tnew.sh 5-15-01 32
#   tmanip32.js and tiframe32.js: copied from the newest tmanipK / tiframeK with the page name swapped
#   (then edit the Job 1 lines in tmanip: how to finish Job 1 with the hook, and its answers)
#   t32e.js: a playthrough skeleton on tlib.js (fill in the lesson's moves; see t31e.js for a full example)
#   regressions.txt: the previous lesson's playthrough is added at 1200 and 390
set -euo pipefail
B="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$B/../.." && pwd)"; cd "$B"
ID="$1"; K="$2"; P=$((K-1))
PAGE=$(basename "$(ls "$R"/math-lesson-"$ID"-*.html)")
OLD=$(grep -o "math-lesson-5-[0-9-]*[a-z0-9-]*\.html" "tmanip$P.js" | head -1)
OID=$(echo "$OLD" | cut -c13-19)
for f in tmanip tiframe; do sed -e "s/$OLD/$PAGE/g; s/${OID}\//${ID}\//g; 1s/^\/\/ [0-9.]*/\/\/ ${ID//-/.}/" "$f$P.js" > "$f$K.js"; done
[ -e "t${K}e.js" ] || cat > "t${K}e.js" <<EOF
// ${ID//-/.} playthrough on tlib.js. Fill in the lesson's own moves (copy patterns from t31e.js): real drags with t.peg / t.blk / t.mv,
// one wrong move per model and its message, a reload in the middle of a two-part move, the keyboard path on one model, every box and select.
const T=require('./tlib.js');
(async()=>{const t=await T.open('$ID'),{p}=t;
await t.window('win1');
await t.hand('j1');
// ... Job 1 moves, then: await t.fill('[data-id="s1"]',[...]);
await t.tab('learn');
// ... Jobs 2-4, t.station(2), t.station(3), Jobs 5-6
// await t.swyk([..],'select label','prove-it text');
await t.window('win3',5);
await t.site();
await t.end([/* live model ids */],[/* static model ids */]);
})();
EOF
grep -q "^t${P}e 390" regressions.txt || sed -i "2i t${P}e 1200\nt${P}e 390" regressions.txt
echo "made tmanip$K.js tiframe$K.js t${K}e.js; regressions.txt has t${P}e"
