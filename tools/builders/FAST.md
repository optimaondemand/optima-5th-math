# Faster lesson builds (Dec 2026)

Same rounds, same checks, less waiting. Everything here runs in the cloud container's clones, never in Porter's checkouts.

| Step | Command | Replaces |
|---|---|---|
| Session setup | `bash tools/builders/setup.sh` | cloning the 4th repo, links, the byte-for-byte rebuild check, test servers (10–15 min by hand) |
| Keep-out list (once per unit) | `python3 tools/builders/numbers.py keepout 15 --tg …zip --photos A-B --extra handlist.txt` | the keep-out script rebuilt every session |
| Used numbers (after each lesson) | `python3 tools/builders/numbers.py used 15` | page-text-only scans (missed nudge titles and 4th tags) |
| Numbers for the round | `numbers.py status 15` · `numbers.py suggest 15 "F+r*n" --F 11-99 --r 11-99 --n 6-9 --show "F,r,r*n,F+r*n" --avoid plan.txt` · `numbers.py check 15 plan.txt` | hand searches; approved numbers swapped at build |
| Final keep-out scan | `numbers.py scan 15 5-15-02` | the ad hoc scan |
| New lesson's tests | `bash tools/builders/tnew.sh 5-15-01 32` | copying tmanip/tiframe by hand; writing the playthrough from scratch (now on `tlib.js`) |
| Rebuild every page | `bash tools/builders/tall.sh build` | the rebuild-and-copy loop |
| All checks | `bash tools/builders/tall.sh all 5-15-01 32` | build + lesson tests + t20f/tgo/tent on every page + every regression, in parallel; one PASS/FAIL summary in `/tmp/tall/summary.txt` (about 11 min instead of about 25) |

Lists: `tools/builders/numbers/keepout-UU.json`, `used-UU.json` (committed). Regressions: `tools/builders/regressions.txt` (tnew.sh adds the previous lesson at 1200 and 390).

Still done by eye, every lesson: screenshots of each live model at 1200 and 390 (with a drag in progress), the site's ghosts, the finale and the windows.
