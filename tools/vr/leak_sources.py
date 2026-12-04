#!/usr/bin/env python3
"""Fill week.json "bannedNumbers" from the unit's sources (G5 math VR v2).
  python3 leak_sources.py weeks/18/week.json [more week.json ...]
Sources, from the repo root: the unit's Independent Practice, Concept Check and Summative Assessment drafts (PDF, read with
pdftotext), the unit's lesson pages (math-lesson-5-UU-*.html) and the builders sources (tools/builders/lesson-5-UU-*.src.html).
Each sentence or line with 2 or more numbers is one "problem": its numbers, space separated. check_vr2.py fails a page
sentence whose numbers are exactly one of these problems (Porter, 4 Dec 2026: numbers can repeat, but never as a duplicate
of a problem written the same way). Needs pdftotext.
"""
import glob, html, json, os, re, subprocess, sys

KIT = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(KIT, '..', '..'))
NUM = r'(?<![\w.])\d+(?:,\d{3})*(?:\.\d+)?(?:/\d+)?'


def text_of(path):
    if path.endswith('.pdf'):
        return subprocess.run(['pdftotext', '-layout', path, '-'], capture_output=True, text=True).stdout
    t = open(path, encoding='utf-8', errors='replace').read()
    t = re.sub(r'(?s)<(script|style|svg)[^>]*>.*?</\1>', ' ', t)
    t = re.sub(r'<(br|/p|/li|/div|/h\d|/tr|/td|/label|/button|/option)[^>]*>', '\n', t)
    return html.unescape(re.sub(r'<[^>]+>', ' ', t))


def problems(t):
    out = set()
    for line in re.split(r'\n+', t):
        for sent in re.split(r'(?<=[.!?])\s+', line):
            ns = [x.replace(',', '') for x in re.findall(NUM, sent)]
            ns = [x for x in ns if not re.match(r'^5\.\d\d', x)]      # lesson ids such as 5.12.04 are not problems
            if len(set(ns)) >= 2:
                out.add(' '.join(sorted(set(ns), key=lambda s: (len(s), s))))
    return out


def sources(unit):
    u = '%02d' % unit
    fs = glob.glob(os.path.join(ROOT, 'Independent Practice Drafts', 'math-lesson-5-%s-*' % u))
    fs += glob.glob(os.path.join(ROOT, 'Concept Check Drafts', 'CC-5-%s-*' % u))
    fs += glob.glob(os.path.join(ROOT, 'Summative Assessment Drafts', '*5-%s-SA*' % u))
    fs += glob.glob(os.path.join(ROOT, 'math-lesson-5-%s-*.html' % u))
    fs += glob.glob(os.path.join(ROOT, 'tools', 'builders', 'lesson-5-%s-*.src.html' % u))
    return sorted(fs)


if __name__ == '__main__':
    for wp in sys.argv[1:]:
        W = json.load(open(wp, encoding='utf-8'))
        unit = int(W['lesson'].split('.')[1])
        fs = sources(unit)
        probs = set()
        for f in fs:
            probs |= problems(text_of(f))
        W['bannedNumbers'] = sorted(probs, key=lambda s: (len(s.split()), s))
        json.dump(W, open(wp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        open(wp, 'a', encoding='utf-8').write('\n')
        kinds = {}
        for f in fs:
            k = 'IP' if 'Independent' in f else 'CC' if 'Concept' in f else 'SA' if 'Summative' in f else 'builders' if 'builders' in f else 'lesson'
            kinds[k] = kinds.get(k, 0) + 1
        print(wp, 'unit', unit, 'sources', kinds, 'problems', len(probs))
