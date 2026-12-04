#!/usr/bin/env python3
"""Rules check for one G5 MATH VR v2 week (On Site / Drafting Table). Must print 0 FAIL.
  python3 check_vr2.py weeks/18/week.json out/G5-Math-Week-18-VR.html
Ported 4 Dec 2026 from the G4 v2 checker. G5 rules added: a story in every week, video allowed on the VR path,
the Drafting Table model task and report numbers recomputed from code, matching pairs that do not share a number,
the leak check against exact source problems (bannedNumbers), and guide clips for the voiced weeks.
"""
import csv, html, json, os, re, sys
from fractions import Fraction
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import calc_vr
from build_vr2 import UI, ui_post as UIPOST, COPY_LABEL, model_cfg, report_nums

KIT = os.path.dirname(os.path.abspath(__file__))
fails, warns, info = [], [], []
F = fails.append
Wn = warns.append

wp, page_path = sys.argv[1], sys.argv[2]
wdir = os.path.dirname(os.path.abspath(wp))
W = json.load(open(wp, encoding='utf-8'))
D = W['drafting']
G = D['game']
VOICED = range(18, 26)          # Porter, 4 Dec 2026: weeks 18 to 25 voiced (one take each); 26 to 31 scripts only

# ---------------- the app's asset list: exact names only
rows = list(csv.reader(open(os.path.join(KIT, 'vr-assets.csv'), encoding='utf-8-sig')))[1:]
maps = {r[0] for r in rows if r[1] == 'Location'}
objs = {r[0] for r in rows if r[1] == 'IFX Object'}
if W['map'] not in maps: F('map not in vr-assets.csv (exact name): ' + W['map'])
if W['mapWord'].lower() not in W['map'].lower(): F('mapWord must be part of the map name')
others = [m for m in maps if W['mapWord'].lower() in m.lower()]
if len(others) > 1: Wn('mapWord "%s" matches %d maps (headset check): %s' % (W['mapWord'], len(others), ', '.join(sorted(others))))

# ---------------- week and lesson
pace = json.load(open(os.path.join(KIT, 'pacing-g5.json'), encoding='utf-8'))
wk = str(W['week'])
if wk == '17': F('week 17 is the v1 pilot; do not rebuild it with v2')
days = pace['weeks'].get(wk, [])
teach = [c for c in days if not re.search(r'\.(CC|SA)$', c)]
want = teach[-1] if teach else '?'
if W['lesson'] != want: F('VR goes on the last teaching lesson of week %s (%s), not %s' % (wk, want, W['lesson']))
if not re.match(r'^%s VR · ' % re.escape(W['lesson']), W['canvasName']): F('canvasName must look like "<lesson> VR · <Title>"')
if W.get('scope') != 'lesson': F('scope must be lesson (each VR teaches just that day\'s lesson)')
if W['vr'].get('allowVideo') is not True: F('"allowVideo" must be true (video from the headset is confirmed for G5)')
for code in W.get('standards', []):
    if not re.match(r'^MA\.[56]\.[A-Z]+\.\d+\.\d+$', code): F('standard code looks wrong: ' + code)
if not W.get('standards'): F('no standards listed')
if not any(c in ' '.join(W['details']) for c in W.get('standards', [])): F('details must show the standards')
if not W.get('lessonMechanics'): F('lessonMechanics missing (the game types the week\'s lessons already use)')
for k in ('mark', 'seal', 'story', 'hook', 'say'):
    if not W.get(k): F('missing ' + k)

# ---------------- the story (Porter, 4 Dec 2026: every build is a model inside a story)
story = W.get('story', '')
ns = len(re.findall(r'[.!?](\s|$)', story))
if not 2 <= ns <= 3: F('story must be 2 to 3 short sentences (has %d)' % ns)

