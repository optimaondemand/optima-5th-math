#!/usr/bin/env python3
"""Rules check for one G5 MATH VR week. Must print 0 FAIL before Bethany sees the page.
  python3 check_vr.py weeks/17/week.json [built.html]
Ported from the G3 math VR kit, with the rules from the g5-math-vr-activity skill.
Kinds: every Number Zero to Nine model counts as ONE kind ("Number"), Bethany's call 9 Nov 2026.
"""
import csv, html, json, os, re, sys

KIT = os.path.dirname(os.path.abspath(__file__))
fails, warns = [], []
def F(m): fails.append(m)
def Wn(m): warns.append(m)

wp = sys.argv[1]
wdir = os.path.dirname(os.path.abspath(wp))
W = json.load(open(wp, encoding='utf-8'))
cred = json.load(open(os.path.join(wdir, 'credits.json'), encoding='utf-8'))

# ---- the app's asset list: exact names only ----
rows = list(csv.reader(open(os.path.join(KIT, 'vr-assets.csv'), encoding='utf-8-sig')))[1:]
maps = {r[0] for r in rows if r[1] != 'IFX Object'}
objs = {r[0] for r in rows if r[1] == 'IFX Object'}
if W['map'] not in maps: F('map not in vr-assets.csv (exact name): ' + W['map'])
if W['mapWord'].lower() not in W['map'].lower(): F('mapWord must be part of the map name')
if sum(1 for m in maps if W['mapWord'].lower() in m.lower()) > 1: Wn('mapWord "%s" matches more than one map' % W['mapWord'])

# ---- week + lesson: last teaching lesson of the week (planning table) ----
pace = json.load(open(os.path.join(KIT, 'pacing-g5.json'), encoding='utf-8'))
days = pace['weeks'].get(str(W['week']), [])
teach = [c for c in days if not re.search(r'\.(CC|SA)$', c)]
if not teach: F('week %s has no teaching lesson in the planning table' % W['week'])
elif W['lesson'] != teach[-1] and W.get('pilotException') != W['lesson']:
    F('VR goes on the last teaching lesson of week %s (%s), not %s' % (W['week'], teach[-1], W['lesson']))
if not re.match(r'^%s VR · ' % re.escape(W['lesson']), W['canvasName']): F('canvasName must look like "<lesson code> VR · <Title>"')
if W.get('scope') not in ('review', 'lesson'): F('scope must be "review" or "lesson" (asked every run)')
for c in W.get('reviews', []):
    if c not in teach or teach.index(c) > teach.index(W['lesson']): F('review lesson %s is not taught this week at or before the VR lesson' % c)

# ---- the build ----
steps = W['vr']['steps']
if len(steps) != 7: F('On Site needs exactly 7 steps (has %d)' % len(steps))
opt = [i for i, s in enumerate(steps) if s.get('optional')]
if opt != [4]: F('step 5 (index 4) and only step 5 is the optional Extra (now %s)' % opt)
models = [m for g in W['vr']['groups'] for m in g['models']]
kinds = sorted({m.get('kind') or m['name'] for m in models})
if not 4 <= len(kinds) <= 8: F('4 to 8 model kinds (has %d: %s)' % (len(kinds), ', '.join(kinds)))
if not 1 <= len(W['vr']['groups']) <= 2: F('1 or 2 model groups')
pieces, seen = 0, set()
for m in models:
    g = m.get('oneOf')
    if g:
        if g in seen: continue
        seen.add(g)
    pieces += m.get('count', 0)
if pieces > 24: F('24 pieces or fewer (has %d)' % pieces)
for m in models:
    if m['name'] not in objs: F('model name not in vr-assets.csv (exact): ' + m['name'])
    if not m.get('word'): F('model without a search word: ' + m['name'])
    elif m['word'].lower() not in m['name'].lower(): F('search word "%s" is not part of "%s"' % (m['word'], m['name']))
    if not m.get('count'): F('model without a count: ' + m['name'])
if 'Centimeter Cube' not in [m['name'] for m in models] and re.search(r'\d\.\d', json.dumps(W['drafting'].get('eq', {}))):
    F('a decimal answer needs the Centimeter Cube decimal point (Bethany, 9 Nov 2026)')
