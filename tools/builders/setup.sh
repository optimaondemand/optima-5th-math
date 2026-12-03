#!/usr/bin/env bash
# One-step session setup for the Master Builders layer (Dec 2026).
# Run from anywhere:  bash tools/builders/setup.sh [last-lesson-id]   e.g. 5-14-04
#   1. clones optima-4th-math next to this repo if it is missing (the manipulatives layer the tests route to)
#   2. copies assets/builders/bd.css into tools/builders and links images/, audio/, video/
#   3. rebuilds the last lesson and checks the repo page and bd.js match the committed files byte for byte
#   4. starts the test servers (8765 = repo root, 8770 = /tmp/par) unless they already answer
#   5. prints the NODE_PATH line for Playwright
# Never run against Porter's own checkouts: this is for the cloud container's clones.
set -euo pipefail
B="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$B/../.." && pwd)"; P="$(dirname "$R")"
LAST="${1:-$(ls "$B"/lesson-*.src.html | sed 's/.*lesson-//;s/.src.html//' | sort | tail -1)}"
[ -d "$P/optima-4th-math/.git" ] || git clone -q https://github.com/optimaondemand/optima-4th-math.git "$P/optima-4th-math"
cp "$R/assets/builders/bd.css" "$B/bd.css"
ln -sfn ../../images "$B/images"; ln -sfn ../../audio "$B/audio"
mkdir -p "$B/video"; for f in "$R"/assets/video/*; do ln -sf "../../../assets/video/$(basename "$f")" "$B/video/"; done
cd "$B"; python3 build.py "$LAST" >/dev/null
PAGE=$(ls "$R"/math-lesson-"$LAST"-*.html)
if cmp -s "repo-$LAST.html" "$PAGE" && cmp -s repo-bd.js "$R/assets/builders/bd.js"; then echo "OK  rebuild of $LAST matches the repo page and bd.js byte for byte"; else echo "!!  rebuild of $LAST differs from the repo: stop and look before building"; fi
mkdir -p /tmp/par
up() { curl -s -o /dev/null "http://127.0.0.1:$1/" ; }
up 8765 || (cd "$R" && nohup python3 -m http.server 8765 >/dev/null 2>&1 &)
up 8770 || (cd /tmp/par && nohup python3 -m http.server 8770 >/dev/null 2>&1 &)
sleep 1; up 8765 && up 8770 && echo "OK  test servers on 8765 and 8770"
NP=/opt/npm-tools/node_modules; [ -d "$NP/playwright" ] || NP="$(npm root -g)"
echo "OK  export NODE_PATH=$NP"
echo "Next: python3 tools/builders/numbers.py status   (keep-out and used numbers)"
