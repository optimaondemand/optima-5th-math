#!/usr/bin/env python3
"""Keep-out and used numbers for the Master Builders layer (Dec 2026). Lists live in tools/builders/numbers/.

  python3 numbers.py keepout 15 [--tg ZIP --photos 1000018473-1000018500] [--base-rev REV] [--extra FILE]
      Builds numbers/keepout-15.json from the unit's IPs, CC and SA (PDFs), the unit's old base pages
      (at --base-rev, or the current files while they are still non-builders pages), an OCR of the TG photos
      (tesseract) and an optional hand list (the bible's keep-out section pasted into a text file).
  python3 numbers.py used 15
      Rebuilds numbers/used-15.json from every built lesson of the unit: page text, every attribute
      (titles of the 4th-grade nudges, data-*, aria-labels), the window/helper scripts, and the lesson's
      tags in ../optima-4th-math/manipulatives/data.js. (5.14.04 lost four approved numbers because the
      old scan read page text only.)
  python3 numbers.py check 15 FILE          FILE lines: "J1: 62 31 8 31*8 62+31*8" (expressions allowed)
      Reports every number (> 10, or any decimal) that is on the keep-out list, used earlier in the unit,
      or repeated across two different jobs of the new lesson.
  python3 numbers.py free 15 [--to 700]     Free whole numbers 11..to.
  python3 numbers.py suggest 15 "F+r*n" --F 11-99 --r 11-99 --n 6-9 [--show "F,r,r*n,F+r*n"] [--avoid FILE] [--max 12]
      Searches clean number sets: every shown value must be free and they must all differ.
      --avoid FILE: a check-file of numbers already planned for this lesson (kept out of the search).
  python3 numbers.py scan 15 5-15-02       Final keep-out scan of a built lesson source (every number on the page,
      in attributes and in scripts) against the keep-out list and the other lessons of the unit.
  python3 numbers.py status 15             Counts and the free 2-digit numbers.
"""
import re, sys, os, glob, json, html, subprocess, collections, itertools, zipfile, tempfile, argparse

B = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(B)); D = os.path.join(B, 'numbers')
G4 = os.path.join(os.path.dirname(R), 'optima-4th-math', 'manipulatives', 'data.js')
NUM = re.compile(r'(?<![\w.#&])(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d+|\.\d+|\d+)(?![\w])')

def norm(s):
    s = s.replace(',', '')
    if s.startswith('.'): s = '0' + s
    if '.' in s: s = s.rstrip('0').rstrip('.')
    s = s.lstrip('0') or '0'
    if s.startswith('.'): s = '0' + s
    return s
def nums(text):
    return [norm(m.group(1)) for m in NUM.finditer(text)]
def counts(v):                                  # small whole counts 0-10 are counting, not blocked
    f = float(v); return f > 10 or f != int(f)
def fmt(x):
    s = ('%.4f' % x).rstrip('0').rstrip('.'); return s

def page_text(t):
    """Every number a student or teacher can meet on a builders source/page: text, attributes, scripts."""
    t = re.sub(r'data:[^"\')]+', '', t)
    t = re.sub(r'<style.*?</style>', '', t, flags=re.S)
    t = re.sub(r'<!-- ═+.*?END OPTIMA READ-ALOUD PLAYER ═+ -->', '', t, flags=re.S)        # the shared player
    t = re.sub(r'<svg class="bd-skyline".*?</svg>|<svg class="bd-herob".*?</svg>', '', t, flags=re.S)  # header drawings
    attrs = ' '.join(re.findall(r'\s(?:title|aria-label|alt|data-[\w-]+)="([^"]*)"', t))
    scr = ' '.join(re.findall(r"(?:say|text|cap|title|label|name|intro|done|a|q|teaser|prompt|tip|alt|meta|doneMsg|doneLab|todo)\s*:\s*'((?:[^'\\]|\\.)*)'", t))
    body = re.sub(r'<script.*?</script>', ' ', t, flags=re.S)
    body = re.sub(r'\[\[(?:n|fr):([^\]~]*)~?([^\]]*)\]\]', r' \1 \2 ', body)
    body = re.sub(r'<[^>]+>', ' ', body)
    return html.unescape(body + ' ' + attrs + ' ' + scr)

