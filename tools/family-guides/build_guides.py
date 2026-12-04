#!/usr/bin/env python3
"""Build G5 family guides for Units 10-15 in the style of parent-guide-unit-9.html.
Usage: python3 g5_guides.py <repo>"""
import sys, os, re

REPO = sys.argv[1]
TPL = open(os.path.join(REPO, 'parent-guide-unit-9.html'), encoding='utf-8').read()
HEAD = TPL[:TPL.index('<body>')]

def F(n, d):
    return f'<span class="frac"><span class="num">{n}</span><span class="den">{d}</span></span>'

def how(guide):
    return [
        ('🗂️', '<strong>Three tabs, in order:</strong> Warm-Up → Lesson → Show What You Know. The Lesson tab has three stops: <strong>Learn it</strong> (a short video and a guided build), <strong>Fix the mix-ups</strong>, and <strong>On your own</strong>.'),
        ('🏛️', f'<strong>A master builder guides the unit.</strong> Short <strong>builder\'s windows</strong> with {guide} open and close each lesson, with real paintings, prints and photos. The <strong>Builder\'s windows</strong> button at the top hides them if they\'re distracting, and the math stays.'),
        ('🔨', '<strong>Every task is a "job," one step at a time.</strong> Your student builds the math on a tool first, then writes it. Answer boxes check when your student presses the arrow, and a wrong answer shows a hint. <strong>💬 Crew tips</strong> give an extra nudge.'),
        ('🙋', '<strong>Ask me.</strong> A small picture of the builder sits beside the work. Tapping it opens a tip for that part of the page and a few quick questions.'),
        ('💾', '<strong>Answers save as you type,</strong> but only in that browser on that computer. Switching computers or clearing the browser loses them.'),
        ('📋', '<strong>Turning it in:</strong> at the bottom of Show What You Know, press <strong>Gather my work</strong>, then <strong>Copy</strong>, and paste it into the lesson\'s assignment in Canvas. <strong>Print or save as PDF</strong> is there too. A lesson isn\'t turned in until it\'s submitted in Canvas.'),
        ('✏️', '<strong>Practice, the Concept Check and the Unit Test</strong> are linked in the Canvas module after the lessons they go with.'),
        ('🔊', '<strong>Read aloud</strong> at the top reads the page aloud. The <strong>math tools</strong> drawer opens extra virtual manipulatives.'),
    ]

def vr_card(d):
    items = ''.join(f'<li><strong>Week {v[0]} · {v[1]}</strong> (with Lesson {v[2]}). {v[3]}</li>' for v in d['vr'])
    return f'''<section class="card">
  <div class="card-head"><span class="ico">🥽</span><h2>The VR Days</h2></div>
  <p>Once a week, the last lesson of the week has a VR activity with {d['guide_short']}. Your student picks a path: <strong>On Site in VR</strong> (build it in the headset, about 12 to 15 minutes) or, with no headset, the <strong>Drafting Table</strong> on the computer.</p>
  <ul class="mist">{items}</ul>
  <div class="two">
    <div class="box b-sky"><div class="box-label px">🥽 On Site in VR</div><p style="margin:0">In the headset, open the map named on the page ({d['map']}), build the model, and send <strong>one photo or one short video</strong> to Canvas. Look for the green <strong>Submitted</strong> tag. If the headset send doesn't work, the photo is in My Files at xr.optimaed.com.</p></div>
    <div class="box b-terra"><div class="box-label px">📐 Drafting Table</div><p style="margin:0">Build the same model on the page, finish the checklist and the short write-up, then press <strong>Copy my drafting sheet</strong> and paste it into the Canvas assignment as a <strong>Text Entry</strong>.</p></div>
  </div>
</section>
'''

