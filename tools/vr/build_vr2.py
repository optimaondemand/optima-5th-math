#!/usr/bin/env python3
"""G5 Math VR v2 (On Site with the unit's master builder, Drafting Table): weeks/<WW>/week.json -> one page.

  python3 build_vr2.py weeks/18/week.json out/G5-Math-Week-18-VR.html            (preview: everything inline)
  python3 build_vr2.py weeks/18/week.json ../../vr-18.html --repo                 (repo page: assets referenced)

Ported 4 Dec 2026 from the G4 math v2 kit (optima-4th-math/tools/vr, commit 30ef74d) and re-skinned with the G5 pilot's
look: a Work Order from the master builder, On Site (VR, earns a mason's mark) and Drafting Table (no headset, earns an
architect's seal). Week 17 stays on v1 (build_vr.py, assets/vr/vr.js).
Every build is a model inside a story (Porter, 4 Dec 2026): week.json "story" is told in the Work Order, acted out by the
VR build, and rebuilt on the page in the Drafting Table's model task.
Repo mode expects, from the repo root: assets/vr/base.css, assets/vr/vr.css (v1, unchanged), assets/vr/vr2.css,
assets/vr/vr2.js, assets/vr/optima-logo.png, images/builders/<guide>-face.webp, images/vr-canvas-help-*.jpg,
assets/vr-<WW>/audio/<guide>-<clip>.mp3 (voiced weeks only).
Every model picture is drawn here. Answer keys come from calc_vr.py (game cards, model-task targets, report numbers).
"""
import base64, html, json, math, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import calc_vr

KIT = os.path.dirname(os.path.abspath(__file__))
E = html.escape
VIDEO = 'https://www.youtube-nocookie.com/embed/slDH-WN4scY?rel=0'   # newest submission-flow video (same as the pilots)
COPY_LABEL = 'Copy my drafting sheet'
REPORT_WORDS, REPORT_SENTS, NOTE_WORDS = 60, 5, 10

UI = {
    'of': 'of', 'stepsDone': 'steps done', 'pile': 'Recheck pile', 'next': 'Next', 'ok': 'Yes!',
    'notYet': 'Not yet.', 'backOfPile': 'Next card', 'recheck': 'Recheck round', 'card': 'Card',
    'okSort': 'Yes! Now pick why.', 'why': 'Why does', 'goesIn': 'go in', 'sortStep1': 'Pick a side.',
    'sortStep2': 'Pick why.', 'cleanRun': 'Start again.', 'tryAgain': 'Start again',
    'flipMeta': 'Find the pairs', 'okPair': 'A pair!', 'noPair': 'Not a pair.',
    'startRecheck': 'Start Recheck', 'gameDoneMeta': 'Game done', 'gameDone': 'Recheck pile empty!',
    'lW10': '10 words', 'lMath': 'math word', 'lWhy': 'because or shows', 'lOwn': 'own words',
    'lW60': '60 words', 'lS5': '5 sentences', 'lNum': 'model number', 'lMix': 'mix-up', 'lWords': '2 math words',
    'wordsWord': 'words', 'sentWord': 'sentences',
    'unlocked': 'Unlocked!', 'locked': 'Locked until your list is done:',
    'mCheck': 'Check', 'mUndo': 'Undo', 'mClear': 'Clear', 'mPick': 'Pick a piece, then tap a box.',
    'mOk': 'Yes! It matches the story.', 'mHand': 'In your hand', 'mDone': 'Done',
    'mMore': 'needs more', 'mLess': 'has too many', 'mTen': 'Trade 10 of a piece for 1 bigger piece.',
    'mLevel': 'Not level yet.', 'mGridSet': 'Shaded', 'mBy': 'by',
    'pcLine': 'Drafting Table', 'weekWord': 'Week', 'hModel': 'My model', 'hGame': 'Game', 'hNotes': 'Model notes',
    'hRep': 'My report', 'pressCopy': 'Press Ctrl+C (Cmd+C on a Mac).', 'copied': 'Copied! Now paste it into Canvas.',
    'listen': 'Listen', 'stop': 'Stop',
}
UI_COPY_ONLY = {'pcLine', 'weekWord', 'hModel', 'hGame', 'hNotes', 'hRep', 'listen', 'stop'}
UI_BY_GAME = {'sort': {'okSort', 'why', 'goesIn', 'sortStep1', 'sortStep2'}, 'order': {'cleanRun', 'tryAgain'},
              'flip': {'flipMeta', 'okPair', 'noPair', 'startRecheck'}}
UI_BY_MODEL = {'zones': {'mPick', 'mUndo', 'mClear', 'mMore', 'mLess', 'mTen', 'mHand', 'mLevel'}, 'grid': {'mGridSet', 'mBy', 'mClear'},
               'plot': {'mUndo', 'mClear'}}


def ui_post(game_type, model_type):
    allg = set().union(*UI_BY_GAME.values())
    allm = set().union(*UI_BY_MODEL.values())
    return [v for k, v in UI.items() if k not in UI_COPY_ONLY and k not in ('stepsDone',)
            and (k not in allg or k in UI_BY_GAME.get(game_type, set()))
            and (k not in allm or k in UI_BY_MODEL.get(model_type, set()))]


