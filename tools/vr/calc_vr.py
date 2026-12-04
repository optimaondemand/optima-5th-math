"""Answer keys for G5 math VR v2 (ported from the G4 v2 kit, same calc language), computed by code from the numbers on each card.
Shared by build_vr2.py (writes the keys into the page) and check_vr2.py (recomputes them and compares).
No answer is ever typed by hand in week.json: cards hold a `calc` expression and the mistakes as expressions or labels.

Calc language (Python syntax, safe subset): integers, + - * /, comparisons, parentheses, and these helpers:
  F(n, d)      a fraction NAME n/d (kept as written; adding two with the same denominator adds the numerators)
  S(f)         simplest form of a fraction name
  V(f)         the value of a fraction name (for comparing equal amounts)
  C(d, c)      money: d dollars and c cents, in cents
  M(m, cm)     length: m meters and cm centimeters, in centimeters
  L(l, ml)     liquid: l liters and ml milliliters, in milliliters
  H(h, m)      a duration of h hours and m minutes, in minutes
  Ta(h, m)     a.m. clock time, in minutes after midnight (12 a.m. is midnight)
  Tp(h, m)     p.m. clock time, in minutes after midnight (12 p.m. is noon)
  Rm(a, b)     the remainder when a is shared into groups of b
Formats: int, frac, money, cm, mcm, ml, dur, clock, sq (square units), units, sides, lines,
         dec (a decimal: write 2.4 as 24/10), mixed (a mixed number), deg (degrees), ftin (inches as feet and inches),
         cents (a number of cents as 85¢), hmin (minutes as 2 h 25 min), pct (a percent: 40 as 40%)
"""
import ast
from fractions import Fraction


class FN:
    """A fraction name: keeps n/d as written."""
    def __init__(self, n, d):
        if d == 0:
            raise ValueError('denominator 0')
        self.n, self.d = int(n), int(d)

    @property
    def v(self):
        return Fraction(self.n, self.d)

    def __add__(self, o):
        if isinstance(o, FN):
            if o.d != self.d:
                raise ValueError('only like denominators: %s + %s' % (self, o))
            return FN(self.n + o.n, self.d)
        return NotImplemented

    def __sub__(self, o):
        if isinstance(o, FN):
            if o.d != self.d:
                raise ValueError('only like denominators')
            return FN(self.n - o.n, self.d)
        return NotImplemented

    def __eq__(self, o):
        return isinstance(o, FN) and (self.n, self.d) == (o.n, o.d)

    def __hash__(self):
        return hash((self.n, self.d))

    def __lt__(self, o):
        return self.v < (o.v if isinstance(o, FN) else o)

    def __gt__(self, o):
        return self.v > (o.v if isinstance(o, FN) else o)

    def __str__(self):
        return '%d/%d' % (self.n, self.d)


def S(f):
    v = f.v
    return FN(v.numerator, v.denominator)


def V(f):
    return f.v


def C(d, c=0):
    return d * 100 + c


def M(m, cm=0):
    return m * 100 + cm


def L(l, ml=0):
    return l * 1000 + ml


def H(h, m=0):
    return h * 60 + m


def Ta(h, m=0):
    return (0 if h == 12 else h) * 60 + m


def Tp(h, m=0):
    return ((12 if h == 12 else h + 12) * 60 + m)


def Rm(a, b):
    return a % b


FUNCS = {'Rm': Rm, 'F': FN, 'S': S, 'V': V, 'C': C, 'M': M, 'L': L, 'H': H, 'Ta': Ta, 'Tp': Tp}
OK_NODES = (ast.Expression, ast.BinOp, ast.UnaryOp, ast.Compare, ast.Call, ast.Name, ast.Load, ast.Constant,
            ast.Add, ast.Sub, ast.Mult, ast.Div, ast.USub, ast.Lt, ast.Gt, ast.LtE, ast.GtE, ast.Eq, ast.NotEq)