def build(u):
    d = UNITS[u]
    rows = []
    for r in d['rows']:
        if r[0] == 'chk':
            rows.append(f'      <tr class="chk-row"><td class="ln">{r[1]}<span>{r[2]}</span></td><td colspan="2"><span class="ttl">{r[3]}</span> <span class="small">{r[4]}</span></td></tr>')
        else:
            lid, short, ttl, small, eg, egs = r
            rows.append(f'      <tr><td class="ln">{lid}<span>{short}</span></td><td><span class="ttl">{ttl}</span><br><span class="small">{small}</span></td><td class="hide-sm"><span class="eg">{eg}</span><div class="small">{egs}</div></td></tr>')
    chips = ''.join(f'<span class="chip">{c}</span>' for c in d['chips'])
    hw = '\n'.join(f'    <li><span class="i">{i}</span><span>{t}</span></li>' for i, t in how(d['guide']))
    facts = '\n'.join(f'    <div class="fact"><h3>{h}</h3><p>{"<br>".join(ls)}</p></div>' for h, ls in d['facts'])
    words = '\n'.join(f'    <div class="word"><b>{w}</b><span>{m}</span></div>' for w, m in d['words'])
    mist = '\n'.join(f'    <li><strong>{a}</strong> {b}</li>' for a, b in d['mist'])
    home = '\n'.join(f'    <li><strong>{a}</strong> {b}</li>' for a, b in d['home'])
    stops = '\n'.join(f'    <div class="stop{(" " + c) if c else ""}">{t}<div class="bx"></div></div>' for t, c in d['tracker'])
    head = re.sub(r'<title>.*?</title>', f'<title>Unit {u} Family Guide · 5th Grade Math · Optima Academy Online</title>', HEAD, flags=re.S)
    return f'''{head}<body>
<div class="wrap">

<header class="hero">
  <div class="brand px">Family Guide · 5th Grade Math</div>
  <h1>Unit {u}: {d['name']}</h1>
  <p class="sub">{d['sub']}</p>
  <div class="chips">{chips}</div>
  <button class="print-btn" type="button" onclick="window.print()">🖨️ Print this guide</button>
  {d['svg']}
</header>

<section class="card">
  <div class="card-head"><span class="ico">🧭</span><h2>How the Lesson Pages Work</h2></div>
  <ul class="how">
{hw}
  </ul>
</section>

<section class="card">
  <div class="card-head"><span class="ico">🗺️</span><h2>This Unit at a Glance</h2></div>
  <p>{d['glance']}</p>
  <div class="two">
    <div class="box b-terra"><div class="box-label px">The big idea</div><p style="margin:0">{d['big']}</p></div>
    <div class="box b-sky"><div class="box-label px">The story</div><p style="margin:0">{d['story']}</p></div>
  </div>
</section>

<section class="card">
  <div class="card-head"><span class="ico">📅</span><h2>Lesson by Lesson</h2></div>
  <table class="days">
    <thead><tr><th>Lesson</th><th>What we learn</th><th class="hide-sm">An example</th></tr></thead>
    <tbody>
{chr(10).join(rows)}
    </tbody>
  </table>
</section>

{vr_card(d)}
<section class="card">
  <div class="card-head"><span class="ico">📐</span><h2>How We Teach It</h2></div>
  {d['teach']}
</section>

<section class="card">
  <div class="card-head"><span class="ico">🧾</span><h2>The Numbers to Know</h2><span class="tag px">Fridge copy</span></div>
  <div class="facts">
{facts}
  </div>
</section>

<section class="card">
  <div class="card-head"><span class="ico">🔤</span><h2>Words to Know</h2></div>
  <div class="words">
{words}
  </div>
</section>

<section class="card">
  <div class="card-head"><span class="ico">⚠️</span><h2>Mix-Ups to Watch For</h2></div>
  <ul class="mist">
{mist}
  </ul>
</section>

<section class="card">
  <div class="card-head"><span class="ico">🏠</span><h2>Try It at Home</h2></div>
  <ol class="home">
{home}
  </ol>
  <p class="note">The best question to ask at home: <strong>{d['bestq']}</strong></p>
</section>

<section class="card">
  <div class="card-head"><span class="ico">📎</span><h2>Free Printables</h2></div>
  <p class="links">From Singapore Math, the publisher of our Dimensions Math curriculum:</p>
  <ul class="links">
    <li><a href="https://singapore-math.s3.us-west-2.amazonaws.com/BLMs/DM_5_LETTERHOME_{u}.pdf" target="_blank" rel="noopener">Dimensions Math letter home for Chapter {u}</a></li>
  </ul>
</section>

<section class="card">
  <div class="card-head"><span class="ico">✅</span><h2>Unit {u} Tracker</h2><span class="tag px">{d['site']}</span></div>
  <p class="small">Check off each day as your student finishes it.</p>
  <div class="tracker">
{stops}
  </div>
</section>

<p class="foot">Optima Academy Online · 5th Grade Math · Unit {u} Family Guide</p>
</div>
</body>
</html>
'''

def rule(lines):
    return '<div class="rule">' + ''.join(f'<div>{l}</div>' for l in lines) + '</div>'

SVG_ARCHES = '''<svg class="town" width="132" height="70" viewBox="0 0 132 70" aria-hidden="true">
    <rect x="0" y="62" width="132" height="8" fill="#E2C48A"/>
    <path d="M10 62 V22 Q66 6 122 22 V62 Z" fill="#E8C877"/>
    <g fill="#B8913F"><path d="M20 62 V48 a6 6 0 0 1 12 0 V62 Z"/><path d="M40 62 V48 a6 6 0 0 1 12 0 V62 Z"/><path d="M60 62 V48 a6 6 0 0 1 12 0 V62 Z"/><path d="M80 62 V48 a6 6 0 0 1 12 0 V62 Z"/><path d="M100 62 V48 a6 6 0 0 1 12 0 V62 Z"/>
    <path d="M20 40 V30 a6 6 0 0 1 12 0 V40 Z"/><path d="M40 40 V30 a6 6 0 0 1 12 0 V40 Z"/><path d="M60 40 V30 a6 6 0 0 1 12 0 V40 Z"/><path d="M80 40 V30 a6 6 0 0 1 12 0 V40 Z"/><path d="M100 40 V30 a6 6 0 0 1 12 0 V40 Z"/></g>
  </svg>'''
SVG_TOWER = '''<svg class="town" width="132" height="70" viewBox="0 0 132 70" aria-hidden="true">
    <rect x="0" y="62" width="132" height="8" fill="#E2C48A"/>
    <g transform="rotate(5 66 62)"><rect x="52" y="8" width="28" height="54" fill="#EFE3C4" stroke="#B8913F" stroke-width="1.5"/>
    <path d="M52 20 H80 M52 32 H80 M52 44 H80" stroke="#B8913F" stroke-width="1.5"/></g>
    <circle cx="112" cy="14" r="7" fill="#FFE7A8"/>
  </svg>'''
SVG_CEILING = '''<svg class="town" width="132" height="70" viewBox="0 0 132 70" aria-hidden="true">
    <path d="M6 64 V24 Q66 0 126 24 V64 Z" fill="#E8C877"/>
    <g fill="#B8913F" opacity=".75"><rect x="24" y="22" width="20" height="14"/><rect x="56" y="16" width="20" height="14"/><rect x="88" y="22" width="20" height="14"/></g>
    <path d="M6 44 H126" stroke="#8A6417" stroke-width="1.5" opacity=".6"/>
  </svg>'''