# ---------------- models
models = [m for g in W['vr']['groups'] for m in g['models']]
extra = W['vr'].get('extra')
allm = models + ([extra['model']] if extra else [])
# Numerals, signs, letters and whiteboards are a label at most. Number lines, rulers, scales, clocks and money are real models.
LABELS = ('Number ', 'Negative Number', 'Plus Sign', 'Minus Sign', 'Equal Sign', 'Equals Sign', 'Multiplication Sign', 'Multiplication Decimal',
          'Divide Sign', 'Divide Bar', 'Greater Than', 'Less Than', 'Approximate', 'Degrees', 'Dollar Sign', 'Percent Symbol',
          'Left Parenthesis', 'Right Parenthesis', 'Math Whiteboard', 'Math Grid Whiteboard', 'Whiteboard', 'Greek Letter', 'Lower Case')
if not 2 <= len(W['vr']['groups']) <= 3: F('2 or 3 model groups (has %d)' % len(W['vr']['groups']))
if not 3 <= len(models) <= 8: F('3 to 8 different kinds of models (has %d)' % len(models))
label = sum(m['count'] for m in models if m['name'].startswith(LABELS) and not m['name'].startswith(('Number Line', 'Numbered Number Line')))
if label > 3: F('numerals and signs are a label only: 3 pieces at most (has %d)' % label)
pieces = sum(m['count'] for m in models)
if pieces > 24: F('24 pieces or fewer (has %d)' % pieces)
elif pieces > 20: Wn('%d pieces: check the photo fits and the build stays near 15 minutes' % pieces)
for m in allm:
    if m['name'] not in objs: F('model not in vr-assets.csv (exact): ' + m['name'])
    if not m.get('word') or m['word'].lower() not in m['name'].lower(): F('search word "%s" is not part of "%s"' % (m.get('word'), m['name']))
    if re.search(r'[–—,]', m.get('word', '')): F('search word needs a dash or a comma to type: ' + m['word'])
    if not isinstance(m.get('count'), int) or m['count'] < 1: F('model without a whole-number count: ' + m['name'])
    hits = [o for o in objs if m['word'].lower() in o.lower()]
    if len(hits) > 4: Wn('search word "%s" finds %d models (headset check): %s' % (m['word'], len(hits), ', '.join(sorted(hits)[:10])))
if len({m['name'] for m in models}) != len(models): F('a model is listed twice')

# ---------------- On Site text
vr = W['vr']
if not vr['today'].startswith('Today you will'): F('VR path must open with "Today you will…"')
if len(re.findall(r'[.!?](\s|$)', re.sub(r'<[^>]+>', '', vr['today']))) != 1: F('"Today you will…" must be ONE sentence')
if not re.search(r'photo|video', vr['today']): F('"Today you will…" must say what the photo or video shows')
if not isinstance(vr['doneWhen'], list) or not all(re.search(r'\d', x) for x in vr['doneWhen']): F('Done when: a list of short items, each with a number a child can count')
VERBS = ('Build', 'Make', 'Put', 'Show', 'Lay', 'Learn', 'Start', 'Take', 'Leave', 'Add', 'Set', 'Split', 'Line', 'Fill', 'Pay', 'Mark',
         'Count', 'Find', 'Place', 'Fold', 'Share', 'Write', 'Draw', 'Turn', 'Measure', 'Check', 'Cross', 'Plot', 'Break', 'Group', 'Round',
         'Join', 'Label', 'Match', 'Cover', 'Pack', 'Mirror', 'Trade', 'Park', 'Load', 'Aim', 'Step', 'Pour', 'Cut', 'Bring', 'Level',
         'Weigh', 'Stand', 'Seat', 'Serve', 'Move', 'Copy', 'Pull', 'Stack', 'Spread', 'Fit', 'Pile', 'Stretch')
for b in vr['build']:
    if not b['title'].startswith(VERBS): F('step title must say the goal with a verb: ' + b['title'])
    for l in b['lines']:
        t = re.sub(r'<[^>]+>', '', l)
        if len(re.findall(r'[.!?](\s|$)', t)) > 1: F('one action per line: ' + t)