def calc(expr):
    tree = ast.parse(str(expr), mode='eval')
    for n in ast.walk(tree):
        if not isinstance(n, OK_NODES):
            raise ValueError('not allowed in calc: %s in %r' % (type(n).__name__, expr))
        if isinstance(n, ast.Name) and n.id not in FUNCS:
            raise ValueError('unknown name %s in %r' % (n.id, expr))
        if isinstance(n, ast.Constant) and not isinstance(n.value, int):
            raise ValueError('only whole numbers in calc: %r' % expr)

    def ev(n):
        if isinstance(n, ast.Expression):
            return ev(n.body)
        if isinstance(n, ast.Constant):
            return Fraction(n.value)
        if isinstance(n, ast.UnaryOp):
            return -ev(n.operand)
        if isinstance(n, ast.BinOp):
            a, b = ev(n.left), ev(n.right)
            op = type(n.op)
            if op is ast.Add: return a + b
            if op is ast.Sub: return a - b
            if op is ast.Mult: return a * b
            if op is ast.Div: return Fraction(a) / Fraction(b)
        if isinstance(n, ast.Compare):
            a = ev(n.left)
            for op, r in zip(n.ops, n.comparators):
                b = ev(r)
                av = a.v if isinstance(a, FN) else a
                bv = b.v if isinstance(b, FN) else b
                t = type(op)
                ok = {ast.Lt: av < bv, ast.Gt: av > bv, ast.LtE: av <= bv, ast.GtE: av >= bv, ast.Eq: av == bv, ast.NotEq: av != bv}[t]
                if not ok:
                    return False
                a = b
            return True
        if isinstance(n, ast.Call):
            args = [ev(x) for x in n.args]
            f = FUNCS[n.func.id]
            if f in (FN,):
                return FN(int(args[0]), int(args[1]))
            if f in (S, V):
                return f(args[0])
            return Fraction(f(*[int(x) for x in args]))
        raise ValueError(expr)
    return ev(tree)


def ints_in(expr):
    """Whole numbers written in a calc expression (to check they are on the card)."""
    return [n.value for n in ast.walk(ast.parse(str(expr), mode='eval')) if isinstance(n, ast.Constant)]


def _int(v):
    v = Fraction(v)
    if v.denominator != 1:
        raise ValueError('not a whole number: %s' % v)
    return int(v)