if '@CANVAS@' not in json.dumps(steps): F('a step must name the Canvas assignment (@CANVAS@)')
sv = json.dumps(steps, ensure_ascii=False)
for need in ('photo', 'Video', '30 seconds', 'only thing you turn in'):
    if need not in sv: F('the submit step must say: ' + need)
if re.search(r'\bfind\b', json.dumps(W['vr']), re.I): Wn('"find" in the On Site path: students place models, never find them')

# ---- math: the comparison is true, and the builds match the numbers ----
D = W['drafting']
nums = [b['num'] for b in D['builds']]
if [D['eq']['a'], D['eq']['b']] != nums: F('the equation must compare the two built numbers')
for n in W.get('numbers', []) + nums:
    if not re.match(r'^0\.\d{1,3}$|^\d+\.\d{1,3}$', n): F('number %s: write it like the guide (0 in the ones place, up to thousandths)' % n)
vrtxt = json.dumps(W['vr'], ensure_ascii=False)
for b in D['builds']:
    if b['num'] not in vrtxt: F('On Site does not build %s: the two paths must build the same numbers' % b['num'])
# digit models = the digits of the comparison (both numbers)
need = {}
for n in nums:
    for ch in n.replace('.', ''):
        need[ch] = need.get(ch, 0) + 1
names = {'0': 'Zero', '1': 'One', '2': 'Two', '3': 'Three', '4': 'Four', '5': 'Five', '6': 'Six', '7': 'Seven', '8': 'Eight', '9': 'Nine'}
for d, c in need.items():
    have = sum(m['count'] for m in models if m['name'] == 'Number ' + names[d])
    if have != c: F('Number %s: the answer needs %d, the model list says %d' % (names[d], c, have))
pts = sum(m['count'] for m in models if m['name'] == 'Centimeter Cube')
if pts != len(nums): F('one Centimeter Cube point per number (need %d, list says %d)' % (len(nums), pts))
# Base 10 pieces = the place digits of both numbers
def dig(n):
    f = (n.split('.') + [''])[1] + '000'
    return [int(f[0]), int(f[1]), int(f[2])]
tot = [sum(dig(n)[i] for n in nums) for i in range(3)]
for i, nm in enumerate(['Base 10 – Flat', 'Base 10 – Rod', 'Base 10 – Unit']):
    have = sum(m['count'] for m in models if m['name'] == nm)
    if have != tot[i]: F('%s: the two builds need %d, the model list says %d' % (nm, tot[i], have))

# ---- parity: Drafting Table is never easier than On Site ----
if len(D['builds']) < 2: F('Drafting Table must build every number On Site builds')
if D.get('options') or D.get('choices'): F('Drafting Table game must not be multiple choice')
P = D['para']
if P['minWords'] < 60: F('paragraph bar is 60 words or more')
if P['minSent'] < 5: F('paragraph bar is 5 sentences or more')
if len(P['parts']) != 5: F('the paragraph prompt has 5 parts')
if not any('mix' in p.lower() for p in P['parts']): F('the paragraph prompt must ask for a mix-up')
if len(P['words']) < 4: F('give at least 4 week words for the 2-word check')

# ---- voice: brief, step1-7, drafting; no done/badge clip ----
gkey = W['guide']['name'].lower()
needv = ['brief'] + ['step%d' % i for i in range(1, 8)] + ['drafting']
for c in needv:
    if c not in W['voice']: F('missing voice line: ' + c)
for c, t in W['voice'].items():
    if c not in needv: F('extra voice clip not allowed (no done/badge clip): ' + c)
    n = len(t.split())
    if not 10 <= n <= 30: Wn('voice %s is %d words (aim 10-30)' % (c, n))
    if not os.path.exists(os.path.join(wdir, 'audio', '%s-%s.mp3' % (gkey, c))): Wn('audio not recorded yet: ' + c)
for i, s in enumerate(steps):
    if s.get('clip') != 'step%d' % (i + 1): F('step %d must use clip step%d' % (i + 1, i + 1))
if W['say']['brief'] != W['voice']['brief'] or W['say']['drafting'] != W['voice']['drafting']: F('guide bubble text must match the voice line')
for c, t in W['voice'].items():
    for n in nums:
        if c not in ('brief',) and re.search(r'[<>]|less than|greater than|is longer|is shorter', t, re.I): F('voice %s may give away the answer' % c); break