SVG_TEMPLE = '''<svg class="town" width="132" height="70" viewBox="0 0 132 70" aria-hidden="true">
    <rect x="0" y="62" width="132" height="8" fill="#E2C48A"/>
    <path d="M14 24 L66 6 L118 24 Z" fill="#E8C877"/><rect x="14" y="24" width="104" height="6" fill="#B8913F"/>
    <g fill="#EFE3C4" stroke="#B8913F" stroke-width="1"><rect x="20" y="30" width="8" height="28"/><rect x="38" y="30" width="8" height="28"/><rect x="56" y="30" width="8" height="28"/><rect x="74" y="30" width="8" height="28"/><rect x="92" y="30" width="8" height="28"/><rect x="108" y="30" width="8" height="28"/></g>
    <rect x="10" y="58" width="112" height="4" fill="#B8913F"/>
  </svg>'''
SVG_WALL = '''<svg class="town" width="132" height="70" viewBox="0 0 132 70" aria-hidden="true">
    <path d="M0 70 L0 50 L30 34 L60 44 L90 24 L132 36 L132 70 Z" fill="#C9D9B0"/>
    <path d="M0 48 L30 32 L60 42 L90 22 L132 34" stroke="#B8913F" stroke-width="6" fill="none"/>
    <rect x="82" y="8" width="18" height="18" fill="#E8C877" stroke="#B8913F" stroke-width="1.5"/>
  </svg>'''
SVG_DOME = '''<svg class="town" width="132" height="70" viewBox="0 0 132 70" aria-hidden="true">
    <rect x="0" y="62" width="132" height="8" fill="#E2C48A"/>
    <path d="M36 44 Q66 4 96 44 Z" fill="#E8C877"/><rect x="30" y="44" width="72" height="18" fill="#EFE3C4" stroke="#B8913F" stroke-width="1.5"/>
    <rect x="12" y="14" width="6" height="48" fill="#EFE3C4" stroke="#B8913F" stroke-width="1"/><path d="M11 14 L15 4 L19 14 Z" fill="#B8913F"/>
    <rect x="114" y="14" width="6" height="48" fill="#EFE3C4" stroke="#B8913F" stroke-width="1"/><path d="M113 14 L117 4 L121 14 Z" fill="#B8913F"/>
  </svg>'''

def chk_cc(lo, hi):
    return ('chk', 'Check', 'Concept check', 'Concept Check.', f'A short check on lessons {lo}–{hi} that helps the teacher catch mix-ups before the unit test.')
def chk_sa(u, what):
    return ('chk', 'Test', 'End of unit', f'Unit {u} Test.', what)