if extra:
    for l in extra['lines']:
        if len(re.findall(r'[.!?](\s|$)', re.sub(r'<[^>]+>', '', l))) > 1: F('one action per line (extra): ' + l)

# ---------------- Drafting Table: model task, game, report. Keys computed by code.
try:
    mcfg = model_cfg(D['model'])
except Exception as e:
    F('model task: %s' % e); mcfg = {}
if mcfg.get('type') == 'zones':
    if mcfg['check'] not in ('count', 'value', 'level'): F('zones check must be count, value or level')
    if mcfg['check'] == 'value' and not all('v' in p for p in mcfg['pieces']): F('value check: every piece needs a value')
    if mcfg['check'] in ('count', 'value') and not all(('want' in z) or ('value' in z) for z in mcfg['zones']): F('every zone needs a target')
    if mcfg['check'] == 'level':
        tot = sum(sum(z.get('start', {}).values()) for z in mcfg['zones'])
        if tot % len(mcfg['zones']): F('level: the cubes cannot be shared equally')
        if mcfg['mode'] != 'move': F('level needs mode move')
    for z in mcfg['zones']:
        if not z.get('hint'): F('zone without a hint: ' + z['label'])
try:
    rnums = report_nums(D['report'])
except Exception as e:
    F('report numbers: %s' % e); rnums = []
R = D['report']
if len(R.get('parts', [])) != 5: F('report: 5 parts (one per sentence)')
if not any(re.search(r'mix|might think|mistake', p, re.I) for p in R.get('parts', [])): F('report parts must ask for a mix-up sentence')
if len(R.get('words', [])) < 4: F('report: list 4 or more math words to choose from')
try:
    cards = calc_vr.build_cards(G)
except Exception as e:
    F('game keys: %s' % e); cards = []
for c in cards:
    if 'choices' in c and len(c['choices']) != 4: F('card "%s" needs 4 choices (has %d)' % (c['q'], len(c['choices'])))
    if 'reasons' in c and len(c['reasons']) != 3: F('sort card "%s" needs 3 reasons' % c['q'])
    if 'items' in c and not 3 <= len(c['items']) <= 5: F('order card needs 3 to 5 items')
if G['type'] not in ('sort', 'order', 'flip', 'odd'): F('game type must be sort, order, flip or odd (tap-the-answer checks are in every lesson)')
if G['type'] in W.get('lessonMechanics', []): F('game type %s is already in this week\'s lessons' % G['type'])
if any(k in json.dumps(D) for k in ('"answer"', '"key"', '"correct"')): F('week.json must not hold a typed answer key')
if len(cards) < 5: F('the game needs 5 cards or more (has %d)' % len(cards))
NUMRE = r'\d+(?:[.,/]\d+)*'
if G['type'] == 'flip':
    for p in G['pairs']:
        same = set(re.findall(NUMRE, p['a'])) & set(re.findall(NUMRE, p['b']))
        if same: F('pair "%s" / "%s" can be matched by spotting %s on both cards' % (p['a'], p['b'], ', '.join(sorted(same))))

# ---------------- voice
voice = W.get('voice', {})
for k in ('brief', 'drafting'):
    if voice.get(k) != W['say'].get(k): F('voice.%s must be the same words as say.%s (the bubble shows them)' % (k, k))
need = {'brief', 'drafting', 'photo'} | {b['clip'] for b in vr['build'] if b.get('clip')}
missing_scripts = need - set(voice)
if missing_scripts: F('voice scripts missing: ' + ', '.join(sorted(missing_scripts)))
have = [c for c in voice if os.path.exists(os.path.join(wdir, 'audio', '%s-%s.mp3' % (W['guide']['key'], c)))]
if int(wk) in VOICED and len(have) != len(voice): F('voiced week: clips missing for ' + ', '.join(sorted(set(voice) - set(have))))
if int(wk) not in VOICED: info.append('scripts only: %d clips to record (%s)' % (len(voice), ', '.join(voice)))
for k, t in voice.items():
    if len(re.findall(r'\w+', t)) > 40: Wn('voice clip %s is long (%d words)' % (k, len(re.findall(r'\w+', t))))