def fmt(v, kind):
    if kind == 'frac':
        return str(v) if isinstance(v, FN) else ('%d' % v if Fraction(v).denominator == 1 else '%d/%d' % (v.numerator, v.denominator))
    if isinstance(v, FN):
        return str(v)
    if kind == 'int':
        return '{:,}'.format(_int(v))
    if kind == 'dec':
        v = Fraction(v)
        for places in (0, 1, 2, 3):
            if (v * 10 ** places).denominator == 1:
                n = int(v * 10 ** places)
                if places == 0:
                    return '{:,}'.format(n)
                sgn = '-' if n < 0 else ''
                n = abs(n)
                return '%s%d.%0*d' % (sgn, n // 10 ** places, places, n % 10 ** places)
        raise ValueError('not a short decimal: %s' % v)
    if kind == 'mixed':
        v = Fraction(v)
        w, r = divmod(v.numerator, v.denominator)
        if r == 0:
            return '%d' % w
        return ('%d %d/%d' % (w, r, v.denominator)) if w else '%d/%d' % (r, v.denominator)
    if kind == 'deg':
        return '%d°' % _int(v)
    if kind == 'pct':
        return '%s%%' % fmt(v, 'dec')
    if kind == 'cents':
        return '%d¢' % _int(v)
    if kind == 'ftin':
        n = _int(v)
        f, i = divmod(n, 12)
        if f and i: return '%d ft %d in' % (f, i)
        if f: return '%d ft' % f
        return '%d in' % i
    if kind == 'hmin':
        n = _int(v)
        h, m = divmod(n, 60)
        if h and m: return '%d h %d min' % (h, m)
        if h: return '%d h' % h
        return '%d min' % m
    if kind == 'money':
        c = _int(v)
        return '$%d.%02d' % (c // 100, c % 100)
    if kind == 'cm':
        return '{:,} cm'.format(_int(v))
    if kind == 'mcm':
        c = _int(v)
        m, r = divmod(c, 100)
        if m and r: return '%d m %d cm' % (m, r)
        if m: return '%d m' % m
        return '%d cm' % r
    if kind == 'ml':
        return '{:,} mL'.format(_int(v))
    if kind == 'dur':
        m = _int(v)
        h, r = divmod(m, 60)
        hs = '%d hour%s' % (h, '' if h == 1 else 's') if h else ''
        ms = '%d minute%s' % (r, '' if r == 1 else 's') if r else ''
        return ' '.join(x for x in (hs, ms) if x) or '0 minutes'
    if kind == 'clock':
        m = _int(v) % 1440
        h, r = divmod(m, 60)
        ap = 'a.m.' if h < 12 else 'p.m.'
        h12 = h % 12 or 12
        return '%d:%02d %s' % (h12, r, ap)
    if kind == 'sq':
        return '%d square units' % _int(v)
    if kind == 'units':
        return '%d units' % _int(v)
    if kind == 'sides':
        n = _int(v)
        return '%d side%s' % (n, '' if n == 1 else 's')
    if kind == 'corners':
        n = _int(v)
        return '%d corner%s' % (n, '' if n == 1 else 's')
    if kind == 'lines':
        n = _int(v)
        return '%d line%s' % (n, '' if n == 1 else 's')
    raise ValueError('unknown format ' + kind)


def value_key(v):
    """A comparable key: fraction names compare by name (n, d), numbers by value."""
    return ('fn', v.n, v.d) if isinstance(v, FN) else ('v', Fraction(v))


def choice_label(item, kind):
    """A mistake given as an expression is computed; anything that does not parse is a literal label."""
    if isinstance(item, (int,)):
        return fmt(Fraction(item), kind)
    s = str(item)
    if s.startswith('='):
        return s[1:]
    try:
        return fmt(calc(s), kind)
    except Exception:
        return s


def build_cards(game):
    """week.json game -> engine cards (keys computed here). Raises on any bad key."""
    t = game['type']
    kind = game.get('fmt', 'int')
    out = []
    if t in ('deck',):
        for i, c in enumerate(game['cards']):
            key = fmt(calc(c['calc']), c.get('fmt', kind))
            wrong = [choice_label(w, c.get('fmt', kind)) for w in c['wrong']]
            if len(wrong) != 3 or len(set(wrong)) != 3 or key in wrong:
                raise ValueError('deck card %d: need 3 different mistakes that are not the key (%s | %s)' % (i + 1, key, wrong))
            out.append({'id': 'c%d' % i, 'q': c['q'], 'choices': [key] + wrong, 'key': key, 'hint': c['hint'],
                        'sum': c.get('sum', c['q']).replace('@', key)})
    elif t == 'odd':
        for i, c in enumerate(game['cards']):
            vals = [calc(x['calc']) for x in c['tiles']]
            keys = [value_key(v) if not isinstance(v, FN) else ('v', v.v) for v in vals]
            if c.get('by') == 'name':
                keys = [value_key(v) for v in vals]
            counts = {k: keys.count(k) for k in keys}
            odd = [j for j, k in enumerate(keys) if counts[k] == 1]
            if len(c['tiles']) != 4 or len(odd) != 1 or len(counts) != 2:
                raise ValueError('odd card %d: need 3 tiles that match and exactly 1 odd one (values %s)' % (i + 1, [str(v) for v in vals]))
            labels = [x['t'] for x in c['tiles']]
            key = labels[odd[0]]
            out.append({'id': 'c%d' % i, 'q': c['q'], 'choices': labels, 'key': key, 'hint': c['hint'],
                        'sum': c.get('sum', 'Odd one out: @').replace('@', key)})
    elif t == 'sort':
        R = game['reasons']
        for i, c in enumerate(game['cards']):
            b = 0 if calc(c['calc']) is True else 1
            key = R['a'] if b == 0 else R['b']
            out.append({'id': 'c%d' % i, 'q': c['t'], 'bins': game['bins'], 'keyBin': b, 'reasons': [R['a'], R['b'], R['x']],
                        'keyReason': key, 'hint': c['hint'], 'sum': '%s: %s' % (c['t'], game['bins'][b])})
    elif t == 'order':
        for i, c in enumerate(game['cards']):
            vals = [calc(x['calc']) for x in c['items']]
            vv = [v.v if isinstance(v, FN) else v for v in vals]
            if len(set(vv)) != len(vv):
                raise ValueError('order card %d: two items have the same value' % (i + 1))
            lab = [x['t'] for x in c['items']]
            srt = [l for _, l in sorted(zip(vv, lab), key=lambda p: p[0], reverse=c.get('dir', game.get('dir')) == 'desc')]
            sm = (c['sumFirst'] + srt[0]) if c.get('sumFirst') else c.get('sumLead', '') + ', '.join(srt)
            out.append({'id': 'c%d' % i, 'q': c['q'], 'items': lab, 'keyOrder': srt, 'hint': c['hint'], 'sum': sm})
    elif t == 'flip':
        pairs = game['pairs']
        vals = []
        for i, p in enumerate(pairs):
            a, b = calc(p['ac']), calc(p['bc'])
            av = a.v if isinstance(a, FN) else a
            bv = b.v if isinstance(b, FN) else b
            if av != bv:
                raise ValueError('flip pair %d: %s is not %s' % (i + 1, p['a'], p['b']))
            vals.append(av)
        if len(set(vals)) != len(vals):
            raise ValueError('flip: two pairs have the same value, so a tile could match two pairs')
        if len(pairs) < 4:
            raise ValueError('flip needs 4 pairs so each Recheck card has 4 choices')
        for i, p in enumerate(pairs):
            others = [q['b'] for j, q in enumerate(pairs) if j != i]
            # 3 other faces: the ones closest in value make the best real mistakes
            near = sorted([(abs(vals[j] - vals[i]), q['b']) for j, q in enumerate(pairs) if j != i])[:3]
            ch = [p['b']] + [b for _, b in near]
            out.append({'id': 'c%d' % i, 'q': '%s %s?' % (game['matchQ'], p['a']), 'choices': ch, 'key': p['b'], 'hint': p['hint'],
                        'sum': '%s = %s' % (p['a'], p['b'])})
            del others
    else:
        raise ValueError('unknown game type ' + t)
    return out