MATH_WORDS = ('row rows column columns group groups equal equals times multiply multiplied product total sum add adds added plus minus subtract '
              'subtracted take away left difference fraction fractions numerator denominator whole wholes part parts piece pieces '
              'half halves third thirds fourth fourths fifth fifths tenth tenths hundredth hundredths thousandth thousandths '
              'more less greater compare same size simplest area unit units square side sides length long longer short shorter wide '
              'angle angles corner corners vertex degree degrees right acute obtuse straight turn line lines equilateral isosceles scalene '
              'triangle triangles quadrilateral rhombus meter meters kilogram kilograms place value decimal decimals point digit digits '
              'divide divided division share shared quotient factor factors average level mean data graph axis axes origin pair pairs '
              'coordinate coordinates across up ratio ratios rate per each percent percentage out of hundred discount whole '
              'block blocks flat flats rod rods cube cubes trade traded regroup estimate nearly smaller bigger larger').split()


def kitfile(*cands):
    for c in cands:
        p = os.path.join(KIT, c)
        if os.path.exists(p):
            return p
    raise FileNotFoundError(cands[0])


def b64(path, mime):
    with open(path, 'rb') as f:
        return 'data:%s;base64,%s' % (mime, base64.b64encode(f.read()).decode())


# ---------------------------------------------------------------- model drawings (all drawn)
BG, INK, SEP = '#FBF6EA', '#2B1D12', '#A8432A'
PCOL = {'block': '#0E1C42', 'flat': '#8a5a00', 'rod': '#1e7a4c', 'unit': '#b0336a'}   # the G5 lessons' place colors
CUIS = {'White': ('#F4F1EA', 1), 'Red': ('#C0392B', 2), 'Light Green': ('#8BC34A', 3), 'Purple': ('#7B3FA0', 4), 'Yellow': ('#F2C230', 5),
        'Green': ('#2E7D32', 6), 'Black': ('#2B2B2B', 7), 'Brown': ('#7A4A22', 8), 'Blue': ('#2F6FDE', 9), 'Orange': ('#E8892B', 10)}


def wedge(cx, cy, r, a0, a1):
    x0, y0 = cx + r * math.sin(a0), cy - r * math.cos(a0)
    x1, y1 = cx + r * math.sin(a1), cy - r * math.cos(a1)
    return 'M%.1f %.1f L%.1f %.1f A%d %d 0 %d 1 %.1f %.1f Z' % (cx, cy, x0, y0, r, r, 1 if a1 - a0 > math.pi else 0, x1, y1)


def txt(x, y, s, size=56, col=SEP, fam='Nunito,Arial,sans-serif'):
    return '<text x="%g" y="%g" text-anchor="middle" font-family="%s" font-weight="900" font-size="%d" fill="%s">%s</text>' % (x, y, fam, size, col, E(s))


def cells(x0, y0, cols, rows, s, c):
    return ''.join('<rect x="%.1f" y="%.1f" width="%g" height="%g" fill="%s" stroke="#fff" stroke-width="1"/>' % (x0 + q * s, y0 + r * s, s, s, c)
                   for r in range(rows) for q in range(cols))


