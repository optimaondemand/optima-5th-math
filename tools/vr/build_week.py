#!/usr/bin/env python3
"""Build one G5 math VR week with the right kit: week 17 (the pilot) stays on v1, every other week uses v2.
  python3 build_week.py 18            -> out/G5-Math-Week-18-VR.html (preview) and ../../vr-18.html (repo page)
  python3 build_week.py 18 --preview  -> preview only
Repo pages also need the engine copies in assets/vr/ and, for voiced weeks, the clips in assets/vr-<WW>/audio/ (done here).
"""
import os, shutil, subprocess, sys
KIT = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(KIT, '..', '..'))
V1 = {17}


def main():
    wk = int(sys.argv[1])
    week = os.path.join(KIT, 'weeks', str(wk), 'week.json')
    builder = 'build_vr.py' if wk in V1 else 'build_vr2.py'
    out = os.path.join(KIT, 'out', 'G5-Math-Week-%d-VR%s.html' % (wk, '-mockup' if wk in V1 else ''))
    subprocess.run([sys.executable, os.path.join(KIT, builder), week, out], check=True)
    if '--preview' in sys.argv:
        return
    subprocess.run([sys.executable, os.path.join(KIT, builder), week, os.path.join(ROOT, 'vr-%d.html' % wk), '--repo'], check=True)
    if wk not in V1:
        os.makedirs(os.path.join(ROOT, 'assets', 'vr'), exist_ok=True)
        for f in ('vr2.js', 'vr2.css'):
            shutil.copyfile(os.path.join(KIT, 'engine', f), os.path.join(ROOT, 'assets', 'vr', f))
    adir = os.path.join(KIT, 'weeks', str(wk), 'audio')
    if os.path.isdir(adir):
        dst = os.path.join(ROOT, 'assets', 'vr-%d' % wk, 'audio')
        os.makedirs(dst, exist_ok=True)
        for f in sorted(os.listdir(adir)):
            if f.endswith('.mp3'):
                shutil.copyfile(os.path.join(adir, f), os.path.join(dst, f))


if __name__ == '__main__':
    main()