def g4_tags(lid):                               # '5.14.03' -> the text of its 4th-grade tags
    if not os.path.exists(G4): return ''
    s = open(G4, encoding='utf8').read(); m = re.search(r"'%s': \[(.*?)\)\]" % re.escape(lid), s, flags=re.S)
    return m.group(1) if m else ''

def path(kind, unit): return os.path.join(D, '%s-%s.json' % (kind, unit))
def load(kind, unit):
    p = path(kind, unit); return json.load(open(p)) if os.path.exists(p) else {}
def save(kind, unit, d):
    os.makedirs(D, exist_ok=True); json.dump({k: sorted(set(v)) for k, v in sorted(d.items(), key=lambda x: float(x[0]))}, open(path(kind, unit), 'w'), indent=0)

def cmd_keepout(a):
    U = a.unit; where = collections.defaultdict(set)
    def add(text, tag):
        for v in nums(text): where[v].add(tag)
    for f in sorted(glob.glob(R + '/Independent Practice Drafts/math-lesson-5-%s-*.pdf' % U)) + glob.glob(R + '/Concept Check Drafts/CC-5-%s-*.pdf' % U) + glob.glob(R + '/Summative Assessment Drafts/math-5-%s-SA*.pdf' % U):
        add(subprocess.run(['pdftotext', '-layout', f, '-'], capture_output=True, text=True).stdout, os.path.basename(f)[:30])
    for f in sorted(glob.glob(R + '/math-lesson-5-%s-*.html' % U)):
        rel = os.path.relpath(f, R)
        t = subprocess.run(['git', '--no-optional-locks', 'show', '%s:%s' % (a.base_rev, rel)], capture_output=True, text=True, cwd=R).stdout if a.base_rev else open(f, encoding='utf8').read()
        if not a.base_rev and 'assets/builders/bd.js' in t: continue        # already a builders page: its numbers are "used", not base
        t = re.sub(r'<script.*?</script>|<style.*?</style>', '', t, flags=re.S); add(html.unescape(re.sub(r'<[^>]+>', ' ', t)), 'base')
    if a.tg:
        lo, hi = (int(x) for x in a.photos.split('-'))
        with zipfile.ZipFile(a.tg) as z, tempfile.TemporaryDirectory() as td:
            for n in z.namelist():
                m = re.search(r'(\d{10})\.\w+$', n)
                if m and lo <= int(m.group(1)) <= hi:
                    z.extract(n, td); add(subprocess.run(['tesseract', os.path.join(td, n), '-'], capture_output=True, text=True).stdout, 'TG')
    if a.extra: add(open(a.extra, encoding='utf8').read(), 'hand')
    save('keepout', U, where); print(len(where), 'keep-out values ->', path('keepout', U))

def cmd_used(a):
    U = a.unit; used = collections.defaultdict(set)
    for f in sorted(glob.glob(B + '/lesson-5-%s-*.src.html' % U)):
        lid = re.search(r'lesson-(5-\d\d-\d\d)', f).group(1)
        for v in nums(page_text(open(f, encoding='utf8').read())): used[v].add(lid)
        for v in nums(g4_tags(lid.replace('-', '.'))): used[v].add(lid + '-4th')
    save('used', U, used); print(len(used), 'used values in', len(glob.glob(B + '/lesson-5-%s-*.src.html' % U)), 'lessons ->', path('used', U))

def blocked(U, skip=None):
    k = load('keepout', U); u = load('used', U)
    if skip: u = {v: [t for t in ts if not t.startswith(skip)] for v, ts in u.items()}; u = {v: t for v, t in u.items() if t}
    return k, u