UNITS = {
10: dict(
    name='The Four Operations of Decimals', guide='Vespasian', guide_short='Vespasian', map='A City of Rome', site='The Colosseum', svg=SVG_ARCHES,
    sub='Adding, subtracting, multiplying and dividing decimals',
    chips=['8 lessons', '1 concept check', 'Unit test at the end', 'Dimensions Math 5B, Chapter 10'],
    glance='Your student already reads, compares and rounds decimals to the thousandths. This unit uses all four operations with them: <strong>adding and subtracting</strong> by lining up the places, <strong>multiplying by 0.1, 0.01 and by a decimal</strong>, and <strong>dividing</strong> a decimal by a whole number and a whole number by a decimal.',
    big='<strong>Every place meets its own kind.</strong> Line up the decimal points to add and subtract. To multiply or divide, work with whole numbers, then use place value to put the point where the size says it belongs.',
    story='This unit is <strong>The Colosseum.</strong> Your student works beside <strong>Vespasian</strong>, the Roman emperor who began the great arena in Rome about 1,950 years ago. Each lesson is one day on the build, from staking the oval to rigging the giant awning. The history is real; the measurements are practice numbers.',
    rows=[
        ('10.01', 'Adding', 'Add decimals to the thousandths.', 'Line up the points, give every number the same number of places, and trade 10 of one place for 1 of the next. Story: stake the oval.', '2.456 + 1.278 = 3.734', '6 + 8 thousandths = 14: trade 10 for 1 hundredth.'),
        ('10.02', 'Subtracting', 'Subtract decimals to the thousandths.', 'When a place runs short, break 1 from the place next door into 10. Write zeros so the top number has the places it needs. Story: square the foundation ring.', '8.1 − 2.356 = 5.744', 'Write 8.1 as 8.100 first.'),
        ('10.03', '× 0.1 and 0.01', 'Multiplying by 0.1 or 0.01.', 'Multiplying by 0.1 takes one tenth of a number, the same as dividing by 10. The digits slide right; the point stays. Story: cut the piers at the quarry.', '45 × 0.1 = 4.5', '45 × 0.01 = 0.45'),
        ('10.04', '× a decimal', 'Multiplying by a decimal.', 'Estimate first. Multiply as whole numbers, count the places after the point in both factors, and check the size against the estimate. Story: raise the first arcade.', '2.3 × 1.4 = 3.22', '23 × 14 = 322; 2 places in all.'),
        chk_cc('10.01', '10.04'),
        ('10.05', '÷ a whole number', 'Dividing a decimal by a whole number, Part 1.', 'Share one place at a time and trade each leftover down. The point in the quotient sits right above the point. Story: raise the second arcade.', '7.65 ÷ 5 = 1.53', 'Check: 1.53 × 5 = 7.65'),
        ('10.06', 'Keep dividing', 'Dividing by a whole number, Part 2.', 'When a leftover has no place to go, write a 0 and keep sharing until nothing is left. Story: vault the corridors.', '6.86 ÷ 4 = 1.715', 'Not 1.71 R2: write a 0 and keep going.'),
        ('10.07', '÷ 0.1 and 0.01', 'Dividing a whole number by 0.1 and 0.01.', 'How many tenths fit? Every digit slides left, so the answer is bigger. Story: set the top story.', '106 ÷ 0.1 = 1,060', '95 ÷ 0.01 = 9,500'),
        ('10.08', '÷ a decimal', 'Dividing a whole number by a decimal.', 'Multiply both numbers by the same 10 or 100 so the divisor becomes a whole number, then divide. Story: rig the awning and count the seats.', '178 ÷ 0.4 = 445', '= 1,780 ÷ 4'),
        chk_sa(10, 'All four operations with decimals, plus questions where your student explains where the point goes.'),
    ],
    vr=[(19, 'Two Iron Clamps', '10.01', 'Add the weights of two iron clamps: 1.106 kg and 0.217 kg.'), (20, 'A Patch of Marble', '10.04', 'Find the area of a marble patch 0.3 m by 0.5 m.'), (21, 'Bread for the Crew', '10.08', 'How many workers can 2 loaves feed at 0.25 of a loaf each?')],
    teach='<p>Your student builds every problem with place-value discs or on a decimal grid before writing it. The picture we come back to all unit is the place-value chart: ones, tenths, hundredths, thousandths.</p>' + rule(['Add and subtract: line up the points.', 'Multiply: multiply as whole numbers, then count the places in both factors.', 'Divide by a whole number: the point goes straight up.', 'Divide by a decimal: multiply both numbers by 10 or 100 first.']) + '<p style="margin-top:14px"><strong>Estimate first.</strong> Every lesson asks for a rough size before the exact answer, so a misplaced point is easy to catch.</p>',
    facts=[('Line up', ['4.6 + 2.87:', '4.60', '+ 2.87', '= 7.47']), ('Times 0.1, 0.01', ['× 0.1 = ÷ 10', '× 0.01 = ÷ 100', 'digits slide right']), ('Divide by 0.1, 0.01', ['÷ 0.1 = × 10', '÷ 0.01 = × 100', 'digits slide left']), ('Divide by a decimal', ['2.4 ÷ 0.6', '= 24 ÷ 6', '= 4'])],
    words=[('decimal point', 'the dot between the ones and the tenths'), ('placeholder zero', 'a 0 that holds an empty place, like the 0 in 4.60'), ('regroup', 'trade 10 of one place for 1 of the next, or 1 for 10'), ('product', 'the answer to a multiplication'), ('quotient', 'the answer to a division'), ('estimate', 'a rough answer used to check the size')],
    mist=[('Lining up the right-hand ends.', '4.5 + 0.236 is 4.736, not 0.281. Line up the points.'), ('Losing a place.', '12.6 − 3.85 needs 12.60 on top: 8.75.'), ('Sliding the wrong way.', '9.7 × 0.1 is 0.97, not 97. Multiplying by 0.1 makes a number smaller.'), ('Stopping at a remainder.', 'With decimals, write a 0 and keep dividing: 6.86 ÷ 4 = 1.715.'), ('Multiplying only one number.', 'In 178 ÷ 0.4, multiply both by 10: 1,780 ÷ 4.')],
    home=[('Receipt math.', 'Add two prices from a receipt, then find the change from $20.'), ('Unit price.', 'A 4-pack costs $3.96. What does one cost?'), ('Recipe scaling.', 'If a recipe needs 0.75 cup of milk, how much for half a batch?'), ('Gas or groceries.', 'At $0.89 a pound, what do 3.5 pounds of apples cost? Estimate first.')],
    bestq='"Where does the point go, and how do you know?"',
    tracker=[('10.01 Adding · oval staked', ''), ('10.02 Subtracting · ring squared', ''), ('10.03 × 0.1 and 0.01 · piers cut', ''), ('10.04 × a decimal · first arcade', ''), ('Concept Check · halfway up', 'test'), ('10.05 ÷ a whole number · second arcade', ''), ('10.06 Keep dividing · corridors', ''), ('10.07 ÷ 0.1 and 0.01 · top story', ''), ('10.08 ÷ a decimal · the awning', ''), ('Unit 10 Test · the finished Colosseum', 'boss')]),
11: dict(
    name='Geometry', guide='Galileo', guide_short='Galileo', map='Medieval Town (Sunny)', site='The Leaning Tower', svg=SVG_TOWER,
    sub='Measuring angles, angles on lines, triangles, quadrilaterals and their angles, and drawing shapes',
    chips=['8 lessons', '1 concept check', 'Unit test at the end', 'Dimensions Math 5B, Chapter 11'],
    glance='Your student measures angles with a protractor, finds unknown angles on straight lines and where lines cross, names <strong>triangles</strong> and <strong>quadrilaterals</strong>, proves that a triangle\'s angles make <strong>180°</strong> and a quadrilateral\'s make <strong>360°</strong>, and draws shapes from a plan.',
    big='<strong>Angles add up in predictable ways.</strong> On a straight line: 180°. In a triangle: 180°. All the way round a point, and in any quadrilateral: 360°.',
    story='This unit is <strong>The Leaning Tower.</strong> Your student works beside <strong>Galileo</strong>, the scientist who was born in Pisa and taught mathematics there around 1590. Each lesson is a day of measuring the stones, scaffolds and windows around the famous tower. The history is real; the measurements are practice numbers.',
    rows=[
        ('11.01', 'Measuring angles', 'Measure angles with a protractor.', 'Center hole on the vertex, one ray on 0, and read the scale that starts at that 0. Check against 90°. Name acute, right, obtuse and straight angles.', '∠ = 135°: obtuse', 'More than 90°, less than 180°.'),
        ('11.02', 'Angles and lines', 'Angles on a straight line and where lines cross.', 'Angles on a straight line make 180°. Across from each other, angles are equal.', '180° − 29° = 151°', 'The other angle on the line.'),
        ('11.03', 'Triangles', 'Classify triangles by sides and by angles.', 'Equilateral, isosceles or scalene; acute, right or obtuse. Every triangle gets both names.', 'isosceles + right', 'Two equal sides and a square corner.'),
        ('11.04', '180° in a triangle', 'The sum of the angles in a triangle.', 'Tear off the three corners: they fill a straight line. Find a missing angle by taking both known angles from 180°.', '180° − 51° − 63° = 66°', 'The third corner.'),
        chk_cc('11.01', '11.04'),
        ('11.05', 'Quadrilaterals', 'Classify quadrilaterals.', 'Check parallel sides, equal sides and square corners. A shape can belong to more than one family: every square is a rectangle.', 'square ⊂ rectangle ⊂ parallelogram', 'A family tree of shapes.'),
        ('11.06', '360° in a quadrilateral', 'Angles of quadrilaterals, Part 1.', 'The four corners go all the way round a point: 360°. Take all three known angles away.', '360° − 99° − 66° − 110° = 85°', 'The fourth corner.'),
        ('11.07', 'Shape rules', 'Angles of quadrilaterals, Part 2.', 'A diagonal splits a quadrilateral into two triangles: 2 × 180° = 360°. Use each shape\'s rule: trapezoid, parallelogram, kite.', 'parallelogram: 70° and 110°', 'Neighbor angles make 180°.'),
        ('11.08', 'Drawing', 'Drawing triangles and quadrilaterals.', 'Draw a triangle from its base and the angle at each end with a ruler and protractor, and check whether three lengths can make a triangle.', 'base 6 cm, 50° and 70°', 'Third angle: 60°.'),
        chk_sa(11, 'Measuring, naming and finding angles, plus a drawing and questions where your student explains how they know.'),
    ],
    vr=[(22, 'Three Roof Trusses', '11.03', 'Build three triangle roof trusses and give each one two names.'), (23, 'Tiles Round a Point', '11.06', 'Show why four rhombus tiles fit round one point with no gap.')],
    teach='<p>Your student measures real angles on the tower\'s stones with an on-screen protractor first, then reasons about angles they can\'t measure. Tearing off corners and drawing diagonals show <em>why</em> the angle rules work.</p>' + rule(['Straight line: 180°', 'Triangle: 180°', 'Round a point: 360°', 'Quadrilateral: 360°']),
    facts=[('Angle names', ['acute: less than 90°', 'right: 90°', 'obtuse: 90° to 180°', 'straight: 180°']), ('Triangles by sides', ['equilateral: 3 equal', 'isosceles: 2 equal', 'scalene: none equal']), ('Angle sums', ['triangle 180°', 'quadrilateral 360°', 'straight line 180°']), ('Quadrilaterals', ['trapezoid: 1 pair parallel', 'parallelogram: 2 pairs', 'rhombus: 4 equal sides', 'rectangle: 4 right angles'])],
    words=[('protractor', 'a tool for measuring angles in degrees'), ('degree (°)', 'the unit for measuring angles'), ('vertex', 'the corner point of an angle'), ('parallel', 'lines that never meet'), ('perpendicular', 'lines that meet at a right angle'), ('diagonal', 'a line joining two corners that are not next to each other')],
    mist=[('Reading the wrong scale.', 'Read the scale that starts at 0 on the ray you lined up.'), ('"Long rays, big angle."', 'The size of an angle is the opening, not the length of its rays.'), ('90 instead of 180.', 'A straight line is 180°: the other angle of 29° is 151°, not 61°.'), ('Only one known angle.', 'In a triangle, take both known angles away from 180°.'), ('A full turn, not a line.', 'A quadrilateral\'s angles make 360°, not 180°.')],
    home=[('Angle hunt.', 'Find acute, right and obtuse angles in your home: open doors, book covers, clock hands.'), ('Paper triangle.', 'Cut out a triangle, tear off the corners and line them up. What do you see?'), ('Shape families.', 'Is a square a rectangle? Is a rectangle a square? Talk it through.'), ('Clock angles.', 'What angle do the hands make at 3:00? At 6:00?')],
    bestq='"What do those angles add up to?"',
    tracker=[('11.01 Measuring angles', ''), ('11.02 Angles and lines', ''), ('11.03 Triangles', ''), ('11.04 180° in a triangle', ''), ('Concept Check', 'test'), ('11.05 Quadrilaterals', ''), ('11.06 360°', ''), ('11.07 Shape rules', ''), ('11.08 Drawing', ''), ('Unit 11 Test', 'boss')]),
12: dict(
    name='Data Analysis and Graphs', guide='Michelangelo', guide_short='Michelangelo', map='Sistine Chapel', site='The Sistine Chapel Ceiling', svg=SVG_CEILING,
    sub='Average, median, mode and range, line plots, coordinate graphs and straight-line graphs',
    chips=['5 lessons', '1 concept check', 'Unit test at the end', 'Dimensions Math 5B, Chapter 12'],
    glance='Your student finds the <strong>average</strong> as an equal share, works backward from an average, finds the median, mode and range, reads and makes <strong>line plots</strong> with fractions, plots points on a <strong>coordinate grid</strong>, and draws <strong>straight-line graphs</strong> from a table.',
    big='<strong>The average is the equal share:</strong> level everything out, or add all the values and divide by how many there are.',
    story='This unit is <strong>The Sistine Chapel Ceiling.</strong> Your student works beside <strong>Michelangelo</strong>, who painted the ceiling in Rome from 1508 to 1512. Each lesson is a day of preparing and painting: leveling the scaffold, grinding colors, and transferring drawings with a grid. The history is real; the numbers are practice numbers.',
    rows=[
        ('12.01', 'Average, Part 1', 'Average as an equal share.', 'Level stacks or jars to find the average, then find it as total ÷ number of values. The average doesn\'t have to be one of the values.', '(6 + 1 + 4 + 5) ÷ 4 = 4', 'Four towers leveled to 4.'),
        ('12.02', 'Average, Part 2', 'Total from the average; median, mode and range.', 'Total = average × number of values. A missing value is the total minus the ones you know.', 'average 5 over 4 days → total 20', 'Median: the middle of the list in order.'),
        ('12.03', 'Line plots', 'Line plots with fourths and eighths.', 'Make and read line plots: count the Xs, find the mode and range, and the total and mean of the data.', 'X X X over ' + F(3, 4), 'Three values of ' + F(3, 4) + '.'),
        chk_cc('12.01', '12.03'),
        ('12.04', 'Coordinate graphs', 'Plot and read ordered pairs.', 'The origin, the x-axis and the y-axis. Across first, then up. Find the distance between two points that share a number.', '(2, 5) ≠ (5, 2)', 'Across 2 and up 5 is a different point.'),
        ('12.05', 'Straight-line graphs', 'Graph a table as a straight line.', 'Turn a table into ordered pairs, draw the line, read values past the table, and find how much y grows for each 1 of x.', 'x 1, 2, 3 → y 4, 8, 12', 'y grows by 4 each time.'),
        chk_sa(12, 'Averages, line plots and graphs, plus questions where your student explains how they know.'),
    ],
    vr=[(24, 'Level the Pigment Towers', '12.01', 'Level four towers of pigment jars and tell the average.'), (25, 'Scaffold Posts on the Grid', '12.04', 'Stand four scaffold posts at their ordered pairs on a grid.')],
    teach='<p>Your student moves real objects to see what an average means before using the formula, and plots points by moving a pin across and then up before writing ordered pairs.</p>' + rule(['Average = total ÷ number of values', 'Total = average × number of values', 'Ordered pair (x, y): across first, then up', 'Range = greatest − least']),
    facts=[('Average', ['total ÷ how many', 'total = average × how many']), ('Middle and most', ['median: middle value in order', 'mode: the most common value']), ('Range', ['greatest − least']), ('Ordered pairs', ['(x, y)', 'across, then up', 'start at (0, 0)'])],
    words=[('average (mean)', 'the equal share: the total divided by the number of values'), ('median', 'the middle value when the values are in order'), ('mode', 'the value that appears most often'), ('range', 'the greatest value minus the least'), ('line plot', 'a number line with Xs to show data'), ('ordered pair', 'two numbers (x, y) that name a point on a grid'), ('origin', 'the point (0, 0)')],
    mist=[('Skipping a 0.', 'A value of 0 still counts when you divide for the average.'), ('"The middle number is the average."', 'The median and the average can be different.'), ('Counting marks, not Xs.', 'On a line plot, each X is one value.'), ('Up before across.', '(3, 7) means across 3, then up 7.'), ('Squares or numbers?', 'Read the axis numbers, not the grid squares, when the scale skips.')],
    home=[('Family average.', 'Find the average number of minutes everyone read this week.'), ('Sports stats.', 'Find the average points per game for a favorite player.'), ('Battleship.', 'Play a grid game using ordered pairs: across first, then up.'), ('Allowance graph.', 'Make a table of savings each week and graph it. Is it a straight line?')],
    bestq='"If we shared it out equally, how much would each get?"',
    tracker=[('12.01 Average, Part 1', ''), ('12.02 Average, Part 2', ''), ('12.03 Line plots', ''), ('Concept Check', 'test'), ('12.04 Coordinate graphs', ''), ('12.05 Straight-line graphs', ''), ('Unit 12 Test · the finished ceiling', 'boss')]),
13: dict(
    name='Ratio', guide='Ictinus', guide_short='Ictinus', map='Mount Olympus', site='The Parthenon', svg=SVG_TEMPLE,
    sub='Finding ratios, equivalent ratios, finding a quantity, comparing three quantities, and ratio word problems',
    chips=['5 lessons', '1 concept check', 'Unit test at the end', 'Dimensions Math 5B, Chapter 13'],
    glance='Your student builds <strong>ratios</strong> with blocks and writes them three ways, makes <strong>equivalent ratios</strong>, uses <strong>1 unit</strong> to find unknown quantities, works with three-part ratios, and solves ratio word problems with bar models.',
    big='<strong>A ratio compares quantities in equal groups.</strong> Multiply or divide every term by the same number and the comparison stays the same.',
    story='This unit is <strong>The Parthenon.</strong> Your student works beside <strong>Ictinus</strong>, one of the architects of the great temple in Athens, built from 447 to 432 BC. Each lesson is a day of planning and building: laying out the platform, scaling the plan, hauling marble and painting the frieze. The history is real; the numbers are practice numbers.',
    rows=[
        ('13.01', 'Finding the ratio', 'Write a ratio three ways, in the right order.', 'a : b, a to b, or a/b, in the order the words say. Part-to-part or part-to-whole. Simplify by grouping both rows into the biggest equal groups.', '8 : 12 = 2 : 3', 'Groups of 4 in each row.'),
        ('13.02', 'Equivalent ratios', 'Make equivalent ratios.', 'Copy a group, or multiply or divide both terms by the same number. Fill a ratio table and find a missing number.', '3 : 2 = 9 : 6', '× 3 on both terms.'),
        ('13.03', 'Finding a quantity', 'Use 1 unit to find a quantity.', 'Deal a known amount into the equal boxes of its row to find 1 unit, then find the other quantity and the total.', '2 : 5, 10 blocks in the 2 → 1 unit = 5', 'The other quantity: 5 × 5 = 25.'),
        chk_cc('13.01', '13.03'),
        ('13.04', 'Three quantities', 'Ratios of three quantities.', 'Read a three-part ratio in order, compare any two parts, scale all three terms, and find two quantities from one.', '2 : 3 : 5 = 4 : 6 : 10', '× 2 on all three.'),
        ('13.05', 'Word problems', 'Ratio word problems.', 'Label the rows, decide if the known number is a part or the total, find 1 unit, and check by adding back.', '20 shared 2 : 3 → 8 and 12', '5 units = 20, so 1 unit = 4.'),
        chk_sa(13, 'Ratios, equivalent ratios and word problems, plus questions where your student explains how they know.'),
    ],
    vr=[(26, 'Copies of One Cartload', '13.02', 'Build three cartloads of 3 blocks and 2 workers and show the ratio stays 3 : 2.'), (27, 'Twenty Blocks, Two Carts', '13.05', 'Share 20 marble blocks between two carts in the ratio 2 : 3.')],
    teach='<p>Your student builds ratios with marble blocks first, then draws them as bar models with equal boxes. The bar model makes "1 unit" visible, and that unit is the key to every word problem.</p>' + rule(['Ratio order follows the words.', 'Equivalent ratios: × or ÷ every term by the same number.', 'Find 1 unit, then use it.', 'If you know the total, divide by all the parts.']),
    facts=[('Three ways to write', ['3 : 2', '3 to 2', F(3, 2)]), ('Equivalent', ['3 : 2 = 6 : 4 = 9 : 6']), ('1 unit', ['known amount ÷ its boxes']), ('Total known', ['total ÷ all the parts = 1 unit'])],
    words=[('ratio', 'a comparison of two or more quantities, like 3 : 2'), ('term', 'each number in a ratio'), ('equivalent ratios', 'ratios that make the same comparison, like 3 : 2 and 6 : 4'), ('simplest form', 'a ratio whose terms can only both be divided by 1'), ('unit', 'one equal box in a bar model')],
    mist=[('The wrong order.', '"Blocks to workers" is 3 : 2, not 2 : 3.'), ('Adding instead of multiplying.', 'Adding 3 to both terms of 3 : 2 gives 6 : 5, which is not equivalent.'), ('Scaling one term.', 'Multiply every term by the same number.'), ('Dividing by all the parts too soon.', 'Only divide by all the parts when you know the total.')],
    home=[('Recipe ratios.', 'Lemonade with 1 cup of juice to 3 cups of water: how much water for 4 cups of juice?'), ('Team counts.', 'Count boys to girls, or pets to people, in a group and write the ratio.'), ('Paint mixing.', 'Mix 2 parts blue to 1 part yellow. What happens if you double both?')],
    bestq='"What is 1 unit worth?"',
    tracker=[('13.01 Finding the ratio · the platform', ''), ('13.02 Equivalent ratios · the plan', ''), ('13.03 Finding a quantity · the marble', ''), ('Concept Check', 'test'), ('13.04 Three quantities · the frieze', ''), ('13.05 Word problems · the roof', ''), ('Unit 13 Test · the finished temple', 'boss')]),
14: dict(
    name='Rate', guide='Qi Jiguang', guide_short='Qi Jiguang', map='Great Wall of China', site='The Great Wall', svg=SVG_WALL,
    sub='Finding the rate, finding a total from a rate, finding how long it takes, and rate word problems',
    chips=['4 lessons', '1 concept check', 'Unit test at the end', 'Dimensions Math 5B, Chapter 14'],
    glance='Your student lines up two different quantities on a double number line, finds the <strong>unit rate</strong>, multiplies to find a total, divides to find how long something takes, and solves stories with a rate and a fixed amount.',
    big='<strong>A rate compares two different quantities,</strong> like bricks per day. Find the amount for 1, then multiply or divide.',
    story='This unit is <strong>The Great Wall.</strong> Your student works beside <strong>Qi Jiguang</strong>, the general who rebuilt part of the wall north of Beijing from 1568. Each lesson is a day of hauling bricks, building towers and paying the carters. The history is real; the numbers are practice numbers.',
    rows=[
        ('14.01', 'Finding the rate', 'Find the unit rate.', 'Line up two quantities on a double rope line, divide both by the same number to reach 1, and say the rate with both units in the right order.', '120 bricks in 4 days → 30 bricks per day', '÷ 4 on both ropes.'),
        ('14.02', 'Rate problems, Part 1', 'Find a total from a rate.', 'Find the rate for 1, then multiply. Or jump straight there by multiplying both ropes by the same number.', '2 carts carry 6 bricks → 5 carts carry 15', '3 bricks per cart.'),
        chk_cc('14.01', '14.02'),
        ('14.03', 'Rate problems, Part 2', 'Find how long it takes.', 'Divide the total by the amount for 1, or group the total into jumps of the rate.', '72 m at 8 m per day → 9 days', '72 ÷ 8 = 9'),
        ('14.04', 'Word problems', 'Rates plus a fixed amount.', 'Multiply for the part that grows with the rate, then add the fixed amount once. Stories with two rates, and working back from a total.', '$5 fee + $3 per hour × 4 h = $17', 'The fee is added once.'),
        chk_sa(14, 'Unit rates and rate problems, plus questions where your student explains how they know.'),
    ],
    vr=[(28, 'Bricks by the Cart', '14.02', 'Two carts carry 6 bricks. How many bricks do 5 carts carry?')],
    teach='<p>Your student uses a double rope line: one rope for each quantity, with matching marks. Whatever happens to one rope happens to the other.</p>' + rule(['Unit rate: divide both quantities to reach 1.', 'Total: rate × how many.', 'How long: total ÷ rate.', 'A fixed amount is added once.']),
    facts=[('Unit rate', ['amount ÷ number of units', 'say "per"']), ('Total', ['rate × number of units']), ('How long', ['total ÷ rate']), ('Fixed + rate', ['fixed + rate × units'])],
    words=[('rate', 'a comparison of two different quantities, like 30 bricks per day'), ('unit rate', 'the amount for 1, like 3 bricks per cart'), ('per', '"for each"'), ('double number line', 'two lined-up number lines, one for each quantity')],
    mist=[('The wrong way round.', '30 bricks per day is not 30 days per brick. Say both units in order.'), ('Adding instead of multiplying.', 'If 2 carts carry 6 bricks, 4 carts carry 12, not 8.'), ('Days or meters?', 'Check which number counts days and which counts meters.'), ('Forgetting the fee.', 'A fixed fee is added once, not for every hour.')],
    home=[('Speed.', 'If a car goes 120 miles in 2 hours, how far in 1 hour?'), ('Best buy.', 'Compare two package sizes by price per ounce.'), ('Reading rate.', 'Pages per minute: how long will a 60-page book take?')],
    bestq='"How much for one?"',
    tracker=[('14.01 Finding the rate · kilns', ''), ('14.02 Rate problems, Part 1 · carts', ''), ('Concept Check', 'test'), ('14.03 Rate problems, Part 2 · battlements', ''), ('14.04 Word problems · the carter', ''), ('Unit 14 Test · the finished tower', 'boss')]),
15: dict(
    name='Percentage', guide='Sinan', guide_short='Sinan', map='Arabia (Day)', site='The Süleymaniye', svg=SVG_DOME,
    sub='The meaning of percent, percents as fractions and decimals, fractions as percents, a percent of a quantity, and word problems',
    chips=['6 lessons', '1 concept check', 'Unit test at the end', 'Dimensions Math 5B, Chapter 15'],
    glance='Your student learns that <strong>percent means "out of 100,"</strong> changes percents to fractions and decimals and back, changes fractions to percents, finds a <strong>percent of a quantity</strong>, and solves percent word problems, including discounts.',
    big='<strong>Percent means "out of 100."</strong> 41% is 41 out of 100: ' + F(41, 100) + ' or 0.41.',
    story='This unit is <strong>The Süleymaniye.</strong> Your student works beside <strong>Sinan</strong>, the great architect who built the Süleymaniye Mosque in Istanbul from 1550 to 1557. Each lesson is a day of building: the trial floor, the lead roof, the great dome and the windows. The history is real; the numbers are practice numbers.',
    rows=[
        ('15.01', 'Meaning of percent', 'Percent as a number out of 100.', 'Lay tiles on a floor of 100 and name the part as a percent.', '41 out of 100 = 41%', 'The rest: 59%.'),
        ('15.02', 'Percents as fractions', 'Write a percent as a fraction in simplest form.', 'Write it over 100, then simplify.', '88% = ' + F(88, 100) + ' = ' + F(22, 25), '÷ 4 on the top and bottom.'),
        ('15.03', 'Percents and decimals', 'Change between percents and decimals.', 'Hundredths are percents: 0.94 is 94 hundredths, 94%.', '0.94 = 94%', '3% = 0.03, not 0.3'),
        chk_cc('15.01', '15.03'),
        ('15.04', 'Fractions as percents', 'Write a fraction as a percent.', 'Find an equivalent fraction with 100 as the denominator.', F(17, 25) + ' = ' + F(68, 100) + ' = 68%', '× 4 on the top and bottom.'),
        ('15.05', 'Percent of a quantity', 'Find a percent of a quantity.', 'Find 10% or 1% first, then build the percent you need.', '60% of 530 = 318', '10% is 53; 6 × 53 = 318.'),
        ('15.06', 'Word problems', 'Percent word problems.', 'Discounts, what is left, and finding the whole from a part.', '25% off $40 → pay $30', 'The discount is $10.'),
        chk_sa(15, 'Percents, fractions, decimals and word problems, plus questions where your student explains how they know.'),
    ],
    vr=[(29, 'A Day\'s Pay', '15.01', 'A worker earns 100 akça and spends 35 on bread. What percent is spent and what percent saved?'), (30, 'Fifths of the Fountain', '15.04', '2 of 5 sections are paved. What percent is that?'), (31, 'The Whole Tile Order', '15.06', '3 crates are 25% of the order. How many crates in all?')],
    teach='<p>Your student shades a grid of 100 to see every percent before writing it as a fraction or decimal. To find a percent of a quantity, they find 10% or 1% first and build from there.</p>' + rule(['Percent: out of 100', 'Percent → fraction: over 100, then simplify', 'Percent → decimal: hundredths', '10% of a number: divide by 10']),
    facts=[('Benchmarks', ['50% = ' + F(1, 2), '25% = ' + F(1, 4), '10% = ' + F(1, 10), '1% = ' + F(1, 100)]), ('As decimals', ['50% = 0.5', '25% = 0.25', '5% = 0.05']), ('Percent of', ['10%: ÷ 10', '1%: ÷ 100']), ('Whole', ['the whole is 100%'])],
    words=[('percent (%)', 'out of 100'), ('discount', 'the amount taken off a price'), ('the whole', 'the full amount, 100%'), ('equivalent fraction', 'a fraction for the same amount, like ' + F(17, 25) + ' and ' + F(68, 100))],
    mist=[('Rows or tiles?', 'On a 100-grid, one row is 10 tiles, 10%, not 1%.'), ('Over 10, not 100.', '3% is ' + F(3, 100) + ' = 0.03, not 0.3.'), ('Adding to make 100.', 'To write ' + F(14, 25) + ' as a percent, multiply by 4; don\'t add 75.'), ('Discount or price?', 'If 25% is taken off, you pay 75%.')],
    home=[('Store sales.', 'Find a "30% off" sign. What is the sale price?'), ('Phone battery.', 'At 40%, what fraction of the battery is left?'), ('Tips.', 'Find 10% and 20% of a restaurant bill.'), ('Grid art.', 'Color a 10-by-10 grid in three colors and name each part as a percent.')],
    bestq='"Out of 100, how many is that?"',
    tracker=[('15.01 Meaning of percent · trial floor', ''), ('15.02 Percents as fractions · test panel', ''), ('15.03 Percents and decimals · lead roof', ''), ('Concept Check', 'test'), ('15.04 Fractions as percents · great dome', ''), ('15.05 Percent of a quantity · minarets', ''), ('15.06 Word problems · the windows', ''), ('Unit 15 Test · the finished mosque', 'boss')]),
}

if __name__ == '__main__':
    for u in UNITS:
        out = os.path.join(REPO, f'parent-guide-unit-{u}.html')
        open(out, 'w', encoding='utf-8').write(build(u))
        print('wrote', out)