# ---- numbers: no IP / CC / SA / guide / lesson numbers ----
banned = set()
for g in W.get('bannedNumbers', []):
    for x in g.split():
        banned.add(float(x))
if not banned: F('bannedNumbers is empty: list the IP/CC/SA and lesson numbers')
for n in set(W.get('numbers', []) + nums):
    if float(n) in banned: F('banned number used: ' + n)

# ---- images + credits ----
imgs = set()
def walk(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if k == 'img' and isinstance(v, str) and '/' not in v: imgs.add(v)
            walk(v)
    elif isinstance(o, list):
        for v in o: walk(v)
walk(W)
for k in imgs:
    if not os.path.exists(os.path.join(wdir, 'img', k + '.jpg')): F('image file missing: ' + k)
    if k not in cred: F('no credit for image: ' + k)
for m in models:
    if not m.get('alt'): F('model without alt text: ' + m['name'])
if not W['hook'].get('alt'): F('hook image without alt text')
if 'illustration' not in W['guide'].get('alt', ''): F('the builder portrait alt must say it is an illustration')

# ---- banned words + dashes + Math Crew ----
txt = json.dumps({k: v for k, v in W.items() if k not in ('id', 'bannedNumbers')}, ensure_ascii=False)
for bad in ['bonus', 'notebook', 'go back', 'multiple choice', 'Math Crew', 'Claire', 'PDF', 'upload a file']:
    if re.search(re.escape(bad), txt, re.I): F('not allowed on this page: ' + bad)
txt_nomodel = txt
for m in models: txt_nomodel = txt_nomodel.replace(m['name'], '')
if re.search(r' [—–] |—|–', txt_nomodel): F('dash in student text')
for bad in ['cut', 'top number', 'bottom number', 'biggest number']:
    if re.search(r'\b%s\b' % bad, txt, re.I): Wn('off-guide math word: ' + bad)

# ---- built page: reading load per path, no file input / PDF on the Drafting Table ----
if len(sys.argv) > 2:
    s = open(sys.argv[2], encoding='utf-8').read()
    a = s.find('<section class="vr-pane on"'); b = s.find('<section class="vr-pane" id="vr-draft"')
    dr = s[b:s.find('</section>', b)]
    if re.search(r'type="file"|Save as PDF|vr-pdf', dr): F('Drafting Table must copy and paste, never PDF or file upload')
    if 'id="vr-copy"' not in dr: F('Drafting Table needs the Copy button')
    s = re.sub(r'(?s)<details class="vr-help".*?</details>', '', s)
    s = re.sub(r'(?s)<style.*?</style>|<script.*?</script>|<svg.*?</svg>|<footer.*?</footer>|<textarea.*?</textarea>|<div class="bub">.*?</div>|<span class="vr-word">.*?</span>|<div class="vr-video".*?</video></div></div>|<div class="vr-badge".*?</div></div>|<div class="wl-details".*?</div>', '', s)
    def wc(x): return len(re.findall(r"[A-Za-z0-9’']+", html.unescape(re.sub(r'<[^>]+>', ' ', x))))
    a = s.find('<section class="vr-pane on"'); b = s.find('<section class="vr-pane" id="vr-draft"')
    top, vr, st = wc(s[:a]), wc(s[a:b]), wc(s[b:])
    print('reading words: top %d + On Site %d = %d; top + Drafting Table %d = %d (game text added by the engine not counted)' % (top, vr, top + vr, st, top + st))
    for name, n in (('On Site', top + vr), ('Drafting Table', top + st)):
        if n > 750: F('%s reading load %d words (limit 750)' % (name, n))
        elif n > 650: Wn('%s reading load %d words (aim <= 650)' % (name, n))

print('pieces: %d · kinds: %d (%s) · week %s = %s · VR lesson %s' % (pieces, len(kinds), ', '.join(kinds), W['week'], ', '.join(days), W['lesson']))
for m in warns: print('warn:', m)
for m in fails: print('FAIL:', m)
print('%d FAIL, %d warn' % (len(fails), len(warns)))
sys.exit(1 if fails else 0)
