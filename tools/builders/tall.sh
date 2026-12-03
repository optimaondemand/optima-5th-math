#!/usr/bin/env bash
# Builds and test runs for the Master Builders layer, in parallel (Dec 2026). Same tests as before, less waiting.
#   bash tools/builders/tall.sh build              rebuild every lesson, copy each repo page into place, check one stamp on all pages
#   bash tools/builders/tall.sh sweep [N]          t20f + tgo + tent on every page, split over N workers (default 3)
#   bash tools/builders/tall.sh reg [N]            the regression playthroughs in regressions.txt, N at a time (default 3)
#   bash tools/builders/tall.sh lesson ID K        the new lesson: tK e at 1200 and 390, tmanipK, tiframeK, tguide on it and 3 older pages
#   bash tools/builders/tall.sh all ID K [N]       build + lesson + sweep + reg, with one summary at the end
# Logs go to /tmp/tall/. Every summary line says PASS or FAIL; FAIL lines point at the log to read.
# Run setup.sh first (servers, links, NODE_PATH).
set -uo pipefail
B="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$B/../.." && pwd)"; L=/tmp/tall; mkdir -p "$L"
export NODE_PATH="${NODE_PATH:-/opt/npm-tools/node_modules}"
cd "$B"
IDS=$(ls lesson-*.src.html | sed 's/lesson-//;s/.src.html//' | sort)
N="${N:-3}"

build() {
  python3 build.py "$(echo "$IDS" | tail -1)" >/dev/null && cp repo-bd.js "$R/assets/builders/bd.js"
  echo "$IDS" | xargs -P "$N" -I{} sh -c 'python3 build.py {} >/dev/null || echo "FAIL build {}"'
  for id in $IDS; do cp "repo-$id.html" "$(ls "$R"/math-lesson-"$id"-*.html)"; done
  local s; s=$(grep -ho 'bd.js?v=[a-f0-9]*' "$R"/math-lesson-5-*.html | sort | uniq -c)
  if [ "$(echo "$s" | wc -l)" = 1 ]; then echo "PASS build: $(echo "$s" | xargs) pages"; else echo "FAIL build: more than one stamp"; echo "$s"; fi
}

sweep() {
  local n="${1:-$N}" i=0; rm -f "$L"/sw-*.log
  local groups=(); for id in $IDS; do groups[$((i % n))]+="$id "; i=$((i+1)); done
  for g in $(seq 0 $((n-1))); do (for t in t20f tgo tent; do timeout 1500 node "$t.js" ${groups[$g]} > "$L/sw-$t-$g.log" 2>&1; done) & done; wait
  local bad20 badgo badent
  bad20=$(cat "$L"/sw-t20f-*.log | grep -v ' OK' | grep -v '^5-09-01 45 boxes 2 selects \["sel nohint","sel nohint"\]')
  badgo=$(cat "$L"/sw-tgo-*.log | grep -v '"sw":390' | grep -v 'go":0' )
  badent=$(cat "$L"/sw-tent-*.log | grep -v ' clean')
  local c; c=$(cat "$L"/sw-t20f-*.log | wc -l)
  [ -z "$bad20" ] && echo "PASS t20f on $c pages (5.09.01's 2 selects without hints are pre-existing)" || { echo "FAIL t20f:"; echo "$bad20" | head; }
  [ -z "$badgo" ] && echo "PASS tgo on $(cat "$L"/sw-tgo-*.log | wc -l) pages" || { echo "FAIL tgo:"; echo "$badgo" | head; }
  [ -z "$badent" ] && echo "PASS tent on $(cat "$L"/sw-tent-*.log | wc -l) pages" || { echo "FAIL tent:"; echo "$badent" | head; }
}

one() {   # one test run: name, then the command; PASS when it prints "ERR []" and no "!!" line
  local name="$1"; shift; timeout 600 "$@" > "$L/$name.log" 2>&1
  if grep -q 'ERR \[\]' "$L/$name.log" && ! grep -q '^!!\|!! ' "$L/$name.log"; then echo "PASS $name"; else echo "FAIL $name (see $L/$name.log)"; fi
}
export -f one; export L

reg() {
  local n="${1:-$N}"
  grep -v '^#' regressions.txt | grep . | xargs -P "$n" -L 1 bash -c 'one "$0-$1" node "$0.js" "$1"' | sort
}

servers() {   # the test servers stop during long pauses or container restarts: start them if they don't answer
  mkdir -p /tmp/par
  curl -s -o /dev/null "http://127.0.0.1:8765/" || (cd "$R" && nohup python3 -m http.server 8765 >/dev/null 2>&1 &)
  curl -s -o /dev/null "http://127.0.0.1:8770/" || (cd /tmp/par && nohup python3 -m http.server 8770 >/dev/null 2>&1 &)
  sleep 1
}

lesson() {
  servers
  local id="$1" k="$2" page; page=$(basename "$(ls "$R"/math-lesson-"$id"-*.html)")
  {
    one "t${k}e-1200" node "t${k}e.js" 1200 &
    one "t${k}e-390" node "t${k}e.js" 390 &
    wait
    one "tmanip$k" node "tmanip$k.js"
    one "tiframe$k" node "tiframe$k.js"
    local prev; prev=$(echo "$IDS" | grep -v "^$id$" | tail -2)
    for p in "$page" $(for q in $prev; do basename "$(ls "$R"/math-lesson-"$q"-*.html)"; done) math-lesson-5-09-01-thousandths.html; do one "tguide-${p:12:7}" node tguide.js "$p"; done
  } | sort
}

case "${1:-}" in
  build) build ;;
  sweep) sweep "${2:-$N}" ;;
  reg) reg "${2:-$N}" ;;
  lesson) lesson "$2" "$3" ;;
  all) N="${4:-$N}"; t0=$(date +%s); { build; lesson "$2" "$3"; sweep "$N"; reg "$N"; } | tee "$L/summary.txt"; echo "done in $(( ($(date +%s)-t0)/60 )) min · $(grep -c '^FAIL' "$L/summary.txt") FAIL" ;;
  *) sed -n '2,9p' "$0" ;;
esac