def cmd_check(a):
    k, u = blocked(a.unit, a.skip); seen = {}; bad = 0
    for line in open(a.file, encoding='utf8'):
        if ':' not in line: continue
        name, ex = line.split(':', 1)
        for e in ex.split():
            v = norm(fmt(float(eval(e))))
            if not counts(v): continue
            why = []
            if v in k: why.append('KEEP-OUT ' + ','.join(k[v][:3]))
            if v in u: why.append('USED ' + ','.join(u[v][:3]))
            if v in seen and seen[v] != name.strip(): why.append('REPEAT ' + seen[v])
            seen.setdefault(v, name.strip())
            if why: bad += 1; print('  %-6s %-8s %s' % (name.strip(), v, ' · '.join(why)))
    print('clean' if not bad else '%d problems' % bad, '(%d values checked)' % len(seen))

def free_set(U, avoid=()):
    k, u = blocked(U); return lambda x: (not counts(norm(fmt(x)))) or (norm(fmt(x)) not in k and norm(fmt(x)) not in u and norm(fmt(x)) not in avoid)

def cmd_free(a):
    ok = free_set(a.unit); print(' '.join(str(i) for i in range(11, a.to + 1) if ok(i)))

def rng(s):
    if ',' in s: return [float(x) if '.' in x else int(x) for x in s.split(',')]
    lo, hi = s.split('-'); return list(range(int(lo), int(hi) + 1))

def cmd_suggest(a):
    avoid = set()
    if a.avoid:
        for line in open(a.avoid, encoding='utf8'):
            if ':' in line: avoid.update(norm(fmt(float(eval(e)))) for e in line.split(':', 1)[1].split())
    ok = free_set(a.unit, avoid); vars_ = {k: rng(getattr(a, k)) for k in 'FrnabcN' if getattr(a, k, None)}
    show = (a.show or ','.join(list(vars_) + [a.expr])).split(','); found = 0
    for combo in itertools.product(*vars_.values()):
        env = dict(zip(vars_, combo)); vals = [eval(s, {}, env) for s in show]
        if all(ok(v) for v in vals) and len({norm(fmt(v)) for v in vals}) == len(vals):
            print('  ' + '  '.join('%s=%s' % (s, fmt(v)) for s, v in zip(show, vals))); found += 1
            if found >= a.max: break
    if not found: print('  nothing found: widen a range, allow 3-digit numbers or decimals')

def cmd_scan(a):
    U = a.unit; k, u = blocked(U, skip=a.lesson)
    t = page_text(open(os.path.join(B, 'lesson-%s.src.html' % a.lesson), encoding='utf8').read())
    c = collections.Counter(v for v in nums(t) if counts(v)); hits = 0
    for v in sorted(c, key=float):
        why = (['KEEP-OUT ' + ','.join(k[v][:2])] if v in k else []) + (['USED ' + ','.join(u[v][:2])] if v in u else [])
        if why: hits += 1; print('  %-10s x%d  %s' % (v, c[v], ' · '.join(why)))
    print(hits, 'hits (lesson ids, unit numbers, dates and museum ids are expected; anything else is a problem)')

def cmd_status(a):
    k, u = blocked(a.unit); ok = free_set(a.unit)
    print('keep-out', len(k), '· used', len(u), '· free 11-99:', ' '.join(str(i) for i in range(11, 100) if ok(i)))

ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); sp = ap.add_subparsers(dest='cmd', required=True)
p = sp.add_parser('keepout'); p.add_argument('unit'); p.add_argument('--tg'); p.add_argument('--photos', default='0-0'); p.add_argument('--base-rev'); p.add_argument('--extra')
p = sp.add_parser('used'); p.add_argument('unit')
p = sp.add_parser('check'); p.add_argument('unit'); p.add_argument('file'); p.add_argument('--skip', help='leave this lesson id out of "used" (re-checking a built lesson)')
p = sp.add_parser('free'); p.add_argument('unit'); p.add_argument('--to', type=int, default=700)
p = sp.add_parser('suggest'); p.add_argument('unit'); p.add_argument('expr'); [p.add_argument('--' + v) for v in 'FrnabcN']; p.add_argument('--show'); p.add_argument('--avoid'); p.add_argument('--max', type=int, default=12)
p = sp.add_parser('scan'); p.add_argument('unit'); p.add_argument('lesson')
p = sp.add_parser('status'); p.add_argument('unit')
a = ap.parse_args(); globals()['cmd_' + a.cmd](a)