# ---------------- built page
s = open(page_path, encoding='utf-8').read()
m = re.search(r'<script>window\.VR=(.*?);</script>', s, re.S)
cfg = json.loads(m.group(1).replace('<\\/', '</'))
if cfg['game']['cards'] != cards: F('answer keys in the page do not match the keys recomputed now')
if cfg['model'] != mcfg: F('model-task targets in the page do not match the targets recomputed now')
if cfg['report']['nums'] != rnums: F('report numbers in the page do not match the numbers recomputed now')
if cfg['models'] != [x['name'] for x in allm]: F('Drafting Table notes must cover every model, the extra one too')
for k, need_t in (('vr-today', 'Today you will'), ('vr-turnin', 'Turn in:'), ('vr-donewhen', 'Done when:'), ('vr-story', 'The story')):
    if not re.search(r'id="%s"[^>]*>.*?%s' % (k, re.escape(need_t)), s, re.S): F('missing %s line' % need_t)
a = s.find('<section class="vr-pane on"'); b = s.find('<section class="vr-pane" id="vr-draft"'); e = s.find('</main>')
if not (0 < a < b < e): F('page structure')
if not (s.find('id="vr-today"') < s.find('id="vr-turnin"') < s.find('id="vr-donewhen"') < s.find('class="vr-step"')): F('Today you will, then Turn in and Done when, must come before step 1')
if '<details class="vr-help" id="vr-help">' not in s or '<details class="vr-help" id="vr-help" open' in s: F('help drawer must be closed by default')
for bad in ('vr-canvas-help-04-upload', 'vr-canvas-help-09-placed', 'Library</b>, then <b>Files'):
    if bad in s: F('help step that places a file or picture in the scene: ' + bad)
if 'id="pc-copy"' not in s or COPY_LABEL not in s: F('Copy button "%s" missing' % COPY_LABEL)
if 'ONE photo, or ONE video of 30 seconds or less' not in s[a:b]: F('Turn in must say ONE photo, or ONE video of 30 seconds or less')
for w in ('Start Assignment', 'Text Entry', 'Submit Assignment'):
    if w not in s[b:e]: F('Drafting Table steps must name ' + w)
if 'id="vr-model"' not in s[b:e]: F('Drafting Table needs the model task')

# ---------------- text
def strip_html(x):
    x = re.sub(r'(?s)<style.*?</style>|<script.*?</script>|<svg.*?</svg>', ' ', x)
    x = re.sub(r'<(br|/p|/li|/div|/h\d|/tr|/td|/label|/summary|/button|/option|/small|/span|/b)[^>]*>', '\n', x)
    return html.unescape(re.sub(r'<[^>]+>', ' ', x))
WORD = r"\$?\d+(?:[.,:/]\d+)*[¢%]?|[A-Za-z]\.[A-Za-z]\.|[A-Za-z’']+"
def wc(x): return len(re.findall(WORD, x))
def uniq_wc(texts):
    seen, n = set(), 0
    for t in texts:
        for line in re.split(r'\n+', t):
            line = re.sub(r'\s+', ' ', line).strip()
            if line and line not in seen:
                seen.add(line); n += wc(line)
    return n
game_strings = []
for c in cards:
    for k in ('q', 'hint', 'sum'):
        if c[k] not in game_strings: game_strings.append(c[k])
    for k in ('choices', 'bins', 'reasons', 'items'):
        game_strings += [x for x in c.get(k, []) if x not in game_strings]