def body(s):
    """The inside of a 160 x 120 drawing."""
    if 'b10' in s:
        k = s['b10']
        if k == 'block':
            return ('<path d="M40 44 L64 26 L132 26 L108 44 Z" fill="#3b4f86" stroke="#fff"/><path d="M108 44 L132 26 L132 86 L108 104 Z" fill="#22336a" stroke="#fff"/>'
                    + cells(40, 44, 8, 8, 8.5, PCOL['block']))
        if k == 'flat':
            return cells(45, 25, 10, 10, 7, PCOL['flat'])
        if k == 'rod':
            return cells(76.5, 25, 1, 10, 7, PCOL['rod'])
        return cells(73, 53, 1, 1, 14, PCOL['unit'])
    if 'num' in s:
        return txt(80, 94, s['num'], 84)
    if 'fc' in s:
        d = s['fc']
        return '<circle cx="80" cy="60" r="46" fill="#fff" stroke="#cdbf9e" stroke-dasharray="4 4"/><path d="%s" fill="#D9A441" stroke="#7a5a10" stroke-width="2"/>' % wedge(80, 60, 46, -math.pi / d, math.pi / d)
    if 'ftile' in s:
        n = s['ftile']
        w = 140 / n
        return '<rect x="10" y="44" width="140" height="32" fill="none" stroke="#cdbf9e" stroke-dasharray="4 4"/><rect x="10" y="44" width="%.1f" height="32" fill="#2F6FDE" stroke="#1d3f7a" stroke-width="2"/>' % w
    if 'cuis' in s:
        col, n = CUIS[s['cuis']]
        w = 13 * n
        return '<rect x="%d" y="48" width="%d" height="24" rx="2" fill="%s" stroke="#00000055" stroke-width="2"/>' % (80 - w // 2, w, col)
    if 'pb' in s:
        return {'rhom': '<polygon points="30,92 58,28 130,28 102,92" fill="#2F6FDE" stroke="#1d3f7a" stroke-width="3"/>'}[s['pb']]
    if 'protractor' in s:
        return '<path d="M20 96 A60 60 0 0 1 140 96 Z" fill="#D7ECF7" stroke="#2c5a78" stroke-width="3"/>' + ''.join(
            '<line x1="%.1f" y1="%.1f" x2="%.1f" y2="%.1f" stroke="#2c5a78" stroke-width="1.4"/>' % (80 + 60 * math.cos(math.pi * i / 18), 96 - 60 * math.sin(math.pi * i / 18), 80 + 52 * math.cos(math.pi * i / 18), 96 - 52 * math.sin(math.pi * i / 18)) for i in range(1, 18))
    if 'ruler' in s:
        return '<rect x="10" y="44" width="140" height="30" fill="#E8C46A" stroke="#8a6a00" stroke-width="2"/>' + ''.join(
            '<line x1="%g" y1="44" x2="%g" y2="%d" stroke="#5a4500" stroke-width="1.5"/>' % (10 + 14 * i, 10 + 14 * i, 60 if i % 5 else 66) for i in range(1, 10))
    if 'cube' in s:
        return '<rect x="62" y="48" width="30" height="30" fill="#7FB3E6" stroke="#2c5a78" stroke-width="2"/><path d="M62 48 L72 38 L102 38 L92 48 Z M92 48 L102 38 L102 68 L92 78 Z" fill="#A9CDEF" stroke="#2c5a78" stroke-width="2"/>'
    if 'graph' in s:
        return '<path d="M28 14 V100 H150" fill="none" stroke="%s" stroke-width="4"/>' % INK + ''.join(
            '<line x1="28" y1="%d" x2="150" y2="%d" stroke="#cdbf9e"/>' % (100 - 17 * i, 100 - 17 * i) for i in range(1, 6)) + ''.join(
            '<line x1="%d" y1="14" x2="%d" y2="100" stroke="#cdbf9e"/>' % (28 + 24 * i, 28 + 24 * i) for i in range(1, 6)) + \
            ''.join(txt(28 + 24 * i, 114, str(i), 12, INK) for i in range(0, 6, 1))
    if 'coin' in s:
        v = s['coin']
        return '<circle cx="80" cy="60" r="%d" fill="#D9C27A" stroke="#7a6420" stroke-width="4"/>' % (30 + min(16, len(v) * 5)) + txt(80, 70, v, 28 if len(v) < 3 else 24, '#3a2c08')
    O = {
        'granite': '<path d="M22 54 L40 38 L146 38 L128 54 Z" fill="#B7A99A" stroke="#5d5247" stroke-width="2"/><path d="M128 54 L146 38 L146 70 L128 86 Z" fill="#8d8073" stroke="#5d5247" stroke-width="2"/><rect x="22" y="54" width="106" height="32" fill="#a3968a" stroke="#5d5247" stroke-width="2"/>',
        'slab': '<path d="M30 60 L46 46 L142 46 L126 60 Z" fill="#cfc2b4" stroke="#5d5247" stroke-width="2"/><path d="M126 60 L142 46 L142 66 L126 80 Z" fill="#a69a8e" stroke="#5d5247" stroke-width="2"/><rect x="30" y="60" width="96" height="20" fill="#bcae9f" stroke="#5d5247" stroke-width="2"/>',
        'scale': '<rect x="74" y="30" width="12" height="62" fill="#8a6a3a"/><rect x="50" y="92" width="60" height="10" rx="3" fill="#6b4a22"/><path d="M28 34h104" stroke="#6b4a22" stroke-width="6"/><path d="M28 34l-14 30h28z M132 34l-14 30h28z" fill="#D9C27A" stroke="#7a6420" stroke-width="2"/>',
        'clamp': '<path d="M40 50h80v20H40z" fill="#B0703A" stroke="#6b3e17" stroke-width="3"/><path d="M40 50v30h14V70 M120 50v30h-14V70" fill="#B0703A" stroke="#6b3e17" stroke-width="3"/>',
        'marble': '<rect x="20" y="30" width="120" height="66" fill="#EDE6DA" stroke="#9c9080" stroke-width="3"/><path d="M28 50q30 -10 50 6t54 -4M34 78q40 -14 92 2" fill="none" stroke="#c9bca8" stroke-width="3"/>',
        'roman': '<circle cx="80" cy="34" r="14" fill="#C98B5A"/><path d="M58 104 L62 58 Q80 46 98 58 L102 104 Z" fill="#E8E1D0" stroke="#8a7a60" stroke-width="3"/><path d="M62 62 L96 98" stroke="#A8432A" stroke-width="6"/>',
        'basket': '<path d="M32 56h96l-12 40H44z" fill="#C99A55" stroke="#6b4a22" stroke-width="3"/><path d="M50 56q30 -40 60 0" fill="none" stroke="#6b4a22" stroke-width="5"/><path d="M40 72h80M44 86h72" stroke="#6b4a22" stroke-width="2"/>',
        'paint': '<rect x="26" y="52" width="108" height="40" rx="8" fill="#fff" stroke="#8a7a60" stroke-width="3"/>' + ''.join('<circle cx="%d" cy="72" r="9" fill="%s"/>' % (44 + 18 * i, c) for i, c in enumerate(['#C0392B', '#2F6FDE', '#F2C230', '#2E7D32', '#7B3FA0', '#8a5a00'])),
        'post': '<ellipse cx="80" cy="28" rx="18" ry="7" fill="#c39a63" stroke="#6b4a22" stroke-width="2"/><path d="M62 28v66a18 7 0 0 0 36 0V28" fill="#a87a43" stroke="#6b4a22" stroke-width="2"/>',
        'cart': '<path d="M26 44h108l-10 34H36z" fill="#9a6a3a" stroke="#5a3a1a" stroke-width="3"/><circle cx="52" cy="88" r="12" fill="#5a3a1a"/><circle cx="108" cy="88" r="12" fill="#5a3a1a"/><path d="M134 50l18 -12" stroke="#5a3a1a" stroke-width="5"/>',
        'worker': '<circle cx="80" cy="30" r="13" fill="#C98B5A"/><path d="M60 104 L64 56 Q80 44 96 56 L100 104 Z" fill="#8a3b2a" stroke="#4a1d12" stroke-width="3"/><path d="M58 40h44l-4 -8H62z" fill="#B0703A"/>',
        'brick': '<rect x="34" y="46" width="92" height="34" fill="#B5532A" stroke="#6b2e14" stroke-width="3"/><path d="M34 63h92M80 46v17M57 63v17M103 63v17" stroke="#d98a63" stroke-width="2"/>',
        'crate': '<rect x="38" y="38" width="84" height="56" fill="#B9874B" stroke="#6b4a22" stroke-width="3"/><path d="M38 56h84M38 76h84M50 38v56M110 38v56" stroke="#6b4a22" stroke-width="3"/>',
        'tower': '<path d="M54 100V40h52v60z" fill="#b5a58a" stroke="#5d5247" stroke-width="3"/><path d="M48 40h64v-12h-10v6h-10v-6h-8v6h-8v-6h-8v6h-10v-6H48z" fill="#9c8c72" stroke="#5d5247" stroke-width="2"/><rect x="72" y="70" width="16" height="30" fill="#5d4a36"/>',
        'dome': '<path d="M36 86a44 44 0 0 1 88 0z" fill="#c9d3dc" stroke="#5d6a78" stroke-width="3"/><rect x="30" y="86" width="100" height="14" fill="#e6dccb" stroke="#8a7a60" stroke-width="2"/><path d="M80 42v-16" stroke="#8a6a20" stroke-width="4"/><circle cx="80" cy="24" r="5" fill="#D9C27A"/>',
        'sack': '<path d="M52 36h56l12 62H40z" fill="#E6D3A8" stroke="#8a6a3a" stroke-width="3"/><path d="M56 36q24 -14 48 0" fill="none" stroke="#8a6a3a" stroke-width="4"/>',
        'barrel': '<path d="M50 28h60q8 32 0 64H50q-8 -32 0 -64z" fill="#9a6a3a" stroke="#5a3a1a" stroke-width="3"/><path d="M46 44h68M46 76h68" stroke="#3b3b3b" stroke-width="4"/>',
    }
    return O[s['obj']]


def draw(s, alt, w=160, h=120):
    return '<svg viewBox="0 0 160 120" width="%s" height="%s" role="img" aria-label="%s"><rect width="160" height="120" fill="%s"/>%s</svg>' % (
        w, h, E(alt), BG, body(s))


def icon(s):
    """A small drawing for the Drafting Table model task (no label: the piece button holds the words)."""
    return '<svg viewBox="0 0 160 120" aria-hidden="true">%s</svg>' % body(s)


# ---------------------------------------------------------------- the model task (keys from code)
def model_cfg(M):
    """week.json drafting.model -> engine config. Targets are calc expressions, computed here."""
    t = M['type']
    out = {'type': t, 'do': M['do']}
    if t == 'zones':
        pcs = []
        for p in M['pieces']:
            d = {'id': p['id'], 'name': p['name'], 'svg': icon(p['draw'])}
            if 'value' in p:
                d['v'] = str(calc_vr.calc(p['value']))
            pcs.append(d)
        out['pieces'] = pcs
        out['check'] = M.get('check', 'count')
        out['mode'] = M.get('mode', 'add')
        out['ten'] = bool(M.get('ten'))
        zs = []
        for z in M['zones']:
            d = {'label': z['label'], 'hint': z['hint']}
            if 'want' in z:
                d['want'] = {k: int(calc_vr._int(calc_vr.calc(v))) for k, v in z['want'].items()}
            if 'value' in z:
                d['value'] = str(calc_vr.calc(z['value']))
                d['show'] = calc_vr.fmt(calc_vr.calc(z['value']), z.get('fmt', 'dec'))
            if 'start' in z:
                d['start'] = {k: int(v) for k, v in z['start'].items()}
            zs.append(d)
        out['zones'] = zs
        out['sum'] = M['sum']
    elif t == 'grid':
        out['n'] = M.get('n', 10)
        out['rows'] = calc_vr._int(calc_vr.calc(M['rows']))
        out['cols'] = calc_vr._int(calc_vr.calc(M['cols']))
        out['area'] = bool(M.get('area'))
        out['hint'] = M['hint']
        out['sum'] = M['sum']
    elif t == 'plot':
        out['max'] = M.get('max', 8)
        out['pts'] = [{'label': p['label'], 'x': calc_vr._int(calc_vr.calc(p['x'])), 'y': calc_vr._int(calc_vr.calc(p['y']))} for p in M['points']]
        out['hint'] = M['hint']
        out['swap'] = M['swap']
        out['sum'] = M['sum']
        out['svgPost'] = icon({'obj': 'post'})
    else:
        raise ValueError('unknown model type ' + t)
    return out


def report_nums(R):
    return [calc_vr.fmt(calc_vr.calc(n['calc']), n.get('fmt', 'dec')) for n in R['nums']]


# ---------------------------------------------------------------- page
def help_drawer(W, help_img):
    def s(n, img, title, text):
        return '<div class="vr-hs"><img src="%s" alt="%s" loading="lazy"><div class="t"><b class="k">%s</b><b>%s</b><br>%s</div></div>' % (help_img(img), E(title), n, E(title), text)
    return ('<details class="vr-help" id="vr-help"><summary><span>🛟 Having trouble in VR?<small>Steps with pictures, and a how-to video</small></span></summary><div class="in">'
            '<div class="vid"><iframe data-src="%s" title="How-to video: Optima On-Demand and Canvas" allowfullscreen></iframe></div>'
            '<p style="font-size:15px">These pictures come from other maps. Your map is <b>%s</b>. The buttons are the same.</p>'
            '<h5>🖥️ First time only: connect Canvas (on your computer)</h5>'
            % (VIDEO, E(W['map']))
            + s(1, 'vr-canvas-help-01-login.jpg', 'Log in', 'Go to <b>xr.optimaed.com</b>. Log in with your VR login.')
            + s(2, 'vr-canvas-help-02-authorize.jpg', 'Connect to Canvas', 'Click <b>Connect to Canvas</b>. Log in to Canvas, then click <b>Authorize</b>. You will see <b>Canvas connection completed</b>.')
            + s(3, 'vr-canvas-help-03-connected.jpg', 'Find our class', 'Click <b>Canvas</b> on the left and pick our class. You only do this one time.')
            + '<h5>🥽 In the headset</h5>'
            + s(4, 'vr-canvas-help-05-explore.jpg', 'Explore tab', 'Click <b>Explore</b>. Type the map name in <b>Filter environments</b>.')
            + s(5, 'vr-canvas-help-06-begin-solo.jpg', 'Begin Solo', 'Click the map, then click <b>Begin Solo</b>.')
            + s(6, 'vr-canvas-help-07-canvas.jpg', 'Read the assignment', 'Press the <b>top button on your right controller</b>. Click the <b>Canvas</b> tab and pick our assignment.')
            + s(7, 'vr-canvas-help-08-models.jpg', 'Bring out the models', 'Click <b>Models</b>. Type the gray word in <b>Filter models</b>. Click a model to bring it out.')
            + s(8, 'vr-canvas-help-08b-move.jpg', 'Move and resize', 'Grab a model with the <b>palm trigger</b>. Use <b>both</b> palm triggers to make it bigger or smaller.')
            + s(9, 'vr-canvas-help-10-camera.jpg', 'Take a photo or a video', 'Click <b>Library</b>, then <b>Camera</b>. Move the tablet until your build fits. Click <b>Take photo</b>, or switch to <b>Video</b> and record up to 30 seconds.')
            + s(10, 'vr-canvas-help-11-choose.jpg', 'Pick your photo or video', 'Click the <b>Canvas</b> tab and pick our assignment. Click <b>Choose from My Files</b>. Pick your newest photo or video, then click <b>Use this file</b>.')
            + s(11, 'vr-canvas-help-12-submitted.jpg', 'Submit to Canvas', 'Click <b>Submit to Canvas</b>. Look for the green <b>Submitted</b> tag. To leave, press the <b>Meta button</b>, then click <b>Quit</b>.')
            + '<h5>🔁 Didn’t work in VR? Use the website</h5>'
            + s(12, 'vr-canvas-help-13-portal-submit.jpg', 'Use the website', 'Go to <b>xr.optimaed.com</b> and click <b>Canvas</b>. Pick our assignment. Click <b>Choose from My Files</b>, pick your photo or video and submit it.')
            + '<p style="font-size:15px">Your photos and videos save to <b>My Files</b> at xr.optimaed.com.</p>'
            '</div></details>')


def lines(ls):
    return '<ol class="vr-lines">%s</ol>' % ''.join('<li>%s</li>' % l for l in ls)


def turn_in(W):
    return 'ONE photo, or ONE video of 30 seconds or less. Nothing else goes to Canvas.'


MARK_SVG = ('<svg viewBox="0 0 60 60" aria-hidden="true"><g transform="rotate(-45 30 30)" fill="#A8432A" stroke="#7a2e1c" stroke-width="1.5" stroke-linejoin="round">'
            '<rect x="25" y="4" width="10" height="22" rx="3"/><path d="M26 27 H34 V46 L30 56 L26 46 Z" fill="#c9653f"/></g></svg>')


def build(week_path, out_path, repo=False):
    wdir = os.path.dirname(os.path.abspath(week_path))
    W = json.load(open(week_path, encoding='utf-8'))
    wk, GD = W['week'], W['guide']
    gkey = GD['key']
    canvas = W['canvasName']
    D = W['drafting']
    cards = calc_vr.build_cards(D['game'])
    mcfg = model_cfg(D['model'])
    rnums = report_nums(D['report'])
    models = [m for g in W['vr']['groups'] for m in g['models']]
    extra = W['vr'].get('extra')
    note_models = [m['name'] for m in models] + ([extra['model']['name']] if extra else [])

    def help_img(name):
        return 'images/' + name if repo else b64(kitfile('../../images/' + name, 'images/' + name), 'image/jpeg')
    gimg = 'images/builders/%s-face.webp' % gkey if repo else b64(kitfile('../../images/builders/%s-face.webp' % gkey, 'shared/guides/%s-face.webp' % gkey), 'image/webp')

    # ---------- audio: a clip plays only if its file exists (weeks 26 to 31 are scripts only for now)
    clips = {}
    for c in W.get('voice', {}):
        p = os.path.join(wdir, 'audio', '%s-%s.mp3' % (gkey, c))
        if os.path.exists(p):
            clips[c] = ('assets/vr-%s/audio/%s-%s.mp3' % (wk, gkey, c)) if repo else b64(p, 'audio/mpeg')

    def play(c):
        if c in clips:
            return '<button class="vr-play" type="button" data-clip="%s" aria-label="Listen to %s">🔊 %s</button>' % (c, E(GD['name']), UI['listen'])
        return ''

    def guide(text, clip):
        return ('<div class="wl-opti vr-guide"><img src="%s" alt="%s"><div class="bub"><b class="who">%s · %s</b>%s %s</div></div>'
                % (gimg, E(GD['alt']), E(GD['name']), E(GD['role']), E(text), play(clip)))

    def card(m):
        return ('<div class="vr-model"><div class="vr-pic">%s<span class="vr-cnt">× %d</span></div><div><b>%s</b><span class="vr-word">%s</span></div></div>'
                % (draw(m['draw'], 'A drawing of ' + m['say']), m['count'], E(m['say']), E(m['word'])))
    models_html = ''.join('<div class="vr-group"><h4>%s</h4><div class="vr-models">%s</div></div>' % (E(g['title']), ''.join(card(m) for m in g['models'])) for g in W['vr']['groups'])
    key_html = '<div class="vr-key">%s</div>' % W['vr']['key'] if W['vr'].get('key') else ''

    # ---------- On Site steps (goal titles, one action per line)
    S = []
    S.append(('🖥️ Before your headset', 'Learn your models', '',
              lines(['Learn the gray search word on each card.', 'Count how many of each model you need.']) + key_html + models_html))
    S.append(('🥽 In VR', 'Start the job', '',
              '<div class="vr-how">🔗 <b>First time?</b> <a href="https://xr.optimaed.com" target="_blank" rel="noopener">Connect Canvas</a> first.</div>'
              + lines(['Open the <b>On-Demand</b> app.', 'Click <b>Explore</b>.', 'Type <b>%s</b> in <b>Filter environments</b>.' % E(W['mapWord']),
                       'Click <b>%s</b>.' % E(W['map']), 'Click <b>Begin Solo</b>.'])))
    for i, b in enumerate(W['vr']['build']):
        pre = ['Find an open, flat spot.', 'Press the top button on your right controller.', 'Click <b>Models</b>.'] if i == 0 else []
        tip = '<div class="vr-how">✋ Grab a model with the <b>palm trigger</b>.</div>' if i == 0 else ''
        S.append(('', b['title'], b.get('clip', ''), lines(pre + b['lines']) + tip))
    S.append(('', 'Take the photo or video and send it', 'photo', lines([
        'Step back until you see %s.' % W['vr']['photoFit'], 'Click <b>Library</b>, then <b>Camera</b>.',
        'Click <b>Take photo</b>, or record a video of 30 seconds or less.',
        'Click the <b>Canvas</b> tab. Pick <b>%s</b>.' % E(canvas), 'Click <b>Choose from My Files</b>, then <b>Use this file</b>.',
        'Click <b>Submit to Canvas</b>.'])))
    S.append(('✅ After', 'Leave and check', '', lines(['Press the <b>Meta button</b>, then click <b>Quit</b>.', 'Find your photo or video in Canvas.'])))
    n = len(S)
    steps = []
    for i, (where, title, clip, bodyh) in enumerate(S):
        if where:
            steps.append('<div class="vr-where">%s</div>' % E(where))
        steps.append('<div class="vr-step" data-step="%d"><button class="vr-chk" type="button" aria-label="Mark step %d done" aria-pressed="false"></button>'
                     '<div><div class="sn">Step %d · %s %s</div><div class="st">%s</div></div></div>' % (i, i + 1, i + 1, E(title), play(clip), bodyh))
        if extra and i == 1 + len(W['vr']['build']):
            steps.append('<div class="vr-extra"><span class="vr-tag">VR only</span><b>Extra stop, if you have time</b><div class="st">%s<div class="vr-models" style="max-width:300px">%s</div></div></div>'
                         % (lines(extra['lines']), card(extra['model'])))

    M = W['mark']
    vr = ('<section class="vr-pane on" id="vr-site" aria-label="On Site in VR">'
          '<div class="wl-card"><div class="vr-kick">On Site in VR · about 12 to 15 minutes</div><h3 class="vr-h3">%s</h3>'
          '<div class="vr-today" id="vr-today">%s</div>'
          '<div class="vr-turn"><div id="vr-turnin"><span class="lab">Turn in:</span> %s</div><div id="vr-donewhen"><span class="lab">Done when:</span><ul class="vr-dw">%s</ul></div></div>'
          '<div class="wl-look"><b>👀 What am I looking at?</b> %s</div>'
          '<div class="vr-prog" aria-live="polite"><span id="vr-prog-t">0 of %d steps done</span><div class="bar"><i id="vr-prog-b"></i></div></div>'
          '%s'
          '<label class="vr-done"><input type="checkbox" id="vr-sent"> I sent my photo or video.</label>'
          '<div class="vr-badge" id="vr-badge" role="status"><span class="em">%s</span><div><b>%s: mason’s mark earned!</b>%s</div></div>'
          '%s</div></section>'
          % (E(W['title']), W['vr']['today'], turn_in(W), ''.join('<li>%s</li>' % x for x in W['vr']['doneWhen']), W['vr']['look'], n, ''.join(steps),
             MARK_SVG, E(M['name']), E(M['line']), help_drawer(W, help_img)))

    # ---------- Drafting Table
    G = D['game']
    R = D['report']
    checklist = ['Model', 'Game', 'Notes', 'Report']
    notes = ''.join('<div class="pc-note"><label for="pc-n-%d">%s</label><textarea id="pc-n-%d" data-model="%s"></textarea><div class="pc-lights" id="pc-nl-%d" aria-live="polite"></div></div>'
                    % (i, E(nm), i, E(nm), i) for i, nm in enumerate(note_models))
    parts = ''.join('<li>%s</li>' % E(p) for p in R['parts'])
    draft = ('<section class="vr-pane" id="vr-draft" aria-label="Drafting Table">'
             '<div class="wl-card"><div class="vr-kick">Drafting Table · no headset · about 15 to 18 minutes</div><h3 class="vr-h3">%s</h3>%s'
             '<div class="wl-look"><b>👀 What am I looking at?</b> %s</div>'
             '<div class="pc-check" id="pc-check"><h4>My list: <span id="pc-count">0 of 4</span></h4><ul>%s</ul></div>'
             '<div class="pc-sec" id="pc-model"><h4>1. Build the model</h4><div class="pc-legend">%s</div><div id="vr-model"></div></div>'
             '<div class="pc-sec" id="pc-game"><h4>2. Play: %s</h4><div class="pc-legend">%s</div><div id="vr-game"></div></div>'
             '<div class="pc-sec" id="pc-notes"><h4>3. Model notes</h4><div class="pc-legend">One note per model: where it goes and what it shows. %d words or more.</div>%s</div>'
             '<div class="pc-sec" id="pc-rep"><h4>4. Write your report</h4><div class="pc-legend">%s</div><ol class="pc-parts">%s</ol>'
             '<textarea id="pc-rep-text" class="pc-rep" aria-label="Your report"></textarea><div class="pc-lights" id="pc-repl" aria-live="polite"></div>'
             '<div class="pc-legend" id="pc-rtot">0 of %d words</div>'
             '<button type="button" class="pc-help" aria-controls="pc-r-help" aria-expanded="false">Need help starting?</button><div class="pc-starters" id="pc-r-help" hidden>%s</div></div>'
             '<div class="pc-sec" id="pc-send"><h4>Send it</h4><div class="vr-stamp2" id="pc-stamp">✔ %s</div>'
             '<button type="button" class="pc-copy" id="pc-copy" disabled>📋 %s</button>'
             '<div class="pc-lock" id="pc-lock" aria-live="polite">Locked until your list is done: 0 of 4</div>'
             '<textarea class="pc-fallback" id="pc-fallback" hidden aria-label="Your drafting sheet text"></textarea><div class="pc-fbmsg" id="pc-fbmsg" aria-live="polite"></div>'
             '<ol class="pc-steps"><li>Press <b>%s</b>.</li><li>In Canvas, press <b>Start Assignment</b>, then <b>Text Entry</b>.</li>'
             '<li>Paste, then press <b>Submit Assignment</b>.</li></ol></div>'
             '</div></section>'
             % (E(D['title']), guide(W['say']['drafting'], 'drafting'), D['look'], ''.join('<li><i></i>%s</li>' % E(c) for c in checklist),
                E(mcfg['do']), E(G['title']), G['do'], NOTE_WORDS, notes, R['prompt'], parts, REPORT_WORDS, '<br>'.join(E(x) for x in R['starters']),
                E(W['seal']), COPY_LABEL, COPY_LABEL))

    game_cfg = {'type': G['type'], 'cards': cards}
    if G['type'] == 'flip':
        game_cfg['pairs'] = [{'a': p['a'], 'b': p['b']} for p in G['pairs']]
        game_cfg['flipQ'] = G['flipQ']
    cfg = {'pre': 'g5math-vr2-%s' % wk, 'gameVersion': '%s-%d-%s' % (wk, len(cards), D.get('version', 1)), 'canvas': canvas, 'title': W['title'], 'week': wk,
           'ui': UI, 'game': game_cfg, 'model': mcfg, 'models': note_models, 'clips': clips, 'seal': W['seal'],
           'report': {'nums': rnums, 'words': R['words'], 'min': REPORT_WORDS, 'sents': REPORT_SENTS, 'starters': R['starters']},
           'noteWords': NOTE_WORDS, 'mathWords': MATH_WORDS + W.get('mathWords', [])}

    paths = ('<p class="vr-pick"><b>👉 Pick your path.</b></p><div class="vr-paths" role="group" aria-label="Pick your path">'
             '<button class="vr-path" type="button" data-path="vr-site" aria-pressed="true"><span class="ic">🥽</span><span><b>On Site in VR</b><small>Earn the %s</small></span></button>'
             '<button class="vr-path" type="button" data-path="vr-draft" aria-pressed="false"><span class="ic">📐</span><span><b>No headset today? Drafting Table</b><small>Earn the architect’s seal</small></span></button></div>'
             % E(M['name']))
    h = W['hook']
    rows = ''.join('<tr><td>%s</td><td>%s</td></tr>' % (E(a), E(b)) for a, b in h['rows'])
    hook = ('<div class="wl-card"><div class="wl-look"><b>👀 What am I looking at?</b> A <b>work order</b> is a note from the master builder. It tells you the job for today.</div>'
            '<div class="vr-order vr-order2"><div class="hd"><b>%s</b><span>%s</span></div><div class="bd2">'
            '<table>%s</table><div class="vr-story" id="vr-story"><small>The story</small>%s</div>'
            '<div class="vr-q"><small>The question</small>%s</div><p class="vr-hist">%s</p></div></div></div>'
            % (E(h['head']), E(h['sub']), rows, E(W['story']), E(h['q']), E(h['history'])))
    logo = 'assets/vr/optima-logo.png' if repo else b64(kitfile('../../assets/vr/optima-logo.png', 'shared/optima-logo.png'), 'image/png')
    header = ('<div class="header"><div class="header-brand"><div class="header-logo"><img src="%s" alt="Optima Academy"></div>'
              '<div><div class="header-org">Optima Academy Online</div><div class="header-sub">An Education Experience Company</div></div></div>'
              '<div class="header-title">%s VR: %s</div><div class="header-badge"><span>%s</span><span>Week %s · On Site with %s</span></div></div>'
              % (logo, E(W['lesson']), E(W['title']), W['emoji'], wk, E(GD['name'])))
    details = ''.join('<span>%s</span>' % E(d) for d in W['details'])
    top = ('<div class="wl-top"><div class="wl-hdr"><button class="wl-pill" id="wl-details-btn" aria-expanded="false">Activity details ▾</button></div>'
           '<div class="wl-details" id="wl-details">%s</div></div>' % details)
    credits = ('<footer class="vr-credits">All model pictures on this page are drawings, not photos of the VR models. '
               '%s is an illustration made for Optima Academy Online.</footer>' % E(GD['name']))
    if repo:
        css = '<link rel="stylesheet" href="assets/vr/base.css"><link rel="stylesheet" href="assets/vr/vr.css"><link rel="stylesheet" href="assets/vr/vr2.css">'
        js = '<script src="assets/vr/vr2.js"></script>'
    else:
        css = ''.join('<style>%s</style>' % open(p, encoding='utf-8').read() for p in (kitfile('../../assets/vr/base.css', 'shared/wf-lesson.css'), kitfile('../../assets/vr/vr.css', 'engine/vr.css'), os.path.join(KIT, 'engine', 'vr2.css')))
        js = '<script>%s</script>' % open(os.path.join(KIT, 'engine', 'vr2.js'), encoding='utf-8').read()
    page = ('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
            '<!-- G5 Math VR v2 · Week %s · built by tools/vr/build_vr2.py from weeks/%s/week.json. Edit the JSON, not this file. -->'
            '<title>%s VR · %s</title>%s</head><body class="g5m-vr g5m-vr2"><div class="page-wrap">%s%s<main class="vr">%s%s%s%s</main>%s</div>'
            '<script>window.VR=%s;</script>%s</body></html>'
            % (wk, wk, E(W['lesson']), E(W['title']), css, header, top, hook, guide(W['say']['brief'], 'brief'), paths, vr + draft, credits,
               json.dumps(cfg, ensure_ascii=False).replace('</', '<\\/'), js))
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    open(out_path, 'w', encoding='utf-8').write(page)
    return W, cards, clips


def canvas_text(W):
    """The Canvas assignment description (plain words, same control names as the page)."""
    models = [m for g in W['vr']['groups'] for m in g['models']]
    strip = lambda s: re.sub(r'<[^>]+>', '', s)
    L = [W['canvasName'], '', 'Work Order %s from %s. Pick ONE path.' % (W['week'], W['guide']['name']), '', 'The story: ' + W['story'], '',
         'PATH 1: ON SITE IN VR, about 12 to 15 minutes', strip(W['vr']['today']), 'Turn in: ' + turn_in(W),
         'Done when: ' + '; '.join(strip(x) for x in W['vr']['doneWhen']) + '.',
         'Map: %s (type %s in Filter environments, then click Begin Solo).' % (W['map'], W['mapWord']),
         'Models (type the search word in Filter models):']
    for m in models:
        L.append('  %s × %d: search "%s"' % (m['name'], m['count'], m['word']))
    for b in W['vr']['build']:
        L.append(b['title'] + ': ' + ' '.join(strip(x) for x in b['lines']))
    L += ['Send it: Library, Camera, Take photo (or a video of 30 seconds or less). Then the Canvas tab, pick this assignment, Choose from My Files, Use this file, Submit to Canvas.', '',
          'PATH 2: DRAFTING TABLE (no headset), about 15 to 18 minutes',
          'Open the VR page for week %s and press "No headset today? Drafting Table". Do all 4 jobs on the list:' % W['week'],
          '  1. Build the model on the page.', '  2. Play the game until the Recheck pile is empty.', '  3. Write a note for every model.',
          '  4. Write your report: %d sentences and %d words or more, with a number from the model and a mix-up.' % (REPORT_SENTS, REPORT_WORDS),
          'Then press %s. Here, press Start Assignment, then Text Entry. Paste your sheet and press Submit Assignment.' % COPY_LABEL, '',
          'Canvas settings: Submission type Online. File Uploads ON (the VR photo or video). Text Entry ON (Drafting Table). File types: not restricted. Media Recording: off.']
    return '\n'.join(L)


if __name__ == '__main__':
    a = [x for x in sys.argv[1:] if not x.startswith('--')]
    W, cards, clips = build(a[0], a[1], repo='--repo' in sys.argv)
    print('built', a[1], len(cards), 'cards,', len(clips), 'of', len(W.get('voice', {})), 'clips')
