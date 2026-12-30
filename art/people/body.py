# Shared parts of every person: trunk, head, hands, hair, and the garments that are cut the same way.
from kit import *

ATLAS_FACE = False      # True paints eyes and mouth into the shared picture (Blender stills only); the game draws them from their own picture
MY = 1.5765               # height of the line between the lips (true human Rule-of-Thirds under nose)
LINEN, SOLE = rgb('#d8cfb8'), rgb('#8b8272')


# ---------- paint ----------
def cloth(dark, light, seed=0, grain=1.):
    """Plain woven cloth. Returns colour and small creases for points of size (x, y) in metres."""
    dark, light = np.asarray(dark), np.asarray(light)
    def f(x, y, k=.5):
        big = fbm(x * 5, y * 3.2, seed); fine = fbm(x * 55, y * 55, seed + 3, 3); thread = noise(x * 420, y * 60, seed + 5) * .5 + noise(x * 60, y * 420, seed + 6) * .5
        c = mix(dark, light, np.clip(k + (big - .5) * .55 + (fine - .5) * .25, 0, 1)[..., None]); return c * (1 + (thread - .5) * .10 * grain)[..., None]
    return f

def fold(a, n, seed):
    """Pipes of hanging cloth round the body: broad round ridges, narrow valleys. -1..1."""
    q = n * a + 1.1 * np.sin(2 * a + seed) + .7 * np.sin(3 * a + seed * 2.3); r = np.abs(np.cos(q / 2)) ** .75
    return (r * 2 - 1.15) * (.72 + .28 * np.sin(2 * a + seed * 1.7)) + .16 * np.cos(2 * q + 1 + seed)

def strands(x, y, dark, light, seed=0, n=240):
    """Hair: x across (0..1), y along (metres)."""
    s = noise(x * n, y * 2.2, seed) * .5 + noise(x * n * .37, y * 1.4, seed + 1) * .5; b = noise(x * n * .11, y * 1.1, seed + 2)
    return mix(np.asarray(dark), np.asarray(light), np.clip(s * .8 + b * .5 - .22, 0, 1)[..., None]), .0014 * s + .0022 * b