if G['type'] == 'flip': game_strings += [G['flipQ']] + [p['a'] for p in G['pairs']] + [p['b'] for p in G['pairs']]
model_strings = [mcfg.get('do', ''), mcfg.get('sum', ''), mcfg.get('hint', ''), mcfg.get('swap', '')]
for z in mcfg.get('zones', []): model_strings += [z['label'], z['hint']]
for p in mcfg.get('pieces', []): model_strings.append(p['name'])
for p in mcfg.get('pts', []): model_strings.append(p['label'])
model_strings = [x for x in model_strings if x]
ui_post = UIPOST(G['type'], mcfg.get('type'))
top_html = s[s.find('<div class="page-wrap">'):a]
top_html = re.sub(r'(?s)<div class="wl-details".*?</div></div>', '', top_html)
vr_html = re.sub(r'(?s)<details class="vr-help".*?</details>', '', s[a:b])
post_html = s[b:e]
post_load_html = re.sub(r'(?s)<div class="pc-starters"[^>]*hidden>.*?</div>', '', post_html)
top_t, vr_t, post_t = strip_html(top_html), strip_html(vr_html), strip_html(post_html)
load_vr = uniq_wc([top_t, vr_t, UI['of'] + ' ' + UI['stepsDone']])
load_post = uniq_wc([top_t, strip_html(post_load_html)] + game_strings + model_strings + ui_post)
info.append('reading load: On Site %d words, Drafting Table %d words (top %d)' % (load_vr, load_post, uniq_wc([top_t])))
for name, n in (('On Site', load_vr), ('Drafting Table', load_post)):
    if n >= 750: F('%s reading load %d words (must be under 750)' % (name, n))
    elif n > 650: Wn('%s reading load %d words (aim 650 or less)' % (name, n))

help_t = strip_html(re.search(r'(?s)<details class="vr-help".*?</details>', s).group(0))
voice_t = list(voice.values())
all_text = '\n'.join([top_t, vr_t, post_t, help_t] + game_strings + model_strings + list(UI.values()) + voice_t)
no_models = all_text
for mm in sorted((objs & {x['name'] for x in allm}) | {x['word'] for x in allm}, key=len, reverse=True): no_models = no_models.replace(mm, '')
if re.search(r'[—–]|\s-\s|\w-\s', no_models): F('dash in student text: ' + re.search(r'.{0,30}([—–]|\s-\s|\w-\s).{0,30}', no_models).group(0))
BANNED = [r'\bbet\b', r'\bwager', r'\bbadge', r'\bkeeper', r'go back to', r'piece of cake', r'hang in there', r'break a leg',
          r'on the ball', r'hit the books', r'in a nutshell', r'easy as pie', r'a breeze', r'ballpark', r'on the same page', r'in the bag',
          r'the hang of', r'right off the bat', r'a piece of cake', r'nail it', r'nailed it', r'\bspot on\b', r'give it a shot', r'call it a day',
          r'rule of thumb', r'up to speed', r'in the long run', r'cut corners', r'get the ball rolling', r'raise the bar', r'set in stone']
for bpat in BANNED:
    if re.search(bpat, no_models, re.I): F('idiom or banned word in student text: ' + bpat)
for brit in ('colour', 'centre', 'metre', 'litre', 'practise', 'favourite', 'grey', 'organise', 'neighbour', 'realise', 'recognise', 'behaviour',
             'cheque', 'storey', 'labour', 'harbour', 'honour', 'kilometre', 'centimetre', 'millimetre', 'theatre', 'travelled', 'jewellery'):
    if re.search(r'\b%s' % brit, no_models, re.I): F('British spelling: ' + brit)
post_all = post_t + '\n' + '\n'.join(game_strings + model_strings) + '\n' + '\n'.join(ui_post)
for bad in ('video', 'pdf', 'download', 'record', 'timer', 'headset on'):
    if re.search(r'\b%s' % bad, post_all, re.I): F('Drafting Table mentions "%s"' % bad)