# ---------- the figure ----------
class Figure:
    def __init__(s, fem=False, broad=1., waist=1., skin='#d8a988', hair=('#15110f', '#3a2f29')):
        s.fem, s.skin, s.hair = fem, rgb(skin), (rgb(hair[0]), rgb(hair[1])); s.parts = []; s.tip = None
        y = [.98, 1.02, 1.08, 1.15, 1.23, 1.31, 1.37, 1.415, 1.445, 1.468, 1.49]
        rx = [.142, .136, .128, .138, .155, .168, .173, .160, .118, .078, .064] if not fem else [.144, .132, .116, .124, .141, .150, .153, .140, .104, .070, .056]
        rz = [.108, .102, .097, .104, .114, .117, .107, .091, .076, .066, .062] if not fem else [.106, .097, .088, .094, .104, .106, .096, .082, .069, .060, .055]
        z = [0, 0, 0, .003, .006, .003, -.004, -.009, -.011, -.010, -.008]; g = np.linspace(.96, 1.50, 220); k = np.hanning(17); k /= k.sum()
        ease = lambda q: np.convolve(np.pad(np.interp(g, y, q), 8, 'edge'), k, 'valid'); wide = 1 + (broad - 1) * smooth(1.10, 1.30, g); thin = 1 + (waist - 1) * bump(g - 1.08, .10)
        s.tab = (g, ease(rx) * wide * thin, ease(rz) * (1 + (wide - 1) * .7) * thin, ease(z)); s.broad = broad
        # face measures
        f = fem; s.C = np.array([0, 1.640, -.004]); s.F = dict(jaw=.049 if f else .054, chin=.0135 if f else .0175, cy=1.549 if f else 1.545, nose=.0085 if f else .0105, brow=.007 if f else .0095, eye=(.0152, .0072) if f else (.0142, .0060))

    def add(s, *p): s.parts += [q for q in p if q]; return p[0]

    # ----- trunk -----
    def trunk(s, a, y, off=0.):
        rx, rz, z = (np.interp(y, s.tab[0], q) for q in s.tab[1:]); c = np.cos(a); h = np.abs(turn(a))
        front = (.020 * bump(h - .50, .36) * bump(y - 1.300, .058) if s.fem else .007 * bump(h - .55, .40) * bump(y - 1.32, .06)); back = .006 * bump(np.pi - h - .55, .35) * bump(y - 1.34, .07)
        return vec(np.sin(a) * (rx + off), y, z + c * (rz + off) + front * (1 + off * 0) - back)

    def robe_top(s, paint, low=1.0, off=0., inner=LINEN, name='top', vee=True):
        K = s.neck_keys()
        def at(u, v): return s.trunk((u - .5) * TAU, mix(1.488, low, v), off)
        def pt(u, v, P):
            a, y = (u - .5) * TAU, P[..., 1]; c, H, m = paint(a, y, P); H = H + .0022 * noise(a * 3.2 + y * 9, y * 16 - a * 2, 4) * smooth(1.30, 1.08, y) + .0018 * noise(np.abs(a) * 5, y * 6, 9) * smooth(1.25, 1.40, y)
            if vee:
                q = np.interp(-y, -K[4:, 1], K[4:, 0]); lin = area(np.maximum(np.maximum(a - q, -q - a), 1.262 - y), .01) * (np.abs(a) < 1.4); c = tint(c, inner * .93, lin); q2 = np.interp(-(y - .050), -K[4:, 1], K[4:, 0]); bare = area(np.maximum(np.maximum(a - q2, -q2 - a), 1.325 - y), .006) * (np.abs(a) < 1.5); c = tint(c, s.skin * [1, .95, .93], bare); m = m * (1 - lin) * (1 - bare)
            return c, H, m
        s.add(Patch(name, at, (11, 26), (7, 14), (.95, .48), pt, w_trunk))

    @staticmethod
    def neck_keys():
        return np.array([(math.pi, 1.484), (2.4, 1.484), (1.75, 1.480), (1.18, 1.462), (.70, 1.412), (.30, 1.338), (-.12, 1.258), (-.52, 1.178), (-.92, 1.090)])

    def collar(s, name, side, off, width, paint, shift=0., full=(16, 2), lite=(8, 1), end=None):
        """A band from the back of the neck, over one shoulder, across the chest to the other side of the waist."""
        K = s.neck_keys().copy(); K = K if end is None else np.stack([np.interp(np.linspace(0, end, 9), np.linspace(0, 1, 9), K[:, i]) for i in (0, 1)], -1); K[:, 0] *= side
        def mid(v): k = curve(K, v); return s.trunk(k[..., 0], k[..., 1], off), k
        def at(u, v):
            u, v = np.broadcast_arrays(u, v); c, k = mid(v); t = unit(mid(np.clip(v + .01, 0, 1))[0] - mid(np.clip(v - .01, 0, 1))[0]); e = .01
            n = unit(np.cross(s.trunk(k[..., 0], k[..., 1] + e) - s.trunk(k[..., 0], k[..., 1] - e), s.trunk(k[..., 0] + e, k[..., 1]) - s.trunk(k[..., 0] - e, k[..., 1]))); b = unit(np.cross(n, t)) * side; x = u - .5
            up = smooth(.35, .0, v); return c + b * ((x * width + shift)[..., None]) + n * ((.004 * (1 - (2 * x) ** 2))[..., None]) + vec(0 * x, 1 + 0 * x, 0 * x) * ((.010 * up)[..., None])
        def pt(u, v, P): return paint(u, v * .62, P)
        s.add(Patch(name, at, full, lite, (width * 2.2, .62), pt, w_trunk, closed=False, middle=lambda P: vec(0 * P[..., 0], P[..., 1] - .02, 0 * P[..., 0])))

    # ----- belt and what hangs from it -----
    def belt(s, name, y0, y1, off, paint, bulge=.006):
        def at(u, v): return s.trunk((u - .5) * TAU, mix(y1, y0, v), off + bulge * np.sin(np.pi * np.clip(v, 0, 1)) ** .6)
        s.add(Patch(name, at, (3, 24), (2, 14), (.95, (y1 - y0) * 1.6), lambda u, v, P: paint(u * .9, v, P), w_trunk))

    def tails(s, name, specs, paint, out=0.):
        for i, (x0, length, drift, wide) in enumerate(specs):
            def at(u, v, x0=x0, length=length, drift=drift, wide=wide, i=i): x = u - .5; return vec(x0 + drift * v + x * wide * (1 + .5 * v), 1.045 - length * v, .122 + out * v + .105 * v ** .8 + .010 * np.sin(v * 7 + i * 2) + .006 * np.sin(x * 9 + v * 5) + .004 * i)
            def alt(u, v, x0=x0, length=length, drift=drift, wide=wide, i=i): x = u - .5; return vec(x0 + drift * 2 * v + x * wide * (1 + .5 * v), 1.052 - .165 * v ** 1.4 + .003 * i, .126 + length * .62 * v)
            s.add(Patch(f'{name}{i}', at, (8, 2), (4, 1), (wide * 1.6, length), lambda u, v, P, l=length: paint(u, v, l), only('sash'), closed=False, alt=alt, middle=lambda P: P - vec(0 * P[..., 0], 0 * P[..., 0], 1 + 0 * P[..., 0])))

    def mantle(s, name, y0, y1, r0, r1, paint, cut=None, a0=-np.pi, a1=np.pi, full=(6, 30), lite=(4, 16), arm=.45, fold_=.006, n=9, deep=.74, inner=None):
        """Cloth or plates lying over the shoulders, all round or on one side."""
        closed = a1 - a0 > 6.2
        def at(u, v):
            u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float)); a = mix(a0, a1, u); lo = y1 + (cut(a) if cut else 0); k = v ** .62; f = fold_ * np.cos(n * a + 1) * v
            return vec(np.sin(a) * (mix(r0, r1, k) + f), mix(y0, lo, v ** 1.25), -.008 + np.cos(a) * (mix(r0 * .95, r1 * deep, k) + f))
        def pt(u, v, P): return paint(mix(a0, a1, u), v, P, (1 - v) * (y0 - y1))
        def w(P, u, v): k = arm * smooth(.13, .24, np.abs(P[..., 0])); l = P[..., 0] > 0; return w17(chest=1 - k, armL=k * l, armR=k * ~l)
        s.add(Patch(name, at, full, lite, ((a1 - a0) * r1 * .8, (y0 - y1) * 1.7), pt, w, closed=closed))

    def arms(s, top=1.20):
        """Bare forearms for rolled or short sleeves."""
        k, ox = (.86, .011) if s.fem else (1., 0.)
        for e, n in ((1, 'L'), (-1, 'R')):
            s.add(sweep('bare' + n, [(e * (.190 - ox), top, 0), (e * (.193 - ox), 1.12, 0), (e * (.197 - ox), 1.03, 0), (e * (.200 - ox), .955, 0)], np.array([.040, .040, .035, .027]) * k, np.array([.042, .041, .033, .023]) * k, (6, 10), (3, 6), lambda u, v, P: (s.skin * np.ones(u.shape + (1,)), 0 * u, 0 * u), w_arm(e), SKIN, twin=None if e > 0 else 'bareL'))

    def pony(s, tie, end, w=.05, n=7, seed=0):
        """Hair gathered high and falling free."""
        y, z = tie; r = np.random.default_rng(seed + 9)
        for i in range(n):
            f = (i / (n - 1) - .5) * 2; q = w * r.uniform(.30, .42); e = end + (y - end) * (.10 * abs(f) + r.uniform(0, .16)); g = r.uniform(-.006, .006); d = .010 * (i % 2)
            s.lock(f'pony{i}', [(f * .006, y, z), (f * .018, y + .022 - .006 * abs(f), z - .050 - d), (f * .034, y - .060, z - .092 - d), (f * .046 + g, 1.52, -.176 - d), (f * .052 - g, mix(1.52, e, .5), -.180 - d), (f * .044 + g, e, -.176)], q * np.array([.08, 1, 1.1, 1.05, .9, .07]), q * np.array([.08, .7, .7, .6, .45, .05]), w_mane, (13, 6), (6, 4), seed=seed + i, tex=.8)

    # ----- skirts of the robe -----
    def skirt(s, name, paint, hem=.085, wide=(.262, .235), off=0., face=-.22, lap=.42, gap=.35, n=11, deep=.026, seed=1., full=(13, 60), lite=(8, 30), cut=None, top=1.045, closed=False, hips=1., span=None):
        """Cloth wrapped round the waist, open in front: the left edge lies over the right one."""
        tx, tz = np.interp(1.045, s.tab[0], s.tab[1]), np.interp(1.045, s.tab[0], s.tab[2]); hx = (.158 if not s.fem else .163) * hips
        def ang(u, v): return (u - .5) * TAU if closed else face + (2 * np.asarray(u) - 1) * span if span else face + np.pi + (2 * np.asarray(u) - 1) * (np.pi + lap - gap * smooth(.1, 1, v))
        def shape(u, v, down):
            a = ang(u, v); f = fold(a, n, seed) * deep * smooth(.04, .9, down) * (.55 + .45 * down); edge = 0 if closed else .009 * smooth(.55, 1, u) * smooth(0, .12, down)
            return a, f, edge
        def at(u, v):
            u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float)); low = hem if cut is None else hem + cut(ang(u, 1.), u); y = mix(top, low, v); d = (1.045 - y) / .965; a, f, e = shape(u, v, d)
            hip = smooth(0, .13, d); r1, r2 = mix(tx, hx, hip) + (wide[0] - hx) * smooth(.05, 1.15, d) * 1.05, mix(tz, hx * .78, hip) + (wide[1] - hx * .78) * smooth(.05, 1.15, d) * 1.05; c = np.cos(a)
            return vec(np.sin(a) * (r1 + off + e + f), y + .010 * f / max(deep, 1e-6) * v ** 3, c * (r2 + off + e + f) - np.where(c < 0, .03 * d, 0) * -c)
        def alt(u, v):      # the same cloth spread over folded legs
            u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float)); a = ang(u, v * .6); c, q = np.cos(a), np.sin(a); knee = bump(np.abs(q) - .80, .28) * smooth(-.5, .2, c); R = mix(tx, .40 + .09 * knee, v ** .72) + off * .6 + fold(a, n, seed) * .035 * v
            return vec(q * R, 1.039 - .185 * v ** (1.5 + 1.1 * knee) + off * .5, c * R * np.where(c > 0, .93, .62) + .05 * v)
        def pt(u, v, P):
            a = ang(u, v); d = np.clip((1.045 - P[..., 1]) / .965, 0, 1); R = np.hypot(P[..., 0], P[..., 2]); q = fold(a, n, seed); to_hem = (P[..., 1] - (hem if cut is None else hem + cut(ang(u, 1.), u)))
            side = np.full(u.shape, 9.) if closed else np.minimum(u, 1 - u) * TAU * R; side = np.minimum(u, 1 - u) * 2 * span * R if span else side; c, H, m = paint(a, d, P, R, to_hem, side)
            H = H + .0050 * noise(a * 7 + .8 * np.sin(d * 5), d * 2.0, seed * 7) * smooth(0, .4, d) + .0022 * noise(a * 19, d * 3.0, seed * 5) * smooth(0, .3, d); return c * (1 - .26 * smooth(-.1, -1.1, q) * smooth(.1, .8, d))[..., None], H, m
        s.add(Patch(name, at, full, lite, ((1.15 if not span else span * .5), top - hem), pt, w_legs, closed=closed, alt=alt)); return at

    # ----- sleeves -----
    def sleeve(s, paint, name='sleeve', end=.90, open_=(.050, .115), droop=.05, lining=None, over=0., top=1.462, full=(13, 18), lite=(8, 10), tight=1.):
        """end: height of the cuff, open_: half sizes of its mouth, droop: how far its lower corner hangs."""
        b = s.trunk(np.pi / 2, 1.36)[0] - .173
        ys = np.array([1.462, 1.445, 1.40, 1.32, 1.23, 1.145, 1.05, .97, .90]); xs = np.array([.078, .114, .158, .180, .187, .192, .197, .200, .202]) + b * np.array([.6, .8, 1, 1, .8, .5, .3, .1, 0]); rx = np.array([.020, .040, .047, .050, .049, .049, .050, .050, .049]) * tight; rz = np.array([.038, .054, .062, .062, .060, .061, .062, .064, .066]) * tight
        if s.fem: rx, rz, xs = rx * .90, rz * .88, xs - .013
        def at_(e, g=0., v0=0.):
            def at(u, v):
                u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float)); a = (u - .5) * TAU * e; w = v0 + (1 - v0) * v; y = mix(top, end, w); t = smooth(.30, 1, w) ** 1.2; q = np.interp(-y, -ys, xs), np.interp(-y, -ys, rx), np.interp(-y, -ys, rz)
                r1, r2 = mix(q[1], open_[0], t) + over - g, mix(q[2], open_[1], t) + over - g; f = .006 * np.sin(5 * a + 9 * w) * smooth(.2, .8, w) * (1 + 6 * droop) + .004 * np.sin(y * 95 + 2 * np.cos(a)) * bump(y - 1.13, .07) * (1 if tight <= 1.05 else 1.5)
                back = .5 - .5 * np.cos(a); return vec(e * (q[0] + np.sin(a * e) * (r1 + f)), y - droop * t * back ** 1.3 - .012 * t * np.cos(2 * a), np.cos(a) * (r2 + f) - (open_[1] - .062) * .55 * t)
            return at
        def pt(u, v, P):
            a = (u - .5) * TAU; c, H, m = paint(a, v, P, (1 - v) * (top - end)); H = H + .0035 * noise(a * 2.2 + v * 3, v * 26, 21) * bump(v - .58, .16) + .0035 * noise(a * 3.0, v * 4, 23) * smooth(.45, 1, v); return c, H, m
        for e, n in ((1, 'L'), (-1, 'R')):
            s.add(Patch(name + n, at_(e), full, lite, (.62, top - end + droop * .5), pt, w_arm(e), vs=lambda t: t ** 1.45, twin=None if e > 0 else name + 'L', middle=lambda P: vec(P[:, :1, 0] * 0 + P[:, :, 0].mean(1, keepdims=True), P[..., 1], P[:, :, 2].mean(1, keepdims=True))))
            if lining is not None:
                s.add(Patch(name + 'in' + n, at_(e, .010, .80), (3, 18), (2, 10), (.4, .10), lambda u, v, P: (lining * (.55 + .45 * v)[..., None], 0 * u, 0 * u), w_arm(e), twin=None if e > 0 else name + 'inL', turned=True))

    def cuff(s, name, y0, y1, r, paint, mat=WOOD, flare=.0):
        """A bracer on the forearm."""
        k = .88 if s.fem else 1.
        for e, n in ((1, 'L'), (-1, 'R')):
            def at(u, v, e=e): a = (u - .5) * TAU * e; y = mix(y1, y0, v); q = r * k * mix(1.12, .90, v) + flare * (2 * v - 1) ** 4; return vec(e * (.196 - (.011 if s.fem else 0) + (1.05 - y) * .03) + np.sin(a) * q, y, np.cos(a) * q * 1.12)
            s.add(Patch(name + n, at, (4, 12), (2, 8), (.24, (y1 - y0) * 1.4), lambda u, v, P: paint((u - .5) * TAU, v, P), w_arm(e), mat, twin=None if e > 0 else name + 'L'))

    # ----- legs -----
    def legs(s, trouser, boot, shaft=.40, puff=1., wrap=None):
        hide = lambda at: (lambda u, v: (lambda p: vec(p[..., 0] * .5, .90 + p[..., 1] * .02, p[..., 2] * .05))(at(u, v)))
        for e, n in ((1, 'L'), (-1, 'R')):
            th, sh, ft = ('thigh' + n, 'shin' + n, 'foot' + n); ys = [.92, .80, .66, .52, .46, .36, .26, .16, .09, .05]; r = np.array([.070, .074, .064, .054, .054, .056, .052, .044, .042, .043]) * np.array([1, 1, puff, puff, puff, 1, 1, 1, 1, 1])
            def w(P, u, v): y = P[..., 1]; k, a = smooth(.55, .43, y), smooth(.12, .07, y); return w17(**{th: 1 - k, sh: k * (1 - a), ft: k * a})
            def leg(u, v, e=e, lo=shaft - .03, hi=.90, g=0.): a = (u - .5) * TAU * e; y = mix(hi, lo, v); q = np.interp(-y, -np.array(ys), r) + g; return vec(e * .09 + np.sin(a) * q, y, np.cos(a) * q * 1.04 - .010 * bump(y - .33, .09))
            s.add(Patch('leg' + n, leg, (8, 12), (4, 7), (.36, .90 - shaft), lambda u, v, P: trouser((u - .5) * TAU, v, P), w, alt=hide(leg), twin=None if e > 0 else 'legL'))
            up = lambda u, v, e=e: leg(u, v, e, .035, shaft, .006 * (1 - v) ** 2 + .003)
            s.add(Patch('shaft' + n, up, (6, 12), (3, 7), (.30, shaft), lambda u, v, P: (wrap or boot)((u - .5) * TAU, v, P), w, WOOD if not wrap else CLOTH, alt=hide(up), twin=None if e > 0 else 'shaftL'))
            tab = np.array([(-.078, .002, .012), (-.074, .020, .040), (-.062, .035, .076), (-.015, .040, .098), (.045, .042, .080), (.10, .045, .058), (.15, .040, .046), (.180, .024, .036), (.193, .010, .018), (.196, .001, .004)])
            def foot(u, v, e=e): a = (u - .5) * TAU * e; k = curve(tab, v); h = k[..., 2]; return vec(e * (.09 + .012 * smooth(0, .18, k[..., 0])) + np.sin(a) * k[..., 1] * (1 + .10 * smooth(0, -1, np.cos(a))), np.maximum(.002, h * .5 + np.cos(a) * h * .5) + .022 * smooth(.125, .195, k[..., 0]) ** 1.5, k[..., 0])
            s.add(Patch('foot' + n, foot, (9, 12), (5, 7), (.24, .27), lambda u, v, P: (lambda r_: (tint(r_[0], SOLE * .7, area(P[..., 1] - .012 - .022 * smooth(.125, .195, P[..., 2]) ** 1.5, .002) * (P[..., 2] < .180)), r_[1], r_[2]))(boot((u - .5) * TAU, v, P)), only(ft), WOOD, alt=hide(foot), twin=None if e > 0 else 'footL', middle=lambda P: vec(0 * P[..., 0] + P[..., 0].mean(1, keepdims=True), .03 + 0 * P[..., 0], P[..., 2])))

    # ----- hands -----
    def hands(s):
        k, ox = (.86, -.011) if s.fem else (1., 0.); first = len(s.parts)
        def pt(u, v, P): n = fbm(P[..., 2] * 40, P[..., 1] * 40, 3); c = s.skin * (.93 + .12 * n)[..., None]; return tint(c, s.skin * [.93, .74, .68], .35 * smooth(.80, .73, P[..., 1])), 0 * u, 0 * u
        for e, n in ((1, 'L'), (-1, 'R')):
            fore, f = 'fore' + n, (float(-e), 0, 0); t = lambda q: q + n; tw = lambda q: None if e > 0 else q + 'L'
            s.add(sweep(t('palm'), [(e * .200, .985, 0), (e * .201, .94, 0), (e * .201, .885, .002), (e * .202, .845, .005), (e * .200, .800, .006), (e * .198, .787, .006)], np.array([.030, .027, .026, .036, .040, .030]) * k, np.array([.027, .022, .018, .016, .014, .006]) * k, (6, 9), (4, 6), pt, only(fore), SKIN, face=f, tex=1.2, twin=tw('palm')))
            for i, (z, L, y) in enumerate([(.031, .072, .800), (.012, .082, .797), (-.008, .076, .798), (-.026, .058, .803)]):
                z = .006 + (z - .003) * k; L *= .96; s.add(sweep(t(f'finger{i}'), [(e * .201, y + .012, z), (e * .202, y - L * .30, z * 1.03), (e * .197, y - L * .66, z * 1.02), (e * (.186 - .002 * i), y - L, z)], np.array([.0088, .0088, .0080, .0045]) * k, np.array([.0095, .0090, .0078, .0045]) * k, (5, 6), (2, 4), pt, only(fore), SKIN, face=f, twin=tw(f'finger{i}')))
            s.add(sweep(t('thumb'), [(e * .200, .880, .014 * k), (e * .194, .850, .036 * k), (e * .188, .822, .046 * k), (e * .184, .796, .046 * k)], np.array([.012, .0125, .0100, .0050]) * k, np.array([.013, .0125, .0095, .0050]) * k, (5, 6), (2, 4), pt, only(fore), SKIN, face=f, twin=tw('thumb')))

        for p in s.parts[first:]: p.at = (lambda at, e: lambda u, v: at(u, v) + np.array([e * ox, 0, 0]))(p.at, 1 if p.name.endswith('L') else -1)

    # ----- head: True Human East-Asian Xianxia Proportions (Rule of Thirds — natural cheekbones, realistic mid-face, human almond eyes, natural lips) -----
    def face_d(s, P):
        """Anatomically human Xianxia 3D head (Where Winds Meet / Phàm Nhân Tu Tiên realistic proportions — NO long alien egg!)."""
        w = 1.025 if s.fem else 1.065; q = vec(np.abs(P[..., 0]) / w, P[..., 1], P[..., 2]); m = 0 if s.fem else 1
        # Natural human cranium & cheekbones (wider & shorter vertical ratio -> human, not stretched doll!)
        d = ball(q, (0, 1.656, -.016), (.0735, .0735, .090)); d = join(d, ball(q, (0, 1.612, .016), (.0595 + .0025 * m, .0635, .0665)), .036)
        d = join(d, ball(q, (0, 1.578, .024), (.0440 + .0045 * m, .0445, .0560)), .030); d = join(d, ball(q, (0, 1.5475 - .0015 * m, .0705), (.0150 + .0035 * m, .0125, .0145)), .028)
        # Human jaw angle + malar cheekbones + subtle supraorbital brow ridge
        d = join(d, ball(q, (.0310 + .0045 * m, 1.5765 - .0015 * m, .0315), .0150 + .0018 * m), .028)
        d = join(d, ball(q, (.0355, 1.6065, .0505), .0230), .030); d = join(d, ball(q, (.0250, 1.6400, .0675), .0135 + .0025 * m), .024)
        # Gentle human orbital eye socket
        d = carve(d, ball(q, (.0305, 1.6215, .1110), .0205), .020)
        # Smooth anatomical human nose (bridge -> natural rounded tip -> tucked wings, aligned to Rule-of-Thirds)
        d = join(d, rod_d(q, (0, 1.6375, .0785), (0, 1.5970, .0915), .0036, .0050 + .0008 * m), .0120); d = join(d, ball(q, (.0062 + .0008 * m, 1.5945, .0850), .0034), .0068)
        # Natural human upper & lower lip fullness
        d = join(d, rod_d(q, (0, MY + .0036, .0810), (.0115, MY + .0018, .0755), .0038), .0080); return join(d, rod_d(q, (0, MY - .0044, .0800), (.0096, MY - .0034, .0755), .0044), .0080)

    def ray(s, a, th):
        d = vec(np.sin(th) * np.sin(a), np.cos(th), np.sin(th) * np.cos(a)); r = cast(s.face_d, s.C, d); return s.C + d * r[..., None], d

    def head(s, brow='#181412', lip='#aa665e', iris='#1c1614', beard=0., calm=.0, mark=None, shadow='#a86c60', narrow=1., stern=.5):
        """Realistic Human East-Asian Xianxia face: Rule-of-Thirds placement, deep soulful dark human eyes, natural lips & subtle 3D planes."""
        warp = lambda u: math.pi * (.40 * (2 * u - 1) + .60 * (2 * u - 1) ** 3); lip, brow, shadow = rgb(lip), rgb(brow), rgb(shadow); fem = s.fem
        # Ground iris toward realistic deep dark-espresso/obsidian human tone with only subtle character tint (no cartoon bright-blue doll eyes!)
        iris = mix(rgb('#1b1512'), rgb(iris), .32)
        ew, h, rise = (.0162, .0074, .0018) if fem else (.0164, .0062, .0016); h = h * narrow * (1 - .22 * calm); ex0, ey0 = (.0310, 1.6210) if fem else (.0318, 1.6215); bx, by0, bl = (.0120, 1.6378, .0415) if fem else (.0116, 1.6358, .0430); lw, lt, ll = (.0188, .0042, .0058) if fem else (.0205, .0034, .0048)
        def at(u, v): return s.ray(warp(u), mix(.02, 2.70, v))[0]
        def base(P):
            # Natural warm human skin with subtle anatomical planes (zero cartoon flatness, zero double-layer artifacts)
            x, y, z = np.abs(P[..., 0]), P[..., 1], P[..., 2]; front = smooth(.035, .050, z); c = s.skin * np.ones(x.shape + (1,)); rose = s.skin * [1.04, .82, .78]; deep = s.skin * [.84, .68, .62]
            mottle = fbm(P[..., 0] * 70, y * 70, 3, 2) - .5
            c = c * (1.0 + .028 * mottle)[..., None]
            c = tint(c, rose, ((.18 if fem else .08) * bump(np.hypot((x - .037) / 1.5, y - 1.6020 - .18 * (x - .037)), .0190)) * front)
            c = tint(c, deep, .16 * smooth(1.555, 1.525, y) * smooth(.075, .03, z) + .14 * smooth(.055, .072, x) * smooth(1.635, 1.550, y))
            lit = np.minimum(s.skin * 1.09, 1); c = tint(c, lit, .32 * bump(x, .0026) * smooth(1.596, 1.606, y) * smooth(1.638, 1.628, y) * front + .30 * bump(np.hypot(x, y - 1.5980), .0036) * front + .16 * bump(np.hypot((x - .034) / 1.5, y - 1.6060), .0085) * front)
            # Subtle natural human nose-tip underside & soft side-bridge contour
            c = tint(c, deep, .16 * bump(x - .0076, .0038) * smooth(1.638, 1.624, y) * smooth(1.594, 1.604, y) * front)
            c = tint(c, deep, .24 * bump(np.hypot(x / 1.9, y - 1.5905), .0028) * (z > .072))
            if beard: c = tint(c, s.hair[0] * 1.25, beard * smooth(1.5555, 1.548, y) * smooth(.0, .03, z) * bump(x, .020) + beard * area(np.abs(y - MY - .0098 + .10 * x) - .0016 * (1 - x / .024), .0008) * (x < .024) * (x > .003) * front)
            return c
        def features(c, P):
            x, y, z = np.abs(P[..., 0]), P[..., 1], P[..., 2]; front = smooth(.035, .050, z); deep = s.skin * [.82, .66, .60]
            # Subtle upper-inner brow-bone shadow (gives real human eye depth WITHOUT dark under-eye bags!)
            c = tint(c, deep, .18 * bump(np.hypot((x - .0155) / 1.1, (y - 1.6315) / 1.4), .0060) * front)
            e = (x - ex0) / ew; line_y = ey0 + rise * e + .0008 * np.clip(e, 0, 2) ** 2 - .0008 * smooth(-.55, -1., e); d = y - line_y; k = np.clip(1 - np.abs(e) ** 2.1, 0, 1); q = np.clip(1 - np.abs(e) ** 2.0, 0, 1)
            up = h * k ** .56 * (1 - .06 * e); lo = -h * .48 * q ** .70 * (1 + .22 * e); inn = area(np.maximum(d - up, lo - d), .0004) * (np.abs(e) < 1) * front
            c = tint(c, shadow, (.24 if fem else .09) * bump(np.hypot((e - .72) / .65, (d - h * .70) / (h * 1.15)), 1.) * front)
            c = tint(c, np.minimum(s.skin * 1.08, 1), (.20 if fem else .08) * bump(np.hypot((x - ex0) / .014, (y - ey0 + h * .85) / .0030), 1.) * front)
            sclera_shade = (1 - .36 * smooth(.05 * h, h, d)) * (1 - .14 * np.clip(np.abs(e) - .45, 0, 1))
            c = tint(c, rgb('#f2ece6') * sclera_shade[..., None], inn); c = tint(c, rgb('#cf857a'), inn * smooth(-.76, -1.0, e))
            ir = (.0062 if fem else .0058); cx, cy = ex0 - .0001, ey0 + .12 * h; r = np.hypot((x - cx) * 1.02, (y - cy) * .98); disc = inn * area(r - ir, .0004)
            ang = np.arctan2(y - cy, x - cx)
            fibers = .80 + .20 * (np.cos(ang * 32. + noise(x * 400, y * 400, 4) * 2.5) * .5 + .5)
            glow = np.clip(.45 - (y - cy) / ir * .58, 0, 1)
            irisCol = mix(iris * .35, np.minimum(iris * 2.1 + .04, 1), glow[..., None]) * fibers[..., None]
            c = tint(c, irisCol, disc); c = tint(c, iris * .12, inn * line(r - ir + .0006, .0006, .0004)); c = tint(c, rgb('#060404'), disc * area(r - ir * .38, .0005)); c = tint(c, iris * .16, .56 * disc * smooth(.10 * h, .90 * h, d))
            sx = P[..., 0] - np.sign(P[..., 0]) * cx; c = tint(c, rgb('#ffffff'), .82 * inn * area(np.hypot(sx + ir * .28, y - cy - ir * .26) - ir * .18, .0004))
            wing = np.clip((e - .86) / (.34 if fem else .20), 0, 1); lid = np.where(np.abs(e) < 1, up, 0.) + (.0022 if fem else .0010) * wing ** 1.15; th = (.00145 if fem else .00110) * (.55 + .85 * smooth(-1, .8, e)) * (1 - wing ** 1.45)
            lashTex = .78 + .22 * np.abs(np.sin(x * 1650.))
            lash = area(np.abs(d - lid - th * .36) - th, .0004) * (e > -1.02) * (wing < 1) * front
            c = tint(c, rgb('#181210'), lash * lashTex); c = tint(c, deep * .72, .32 * line(d - up - .0022 - .0004 * e, .00030, .0005) * (e > -.75) * (e < 1.0) * front)
            t = np.clip((x - bx) / bl, 0, 1); root = smooth(0, .28, t)
            if fem: by, bh = by0 + (.0028 + .0020 * stern) * np.sin(t * 2.25) - .0004 * t, .0018 * np.clip(.55 + t * 2.2, 0, 1) * (1 - t ** 2.4)
            else: by, bh = by0 + (.0036 + .0026 * stern) * t ** .90 - .0024 * smooth(.72, 1, t), .0027 * np.clip(.50 + t * 2.0, 0, 1) * (1 - t ** 2.4)
            hairs = .68 + .32 * noise(x * 1850 - y * 1100, y * 340, 6); c = tint(c, brow, (.48 + .48 * root) * hairs * area(np.abs(y - by) - bh, .0009) * (t > 0) * (t < 1) * front)
            q = np.clip(1 - (x / lw) ** 2, 0, 1); mid = MY + .0012 * (x / lw) ** 2 - .0004 * bump(x, .0030); top_ = mid + lt * q ** .85 * (1 + .14 * bump(x - .0042, .0024)) - .0010 * bump(x, .0022); low = mid - ll * q ** .62; mouth = area(np.maximum(y - top_, low - y), .0018) * (x < lw) * front
            lipCrease = .92 + .08 * np.sin(x * 920. + noise(x * 220, y * 220, 7) * 2.2)
            lipGrad = smooth(lw, 0., x) * .65 + .35
            # Natural muted human lip tone (not bright cartoon red dot!)
            natLip = mix(s.skin * [.90, .64, .60], lip, .55 if fem else .35)
            c = tint(c, mix(natLip * .80, natLip * 1.12, smooth(mid, low, y)[..., None]) * mix(1., .90, smooth(mid, top_, y))[..., None] * lipCrease[..., None], (.82 if fem else .58) * lipGrad * mouth); c = tint(c, natLip * .34, .82 * line(y - mid, .00036, .0006) * (x < lw * 1.02) * front)
            c = tint(c, np.minimum(natLip * 1.45 + .06, 1), (.38 if fem else .14) * mouth * bump(np.hypot(x / 2.6, y - mid + ll * .46), .0014)); c = tint(c, deep * .84, .32 * bump(np.hypot(x / 2.5, y - MY + ll + .0028), .0022) * front + .28 * bump(np.hypot(x - lw - .0008, y - MY - .0010), .0013) * front)
            if mark is not None: my = (y - 1.658) / .0068; c = tint(c, rgb(mark), .72 * area(np.abs(P[..., 0] + .0007 * np.sin(my * 3)) - .0021 * np.clip(1 - np.abs(my + .25), 0, 1) ** .8 * (my > -1.25), .0005) * (np.abs(my + .25) < .92) * front)
            return c
        def pt(u, v, P):
            c = base(P)
            if ATLAS_FACE: c = features(c, P)
            if hasattr(s, 'hairline'):     # short fine hair grows out from under the combed hair
                a, th_ = warp(u), mix(.02, 2.70, v); edge = s.hairline(a) + .050 * (noise(a * 34, th_ * 3, 8) - .35) + .02 * noise(a * 90, th_ * 4, 9); c = tint(c, s.hair[0] * 1.1, .92 * smooth(edge + .035, edge - .02, th_))
            return c, 0 * u, 0 * u
        s.face_paint = lambda X, Y: (lambda P: features(base(P), P))(vec(X, Y, .1 + 0 * X))
        s.face_info = dict(eye=[ex0, ey0], half=[ew, h, rise], mouth=[MY, lw], lip=[lt, ll], brow=[bx, by0, bl], arch=[.0004, .0033 + .0027 * stern, .0025 + .0023 * stern] if fem else [.0006, .0026 + .0022 * stern, .0018 + .0038 * stern], fem=bool(fem))
        s.add(Patch('head', at, (34, 44), (16, 20), (.36, .52), pt, only('head'), FACE, tex=2.6, calm=.75, soft=((0, 1.64, -.03), lambda P: smooth(.0, .05, P[..., 2]) * mix(.26, .60, smooth(.006, .026, np.abs(P[..., 0])))))); nk = lambda u, v, P: (s.skin * (.95 + .05 * v)[..., None], 0 * u, 0 * u)
        k = .92 if s.fem else 1.06
        def neck(u, v): a = (u - .5) * TAU; y = mix(1.588, 1.430, v); r = k * (.0395 + .015 * v ** 2.6); return vec(np.sin(a) * r, y, -.005 - .007 * v + np.cos(a) * r * 1.04)
        s.add(Patch('neck', neck, (3, 14), (2, 8), (.30, .13), nk, lambda P, u, v: (lambda h: w17(chest=1 - h, head=h))(smooth(1.47, 1.55, P[..., 1])), SKIN, calm=.9))
        for e, n in ((1, 'L'), (-1, 'R')):
            def ear(u, v, e=e): a, t = (u - .5) * TAU * e, v * np.pi; q = np.sin(t); h = -np.cos(t) * .0225; return vec(e * (.0735 + .005 * smooth(.0, -1, np.cos(a)) * q) + np.sin(a) * .0050 * q, 1.622 - h * -1 * -1 if False else 1.622 + np.cos(t) * .0225, -.004 + np.cos(a) * (.0135 + .003 * np.cos(t)) * q - .20 * np.cos(t) * .0225)
            s.add(Patch('ear' + n, ear, (6, 8), (3, 5), (.09, .07), lambda u, v, P: (s.skin * np.array([1, .92, .88]) * (.98 - .34 * bump(u - .70, .09) * np.sin(v * np.pi) - .20 * bump(u - .86, .05) * np.sin(v * np.pi))[..., None], 0 * u, 0 * u), only('head'), SKIN, twin=None if e > 0 else 'earL', tex=2., calm=.5))

    # ----- hair -----
    LINE = [(0, .80), (.16, .75), (.45, .80), (.78, .98), (1.05, 1.20), (1.30, 1.52), (1.46, 1.74), (1.60, 1.64), (1.85, 1.86), (2.3, 2.12), (3.15, 2.30)]
    def cap(s, thick=.012, flow=0., line=None, clump=15, full=(12, 32), lite=(6, 18), part=None):
        """Hair combed over the skull. thick: how far it stands off, part: angle of a parting."""
        K = np.array(line or s.LINE); g = np.linspace(0, 3.2, 200); hl = np.convolve(np.pad(np.interp(g, K[:, 0], K[:, 1]), 6, 'edge'), np.ones(13) / 13, 'valid')
        def hair(a, v, lift=1.):
            th = .03 + v * (np.interp(np.abs(turn(a)), g, hl) - .03); P, d = s.ray(a, th); back = smooth(-.2, -1, np.cos(a)); q = np.abs(np.cos((a * clump + 1.3 * np.sin(2 * a)) / 2 + flow * v)) ** .8
            off = (thick * (1 + .9 * back * bump(v - .35, .35)) * (1 - np.clip(v, 0, 1) ** 2.6) + .0008 + .0030 * (q - .5) * smooth(.05, .5, v)) * lift
            if part is not None: off = off - .006 * bump(turn(a - part), .10) * smooth(1.1, .5, th)
            return P + d * off[..., None]
        s.hairline = lambda a: np.interp(np.abs(turn(a)), g, hl)
        def at(u, v): return hair((u - .5) * TAU, np.asarray(v, float))
        def pt(u, v, P): c, H = strands(u + .004 * np.sin(v * 9), v * .2, *s.hair, seed=1, n=300); c = c * (.80 + .35 * bump(v - .45, .22))[..., None]; return c, H, 0 * u
        s.add(Patch('cap', at, full, lite, (.52, .22), pt, only('head'), HAIR, tex=1.5)); return hair

    def lock(s, name, path, wide, thick, weigh, full=(9, 7), lite=(5, 5), face=None, seed=0, twin=None, tex=1.):
        path = np.asarray(path, float)
        def pt(u, v, P): c, H = strands(u, P[..., 1], *s.hair, seed=seed, n=70); c = tint(c, c * 0 + s.tip[0], s.tip[1] * smooth(s.tip[2], s.tip[3], P[..., 1]) * (.55 + .45 * noise(u * 9, P[..., 1] * 2, seed))) if s.tip else c; return c * (.78 + .34 * bump(v - .30, .20) + .10 * v)[..., None], H, 0 * u
        s.add(sweep(name, path, wide, thick, full, lite, pt, weigh, HAIR, face=face or (lambda c: unit(vec(c[..., 0], 0 * c[..., 0], c[..., 2] + .02))), square=.9, tex=tex, twin=twin))

    def mane(s, end=1.06, top=1.66, wide=1., n=8, seed=0, out=0.):
        """Long hair down the back: a body of hair with separate locks lying on it, so its end is uneven."""
        z = lambda y: np.interp(-y, [-1.70, -1.64, -1.56, -1.47, -1.38, -1.29, -1.10, -.90, -.7], [-.086, -.098, -.103, -.115, -.140, -.152, -.158, -.160, -.160]) - out; r = np.random.default_rng(seed + 5); L = top - end
        ys = np.linspace(top, end + .16 * L, 7); s.lock('mane', [(.004 * math.sin(k * 1.7 + seed), y, z(y) + .012) for k, y in enumerate(ys)], np.array([.050, .072, .078, .078, .072, .058, .020]) * wide, [.016, .026, .028, .025, .021, .016, .004], w_mane, (11, 12), (6, 7), seed=seed)
        for i in range(n):
            f = (i / (n - 1) - .5) * 2; e = end + L * (.16 * abs(f) ** 1.5 + r.uniform(-.03, .10)); ys = np.linspace(top - .02 - .03 * abs(f), e, 8); x = f * .068 * wide; w = r.uniform(.014, .021) * wide; ph = r.uniform(0, 6)
            s.lock(f'mlock{i}', [(x * k + .007 * math.sin(ph + q * 1.25) * (q / 7) * 1.5, y, z(y) - .011 * (1 - f * f) ** .5 - .003 * (i % 2) - .010 * (q / 7) ** 2 * math.sin(ph)) for q, (y, k) in enumerate(zip(ys, [.72, .95, 1.06, 1.08, 1.05, 1.0, .95, .90]))], w * np.array([.5, .9, 1.05, 1.05, 1, .85, .55, .07]), w * np.array([.4, .5, .55, .52, .48, .4, .28, .05]), w_mane, (11, 5), (5, 3), seed=seed + i, tex=.8)

    def side_locks(s, hair, a=1.10, end=1.42, w=.008, fwd=.0, name='side', count=2):
        """Fine locks in front of each ear."""
        for i in range(count):
            for e, n in ((1, 'L'), (-1, 'R')):
                p = hair(np.array(e * (a - .22 * i)), np.array(.62)); q = hair(np.array(e * (a + .06 - .16 * i)), np.array(.93)); lo = mix(end, 1.52, .55 * i); z = .040 + .014 * i + fwd; x = .0745 - .002 * i; ww = w * (1 - .25 * i)
                path = [p, q + [e * .003, 0, .002], (e * x, 1.595, z), (e * (x - .003), mix(1.595, lo, .33), z + .009), (e * (x - .001), mix(1.595, lo, .66), z + .012 + fwd), (e * (x - .007), lo, z + .020 + fwd * 1.5)]
                weigh = lambda P, u, v: (lambda h: w17(head=h, chest=1 - h))(mix(.45, 1, smooth(1.42, 1.55, P[..., 1])))
                s.lock(f'{name}{i}{n}', path, ww * np.array([.06, .9, 1.15, 1, .7, .06]), ww * np.array([.05, .28, .34, .32, .25, .04]), weigh, (12, 5), (6, 3), seed=31 + i, face=lambda c, e=e: unit(vec(0 * c[..., 0] + e, 0 * c[..., 0], 0 * c[..., 0] + .7)), twin=None if e > 0 else f'{name}{i}L')

    def fringe(s, sweeps, part=0.):
        """Locks laid over the forehead from the parting: (side, end angle, end polar angle, half width)."""
        for i, (e, a1, th1, w) in enumerate(sweeps):
            t = np.linspace(0, 1, 6); a = part * (1 - t) + e * (.03 + (a1 - .03) * t ** .74); th = .42 + (th1 - .42) * t ** 1.12; P, d = s.ray(a, th); P = P + d * (.0125 - .0095 * t + .0050 * np.sin(np.pi * t) + .0012 * (i % 3))[:, None]
            s.lock(f'fringe{i}', P, w * np.array([.06, .8, 1.15, 1.1, .75, .06]), w * np.array([.04, .16, .20, .20, .16, .03]), only('head'), (9, 5), (4, 3), seed=50 + i, face=lambda c: unit(c - s.C))

    def wuxia_bangs(s, part=0.05, seed=0):
        """Donghua Big-4 (Shi Hao / Xiao Yan / Wang Lin) voluminous low-draping curtain bangs: covers upper forehead softly & sweeps past cheekbones."""
        strands_spec = [
            # Full forehead-covering S-curve curtain bangs (draping low to just above brows — eliminates bald high forehead!)
            (1,  .06, .34, .34, 1.18, .0165, .020), (-1, .06, .34, .34, 1.18, .0165, .020),
            (1,  .16, .52, .36, 1.32, .0180, .022), (-1, .16, .52, .36, 1.32, .0180, .022),
            (1,  .28, .72, .40, 1.48, .0175, .021), (-1, .28, .72, .40, 1.48, .0175, .021),
            # Long tapered temple & cheek-framing locks (tóc mai ôm má kiểu Thạch Hạo / Vương Lâm)
            (1,  .42, .90, .44, 1.66, .0155, .020), (-1, .42, .90, .44, 1.66, .0155, .020),
            (1,  .56, 1.06, .48, 1.76, .0130, .018), (-1, .56, 1.06, .48, 1.76, .0130, .018),
        ]
        for i, (e, a0, a1, th0, th1, w, lift) in enumerate(strands_spec):
            t = np.linspace(0, 1, 8)
            a = part * (1 - t) ** 1.35 + e * (a0 + (a1 - a0) * t ** .85 + .07 * np.sin(t * np.pi))
            th = th0 + (th1 - th0) * t ** 1.06
            P, d = s.ray(a, th)
            off = lift * (.42 + .58 * np.sin(t * np.pi) ** .65) + .005 * (1 - t)
            P = P + d * off[:, None] + vec(0 * t, -.009 * t ** 1.5, .011 * np.sin(t * np.pi))
            s.lock(f'wbang{i}', P, w * np.array([.18, .92, 1.28, 1.30, 1.12, .80, .42, .05]), w * np.array([.08, .26, .34, .34, .28, .20, .12, .03]), only('head'), (11, 5), (5, 3), seed=70 + seed + i, face=lambda c: unit(c - s.C))

    def ball_part(s, name, c, r, paint, weigh, mat=HAIR, full=(8, 12), lite=(5, 8), tex=1., tilt=0., alt=None):
        c, r = np.asarray(c, float), np.asarray(r, float)
        def at(u, v): a, b = (u - .5) * TAU, np.asarray(v, float) * np.pi; q = vec(np.sin(a) * np.sin(b) * r[0], np.cos(b) * r[1], np.cos(a) * np.sin(b) * r[2]); k, m = math.cos(tilt), math.sin(tilt); return c + vec(q[..., 0], q[..., 1] * k - q[..., 2] * m, q[..., 1] * m + q[..., 2] * k)
        s.add(Patch(name, at, full, lite, (4 * max(r[0], r[2]), 2.4 * r[1]), paint, weigh, mat, tex=tex, alt=alt, middle=lambda P: np.broadcast_to(c, P.shape)))

    def crown(s, metal, gem=None, tall=.052, c=(0, 1.762, -.038), pin=.075):
        """The small hair crown of a cultivator: a cage round the topknot, a raised front leaf, a long pin through it."""
        x, y, z = c; m = plain(metal, .22, 4, 60, 60); hd = only('head')
        def cage(u, v, P): n = fbm(P[..., 0] * 60, P[..., 1] * 60, 4); g = np.maximum(line(np.sin(u * TAU * 4), .22, .1) * (v > .2) * (v < .8), 0); return tint(metal * (.85 + .35 * n)[..., None], metal * .38, g), -.002 * g, 1 - g
        s.rod('cage', [(x, y, z), (x, y + tall * .30, z), (x, y + tall * .65, z), (x, y + tall * .85, z - .002)], [.027, .031, .027, .022], cage, hd, METAL, r2=[.026, .030, .026, .021], full=(4, 14), lite=(2, 8), tex=2.)
        s.rod('leaf', [(x, y + .004, z + .028), (x, y + tall * .55, z + .036), (x, y + tall * 1.05, z + .030), (x, y + tall * 1.45, z + .018)], [.013, .017, .011, .001], m, hd, METAL, r2=[.004, .005, .004, .001], full=(6, 8), lite=(3, 5), tex=2.)
        if gem is not None: s.ball_part('gem', (x, y + tall * .55, z + .041), (.0065, .0085, .004), plain(gem, .1), hd, METAL, (4, 8), (3, 5))
        s.rod('hairpin', [(x - pin, y + tall * .42, z - .002), (x, y + tall * .46, z - .002), (x + pin, y + tall * .50, z - .002)], [.0032, .0036, .0050], m, hd, METAL, full=(3, 6), lite=(2, 4))

    def bun(s, c, r, seed=3, name='bun'):
        def pt(u, v, P): c_, H = strands(u + v * .35, v * .1, *s.hair, seed=seed, n=60); return c_, H * 1.4, 0 * u
        s.ball_part(name, c, r, pt, only('head'))

    # ----- things made of wood, metal and stone -----
    def rod(s, name, path, r, paint, weigh, mat=WOOD, r2=None, full=(6, 8), lite=(3, 5), face=(0, 0, 1), square=1., alt=None, tex=1., twin=None, vs=None): return s.add(sweep(name, path, r, r2 or r, full, lite, paint, weigh, mat, face=face, square=square, alt=alt, tex=tex, twin=twin, vs=vs))


def plain(c, spread=.18, seed=0, sx=40, sy=8):
    """One material with uneven tone; no trim."""
    c = np.asarray(c)
    def f(u, v, P): n = fbm(P[..., 0] * sx + P[..., 2] * sx, P[..., 1] * sy + P[..., 2] * sy, seed); return c * (1 + spread * (n - .5) * 2)[..., None], .0008 * n, 0 * u
    return f

def sword(f, a, b, weigh, wood='#3d2417', metal='#b79a5a', wrap='#8c3a2a'):
    """Sheathed sword from hilt a to tip b."""
    a, b = np.asarray(a, float), np.asarray(b, float); d = unit(b - a); L = np.linalg.norm(b - a); p = lambda *q: [tuple(a + d * x) for x in q]; W, M = rgb(wood), rgb(metal)
    def sheath(u, v, P): n = fbm(u * 6, v * 40, 3); y = v * L; band = np.maximum.reduce([line(y - q, .010, .002) for q in (.03, .22, L - .30, L - .03)]); return tint(W * (.8 + .5 * n)[..., None], M, band), .002 * band, band
    f.rod('sheath', p(0, L * .33, L * .66, L), [.019, .018, .017, .011], sheath, weigh, r2=[.012, .012, .011, .008], full=(4, 8), lite=(2, 5)); f.rod('guard', p(-.026, -.014, .000, .008), [.014, .046, .046, .016], plain(M, .2), weigh, METAL, r2=[.012, .014, .014, .012], full=(3, 8), lite=(2, 6))
    def grip(u, v, P): q = np.abs(np.sin((u * 2 + v * 9) * np.pi)) * np.abs(np.sin((u * 2 - v * 9) * np.pi)); return rgb(wrap) * (.65 + .55 * smooth(0, .4, q))[..., None], .0015 * q, 0 * u
    f.rod('grip', p(-.175, -.10, -.02), [.0115, .0135, .012], grip, weigh, CLOTH, full=(3, 7), lite=(2, 5)); f.rod('pommel', p(-.205, -.192, -.170), [.006, .018, .012], plain(M, .2), weigh, METAL, r2=[.005, .013, .010], full=(3, 7), lite=(2, 5))