# ---------------- leak check: no exact problem from the IP, CC, SA or the lesson pages (Porter, 4 Dec 2026:
# numbers can repeat, but never as a duplicate of a problem written the same way). bannedNumbers holds one entry per
# source problem: its numbers, space separated (tools: leak_sources.py).
def numset(t):
    out = set()
    for x in re.findall(r'(?<![\w.])\d+(?:,\d{3})*(?:\.\d+)?(?:/\d+)?%?', t):
        x = x.replace(',', '').rstrip('%')
        try:
            out.add(str(Fraction(x)))
        except Exception:
            pass
    return out
banned = [numset(x) for x in W.get('bannedNumbers', [])]
banned = [b for b in banned if len(b) >= 2]
items = []
for blk in [story, W['hook']['q'], W['say']['brief'], W['say']['drafting']] + list(voice.values()) + vr['doneWhen'] + game_strings + model_strings + [p for p in R['parts']]:
    items += [x for x in re.split(r'(?<=[.!?])\s+', re.sub(r'<[^>]+>', '', blk)) if x.strip()]
items.append(story)
# Small whole numbers turn up in every source (ratios, ordered pairs, counts), so they are not evidence of a copied problem.
# Distinctive: a decimal or fraction, or a whole number of 13 or more (not 100 or 1,000).
def distinctive(x):
    v = Fraction(x)
    return v.denominator != 1 or (v >= 13 and v not in (100, 1000))
def not_round(x):
    v = Fraction(x)
    return v.denominator != 1 or v % 5 != 0
for it in items:
    ns_ = numset(it)
    d = [x for x in ns_ if distinctive(x)]
    if not d: continue
    for bset in banned:
        same = ns_ == bset and (len(ns_) >= 3 or any(not_round(x) for x in ns_))
        inside = len(ns_) >= 3 and len(d) >= 2 and ns_ <= bset and len(bset) <= 6
        if same or inside:
            F('leak: "%s" repeats a problem from the IP/CC/SA/lesson (%s)' % (it[:70], ' '.join(sorted(bset)))); break
if not W.get('bannedNumbers'): F('bannedNumbers is empty: run leak_sources.py')

# ---------------- sentences: none over 22 words; average 15 or fewer; paragraphs of 3 sentences at most
sents, paras = [], []
LABEL_ONLY = re.compile(r'^[A-Z][\w ’\']{0,30}:$')
for blk in re.split(r'\n+', '\n'.join([top_t, vr_t, post_t, help_t] + game_strings + model_strings)):
    blk = blk.strip()
    if not blk or LABEL_ONLY.match(blk): continue
    blk2 = re.sub(r'\b([ap])\.m\.', r'\1m', blk)
    blk2 = re.sub(r'(\d)\.(\d)', r'\1,\2', blk2)
    ss = [x for x in re.split(r'(?<=[.!?])\s+', blk2) if wc(x)]
    paras.append((len([x for x in ss if re.search(r'[.!?]$', x.strip())]), blk))
    for x in ss:
        sents.append((wc(x), x.strip()))
for x in [x for n, x in sents if n > 22]: F('sentence over 22 words: ' + x[:90])
for n, p in paras:
    if n > 3: F('paragraph over 3 sentences: ' + p[:80])
prose = [n for n, x in sents if re.search(r'[.!?]$', x) and n >= 3]
avg = sum(prose) / max(1, len(prose))
info.append('sentences: %d, average %.1f words, longest %d' % (len(prose), avg, max([n for n, _ in sents] or [0])))
if avg > 15: F('average sentence %.1f words (15 or fewer)' % avg)

print('week %s · %s · %s · story %d sentences · %d kinds, %d pieces, %d label · game %s (%d cards) · model %s' % (
    W['week'], W['lesson'], W['map'], ns, len(models), pieces, label, G['type'], len(cards), mcfg.get('type')))
for x in info: print('info:', x)
for x in warns: print('warn:', x)
for x in fails: print('FAIL:', x)
print('%d FAIL, %d warn' % (len(fails), len(warns)))
sys.exit(1 if fails else 0)
