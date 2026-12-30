# The seven people. Each one is told apart by outline first, then by colour, then by pattern.
from body import *


# ---------- patterns: x along the band in metres, y across it 0..1; give 0..1 ----------
def p_wave(x, y, w=.045):
    """Overlapping scales of water."""
    r = 0.
    for k in range(3):
        o = (k % 2) * w / 2; q = np.mod(x + o, w) - w / 2; d = np.hypot(q, (y - k * .42 + .15) * w * 1.1)
        r = np.maximum(r, np.maximum.reduce([line(d - w * j, .0016, .001) for j in (.46, .30, .15)]) * (y > k * .42 - .15) * (y < k * .42 + .42))
    return r

ENDS = {'in2': .66, 'in1': .70, 'col2': .76}      # collars that disappear under the next layer

def edges(*bands):
    """Strongest of several bands."""
    return np.clip(np.maximum.reduce(bands), 0, 1)


# ---------- 0. the wanderer: short patched robe, wrapped legs, straw hat on the back, gourd, sword ----------
def wanderer():
    f = Figure(skin='#dcb294'); blue = cloth(rgb('#28333b'), rgb('#4d5c64'), 1); dark = rgb('#1b2329'); rust, lin, brown = cloth(rgb('#6a2c20'), rgb('#96483a'), 2), cloth(LINEN * .82, LINEN, 3), cloth(rgb('#4a3626'), rgb('#6e5439'), 4); straw = rgb('#c9a765')
    def patches(x, y, list_, c, H):
        for cx, cy, w, h, col, s in list_:
            d = np.maximum(np.abs(x - cx + .1 * (y - cy)) - w, np.abs(y - cy - .1 * (x - cx)) - h); c = tint(c, cloth(rgb(col) * .85, rgb(col), s)(x, y), area(d)); st = line(d + .006, .0012, .0008) * (np.mod((x + y) * 90, 1) < .55); c = tint(c, LINEN * .9, st); H = H + .0012 * area(d) + .001 * st
        return c, H
    def top(a, y, P): c, H = blue(a * .15, y), 0 * a; c, H = patches(a * .15, y, [(.36, 1.33, .035, .045, '#5d6a5a', 5), (-.40, 1.22, .040, .035, '#6b5238', 6)], c, H); return c, H, 0 * a
    def skirt(a, d, P, R, hem, side): c, H = blue(a * .2, P[..., 1]), 0 * a; c, H = patches(a * .2, P[..., 1], [(.20, .72, .045, .055, '#6b5238', 7), (-.42, .66, .050, .045, '#5d6a5a', 8), (.52, .60, .035, .045, '#7a4a35', 9)], c, H); b = edges(area(hem - .022), area(side - .020)); c = tint(c, dark, b); wear = smooth(.10, 0, hem + .05 * fbm(a * 6, d * 9, 3)); return tint(c, rgb('#8a7a5f'), .45 * wear), H + .001 * b, .35 * b
    def sleeve(a, v, P, end): c = blue(a * .06, P[..., 1]); b = area(end - .030); return tint(c, dark, b), .001 * b, .35 * b
    f.robe_top(top); f.skirt('under', lambda a, d, P, R, h, s: (lin(a * .2, P[..., 1]), 0 * a, 0 * a), hem=.47, wide=(.250, .220), off=-.006, seed=4., full=(6, 32), lite=(3, 18), closed=True)
    f.skirt('robe', skirt, hem=.53, wide=(.300, .262), n=11, deep=.030, gap=.75, face=-.10, full=(9, 54), lite=(5, 28), hips=1.05)
    for n, e, o, w, sh, p in (('in2', -1, .003, .030, .020, lin), ('in1', 1, .005, .030, .020, lin), ('col2', -1, .007, .040, -.012, None), ('col1', 1, .011, .040, -.012, None)): f.collar(n, e, o, w, (lambda u, y, P: (lin(u * .04, y), .001 * line(u - .5, .3, .1), 0 * u)) if p else (lambda u, y, P: (dark * (.9 + .25 * noise(u * 20, y * 90))[..., None], 0 * u, .35 + 0 * u)), sh, end=ENDS.get(n))
    f.sleeve(sleeve, end=.955, open_=(.055, .088), droop=.03, lining=LINEN * .7); f.cuff('wrapcuff', .925, 1.04, .036, lambda a, v, P: (lin(a * .04, P[..., 1]) * (.70 + .35 * np.abs(np.sin((v * 5 + a * .16) * np.pi)) ** .5)[..., None], .002 * np.abs(np.sin((v * 5 + a * .16) * np.pi)), 0 * v), CLOTH)
    f.belt('sash', 1.00, 1.105, .012, lambda x, v, P: (rust(x, P[..., 1]) * (.82 + .25 * noise(x * 8, v * 7, 2))[..., None], .004 * noise(x * 7, v * 6, 2), 0 * v)); f.belt('cord', 1.040, 1.056, .021, lambda x, v, P: (rgb('#c8b48a') * (.7 + .4 * np.abs(np.sin((x * 60 + v) * np.pi)))[..., None], .002 * np.abs(np.sin((x * 60 + v) * np.pi)), 0 * v), .004)
    f.tails('tail', [(.030, .40, -.02, .040), (.062, .31, .03, .036)], lambda u, v, L: (rust(u * .04, v * L) * (.85 + .2 * u)[..., None], .002 * noise(u * 5, v * 3), 0 * v)); f.rod('knot', [(.030, 1.05, .126), (.046, 1.055, .134), (.064, 1.05, .126)], [.010, .024, .010], lambda u, v, P: (rust(u * .1, v * .1), .002 * noise(u * 9, v * 4), 0 * v), only('hips'), CLOTH, full=(4, 8), lite=(2, 5))
    f.legs(lambda a, v, P: (brown(a * .06, P[..., 1]), .004 * noise(a * 3, P[..., 1] * 18, 2), 0 * v), lambda a, v, P: (rgb('#33271d') * (.8 + .5 * fbm(P[..., 2] * 40, P[..., 1] * 40))[..., None], 0 * v, 0 * v), shaft=.44, puff=1.25, wrap=lambda a, v, P: (lambda q: (lin(a * .05, P[..., 1]) * (.80 + .14 * q)[..., None] * [.95, .92, .86], .0009 * q, 0 * v))(.5 + .5 * np.cos(2 * np.pi * (P[..., 1] * 13 - a * .16))))
    f.hands(); hair = f.cap(thick=.013); f.head(stern=.45); f.mane(end=1.20, wide=1.05, n=8, seed=4); f.side_locks(hair, end=1.42, w=.009); f.fringe([(1, 1.14, 1.55, .010), (-1, 1.16, 1.58, .010), (1, .80, 1.18, .007), (-1, .80, 1.14, .007)], part=.10); f.bun((0, 1.775, -.030), (.030, .036, .030)); band = plain(rgb('#8c3a2a'), .15)
    f.rod('band', [(0, 1.742, -.028), (0, 1.752, -.029), (0, 1.762, -.030)], [.024, .029, .024], band, only('head'), CLOTH, full=(2, 10), lite=(1, 6)); f.rod('pin', [(-.074, 1.768, -.030), (0, 1.776, -.030), (.074, 1.784, -.030)], [.0035, .0042, .0030], plain(rgb('#6b4a2c')), only('head'), full=(2, 5), lite=(1, 4))
    for i, (x, e) in enumerate([(-.012, 1.50), (.014, 1.47)]): f.lock(f'bandtail{i}', [(x, 1.755, -.055), (x * 2, 1.70, -.110), (x * 2.4, 1.60, -.118), (x * 3, e, -.125)], [.006, .009, .010, .010], [.0016] * 4, w_mane, (6, 5), (3, 4)); f.parts[-1].paint = band; f.parts[-1].mat = CLOTH
    # scarf: two loose turns, the lower one hanging in a point at the front
    for k, (R, y0, drop, tall, thick, seed) in enumerate(((.094, 1.452, .075, .034, .011, 1), (.076, 1.484, .030, .027, .012, 4))):
        def scarf(u, v, R=R, y0=y0, drop=drop, tall=tall, thick=thick, seed=seed):
            a = (u - .5) * TAU; b = v * TAU; c = np.cos(a); front = np.clip(c, 0, 1) ** 2.2; h = tall * (1 + .55 * front); g = thick * (1 + .35 * np.sin(5 * a + seed)); lean = .55 * front
            rr = R + np.cos(b) * g - np.sin(b) * h * -.30 * -1 * (1 - front * .4) * -1; return vec(np.sin(a) * (rr + .010 * np.abs(np.sin(a))), y0 + np.sin(b) * h - drop * front + .010 * np.sin(2 * a + seed), -.010 + c * rr * 1.02 + lean * .03)
        def spt(u, v, P, seed=seed): q = noise(u * 7 + v * 2.5, v * 9, seed) * .6 + noise(u * 16 + v * 5, v * 15, seed + 1) * .4; return rust(u * .5, v * .13) * (.66 + .50 * q)[..., None], .008 * q, 0 * v
        f.add(Patch(f'scarf{k}', scarf, (7, 18), (5, 10), (.55, .18), spt, lambda P, u, v: w17(chest=np.ones(P.shape[:-1])), middle=lambda P: np.broadcast_to(P[:-1].mean(0, keepdims=True), P.shape)))
    for i, (x, e, w_) in enumerate(((.105, .92, .050), (.070, 1.06, .042))):
        path = [(x * .5, 1.470, -.085), (x * .9, 1.445, -.150), (x * 1.2, 1.36, -.205 - .012 * i), (x * 1.5, mix(1.36, e, .5), -.225 - .010 * i), (x * 1.55, e, -.235 - .010 * i)]
        f.add(sweep(f'scarfend{i}', path, [w_ * .4, w_ * .6, w_ * .8, w_, w_ * 1.05], [.006, .006, .004, .003, .002], (10, 6), (6, 4), lambda u, v, P: (lambda k, fr: (tint(rust(u * .2, P[..., 1]) * (.70 + .42 * k)[..., None], rgb('#2a1512'), fr), .005 * k, 0 * v))(noise(u * 9, v * 5, 3), area(1 - v - .03, .008) + line(v - .90, .010, .004)), w_mane, face=(0, .1, -1)))
    sword(f, (-.215, 1.60, -.165), (.170, .80, -.190), only('chest'))
    # hat hanging on the back
    n = unit(np.array([0., .22, -1.])); e1 = np.array([1., 0, 0]); e2 = np.cross(n, e1); c0 = np.array([.0, 1.255, -.172])
    def hat(u, v, g=0.): a = (u - .5) * TAU; r = .215 * v; h = .105 * (1 - v ** .92) - g; return c0 + e1 * (np.sin(a) * r)[..., None] + e2 * (np.cos(a) * r)[..., None] + n * h[..., None]
    def weave(u, v, P): r = v * .215; q = np.abs(np.sin(r * 260)); s_ = np.abs(np.sin(u * TAU * 24 + np.floor(r * 83) * 1.57)); k = fbm(u * 30, r * 60, 5); rim = area(.208 - r, .002); return tint(straw * (.62 + .28 * q + .16 * s_ + .25 * (k - .5))[..., None], rgb('#7b5b32'), rim), .0016 * q * s_, 0 * v
    f.add(Patch('hat', hat, (7, 26), (4, 14), (.46, .24), weave, only('chest'), WOOD, middle=lambda P: np.broadcast_to(c0 - n * .3, P.shape)))
    f.add(Patch('hatin', lambda u, v: hat(u, v, .006), (2, 26), (1, 14), (.3, .12), lambda u, v, P: (straw * .45 * np.ones(u.shape + (1,)), 0 * u, 0 * u), only('chest'), WOOD, middle=lambda P: np.broadcast_to(c0 - n * .3, P.shape), turned=True))
    # gourd at the hip
    g = plain(rgb('#a8702f'), .25, 3, 20, 20); hide = lambda u, v: vec(0 * u, .95 + 0 * u, 0 * u)
    f.ball_part('gourd1', (-.178, .930, .070), (.040, .043, .040), g, only('hips'), WOOD, (7, 10), (4, 7), alt=hide); f.ball_part('gourd2', (-.176, .990, .070), (.025, .027, .025), g, only('hips'), WOOD, (6, 9), (3, 6), alt=hide); f.rod('gcork', [(-.175, 1.010, .070), (-.175, 1.020, .070), (-.175, 1.032, .070)], [.008, .010, .007], plain(rgb('#5a3b20')), only('hips'), full=(2, 6), lite=(1, 4), alt=hide)
    f.rod('gcord', [(-.150, 1.055, .072), (-.182, 1.02, .078), (-.182, .966, .097), (-.196, .90, .085)], [.003] * 4, plain(rgb('#8c3a2a')), only('hips'), CLOTH, full=(4, 4), lite=(2, 3), alt=hide)
    return f


# ---------- 2. water: long pale robe, very wide sleeves, floating ribbon, long hair ----------
def water(male=False):
    f = Figure(fem=not male, skin='#f0d3c0', hair=('#141315', '#3b3638')); f.tip = (rgb('#4f8f9c'), .85, 1.18, .82); W, S, D = rgb('#e6eeec'), rgb('#94b9bc'), rgb('#2a5f6b'); silver = rgb('#c9d3da'); wh, sea = cloth(W * .90, W, 1), cloth(D * .85, D * 1.15, 2)
    def dip(k, x, y, s=0): c = mix(cloth(S * .92, S * 1.04, s)(x, y), wh(x, y), np.clip(k, 0, 1)[..., None]); return c
    def top(a, y, P): return dip(smooth(1.10, 1.45, y), a * .14, y), 0 * a, 0 * a
    def skirt(a, d, P, R, hem, side):
        x = a * .24; k = smooth(.0, .75, d + .10 * np.sin(a * 3 + 1) + .12 * (fbm(a * 2.5, d * 3, 4) - .5)); c = mix(wh(x, d), cloth(S, D, 5)(x, d), (k * .85)[..., None]); band = area(np.abs(hem - .060) - .045, .001); p = p_wave(x, (hem - .015) / .09) * band; e = edges(area(hem - .012), line(hem - .108, .0022), area(side - .012)); c = tint(c, W, .85 * p); return tint(c, silver, e), .0012 * edges(p, e), edges(p, e)
    def sleeve(a, v, P, end): x = a * .10; k = smooth(.35, 1, v); c = mix(wh(x, P[..., 1]), cloth(S, D * 1.1, 6)(x, P[..., 1]), (k * .55)[..., None]); e = edges(area(end - .010), line(end - .062, .002)); p = p_wave(x, (end - .012) / .05) * area(np.abs(end - .036) - .024); return tint(tint(c, W, .8 * p), silver, e), .001 * e, edges(e, p)
    f.robe_top(top, inner=W); f.skirt('under', lambda a, d, P, R, h, s: (wh(a * .2, P[..., 1]), 0 * a, 0 * a), hem=.060, wide=(.262, .235), off=-.012, seed=4., full=(8, 40), lite=(4, 22), closed=True)
    f.skirt('robe', skirt, hem=.085, wide=(.315, .285), n=12, deep=.036, seed=2.2, gap=.70, full=(13, 62), lite=(8, 36))
    for n, e, o, w, sh, c in (('in2', -1, .003, .028, .020, W), ('in1', 1, .005, .028, .020, W), ('col2', -1, .007, .040, -.012, D), ('col1', 1, .011, .040, -.012, D)): f.collar(n, e, o, w, lambda u, y, P, c=c: (tint(cloth(c * .92, c, 7)(u * .04, y), silver, line(u - .92, .05, .02) * (c is D)), 0 * u, line(u - .92, .05, .02) * (c is D)), sh, end=ENDS.get(n))
    f.sleeve(sleeve, end=.865, open_=(.050, .205), droop=.26, lining=D * .8, full=(13, 20), lite=(8, 11)); f.hands(); hair = f.cap(thick=.014, part=0.); f.head(iris='#2c3a42', shadow='#c98a86', stern=.1, mark='#5f9fb0'); f.mane(end=.80, wide=1.12, n=9, seed=2); f.side_locks(hair, end=1.27, w=.009); f.fringe([(1, 1.20, 1.62, .011), (-1, 1.20, 1.62, .011), (1, .95, 1.36, .010), (-1, .95, 1.36, .010), (1, .55, 1.02, .007), (-1, .55, 1.02, .007)])
    f.belt('sash', 1.045, 1.150, .010, lambda x, v, P: (tint(sea(x, P[..., 1]) * (.88 + .2 * noise(x * 9, v * 5))[..., None], silver, edges(line(v - .06, .035, .01), line(v - .94, .035, .01))), .002 * noise(x * 9, v * 5), edges(line(v - .06, .035, .01), line(v - .94, .035, .01))))
    f.tails('tail', [(-.012, .62, -.03, .040), (.024, .52, .02, .036)], lambda u, v, L: (tint(sea(u * .04, v * L), silver, edges(area(np.minimum(u, 1 - u) - .07, .02), area(1 - v - .02, .005))), 0 * v, edges(area(np.minimum(u, 1 - u) - .07, .02), area(1 - v - .02, .005))), out=.045)
    f.ball_part('jade', (.006, 1.098, .115), (.020, .020, .008), plain(rgb('#9fd8c8'), .12), w_trunk, METAL, (5, 10), (3, 7))
    f.legs(lambda a, v, P: (wh(a * .06, P[..., 1]), 0 * v, 0 * v), lambda a, v, P: (tint(D * .9 * np.ones(v.shape + (1,)), silver, area(np.abs(P[..., 1] - .07) - .003) * (P[..., 2] > .06)), 0 * v, 0 * v), shaft=.30)
    # combs and buns
    f.bun((0, 1.768, -.045), (.040, .024, .034)); sil = plain(silver, .15)
    for e, n in ((1, 'L'), (-1, 'R')):
        def loop(u, v, e=e): a, b = (u - .5) * TAU * e, v * TAU; return np.array([e * .034, 1.772, -.048]) + vec((np.cos(b) * (.026 + .010 * np.cos(a))) * .9 + e * .012, np.sin(b) * (.030 + .010 * np.cos(a)) + .012, .012 * np.sin(a))
        f.add(Patch('loop' + n, loop, (12, 6), (7, 4), (.07, .18), lambda u, v, P: (lambda q: (q[0], q[1], 0 * v))(strands(u, v * .2, *f.hair, seed=4, n=30)), only('head'), HAIR, twin=None if e > 0 else 'loopL', middle=lambda P, e=e: np.array([e * .034, 1.772, -.048]) + vec(np.cos(np.linspace(0, TAU, P.shape[0]))[:, None] * .026 * .9 + e * .012 + 0 * P[..., 0], np.sin(np.linspace(0, TAU, P.shape[0]))[:, None] * .030 + .012 + 0 * P[..., 0], 0 * P[..., 0])))
        f.rod('pin' + n, [(e * .030, 1.758, -.018), (e * .066, 1.764, -.016), (e * .098, 1.756, -.012)], [.0022, .0028, .0050], sil, only('head'), METAL, full=(3, 5), lite=(2, 4), twin=None if e > 0 else 'pinL'); f.rod('drop' + n, [(e * .097, 1.754, -.012), (e * .098, 1.720, -.012), (e * .098, 1.690, -.012)], [.0010, .0016, .0050], sil, only('head'), METAL, full=(4, 5), lite=(2, 4), twin=None if e > 0 else 'dropL')
    for k, (x, h_, t) in enumerate([(0, .048, 0), (.017, .040, .014), (-.017, .040, -.014), (.032, .028, .026), (-.032, .028, -.026)]): f.rod(f'lotus{k}', [(x * .5, 1.750, .016), (x + t * .2, 1.750 + h_ * .5, .026), (x + t, 1.750 + h_, .014)], [.004, .0095, .0008], sil, only('head'), METAL, r2=[.003, .0035, .0008], full=(5, 6), lite=(3, 4), tex=1.5)
    petal = lambda n, h, s_=0.: (lambda a: h * (1 - np.abs(np.cos((a * n + s_) / 2)) ** .55))
    for k, (y1, r1, s_) in enumerate(((1.300, .262, 0.), (1.362, .232, np.pi))): f.mantle(f'petal{k}', 1.476, y1, .070, r1, lambda a, v, P, end, s_=s_: (lambda e, vein: (tint(mix(wh(a * .2, v), S, (.62 * smooth(1., .25, v))[..., None]) * (1 - .10 * vein)[..., None], silver, e), .0012 * vein, e))(area(1 - v - .045, .012), np.abs(np.sin((a * 9 + s_) * 2.5)) ** 6), petal(9, .050, s_), arm=.42, fold_=.004, full=(6, 36), lite=(3, 18))
    # ribbon: behind the back, over the arms, ends free
    K = np.array([(.285, .46, .02), (.292, .66, -.02), (.275, .90, -.06), (.262, 1.06, -.02), (.235, 1.10, -.10), (.13, 1.06, -.190), (0, 1.03, -.215), (-.13, 1.06, -.190), (-.235, 1.10, -.10), (-.262, 1.06, -.02), (-.275, .90, -.06), (-.292, .66, -.02), (-.285, .46, .02)])
    def rib(u, v): c = curve(K, v); x = (u - .5) * .13; q = np.abs(2 * v - 1); return c + vec(.10 * x * np.sin(v * 40), x * mix(1., .25, smooth(.45, .75, q)), x * smooth(.45, .75, q) + .010 * np.sin(v * 60 + u * 4))
    def w_rib(P, u, v): k = smooth(.10, .24, np.abs(P[..., 0])); r = P[..., 0] > 0; return w17(chest=(1 - k) * .4, spine=(1 - k) * .6, foreL=k * r, foreR=k * ~r)
    f.add(Patch('ribbon', rib, (44, 2), (22, 1), (.16, 2.4), lambda u, v, P: (tint(mix(wh(u * .1, v * 2.4), S, (.55 * smooth(.35, 0, np.minimum(v, 1 - v)))[..., None]), silver, area(np.minimum(u, 1 - u) - .04, .02)), 0 * v, area(np.minimum(u, 1 - u) - .04, .02)), w_rib, closed=False, tex=.7, middle=lambda P: vec(0 * P[..., 0], P[..., 1], .1 + 0 * P[..., 0])))
    return f



# ---------- more patterns ----------
def p_step(x, y, w=.060):
    """Stepped hills, one row."""
    q = np.abs(np.mod(x, w) / w - .5) * 2; h = np.floor((1 - q) * 4) / 4; return edges(line(y - .15 - h * .7, .050, .02), line(np.mod(x, w) / w - .5, .02, .01) * (y < .8)) * (y > .08)
def p_bolt(x, y, w=.052):
    t = np.mod(x / w, 1); z = np.interp(t, [0, .35, .45, .80, 1], [.15, .75, .50, .92, .15]); return line(y - z, .075, .03)
def p_flame(x, y, w=.050):
    t = np.mod(x / w + .16 * np.sin(y * 4), 1) - .5; h = .95 * (1 - np.abs(t) * 2) ** 1.1; return edges(line(y - h, .055, .03), area(y - h * .55, .03) * .8)
def p_ring(x, y, w=.070):
    d = np.hypot(np.mod(x, w) / w - .5, (y - .5) * .62); return edges(*[line(d - r, .016, .010) for r in (.12, .21, .30)])
def p_stitch(x, y, n=110): return line(y - .5, .12, .05) * (np.mod(x * n, 1) < .6)
def p_peg(x, y, w=.040):
    q = np.mod(x, w) / w - .5; return edges(line(np.abs(q) * 1.0 + np.abs(y - .5) * .8 - .34, .035, .02), area(np.hypot(q, (y - .5) * .8) - .09, .02))

def hills(x, y, seed=0, rows=4):
    """Ink mountains, far ranges pale and high, near ones dark and low. Returns darkness 0..1 for y 0..1."""
    r = 0. * y
    for k in range(rows):
        f_ = 2.2 + 1.5 * k; ridge = .92 - .23 * k + (.34 - .05 * k) * (fbm(x * f_ * 2.6 + 9 * k, 0 * x, seed + k, 4) - .5) * 1.7; d = ridge - y; r = np.where(d > 0, np.maximum(r * .55, (.26 + .22 * k) * (1 - .72 * smooth(.0, .30, d))), r)
    return np.clip(r, 0, 1)

def bolts(x, y, seed, n=5, x0=0., x1=1., y0=1., y1=0., w=.0022):
    """Forked lightning falling from y0 to y1. Returns (core, glow)."""
    r = np.random.default_rng(seed); core, glow = 0. * x, 0. * x
    def run(px, py, dx, L, wide, deep):
        nonlocal core, glow
        while L > 0 and abs(py - y0) < abs(y1 - y0):
            s_ = r.uniform(.022, .050); qx, qy = px + dx * s_ + r.uniform(-.55, .55) * s_, py + math.copysign(s_, y1 - y0) * r.uniform(.6, 1.); ax, ay = qx - px, qy - py; t = np.clip(((x - px) * ax + (y - py) * ay) / (ax * ax + ay * ay), 0, 1); d = np.hypot(x - px - ax * t, y - py - ay * t)
            core = np.maximum(core, area(d - wide, .0012)); glow = np.maximum(glow, np.exp(-d / (wide * 5 + .004)) * min(1, wide / w))
            if deep and r.random() < .42: run(qx, qy, dx + r.choice([-1, 1]) * r.uniform(.6, 1.3), L * .35, wide * .55, deep - 1)
            px, py, L = qx, qy, L - s_; wide *= .955
    for i in range(n): run(mix(x0, x1, (i + r.uniform(.2, .8)) / n), y0, r.uniform(-.3, .3), abs(y1 - y0) * r.uniform(.55, 1.), w, 2)
    return core, glow

def cracks(P, seed=0, f=16., w=.05):
    """Veins of gold in broken stone."""
    x, y, z = P[..., 0] + 1.3 * P[..., 2], P[..., 1], P[..., 2]; a = noise(x * f, y * f + z * f, seed) + .35 * noise(x * f * 2.7, y * f * 2.7, seed + 1); return line(a - .68, w * .55, .02) * (noise(x * 7, y * 7, seed + 2) > .32)

def put_collars(f, paint_out, inner, shift=.020, tall=.040):
    for n, e, o, w, sh in (('in2', -1, .003, .029, shift), ('in1', 1, .005, .029, shift), ('col2', -1, .007, tall, -.012), ('col1', 1, .011, tall, -.012)):
        f.collar(n, e, o, w, (lambda u, y, P: (inner(u * .04, y), 0 * u, 0 * u)) if n[0] == 'i' else paint_out, sh, end=ENDS.get(n))

def bordered(base, trim, metal, w=.014):
    """A cloth strip with a metal thread along both sides."""
    def f(u, y, P): e = line(np.minimum(u, 1 - u) - .12, .035, .02); return tint(cloth(trim * .9, trim * 1.05, 8)(u * .04, y), metal, e), .0008 * e, e
    return f

def torus(f, name, c, R, r, axis, paint, weigh, mat=METAL, full=(14, 6), lite=(8, 4), alt=None):
    c, axis = np.asarray(c, float), unit(np.asarray(axis, float)); e1 = unit(np.cross(axis, [0, 0, 1.] if abs(axis[2]) < .8 else [1., 0, 0])); e2 = np.cross(axis, e1)
    def at(u, v): a, b = (u - .5) * TAU, np.asarray(v, float) * TAU; q = e1 * np.cos(b)[..., None] + e2 * np.sin(b)[..., None]; return c + q * (R + np.cos(a) * r)[..., None] + axis * (np.sin(a) * r)[..., None]
    f.add(Patch(name, at, full, lite, (TAU * r, TAU * R), paint, weigh, mat, alt=alt, middle=lambda P: (lambda b: c + R * (e1 * np.cos(b)[..., None] + e2 * np.sin(b)[..., None]))(np.broadcast_to(np.linspace(0, TAU, P.shape[0])[:, None], P.shape[:2]))))

hidden = lambda u, v: vec(0 * u, .95 + 0 * u, 0 * u)


# ---------- 1. earth: broad and heavy, stepped shoulder mantle, stone seal on the back ----------
def earth():
    f = Figure(broad=1.13, waist=1.08, skin='#cfa081', hair=('#17120f', '#41352c')); U, O, K, G = rgb('#3c342c'), rgb('#b9a27c'), rgb('#211d1a'), rgb('#c9a45c'); base, och, dk, lin = cloth(U * .82, U * 1.12, 1), cloth(O * .85, O * 1.1, 2), cloth(K * .85, K * 1.15, 3), cloth(LINEN * .72, LINEN * .86, 4); stone = rgb('#6f706c'); jade = rgb('#6f9a7c')
    def hem_(a, d, P, R, hem, side):
        x = a * .27; y = P[..., 1]; m = hills(x, np.clip((y - .13) / .50, 0, 1), 3); c = mix(base(x, y), och(x, y), (smooth(.72, .16, y) * .80)[..., None]); c = c * (1 - .80 * m * smooth(.70, .60, y))[..., None]; e = edges(area(hem - .010), line(hem - .020, .0018), area(side - .012)); return tint(c, G, e), .001 * e, e
    f.robe_top(lambda a, y, P: (base(a * .16, y), 0 * a, 0 * a), inner=LINEN * .8); f.skirt('under', lambda a, d, P, R, h, s: (lin(a * .2, P[..., 1]), 0 * a, 0 * a), hem=.10, wide=(.245, .215), off=-.010, seed=3., full=(7, 32), lite=(4, 18), closed=True)
    f.skirt('robe', hem_, hem=.13, wide=(.285, .250), n=9, deep=.028, seed=1.4, gap=.62, face=0., hips=1.08, full=(12, 54), lite=(7, 28))
    def tab(a, d, P, R, hem, side):
        x = a * .25; y = P[..., 1]; m = hills(x + .4, np.clip((y - .24) / .62, 0, 1), 7, 5); sun = area(np.hypot(x - .035, y - .800) - .024); c = och(x, y) * (1 - .82 * m)[..., None]; c = tint(c, rgb('#a5402c'), sun * (m < .1) * .9); e = edges(area(side - .009), area(hem - .012)); return tint(c, G, e), .001 * e, e
    f.skirt('tabard', tab, hem=.235, wide=(.285, .250), off=.017, n=9, deep=.020, seed=1.4, face=0., span=.40, hips=1.08, full=(10, 8), lite=(6, 4))
    put_collars(f, bordered(base, K, G), lin); f.sleeve(lambda a, v, P, end: (base(a * .1, P[..., 1]), 0 * v, 0 * v), end=1.02, open_=(.046, .050), droop=0., tight=1.12)
    def plate(a, v, P): n_ = fbm(P[..., 2] * 40 + a, P[..., 1] * 34, 6); g = cracks(P + 0., 8, 24.); e = edges(g, line(v - .05, .03, .01), line(v - .95, .03, .01)); return tint(stone * (.50 + .85 * n_)[..., None], G, e), .004 * n_, e
    f.cuff('bracer', .905, 1.045, .044, plate, WOOD, .004)
    f.mantle('yoke', 1.480, 1.300, .076, .236, lambda a, v, P, end: (lambda e: (tint(dk(a * .22, P[..., 1]), G, e), .001 * e, e))(edges(area(1 - v - .06, .015), line(v - .84, .012, .008))), None, arm=.30, fold_=.003, full=(5, 28))
    for e, n in ((1, 'L'), (-1, 'R')):
        for k, (cx, cy, r_) in enumerate((((.205, 1.425), (.088, .062, .098)), ((.248, 1.350), (.066, .050, .084)), ((.262, 1.285), (.050, .040, .066))) if False else (((.200), 1.428, (.090, .058, .100)), ((.243), 1.362, (.066, .052, .086)), ((.255), 1.300, (.050, .046, .070)))):
            def rock(u, v, e=e, cx=cx, cy=cy, r_=r_, k=k):
                a, t = (u - .5) * TAU * e, np.asarray(v, float) * np.pi; q_ = vec(np.sin(t) * np.sin(a), np.cos(t), np.sin(t) * np.cos(a)); g = np.maximum.reduce([np.abs(q_ @ np.array(n_) / np.linalg.norm(n_)) for n_ in ((1, .5, .2), (-.3, .9, .5), (.4, .3, -1), (.9, -.4, .7), (-.6, .8, -.6), (.1, 1, -.1), (1, .1, -.9))]); q_ = q_ * (.86 / np.maximum(g, .72))[..., None]
                return np.array([e * cx, cy, -.004]) + vec(q_[..., 0] * r_[0] + e * 0, q_[..., 1] * r_[1] - .35 * r_[1] * np.abs(q_[..., 0]), q_[..., 2] * r_[2])
            def rp(u, v, P, k=k): n_ = fbm(P[..., 0] * 30 + P[..., 2] * 24, P[..., 1] * 34, 5 + k); g = cracks(P, 4 + k, 20.); return tint(stone * (.50 + .85 * n_)[..., None], G * 1.08, g), .004 * n_ - .003 * g, g
            f.add(Patch(f'rock{k}' + n, rock, (7, 12), (4, 7), (.40, .20), rp, (lambda e: lambda P, u, v: w17(chest=.45 + 0 * u, **{('armL' if e > 0 else 'armR'): .55 + 0 * u}))(e), WOOD, middle=lambda P, e=e, cx=cx, cy=cy: np.broadcast_to(np.array([e * cx, cy, 0]), P.shape), twin=None if e > 0 else f'rock{k}L'))
    f.belt('belt', .985, 1.115, .014, lambda x, v, P: (lambda e, s_: (tint(K * (1.0 + .5 * fbm(x * 40, v * 9))[..., None], G, edges(e, s_)), .002 * edges(e, s_), e))(edges(line(v - .08, .045, .01), line(v - .92, .045, .01)), area(np.hypot(np.mod(x, .06) - .03, (v - .5) * .13) - .010))); f.rod('slab', [(0, 1.112, .148), (0, 1.050, .152), (0, .988, .148)], [.036, .038, .036], lambda u, v, P: (jade * (.75 + .5 * fbm(P[..., 0] * 40, P[..., 1] * 40))[..., None], 0 * v, 0 * v), w_trunk, METAL, r2=[.010, .012, .010], square=.35, full=(3, 12), lite=(2, 8))
    f.legs(lambda a, v, P: (dk(a * .06, P[..., 1]), 0 * v, 0 * v), lambda a, v, P: (K * (.8 + .5 * fbm(P[..., 2] * 40, P[..., 1] * 40))[..., None], 0 * v, 0 * v), shaft=.42, puff=1.2); f.hands(); hair = f.cap(thick=.012); f.head(beard=.80, iris='#2b1c12', narrow=.90, stern=.9); f.fringe([(1, 1.22, 1.62, .011), (-1, 1.22, 1.62, .011)], part=.0); f.side_locks(hair, end=1.40, w=.009, count=1); f.mane(end=1.30, wide=1.05, n=7, seed=8); f.bun((0, 1.785, -.038), (.024, .034, .024)); f.crown(G, rgb('#3f6b56'))
    # the seal
    def seal(u, v, P): n = fbm(P[..., 0] * 28 + P[..., 2] * 20, P[..., 1] * 28, 5); x, y = P[..., 0], P[..., 1]; m = np.maximum(np.abs(x) - .080, np.abs(y - 1.190) - .080); g = edges(line(m, .003), line(np.maximum(np.abs(x) - .055, np.abs(y - 1.190) - .055), .004), line(np.maximum(np.abs(x) - .025, np.abs(y - 1.190) - .025), .004)) * (P[..., 2] < -.2); g = np.maximum(g, cracks(P, 2, 13.)); c = stone * (.50 + .80 * n)[..., None]; return tint(c, G * 1.05, g), .004 * n - .003 * g, g
    f.rod('seal', [(0, 1.324, -.248), (0, 1.318, -.248), (0, 1.190, -.250), (0, 1.052, -.248), (0, 1.046, -.248)], [.112, .122, .124, .122, .112], seal, only('chest'), WOOD, r2=[.060, .068, .070, .068, .060], square=.28, full=(8, 16), lite=(4, 8), tex=1.3, vs=lambda t: np.interp(t, [0, .13, .87, 1], [0, .06, .94, 1])); f.ball_part('knob', (0, 1.350, -.248), (.060, .040, .040), plain(stone, .3, 7, 30, 30), only('chest'), WOOD, (6, 10), (4, 7))
    for e, n in ((1, 'L'), (-1, 'R')): f.rod('strap' + n, [(e * .105, 1.30, -.190), (e * .118, 1.440, -.075), (e * .112, 1.445, .040), (e * .112, 1.33, .125), (e * .135, 1.15, .112), (e * .145, 1.06, .05)], [.013] * 6, plain(rgb('#7d5b34'), .3), w_trunk, WOOD, r2=[.007] * 6, full=(14, 5), lite=(7, 4), face=lambda c: unit(vec(c[..., 0] * .4, .6 * smooth(1.40, 1.44, c[..., 1]), np.sign(c[..., 2] + .02) * 1.)))
    return f


# ---------- 3. lightning: lean, one-sided cape, jagged hem, high tail of hair, forked iron rod ----------
def lightning():
    f = Figure(broad=1.0, waist=.93, skin='#e9cbb6', hair=('#7d8196', '#e4e8f4')); V, X, I, E = rgb('#2b2840'), rgb('#15131f'), rgb('#5a63a8'), rgb('#cdd9ff'); base, ink, ind = cloth(V * .82, V * 1.14, 1), cloth(X * .85, X * 1.2, 2), cloth(I * .8, I * 1.05, 3); iron = rgb('#565a66')
    jag = lambda n, h: (lambda a, u=None: h * np.abs(np.interp(np.mod(a * n / TAU, 1), [0, .3, .42, .75, 1], [0, 1, .55, .95, 0])))
    def hem_(a, d, P, R, hem, side): x = a * .25; c = mix(base(x, P[..., 1]), ink(x, P[..., 1]), smooth(.2, .95, d)[..., None]); p, glow = bolts(x + .8, P[..., 1], 5, 9, .0, 1.6, .06, .52, .0020); c = tint(c, I, .38 * glow); e = edges(area(hem - .007), area(side - .008)); return tint(c, E, edges(p, e)), .001 * p, edges(p, e)
    f.robe_top(lambda a, y, P: (base(a * .16, y), 0 * a, 0 * a), inner=X); f.skirt('under', lambda a, d, P, R, h, s: (ind(a * .2, P[..., 1]), 0 * a, 0 * a), hem=.20, wide=(.225, .195), off=-.010, seed=3., full=(7, 32), lite=(4, 18), closed=True); f.skirt('robe', hem_, hem=.10, wide=(.262, .228), n=9, deep=.024, seed=5.1, gap=1.05, face=-.35, cut=jag(9, .115), full=(13, 60), lite=(7, 30))
    put_collars(f, bordered(base, X, E), cloth(E * .72, E * .85, 5)); f.sleeve(lambda a, v, P, end: (base(a * .1, P[..., 1]), 0 * v, 0 * v), end=1.03, open_=(.040, .044), droop=0.)
    f.cuff('bracer', .90, 1.055, .040, lambda a, v, P: (lambda p: (tint(iron * (.75 + .5 * fbm(a * 5, v * 14))[..., None], E, p), .0015 * p, p))(edges(line(v - .07, .03, .01), line(v - .93, .03, .01), p_bolt(a * .045, v, .07))), METAL, .004)
    f.belt('belt', 1.005, 1.095, .011, lambda x, v, P: (lambda e: (tint(ink(x, v * .1), E, e), .001 * e, e))(edges(line(v - .10, .04, .01), line(v - .90, .04, .01)))); f.tails('tail', [(-.050, .55, -.03, .034), (-.020, .42, .00, .032)], lambda u, v, L: (lambda e: (tint(ind(u * .04, v * L), E, e), 0 * v, e))(area(np.minimum(u, 1 - u) - .08, .02)), out=.02)
    for i in range(3): f.rod(f'plate{i}', [(-.035 + .035 * i, 1.080, .124), (-.035 + .035 * i, 1.050, .128), (-.035 + .035 * i, 1.020, .124)], [.013] * 3, plain(E * .8, .15), w_trunk, METAL, r2=[.005, .007, .005], square=.4, full=(2, 8), lite=(1, 5))
    f.legs(lambda a, v, P: (ink(a * .06, P[..., 1]), 0 * v, 0 * v), lambda a, v, P: (lambda e: (tint(X * (.8 + .5 * fbm(P[..., 2] * 40, P[..., 1] * 40))[..., None], E, e), 0 * v, e))(line(P[..., 1] - .30, .005) + line(P[..., 1] - .10, .004) * (P[..., 2] < .05)), shaft=.44); f.hands(); hair = f.cap(thick=.013, line=[(0, .80), (.16, .74), (.45, .82), (.78, 1.02), (1.05, 1.24), (1.30, 1.50), (1.46, 1.70), (1.60, 1.60), (1.85, 1.80), (2.3, 2.05), (3.15, 2.18)])
    f.head(iris='#4a4f9a', brow='#4b4c5e', shadow='#8a78b8', narrow=.95, stern=1.); f.side_locks(hair, end=1.46, w=.009); f.fringe([(1, 1.10, 1.62, .012), (-1, .50, 1.18, .011), (-1, 1.15, 1.58, .010), (1, .55, 1.12, .009), (-1, .18, 1.02, .007)], part=.10); f.bun((0, 1.785, -.060), (.023, .032, .023)); f.crown(rgb('#aeb6cc'), I, c=(0, 1.765, -.060)); f.pony((1.752, -.058), .98, w=.052, n=7, seed=3); pass
    # stiff collar
    def stand(u, v): a = mix(.42, TAU - .42, u); h = .070 * (1 - .35 * bump(turn(a), .7)); return vec(np.sin(a) * (.070 + .010 * v), 1.462 + h * v, -.014 + np.cos(a) * (.070 + .012 * v))
    f.add(Patch('stand', stand, (2, 18), (1, 10), (.42, .10), lambda u, v, P: (lambda e: (tint(ink(u * .4, v * .07), E, e), .001 * e, e))(edges(area(1 - v - .10, .03), area(np.minimum(u, 1 - u) - .015, .005))), lambda P, u, v: w17(chest=np.ones(P.shape[:-1])), closed=False))
    # cape over the left shoulder
    def cape(a, v, P, end):
        x = a * .24; y = (1 - v) * .62; c = mix(base(x, P[..., 1]), ink(x, P[..., 1]), smooth(.0, .8, v)[..., None]); s_ = np.minimum(a - .10, 3.55 - a); e = edges(area(1 - v - .012, .004), area(s_ - .035, .008)); core, glow = bolts(x, y, 21, 6, .05, .82, .60, .0, .0024); c = tint(c, I * 1.1, .50 * glow); return tint(tint(c, E, core), E * .85, e), .001 * edges(core, e), edges(core, e)
    f.mantle('cape', 1.478, .84, .078, .290, cape, jag(12, .10), .10, 3.55, full=(12, 26), lite=(7, 14), arm=.42, fold_=.016, n=8, deep=.80); f.ball_part('clasp', (.060, 1.440, .066), (.018, .018, .010), plain(E * .85, .1), only('chest'), METAL, (5, 8), (3, 6))
    # the rod
    a, b = np.array([-.235, 1.80, -.185]), np.array([.175, .60, -.215]); d = unit(b - a); L = np.linalg.norm(b - a); p = lambda t: a + d * t; ch = only('chest'); irn = plain(iron, .3, 3, 50, 10); f.rod('iron', [p(0), p(L * .5), p(L)], [.0095, .0105, .0095], irn, ch, METAL, full=(2, 7), lite=(1, 5)); f.rod('foot', [p(L - .02), p(L + .02), p(L + .075)], [.012, .016, .002], irn, ch, METAL, full=(3, 6), lite=(2, 4))
    sx = unit(np.cross([0, 0, 1.], d))
    for e, n in ((1, 'A'), (-1, 'B')): f.rod('fork' + n, [p(.01), p(-.035) + sx * .040 * e, p(-.095) + sx * .046 * e, p(-.185) + sx * .020 * e], [.009, .0095, .0085, .0015], lambda u, v, P: (mix(iron, E, smooth(.4, 1, v)[..., None]), 0 * v, smooth(.4, 1, v)), ch, METAL, full=(7, 6), lite=(4, 4))
    for i, t in enumerate((.075, .115, .155)): torus(f, f'coil{i}', p(t), .027 - .003 * i, .0065, d, lambda u, v, P: (rgb('#b98a4a') * (.75 + .4 * np.abs(np.sin(v * 60)))[..., None], .001 * np.abs(np.sin(v * 60)), 0 * v), ch, METAL, (12, 5), (7, 4))
    f.rod('wrap', [p(.24), p(.34), p(.46)], [.0135, .014, .0135], lambda u, v, P: (ind(u * .1, v * .2) * (.7 + .4 * np.abs(np.sin((v * 9 + u) * np.pi)))[..., None], .001 * np.abs(np.sin((v * 9 + u) * np.pi)), 0 * v), ch, CLOTH, full=(2, 7), lite=(1, 5))
    return f


# ---------- 4. fire: short flared sleeves, bare forearms, hem cut in tongues, small furnace at the hip ----------
def fire(male=False):
    f = Figure(fem=not male, skin='#ecc6ac', hair=('#150d0c', '#43241c')); R0, N0, Y, G = rgb('#7e1c1b'), rgb('#1d1212'), rgb('#d97a35'), rgb('#cda255'); red, blk, lin = cloth(R0 * .84, R0 * 1.12, 1), cloth(N0 * .85, N0 * 1.25, 2), cloth(rgb('#d9c3a4') * .9, rgb('#d9c3a4'), 3)
    tongue = lambda n, h, s=0.: (lambda a, u=None: h * np.abs(np.sin((a * n + s + .5 * np.sin(a * 3)) / 2)) ** .75)
    f.tip = (rgb('#a8452a'), .8, 1.45, 1.12)
    def heat(x, y, hem, h): q = np.clip(1 - hem / h, 0, 1); c = red(x, y); c = mix(c, Y * 1.0, (smooth(.55, 1.0, q) * .85)[..., None]); return c
    def hem_(a, d, P, R, hem, side): x = a * .27; c = mix(blk(x, P[..., 1]) * 1.0, heat(x, P[..., 1], hem, .34), smooth(.02, .30, d)[..., None]); e = edges(area(hem - .010), area(side - .011)); p = p_flame(x, (hem - .012) / .085) * area(hem - .097, .001); return tint(c, G, edges(e, .8 * p)), .001 * edges(e, p), edges(e, p)
    f.robe_top(lambda a, y, P: (red(a * .15, y), 0 * a, 0 * a), inner=rgb('#d9c3a4')); f.skirt('under', lambda a, d, P, R, h, s: (lambda e: (tint(blk(a * .2, P[..., 1]), G, e), 0 * a, e))(area(h - .010)), hem=.075, wide=(.285, .255), off=-.012, seed=4., full=(6, 32), lite=(4, 20), closed=True); f.skirt('robe', hem_, hem=.17, wide=(.335, .300), n=10, deep=.032, seed=2.9, gap=.95, face=.12, cut=tongue(10, .19), full=(11, 60), lite=(6, 32))
    f.skirt('over', lambda a, d, P, R, hem, side: (lambda e: (tint(mix(blk(a * .26, P[..., 1]), R0, (smooth(.10, 0, hem) * .7)[..., None]), G, e), 0 * a, e))(edges(area(hem - .009), area(side - .009))), hem=.66, wide=(.36, .325), off=.012, n=10, deep=.026, seed=2.9, gap=2.2, lap=.1, face=.12, cut=tongue(8, .13, 1.), full=(7, 44), lite=(4, 24))
    put_collars(f, bordered(red, N0, G), lin); f.sleeve(lambda a, v, P, end: (lambda e: (tint(mix(red(a * .1, P[..., 1]), blk(a * .1, P[..., 1]), smooth(.45, .95, v)[..., None]), G, e), .001 * e, e))(area(end - .010)), end=1.125, open_=(.068, .092), droop=.06, lining=Y * .8, full=(10, 18)); f.arms(1.22)
    f.cuff('bracer', .915, 1.035, .036, lambda a, v, P: (lambda p: (tint(N0 * (1 + .4 * fbm(a * 5, v * 9))[..., None], G, p), .002 * p, p))(edges(line(v - .08, .05, .01), line(v - .92, .05, .01), p_flame(a * .040, v * 1.1 - .1, .06))), METAL, .004)
    f.mantle('shoulder', 1.476, 1.385, .072, .196, lambda a, v, P, end: (lambda e: (tint(blk(a * .2, P[..., 1]), G, e), .001 * e, e))(edges(area(1 - v - .10, .03), line(v - .62, .025, .015))), None, arm=.35, fold_=.002, full=(4, 28), lite=(2, 14))
    def plume(u, v, P): vane = np.abs(np.sin((v * 16 + np.abs(np.sin(u * TAU)) * 1.8) * np.pi)); c = mix(N0 * 1.3, R0 * 1.25, smooth(.0, .35, v)[..., None]); c = mix(c, Y, (smooth(.55, 1., v) * .9)[..., None]); q_ = line(np.sin(u * TAU), .16, .08); return tint(c * (.80 + .28 * vane)[..., None], G, q_), .0012 * vane, q_
    for e, n in ((1, 'L'), (-1, 'R')):
        for k in range(6):
            t = k / 5; b0 = np.array([e * (.150 + .040 * t), 1.440 - .050 * t, -.060 + .035 * t]); ang = mix(1.10, -.12, t); L = [.150, .200, .225, .215, .180, .140][k]; d1 = unit(np.array([e * math.cos(ang), math.sin(ang), -.52 + .22 * t])); d2 = np.array([e * -.02, .055, -.02])
            f.rod(f'plume{k}{n}', [b0, b0 + d1 * L * .35, b0 + d1 * L * .72 + d2 * .3, b0 + d1 * L + d2], [.008, .017, .016, .001], plume, (lambda e: lambda P, u, v: w17(chest=.55 + 0 * P[..., 0], **{('armL' if e > 0 else 'armR'): .45 + 0 * P[..., 0]}))(e), CLOTH, r2=[.004, .0035, .003, .0008], full=(5, 6), lite=(3, 4), face=(0, .25, 1), twin=None if e > 0 else f'plume{k}L', tex=1.2)
    f.belt('sash', 1.030, 1.135, .010, lambda x, v, P: (lambda e: (tint(blk(x, P[..., 1]), G, e), .0015 * e, e))(edges(line(v - .07, .04, .01), line(v - .93, .04, .01), p_flame(x, (v - .15) / .72, .045) * (v > .15) * (v < .87)))); f.ball_part('buckle', (.0, 1.082, .112), (.026, .026, .010), plain(G, .2), w_trunk, METAL, (5, 10), (3, 7)); f.tails('tail', [(-.024, .58, -.05, .036), (.014, .50, .03, .034)], lambda u, v, L: (lambda e: (tint(mix(red(u * .04, v * L), Y, (smooth(.7, 1, v) * .7)[..., None]), G, e), 0 * v, e))(area(np.minimum(u, 1 - u) - .08, .02)), out=.05)
    f.legs(lambda a, v, P: (blk(a * .06, P[..., 1]), 0 * v, 0 * v), lambda a, v, P: (lambda e: (tint(N0 * (.9 + .5 * fbm(P[..., 2] * 40, P[..., 1] * 40))[..., None], G, e), 0 * v, e))(line(P[..., 1] - .28, .005)), shaft=.42); f.hands(); hair = f.cap(thick=.014); f.head(iris='#4a2414', mark='#b3261a', lip='#a83a34', shadow='#c2452f', stern=1.1); f.side_locks(hair, end=1.38, w=.010); f.fringe([(1, 1.18, 1.62, .010), (-1, 1.18, 1.62, .010), (-1, .85, 1.20, .008), (1, .85, 1.20, .008)], part=0.)
    f.pony((1.755, -.050), 1.10, w=.056, n=7, seed=6); f.bun((0, 1.780, -.040), (.034, .036, .032)); gold = plain(G, .2)
    for i, (x, h, t) in enumerate([(0, .115, 0), (.026, .085, .030), (-.026, .085, -.030)]): f.rod(f'flame{i}', [(x * .4, 1.770, .000), (x + t * .4, 1.770 + h * .35, .004), (x + t * .1, 1.770 + h * .7, -.004), (x + t * .8, 1.770 + h, -.010)], [.007, .012, .007, .001], lambda u, v, P: (mix(G, Y, smooth(.3, 1, v)[..., None]), 0 * v, 1 - v), only('head'), METAL, r2=[.004, .005, .004, .001], full=(6, 6), lite=(3, 4))
    brz = plain(rgb('#8a6234'), .4, 5, 50, 50); hp = only('hips'); c = np.array([.205, .885, -.030])
    f.ball_part('pot', c, (.046, .036, .046), lambda u, v, P: (lambda g: (tint(brz(u, v, P)[0], Y, g), 0 * v, g))(line(v - .55, .035, .02) * (np.mod(u * 9, 1) < .55)), hp, METAL, (7, 12), (4, 8), alt=hidden); torus(f, 'lip', c + [0, .026, 0], .036, .006, (0, 1, 0), gold, hp, METAL, (12, 5), (7, 4), alt=hidden); f.ball_part('lid', c + [0, .036, 0], (.030, .016, .030), brz, hp, METAL, (5, 10), (3, 6), alt=hidden); f.ball_part('lidknob', c + [0, .056, 0], (.009, .010, .009), gold, hp, METAL, (4, 6), (2, 4), alt=hidden)
    for i in range(3): q = i * TAU / 3 + .5; e = np.array([math.sin(q), 0, math.cos(q)]); f.rod(f'pleg{i}', [c + e * .030 + [0, -.020, 0], c + e * .042 + [0, -.045, 0], c + e * .040 + [0, -.068, 0]], [.008, .007, .009], brz, hp, METAL, full=(3, 5), lite=(2, 4), alt=hidden)
    f.rod('chain', [(.150, 1.055, .02), (.190, 1.00, .0), (.204, .945, -.030)], [.0035] * 3, gold, hp, METAL, full=(4, 4), lite=(2, 3), alt=hidden)
    return f


# ---------- 5. puppets: maker's apron, box on the back with four folded wooden arms, mask on the side of the head ----------
def puppets(male=False):
    f = Figure(broad=.96, waist=.95, skin='#e6c4aa', hair=('#1d1713', '#54443a')); I, O, L_, W = rgb('#cfc4aa'), rgb('#4b5240'), rgb('#7a4d2c'), rgb('#b07a45'); ivo, olv, lth, dk = cloth(I * .85, I * 1.03, 1), cloth(O * .8, O * 1.12, 2), cloth(L_ * .75, L_ * 1.15, 3, .3), cloth(rgb('#3b3a30') * .85, rgb('#3b3a30') * 1.2, 4); brass = rgb('#c39a52'); T = rgb('#b7432f')
    def wood(u, v, P): n = noise(P[..., 0] * 90 + P[..., 2] * 90, P[..., 1] * 12, 6) * .6 + noise(P[..., 0] * 260, P[..., 1] * 30, 7) * .4; return W * (.62 + .55 * n)[..., None], .0008 * n, 0 * v
    f.robe_top(lambda a, y, P: (olv(a * .15, y), 0 * a, 0 * a), inner=I); f.skirt('robe', lambda a, d, P, R, hem, side: (lambda e: (tint(ivo(a * .2, P[..., 1]), O * .8, e), .001 * e, .4 * e))(edges(area(hem - .024), area(side - .018))), hem=.42, wide=(.285, .250), n=11, deep=.026, seed=1.9, gap=.6, face=.15, full=(10, 54), lite=(6, 28)); f.skirt('vest', lambda a, d, P, R, hem, side: (lambda e: (tint(olv(a * .2, P[..., 1]), T * .8, p_stitch(a * .25, np.clip((hem - .012) / .010, 0, 1)) * area(np.abs(hem - .017) - .006)), 0 * a, 0 * a))(0), hem=.72, wide=(.31, .275), off=.010, n=11, deep=.018, seed=1.9, gap=1.7, lap=-.2, face=.0, full=(5, 40), lite=(3, 22))
    def apron(a, d, P, R, hem, side): x, y = a * .22, P[..., 1]; c = lth(x, y); st = p_stitch(y + x, np.clip(side / .020, 0, 1), 90) + p_stitch(x, np.clip(hem / .020, 0, 1), 90); pk = [np.maximum(np.abs(x - cx) - .032, np.abs(y - cy) - .038) for cx, cy in ((.050, .74), (-.050, .74), (.0, .60))]; e = edges(*[line(k, .0025) for k in pk]); fl = np.maximum.reduce([area(np.maximum(k, cy + .018 - y)) for k, cy in zip(pk, (.74, .74, .60))]); c = tint(tint(c * (1 - .18 * fl)[..., None], L_ * .45, e), I, .8 * np.clip(st, 0, 1)); return c, .002 * e, 0 * a
    f.skirt('apron', apron, hem=.50, wide=(.315, .280), off=.022, n=11, deep=.014, seed=1.9, face=0., span=.72, full=(8, 14), lite=(5, 7)); put_collars(f, bordered(olv, O * .6, I * .9), ivo)
    f.sleeve(lambda a, v, P, end: (lambda e: (tint(ivo(a * .1, P[..., 1]), O * .8, e), .004 * np.abs(np.sin(v * 40)) * smooth(.86, .9, v), .4 * e))(area(end - .012)), end=1.105, open_=(.056, .060), droop=0., tight=1.10); f.arms(1.20); f.cuff('wrap', .925, 1.030, .034, lambda a, v, P: (lth(a * .04, v * .1) * (.8 + .3 * np.abs(np.sin((v * 4 + a * .16) * np.pi)))[..., None], .002 * np.abs(np.sin((v * 4 + a * .16) * np.pi)), 0 * v), WOOD)
    f.belt('belt', 1.010, 1.085, .024, lambda x, v, P: (lambda e: (tint(lth(x, v * .08) * .7, brass, e), .002 * e, 0 * v))(area(np.hypot(np.mod(x, .045) - .0225, (v - .5) * .075) - .006))); hp = only('hips')
    for i, (x, z, col) in enumerate([(-.128, .098, T), (-.160, .060, rgb('#3f6f86')), (-.176, .014, I)]): f.rod(f'spool{i}', [(x, 1.010, z), (x, 1.004, z), (x * 1.03, .960, z * 1.03), (x * 1.06, .916, z * 1.06), (x * 1.06, .910, z * 1.06)], [.018, .016, .0155, .016, .018], lambda u, v, P, col=col: (np.where(((v < .10) | (v > .90))[..., None], W, col * (.75 + .35 * np.abs(np.sin(v * 70)))[..., None]), .001 * np.abs(np.sin(v * 70)), 0 * v), hp, WOOD, full=(4, 8), lite=(2, 5), alt=hidden)
    f.legs(lambda a, v, P: (dk(a * .06, P[..., 1]), .004 * noise(a * 3, P[..., 1] * 18, 2), 0 * v), lambda a, v, P: (lth(a * .05, P[..., 1]) * .75, 0 * v, 0 * v), shaft=.40, puff=1.25); f.hands(); hair = f.cap(thick=.013, clump=17); f.head(iris='#33261a', narrow=1.08, stern=.1); f.side_locks(hair, end=1.50, w=.009); f.fringe([(1, 1.05, 1.58, .012), (1, .55, 1.16, .010), (-1, 1.10, 1.55, .012), (-1, .62, 1.12, .010), (1, .20, .98, .007)], part=-.22)
    for q_ in f.parts:          # the left forearm and hand were made at the bench
        if q_.name in ('palmL', 'thumbL', 'bareL') or (q_.name.startswith('finger') and q_.name.endswith('L')):
            q_.paint = lambda u, v, P: (lambda w_, j: (tint(w_[0] * 1.05, rgb('#2a1a10'), j), w_[1] - .002 * j, 0 * v))(wood(u, v, P), np.maximum(line(np.mod(P[..., 1], .026) - .013, .0014) * (P[..., 1] < .80), line(P[..., 1] - .885, .002))); q_.mat = WOOD
        if q_.name in ('palmR', 'thumbR', 'bareR') or (q_.name.startswith('finger') and q_.name.endswith('R')): q_.twin = None
    f.pony((1.690, -.098), 1.20, w=.036, n=5, seed=11); torus(f, 'tie', (0, 1.694, -.108), .017, .008, (0, .3, -1), plain(T, .2), only('head'), CLOTH, (10, 6), (6, 4))
    def mask(u, v, P): y, z = P[..., 1], P[..., 2]; c = rgb('#efe6d2') * (.88 + .16 * fbm(z * 50, y * 50))[..., None]; slit = area(np.hypot((z - .034) / 2.2, y - 1.690 - .12 * (z - .034)) - .0055); br = area(np.hypot((z - .032) / 3, y - 1.709) - .0028); ch = area(np.hypot(z - .044, y - 1.664) - .008, .001); mo = line(y - 1.652, .0014) * area(np.abs(z - .036) - .010); return tint(tint(c, rgb('#1c1410'), edges(slit, br, mo)), T, .8 * ch), 0 * v, 0 * v
    f.ball_part('mask', (-.0870, 1.686, .024), (.0105, .054, .042), mask, only('head'), WOOD, (8, 14), (5, 8), tex=3., tilt=-.10); f.rod('maskcord', [(-.082, 1.700, -.010), (-.055, 1.705, -.092), (0, 1.706, -.122), (.055, 1.705, -.092), (.086, 1.700, .0), (.066, 1.712, .066), (0, 1.722, .092), (-.066, 1.712, .066)], [.0035] * 8, plain(T, .2), only('head'), CLOTH, full=(18, 4), lite=(9, 3))
    # the box and its arms
    ch = only('chest')
    def box(u, v, P):
        x, y = P[..., 0], P[..., 1]; c, H, _ = wood(u, v, P); back = P[..., 2] < -.275; frame = np.maximum(line(np.abs(x) - .118, .010), line(np.abs(y - 1.165) - .148, .010)); cell = np.maximum(line(np.mod(y - 1.030, .068), .003) + line(np.mod(y - 1.030, .068) - .068, .003), line(x, .003)) * back * (np.abs(x) < .108) * (np.abs(y - 1.165) < .138); pull = area(np.hypot(np.abs(x) - .054, np.mod(y - 1.030, .068) - .034) - .008) * back * (np.abs(y - 1.165) < .138)
        return tint(tint(tint(c, L_ * .6, .8 * frame), L_ * .25, np.clip(cell, 0, 1)), brass, pull), H + .003 * frame - .003 * np.clip(cell, 0, 1) + .003 * pull, 0 * v
    f.rod('box', [(0, 1.324, -.232), (0, 1.318, -.232), (0, 1.165, -.232), (0, 1.012, -.232), (0, 1.006, -.232)], [.116, .126, .128, .126, .116], box, ch, WOOD, r2=[.058, .066, .067, .066, .058], square=.24, full=(8, 16), lite=(4, 8), tex=1.4, vs=lambda t: np.interp(t, [0, .13, .87, 1], [0, .06, .94, 1])); f.rod('rail', [(-.115, 1.325, -.232), (-.100, 1.385, -.232), (0, 1.400, -.232), (.100, 1.385, -.232), (.115, 1.325, -.232)], [.009] * 5, wood, ch, WOOD, full=(10, 5), lite=(5, 4))
    for e, n in ((1, 'L'), (-1, 'R')):
        tw = lambda q, e=e: None if e > 0 else q + 'L'
        for k, pts in enumerate(([(.120, 1.275, -.245), (.275, 1.560, -.300), (.390, 1.290, -.215), (.370, 1.170, -.130)], [(.122, 1.090, -.245), (.330, 1.180, -.320), (.385, .930, -.235), (.350, .830, -.150)])):
            q = [np.array([e * x, y, z]) for x, y, z in pts]
            for j in range(2): f.rod(f'limb{k}{j}{n}', [q[j], mix(q[j], q[j + 1], .5), q[j + 1]], [.013, .018 - .003 * j, .010], wood, ch, WOOD, full=(3, 7), lite=(2, 5), twin=tw(f'limb{k}{j}')); f.ball_part(f'joint{k}{j}{n}', q[j + (1 if j else 0)] if j == 0 else q[1], (.020, .020, .020) if j else (.022, .022, .022), plain(brass, .25), ch, METAL, (4, 7), (3, 5)); 
            f.ball_part(f'wrist{k}{n}', q[2], (.015, .015, .015), plain(brass, .25), ch, METAL, (4, 6), (3, 5)); d = unit(q[3] - q[2]); s_ = unit(np.cross(d, [0, 1., 0])); up = np.cross(s_, d); f.rod(f'palm{k}{n}', [q[2], q[2] + d * .035, q[2] + d * .060], [.010, .020, .016], wood, ch, WOOD, r2=[.009, .009, .007], face=tuple(up), full=(2, 7), lite=(1, 5), twin=tw(f'palm{k}'))
            for m in (-1, 0, 1): a0 = q[2] + d * .055 + s_ * .013 * m; f.rod(f'claw{k}{m}{n}', [a0, a0 + d * .040 + s_ * .010 * m, a0 + d * .072 - up * .022 + s_ * .006 * m], [.0058, .0052, .0020], wood, ch, WOOD, full=(3, 4), lite=(2, 3), twin=tw(f'claw{k}{m}'))
        f.rod('strap' + n, [(e * .095, 1.29, -.175), (e * .108, 1.436, -.070), (e * .104, 1.440, .040), (e * .105, 1.33, .112), (e * .128, 1.15, .100), (e * .142, 1.06, .03)], [.013] * 6, plain(L_ * .8, .3), w_trunk, WOOD, r2=[.006] * 6, full=(14, 5), lite=(7, 4), face=lambda c: unit(vec(c[..., 0] * .4, .6 * smooth(1.40, 1.44, c[..., 1]), np.sign(c[..., 2] + .02) * 1.)))
    return f


# ---------- 6. dreams: brimmed hat with a parted veil, rings on dark cloth, bell and fan ----------
def dreams(male=False):
    f = Figure(fem=not male, skin='#f0d6cb', hair=('#17131c', '#40364c')); P0, M0, L0, S = rgb('#40284f'), rgb('#17142a'), rgb('#ab9cc0'), rgb('#d8cfe6'); f.tip = (rgb('#7d62a6'), .85, 1.25, .92); plum, mid, lil = cloth(P0 * .85, P0 * 1.12, 1), cloth(M0 * .85, M0 * 1.25, 2), cloth(L0 * .88, L0 * 1.05, 3); bronze = rgb('#b08a4c')
    def moon(x, y, r):
        d = np.hypot(x, y); return edges(line(d - r, .004), line(d - r * .72, .0025), area(np.maximum(d - r * .55, r * .52 - np.hypot(x - r * .26, y - r * .10))), *[line(d - r * k, .0018) for k in (1.18, 1.34)])
    def top(a, y, P): b = np.cos(a) < 0; p = moon(P[..., 0], y - 1.285, .068) * b; return tint(plum(a * .15, y), S, p), .0008 * p, p
    def hem_(a, d, P, R, hem, side): x = a * .27; c = mix(plum(x, P[..., 1]), mid(x, P[..., 1]), smooth(.10, .85, d + .08 * np.sin(2 * a))[..., None]); p = p_ring(x, (hem - .016) / .105, .085) * area(np.abs(hem - .068) - .052, .001); e = edges(area(hem - .010), line(hem - .130, .002), area(side - .010)); y = P[..., 1]; m = np.maximum.reduce([moon(R * turn(a - a0), y - y0, r) for a0, y0, r in ((1.75, .52, .060), (-1.7, .66, .050), (3.0, .44, .072))]); return tint(c, S, edges(p, e, .75 * m)), .001 * edges(p, e), edges(p, e, m)
    f.robe_top(top, inner=L0); f.skirt('under', lambda a, d, P, R, h, s: (lil(a * .2, P[..., 1]), 0 * a, 0 * a), hem=.055, wide=(.245, .215), off=-.022, seed=4., full=(8, 38), lite=(4, 20), closed=True); f.skirt('robe', hem_, hem=.075, wide=(.300, .272), n=10, deep=.030, seed=.7, gap=.45, face=-.12, full=(13, 60), lite=(8, 32)); put_collars(f, bordered(plum, M0, S), lil)
    f.sleeve(lambda a, v, P, end: (lambda c, e, p: (tint(c, S, edges(e, p)), .001 * e, edges(e, p)))(mix(plum(a * .1, P[..., 1]), mid(a * .1, P[..., 1]), smooth(.4, 1, v)[..., None]), edges(area(end - .009), line(end - .074, .002)), p_ring(a * .10, (end - .010) / .062, .060) * area(np.abs(end - .042) - .030)), end=.875, open_=(.048, .160), droop=.17, lining=L0 * .75, full=(13, 20), lite=(8, 11)); f.hands(); hair = f.cap(thick=.013, part=0.); f.bun((0, 1.774, -.045), (.030, .024, .028)); f.head(calm=.30, iris='#6a4f9a', lip='#8f3f55', brow='#241a26', shadow='#8d5aa0', stern=.35, mark='#8d6bb5'); f.mane(end=.92, wide=1.10, n=8, seed=9); f.side_locks(hair, end=1.22, w=.010); f.fringe([(1, 1.20, 1.60, .011), (-1, 1.20, 1.60, .011), (1, .70, 1.12, .008), (-1, .70, 1.12, .008)])
    f.belt('sash', 1.035, 1.140, .010, lambda x, v, P: (lambda e: (tint(lil(x, P[..., 1]) * (.88 + .2 * noise(x * 9, v * 5))[..., None], P0, e), .002 * noise(x * 9, v * 5), 0 * v))(edges(line(v - .07, .03, .01), line(v - .93, .03, .01)))); f.belt('cord', 1.082, 1.096, .017, lambda x, v, P: (M0 * (1 + .6 * np.abs(np.sin((x * 60 + v) * np.pi)))[..., None], .002 * np.abs(np.sin((x * 60 + v) * np.pi)), 0 * v), .004); f.tails('tail', [(-.018, .64, -.02, .036), (.018, .55, .02, .034)], lambda u, v, L: (lambda e: (tint(mix(lil(u * .04, v * L), P0, (smooth(.4, 1, v) * .8)[..., None]), S, e), 0 * v, e))(area(np.minimum(u, 1 - u) - .07, .02)), out=.045)
    f.legs(lambda a, v, P: (lil(a * .06, P[..., 1]), 0 * v, 0 * v), lambda a, v, P: (mid(a * .05, P[..., 1]), 0 * v, 0 * v), shaft=.30)
    # the moon ring floats behind her; it follows the chest, so it stays still while the head turns
    ch = only('chest'); o = np.array([0, 1.600, -.200]); pale = lambda u, v, P: (lambda n_: (S * (.80 + .30 * n_)[..., None], .001 * n_, 1. + 0 * v))(fbm(P[..., 0] * 40, P[..., 1] * 40, 3))
    def arc(R0, R1, th, a0, a1, w0):
        """Flat crescent between two angles, widest in the middle."""
        def at(u, v): a = (np.asarray(u, float) - .5) * TAU; b = mix(a0, a1, v); w_ = w0 * np.sin(np.pi * np.clip(v, .0, 1)) ** .8 + .0012; r = R0 + (R1 - R0) * np.sin(np.pi * v) + np.sin(a) * w_; return o + vec(np.sin(b) * r, np.cos(b) * r, np.cos(a) * th * (.3 + .7 * np.sin(np.pi * np.clip(v, 0, 1))))
        return at
    mid_ = lambda P: np.broadcast_to(P[:, :-1].mean(1, keepdims=True), P.shape)
    f.add(Patch('moon', arc(.262, .250, .006, -2.55 + .5, 2.55 + .5, .024), (40, 6), (20, 4), (.06, 1.3), lambda u, v, P: (lambda n_, g: (tint(S * (.78 + .34 * n_)[..., None], P0 * 1.2, g), -.001 * g, 1. - g))(fbm(P[..., 0] * 30, P[..., 1] * 30, 3), line(np.sin(v * 150), .18, .1) * line(np.sin(u * TAU), .35, .1)), ch, METAL, middle=mid_, tex=1.2))
    f.add(Patch('moon2', arc(.205, .205, .003, .5, 3.6, .0045), (24, 5), (12, 4), (.02, .7), pale, ch, METAL, middle=mid_)); f.add(Patch('moon3', arc(.315, .315, .003, 3.5, 5.6, .0045), (22, 5), (11, 4), (.02, .7), pale, ch, METAL, middle=mid_))
    for k in range(5): b = -2.0 + .5 + k * 1.02; f.ball_part(f'star{k}', o + [math.sin(b) * .300, math.cos(b) * .300, 0], (.0085, .0125, .005), pale, ch, METAL, (4, 6), (2, 4))
    # veil over nose and mouth
    def veil(u, v): a = (u - .5) * 2 * 1.22; th = mix(1.95, 2.52, v); P, d = f.ray(a, np.minimum(th, 2.36)); low = smooth(.45, 1, v); return P + d * (.0050 + .0030 * np.abs(np.cos(a * 7)) * v)[..., None] + vec(0 * v, -.052 * low * (1 - .55 * (a / 1.22) ** 2), .010 * low * np.cos(a))
    f.add(Patch('veil', veil, (6, 18), (4, 10), (.20, .12), lambda u, v, P: (lambda e, k: (tint(mix(L0 * 1.08, P0 * 1.05, (smooth(.35, 1.1, v) * .75)[..., None]) * (.88 + .14 * k)[..., None], S, e), .001 * k, e))(edges(area(v - .035, .015), area(1 - v - .06, .02)), np.abs(np.cos((u - .5) * 17))), only('head'), CLOTH, closed=False, tex=2.))
    for e, n in ((1, 'L'), (-1, 'R')):
        f.rod('knot' + n, [(e * .052, 1.742, .018), (e * .070, 1.752, -.004), (e * .076, 1.744, -.030)], [.004, .007, .004], plain(S, .1), only('head'), METAL, full=(3, 5), lite=(2, 4), twin=None if e > 0 else 'knotL')
        for k, (dx, dy, dz, w_) in enumerate(((.034, .046, -.004, .015), (.040, .010, -.014, .011))): f.rod(f'wing{k}{n}', [(e * .070, 1.750, -.006), (e * (.070 + dx * .5), 1.750 + dy * .7, -.006 + dz), (e * (.070 + dx), 1.750 + dy, -.006 + dz * 2)], [.003, w_, .003], lambda u, v, P: (lambda g: (tint(mix(P0 * 1.5, S, v[..., None]), M0, g), 0 * v, 1 - g))(line(np.sin(v * 9 + 1), .16, .08)), only('head'), METAL, r2=[.0012] * 3, full=(5, 6), lite=(3, 4), face=(e * .3, -.2, 1), twin=None if e > 0 else f'wing{k}L', tex=1.5)
        f.rod('chain' + n, [(e * .078, 1.738, -.020), (e * .084, 1.690, -.014), (e * .083, 1.640, -.010), (e * .082, 1.600, -.008)], [.0013, .0013, .0016, .0045], plain(S, .1), only('head'), METAL, full=(6, 4), lite=(3, 3), twin=None if e > 0 else 'chainL')
    # bell and fan
    hp = only('hips'); brz = plain(bronze, .3, 5, 50, 50); f.rod('bell', [(-.176, .985, .060), (-.176, .978, .060), (-.177, .945, .061), (-.178, .915, .062), (-.178, .908, .062)], [.008, .020, .026, .033, .030], lambda u, v, P: (lambda e: (tint(brz(u, v, P)[0], S, e), .001 * e, e))(edges(line(v - .30, .03, .01), line(v - .80, .03, .01))), hp, METAL, full=(6, 12), lite=(3, 7), alt=hidden); f.rod('bellcord', [(-.140, 1.085, .070), (-.168, 1.040, .070), (-.176, .985, .060)], [.0032] * 3, plain(L0, .2), hp, CLOTH, full=(4, 4), lite=(2, 3), alt=hidden); f.ball_part('clapper', (-.178, .900, .062), (.010, .012, .010), brz, hp, METAL, (4, 6), (2, 4), alt=hidden)
    f.rod('fan', [(.150, 1.175, .055), (.165, 1.080, .062), (.180, .960, .072)], [.014, .017, .011], lambda u, v, P: (tint(mix(rgb('#2a1c22'), L0, (smooth(.30, .22, v))[..., None]), bronze, line(v - .92, .03, .01)), .001 * np.abs(np.sin(u * 40)), 0 * v), hp, WOOD, r2=[.008, .009, .007], face=(1, 0, .3), full=(3, 7), lite=(2, 5), alt=hidden)
    return f


# ---------- 7. lang-tieu: Bạch Y Kiếm Tiên (Ivory & Ink-Obsidian Scholar-Swordsman, Ink-Wash Mountains, Gold Cloud Trim, Jade Crown & Back Sword) ----------
def lang_tieu():
    f = Figure(fem=False, broad=1.06, waist=.94, skin='#edd4c0', hair=('#11131a', '#313644'))
    f.tip = (rgb('#d4a84f'), .85, 1.22, .88)
    IV = rgb('#ebe4d6'); INK = rgb('#1b222e'); SL = rgb('#4a586b'); GD = rgb('#d4a84f'); CR = rgb('#8c2620'); JD = rgb('#9ec4b0')
    iv = cloth(IV * .90, IV, 1); ink = cloth(INK * .85, INK * 1.18, 2); sl = cloth(SL * .88, SL * 1.08, 3); cr = cloth(CR * .84, CR * 1.14, 4)

    def top(a, y, P):
        k = smooth(1.12, 1.44, y)
        c = mix(ink(a * .15, y), iv(a * .15, y), (0.35 + 0.65 * k)[..., None])
        return c, 0 * a, 0 * a

    def hem_(a, d, P, R, hem, side):
        x = a * .26; y = P[..., 1]
        m = hills(x, np.clip((y - .09) / .52, 0, 1), 7, rows=4)
        c = mix(iv(x, y), ink(x, y), (smooth(.74, .12, y) * .88)[..., None])
        c = c * (1 - .78 * m * smooth(.68, .54, y))[..., None]
        w_pat = p_wave(x, (hem - .014) / .085, .052) * area(np.abs(hem - .056) - .042, .001)
        e = edges(area(hem - .011), line(hem - .102, .0022), area(side - .012))
        c = tint(c, GD, edges(e, .82 * w_pat))
        return c, .0012 * edges(e, w_pat), edges(e, w_pat)

    def sleeve(a, v, P, end):
        x = a * .10; k = smooth(.32, 1., v)
        c = mix(iv(x, P[..., 1]), ink(x, P[..., 1]), (k * .82)[..., None])
        e = edges(area(end - .010), line(end - .068, .002))
        p = p_wave(x, (end - .012) / .054, .048) * area(np.abs(end - .040) - .026)
        return tint(c, GD, edges(e, .85 * p)), .0011 * edges(e, p), edges(e, p)

    f.robe_top(top, inner=IV)
    f.skirt('under', lambda a, d, P, R, h, s: (iv(a * .2, P[..., 1]), 0 * a, 0 * a), hem=.065, wide=(.255, .225), off=-.012, seed=5., full=(8, 38), lite=(4, 20), closed=True)
    f.skirt('robe', hem_, hem=.090, wide=(.312, .280), n=12, deep=.034, seed=3.1, gap=.66, face=-.08, hips=1.02, full=(13, 62), lite=(8, 34))
    put_collars(f, bordered(ink, INK, GD), iv, shift=.020, tall=.042)
    f.sleeve(sleeve, end=.870, open_=(.052, .185), droop=.21, lining=CR * .82, full=(13, 20), lite=(8, 11))
    f.hands()

    # Noble sculpted face with subtle cinnabar forehead Dao-mark + long cascading ink hair
    hair = f.cap(thick=.014, part=.08)
    f.head(iris='#283546', lip='#9c5a52', brow='#14151a', shadow='#9e7d70', stern=.28, mark='#c23b2b')
    f.mane(end=.88, wide=1.14, n=10, seed=6)
    f.side_locks(hair, end=1.30, w=.010)
    f.fringe([(1, 1.18, 1.60, .011), (-1, 1.16, 1.58, .011), (1, .84, 1.24, .009), (-1, .82, 1.22, .009), (1, .45, .96, .007)], part=.12)
    f.wuxia_bangs(part=0.10, seed=1)
    f.bun((0, 1.780, -.032), (.034, .040, .034))

    # Antique-Gold Scholar Hair Crown + Pierced White-Jade Hairpin + Flowing Ink-Gold Ribbon Tails
    gld = plain(GD, .18, 4, 40, 40); jad = plain(JD, .12); ink_m = plain(INK * 1.4, .16)
    # 1. Hàn Mặc Unique Accessories: Scholar Ring-Crown + Long Jade Hairpin + Hip Calligraphy Scroll Tube (Họa Quyển) + Jade Seal
    torus(f, 'crown', (0, 1.762, -.032), .034, .009, (0, 1, -.08), gld, only('head'), METAL, (14, 6), (8, 4))
    f.rod('jadepin', [(-.102, 1.776, -.032), (0, 1.784, -.032), (.102, 1.792, -.032)], [.0038, .0048, .0030], jad, only('head'), METAL, full=(3, 6), lite=(2, 4))
    # 3D Rolled Calligraphy Scroll Tube (Họa Quyển) slung cleanly at front-left hip (clear of sleeve!)
    f.rod('hscroll_body', [(.145, 1.045, .108), (.195, .960, .062), (.235, .870, .012)], [.019, .020, .019], plain(IV, .10), w_trunk, CLOTH, full=(8, 8), lite=(4, 5))
    f.ball_part('hscroll_cap1', (.142, 1.049, .111), (.022, .011, .022), gld, w_trunk, METAL, (4, 8), (3, 5))
    f.ball_part('hscroll_cap2', (.238, .866, .009), (.022, .011, .022), gld, w_trunk, METAL, (4, 8), (3, 5))
    # Carved Ink-Jade Scholar Seal hanging on right hip cord
    f.rod('hseal_cord', [(-.152, 1.065, .068), (-.162, .995, .074), (-.166, .935, .076)], [.0022, .0022, .0024], plain(CR, .12), w_trunk, CLOTH, full=(5, 4), lite=(3, 3))
    f.ball_part('hseal_jade', (-.166, .925, .076), (.014, .018, .014), jad, w_trunk, METAL, (5, 8), (3, 5))
    for i, (x, e) in enumerate([(-.014, 1.38), (.014, 1.34)]):
        f.lock(f'crowntail{i}', [(x, 1.755, -.058), (x * 2.2, 1.68, -.118), (x * 2.6, 1.54, -.132), (x * 3.1, e, -.145)], [.007, .011, .012, .011], [.0018] * 4, w_mane, (8, 5), (4, 4))
        f.parts[-1].paint = lambda u, v, P: (tint(cr(u * .1, v * .5), GD, area(np.minimum(u, 1 - u) - .10, .02)), 0 * v, area(np.minimum(u, 1 - u) - .10, .02))
        f.parts[-1].mat = CLOTH

    # Layered Ink-Obsidian Cloud-Scroll Shoulder Mantle with Antique-Gold Border
    petal = lambda n, h, s_=0.: (lambda a: h * (1 - np.abs(np.cos((a * n + s_) / 2)) ** .65))
    f.mantle('mantle0', 1.482, 1.320, .072, .258, lambda a, v, P, end: (lambda e, m: (tint(mix(ink(a * .2, v), sl(a * .2, v), (.45 * smooth(1., .2, v))[..., None]) * (1 - .14 * m)[..., None], GD, e), .0012 * e, e))(edges(area(1 - v - .048, .012), line(1 - v - .11, .010, .004)), np.abs(np.sin(a * 8)) ** 5), petal(8, .042, 0.), arm=.44, fold_=.005, full=(7, 36), lite=(4, 18))

    # Crimson-Gold Waist Sash + Gold Clasp + White-Jade Pendant + Twin Flowing Silk Tails
    f.belt('sash', 1.030, 1.138, .011, lambda x, v, P: (tint(cr(x, P[..., 1]) * (.86 + .22 * noise(x * 9, v * 5))[..., None], GD, edges(line(v - .07, .035, .01), line(v - .93, .035, .01))), .002 * noise(x * 9, v * 5), edges(line(v - .07, .035, .01), line(v - .93, .035, .01))))
    f.belt('goldcord', 1.076, 1.092, .019, lambda x, v, P: (GD * (.82 + .32 * np.abs(np.sin((x * 65 + v) * np.pi)))[..., None], .002 * np.abs(np.sin((x * 65 + v) * np.pi)), 1. + 0 * v), .004)
    f.tails('tail', [(-.016, .64, -.025, .042), (.020, .54, .025, .038)], lambda u, v, L: (tint(mix(iv(u * .04, v * L), ink(u * .04, v * L), (smooth(.35, 1., v) * .85)[..., None]), GD, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .006))), 0 * v, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .006))), out=.048)
    f.ball_part('jade', (.004, 1.084, .122), (.022, .024, .009), plain(JD, .12), w_trunk, METAL, (6, 10), (3, 7))

    # Fitted Dark-Ink Trousers & Gold-Trimmed Cloud Boots
    f.legs(lambda a, v, P: (ink(a * .06, P[..., 1]), 0 * v, 0 * v), lambda a, v, P: (tint(INK * .85 * np.ones(v.shape + (1,)), GD, area(np.abs(P[..., 1] - .072) - .0035) * (P[..., 2] > .05)), 0 * v, area(np.abs(P[..., 1] - .072) - .0035) * (P[..., 2] > .05)), shaft=.34)

    # Signature Scabbarded Immortal Sword on Back
    sword(f, (-.210, 1.62, -.162), (.175, .78, -.192), only('chest'))
    return f


# ---------- 8. bach-huyet-nu: Bạch Tuyết Tiên Tử (Nữ · Asymmetric Petal-Cut Gown + Back Frost Cape + Floating Ribbon) ----------
def bach_huyet_nu():
    f = Figure(fem=True, broad=.94, waist=.88, skin='#f4dcd0', hair=('#161922', '#3d4558'))
    f.tip = (rgb('#a8cde0'), .85, 1.24, .88)
    W = rgb('#f0f4f5'); ICE = rgb('#9ec0d4'); D = rgb('#24435c'); SIL = rgb('#dce6f0'); GD = rgb('#d9ba76')
    wh = cloth(W * .92, W, 1); ic = cloth(ICE * .88, ICE * 1.06, 2); dk = cloth(D * .85, D * 1.15, 3)

    def top(a, y, P): return mix(ic(a * .15, y), wh(a * .15, y), smooth(1.08, 1.44, y)[..., None]), 0 * a, 0 * a
    def hem_(a, d, P, R, hem, side):
        x = a * .25; y = P[..., 1]
        c = mix(wh(x, y), dk(x, y), (smooth(.72, .08, y) * .78)[..., None])
        w_p = p_wave(x, (hem - .014) / .09, .046) * area(np.abs(hem - .058) - .044, .001)
        e = edges(area(hem - .011), line(hem - .106, .002), area(side - .011))
        return tint(tint(c, W, .85 * w_p), SIL, e), .0012 * edges(e, w_p), edges(e, w_p)
    def sleeve(a, v, P, end):
        x = a * .10; c = mix(wh(x, P[..., 1]), ic(x, P[..., 1]), (smooth(.3, 1., v) * .72)[..., None])
        e = edges(area(end - .010), line(end - .064, .002)); p = p_wave(x, (end - .012) / .05, .044) * area(np.abs(end - .036) - .024)
        return tint(tint(c, W, .85 * p), SIL, e), .001 * edges(e, p), edges(e, p)

    f.robe_top(top, inner=W)
    f.skirt('under', lambda a, d, P, R, h, s: (wh(a * .2, P[..., 1]), 0 * a, 0 * a), hem=.055, wide=(.260, .232), off=-.012, seed=4., full=(8, 40), lite=(4, 22), closed=True)
    # Asymmetric petal-cut split fairy overskirt (higher in front-side, sweeping low behind!)
    f.skirt('robe', hem_, hem=.16, wide=(.315, .285), n=13, deep=.038, seed=2.4, gap=.82, face=-.16, lap=.42,
            cut=lambda a, u: .095 * np.cos(a) + .048 * np.sin(3. * a + .4), full=(13, 62), lite=(8, 36))
    put_collars(f, bordered(dk, D, SIL), wh)
    f.sleeve(sleeve, end=.855, open_=(.050, .248), droop=.32, lining=ICE * .92, full=(14, 22), lite=(8, 11))
    f.hands()
    # Sweeping translucent frost-silk fairy cape
    f.mantle('frostcape', 1.495, .64, .12, .38,
             lambda a, v, P, end: (tint(mix(wh(a * .18, P[..., 1]), ic(a * .18, P[..., 1]), (.72 * smooth(.2, .85, v))[..., None]), SIL, area(end - .015)), .0012 * area(end - .015), area(end - .015)),
             cut=lambda a: .11 * np.sin(2. * a + .5) + .04 * np.sin(5. * a), a0=1.22, a1=4.84, full=(14, 38), lite=(7, 20), arm=.62, fold_=.012, n=9, deep=.88)
    hair = f.cap(thick=.014, part=0.)
    f.head(iris='#34546b', lip='#b85a62', brow='#1d202b', shadow='#c99392', stern=.05, mark='#7cb6d4')
    f.mane(end=.78, wide=1.15, n=10, seed=3); f.side_locks(hair, end=1.24, w=.009)
    f.fringe([(1, 1.20, 1.62, .011), (-1, 1.20, 1.62, .011), (1, .92, 1.34, .009), (-1, .92, 1.34, .009), (1, .52, 1.00, .007), (-1, .52, 1.00, .007)])
    f.wuxia_bangs(part=0.0, seed=11)
    # 2. Bạch Tuyết Unique Silhouette: Twin High Fairy Hair-Loops (Song Hoàn Kế) + Delicate Silver-Pearl Combs + High Empire-Waist Ruqun Sash!
    f.bun((-.052, 1.766, -.026), (.034, .032, .030), name='bunL')
    f.bun((.052, 1.766, -.026), (.034, .032, .030), name='bunR')
    sil = plain(SIL, .14); prl = plain(rgb('#eef5f8'), .08)
    for e, n in ((1, 'L'), (-1, 'R')):
        f.rod('fcomb' + n, [(e * .022, 1.772, .006), (e * .062, 1.788, -.004), (e * .096, 1.768, -.016)], [.003, .008, .003], sil, only('head'), METAL, r2=[.002] * 3, full=(5, 5), lite=(3, 4), twin=None if e > 0 else 'fcombL')
        f.rod('fpearl' + n, [(e * .088, 1.758, -.012), (e * .094, 1.702, -.008), (e * .096, 1.648, -.006)], [.0014, .0022, .0052], prl, only('head'), METAL, full=(5, 5), lite=(3, 4), twin=None if e > 0 else 'fpearlL')
    # High Empire-Waist Tang/Song Fairy Sash (Tề Hung Nhu Quần at y=1.16..1.25 — completely different silhouette!)
    f.belt('sash', 1.158, 1.252, .011, lambda x, v, P: (tint(dk(x, P[..., 1]), SIL, edges(line(v - .08, .04, .01), line(v - .92, .04, .01))), .002 * noise(x * 9, v * 5), edges(line(v - .08, .04, .01), line(v - .92, .04, .01))))
    f.tails('tail', [(-.045, .52, -.04, .044), (.050, .48, .04, .042), (-.135, .44, -.08, .028)], lambda u, v, L: (tint(mix(ic(u * .04, v * L), wh(u * .04, v * L), smooth(.2, 1., v)[..., None]), SIL, edges(area(np.minimum(u, 1 - u) - .07, .02), area(1 - v - .02, .005))), 0 * v, edges(area(np.minimum(u, 1 - u) - .07, .02), area(1 - v - .02, .005))), out=.04)
    f.ball_part('jade', (.002, 1.204, .128), (.024, .020, .009), plain(rgb('#b8e6f2'), .10), w_trunk, METAL, (6, 10), (3, 7))
    f.legs(lambda a, v, P: (wh(a * .06, P[..., 1]), 0 * v, 0 * v), lambda a, v, P: (tint(D * .9 * np.ones(v.shape + (1,)), SIL, area(np.abs(P[..., 1] - .07) - .003) * (P[..., 2] > .06)), 0 * v, 0 * v), shaft=.30)
    K = np.array([(.290, .44, .02), (.298, .66, -.02), (.280, .92, -.06), (.265, 1.08, -.02), (.238, 1.12, -.10), (.13, 1.08, -.195), (0, 1.05, -.220), (-.13, 1.08, -.195), (-.238, 1.12, -.10), (-.265, 1.08, -.02), (-.280, .92, -.06), (-.298, .66, -.02), (-.290, .44, .02)])
    def rib(u, v): c = curve(K, v); x = (u - .5) * .14; q = np.abs(2 * v - 1); return c + vec(.10 * x * np.sin(v * 40), x * mix(1., .25, smooth(.45, .75, q)), x * smooth(.45, .75, q) + .010 * np.sin(v * 60 + u * 4))
    def w_rib(P, u, v): k = smooth(.10, .24, np.abs(P[..., 0])); r = P[..., 0] > 0; return w17(chest=(1 - k) * .4, spine=(1 - k) * .6, foreL=k * r, foreR=k * ~r)
    f.add(Patch('ribbon', rib, (44, 2), (22, 1), (.16, 2.4), lambda u, v, P: (tint(mix(wh(u * .1, v * 2.4), ICE, (.55 * smooth(.35, 0, np.minimum(v, 1 - v)))[..., None]), GD, area(np.minimum(u, 1 - u) - .05, .02)), 0 * v, area(np.minimum(u, 1 - u) - .05, .02)), w_rib, closed=False, tex=.7, middle=lambda P: vec(0 * P[..., 0], P[..., 1], .1 + 0 * P[..., 0])))
    return f


# ---------- 9. kim-dan-de: Kim Đan Chiến Tôn (Nam · Split War-Coat + Sweeping Cape + One-Sided Gold Shoulder Crest + Fitted Bracers + Ponytail) ----------
def kim_dan_de():
    f = Figure(fem=False, broad=1.10, waist=.96, skin='#e3bfa3', hair=('#121010', '#383028'))
    f.tip = (rgb('#e2b652'), .85, 1.25, .90)
    BK = rgb('#1b1815'); BR = rgb('#4a3520'); GD = rgb('#e2b652'); IV = rgb('#e8dcc4'); CR = rgb('#7d2219')
    bk = cloth(BK * .85, BK * 1.18, 1); br = cloth(BR * .85, BR * 1.12, 2); iv = cloth(IV * .9, IV, 3); cr = cloth(CR * .85, CR * 1.15, 4)

    def top(a, y, P): return mix(bk(a * .15, y), br(a * .15, y), (smooth(1.06, 1.44, y) * .55)[..., None]), 0 * a, 0 * a
    def hem_(a, d, P, R, hem, side):
        x = a * .26; y = P[..., 1]
        m = hills(x, np.clip((y - .18) / .48, 0, 1), 14, rows=4)
        c = mix(bk(x, y), br(x, y), (smooth(.70, .18, y) * .72)[..., None])
        c = tint(c, GD * .9, .55 * m * smooth(.65, .45, y))
        st = p_step(x, (hem - .015) / .095, .058) * area(np.abs(hem - .062) - .046, .001)
        e = edges(area(hem - .014), line(hem - .112, .0024), area(side - .014))
        return tint(c, GD, edges(e, .90 * st)), .0013 * edges(e, st), edges(e, st)
    def sleeve(a, v, P, end):
        x = a * .10; c = mix(bk(x, P[..., 1]), br(x, P[..., 1]), (smooth(.35, 1., v) * .65)[..., None])
        e = edges(area(end - .011), line(end - .055, .002))
        return tint(c, GD, e), .0012 * e, e

    f.robe_top(top, inner=IV)
    f.skirt('under', lambda a, d, P, R, h, s: (iv(a * .2, P[..., 1]), 0 * a, 0 * a), hem=.28, wide=(.245, .218), off=-.016, seed=4., full=(8, 36), lite=(4, 20), closed=True)
    # High-split battle war-coat revealing gold-wrapped boots!
    f.skirt('robe', hem_, hem=.24, wide=(.312, .282), n=12, deep=.038, seed=2.8, gap=.92, face=-.22, lap=.48, hips=1.05,
            cut=lambda a, u: .125 * np.cos(a) + .042 * np.sin(3. * a + .3), full=(13, 62), lite=(8, 34))
    put_collars(f, bordered(bk, BK, GD), iv, shift=.020, tall=.046)
    # Fitted warrior sleeves + flared forged-gold bracer cuffs!
    f.sleeve(sleeve, end=.875, open_=(.054, .118), droop=.055, lining=CR * .85, full=(13, 20), lite=(8, 11), tight=1.10)
    f.cuff('goldcuffs', .865, .995, .058, lambda a, v, P: (tint(GD * (.78 + .25 * fbm(P[..., 0] * 40, P[..., 1] * 50, 9, 3))[..., None], BK, line(np.sin(a * 4. + v * 9.), .12, .03)), .0012 * line(np.sin(a * 4.), .12, .03), 1. + 0 * v), METAL, flare=.011)
    f.hands()
    # Sweeping back War-General Cape + Asymmetrical One-Sided Gold Shoulder Armor Crest!
    f.mantle('warcape', 1.515, .58, .15, .42,
             lambda a, v, P, end: (tint(mix(bk(a * .18, P[..., 1]), cr(a * .18, P[..., 1]), (.48 * smooth(.35, .95, v))[..., None]), GD, area(end - .018)), .0014 * area(end - .018), area(end - .018)),
             cut=lambda a: .13 * np.sin(2. * a + .5) + .045 * np.sin(5. * a), a0=1.12, a1=4.94, full=(15, 42), lite=(8, 22), arm=.68, fold_=.014, n=9, deep=.92)
    f.mantle('goldcrest', 1.520, 1.275, .148, .248,
             lambda a, v, P, end: (tint(GD * (.80 + .30 * fbm(P[..., 0] * 44, P[..., 1] * 50, 12, 3))[..., None], BK, line(np.sin(a * 5. + v * 7.), .12, .03)), .0015 * area(end - .02), 1. + 0 * v),
             cut=lambda a: .062 * np.cos(3. * a + .5), a0=.12, a1=1.52, full=(12, 30), lite=(7, 17), arm=.72, fold_=.004, n=8, deep=.86)
    hair = f.cap(thick=.014, part=.06)
    f.head(iris='#4d361c', lip='#96564c', brow='#161210', shadow='#8f6e5b', stern=.42, mark='#e2b652')
    f.mane(end=.92, wide=1.12, n=9, seed=7); f.side_locks(hair, end=1.34, w=.010)
    f.fringe([(1, 1.15, 1.58, .011), (-1, 1.15, 1.58, .011), (1, .80, 1.20, .009), (-1, .80, 1.20, .009)], part=.08)
    f.wuxia_bangs(part=0.08, seed=21)
    f.bun((0, 1.782, -.034), (.036, .038, .036))
    f.crown(metal=GD, gem=CR, tall=.080, c=(0, 1.786, -.034), pin=.148)
    f.pony((1.778, -.068), end=1.02, w=.056, n=7, seed=31)
    f.belt('sash', 1.025, 1.142, .014, lambda x, v, P: (tint(cr(x, P[..., 1]), GD, edges(line(v - .08, .04, .01), line(v - .92, .04, .01))), .002 * noise(x * 9, v * 5), edges(line(v - .08, .04, .01), line(v - .92, .04, .01))))
    f.tails('tail', [(-.12, .52, -.24, .046), (.13, .42, .18, .040), (-.20, .34, -.12, .028)], lambda u, v, L: (tint(bk(u * .04, v * L), GD, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .006))), 0 * v, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .006))), out=-.10)
    # 3. Kim Đan Unique Signature Prop: 3D Hanging Purple-Gold Alchemy Gourd (Tử Kim Hồ Lô) at right hip + Single Left Pauldron!
    f.ball_part('corejade', (.002, 1.086, .126), (.030, .030, .013), plain(GD, .15), w_trunk, METAL, (6, 10), (3, 7))
    gourd_m = plain(rgb('#c47c2a'), .14)
    f.ball_part('gourd_bot', (-.218, .928, .092), (.052, .058, .052), gourd_m, w_trunk, METAL, (8, 12), (4, 8))
    f.ball_part('gourd_top', (-.208, 1.002, .096), (.035, .037, .035), gourd_m, w_trunk, METAL, (7, 10), (4, 6))
    f.ball_part('gourd_cork', (-.204, 1.042, .098), (.013, .017, .013), plain(CR, .12), w_trunk, CLOTH, (4, 6), (3, 4))
    f.rod('gourd_cord', [(-.148, 1.068, .102), (-.196, 1.032, .098), (-.208, .978, .096)], [.0038, .0040, .0038], plain(CR, .12), w_trunk, CLOTH, full=(5, 5), lite=(3, 4))
    f.legs(lambda a, v, P: (bk(a * .06, P[..., 1]), 0 * v, 0 * v), lambda a, v, P: (tint(BK * .85 * np.ones(v.shape + (1,)), GD, area(np.abs(P[..., 1] - .072) - .004) * (P[..., 2] > .05)), 0 * v, area(np.abs(P[..., 1] - .072) - .004) * (P[..., 2] > .05)), shaft=.42,
           wrap=lambda a, v, P: (tint(br(a * .05, P[..., 1]), GD, line(np.sin(P[..., 1] * 32. - a * .14), .10, .02)), .0012 * line(np.sin(P[..., 1] * 32.), .10, .02), .45 + 0 * v))
    sword(f, (-.235, 1.48, -.320), (.185, .82, -.355), only('chest'), wood='#3b2218', metal='#e2b652', wrap='#7d2219')
    return f


# ---------- 10. nguyen-anh-ma: Huyết Nguyệt Ma Tôn (Nam · Jagged Assassin Coat + One-Sided Blood Cape + Gauntlets + Eclipse Halo) ----------
def nguyen_anh_ma():
    f = Figure(fem=False, broad=1.08, waist=.95, skin='#e6cfc2', hair=('#22242c', '#888fa3'))
    f.tip = (rgb('#d63428'), .85, 1.28, .92)
    OB = rgb('#141218'); CR = rgb('#6e1216'); RD = rgb('#d63428'); GD = rgb('#c89248')
    ob = cloth(OB * .85, OB * 1.25, 1); cr = cloth(CR * .85, CR * 1.18, 2)

    def top(a, y, P):
        co, gl = bolts(a / TAU + .5, np.clip((y - 1.05) / .42, 0, 1), 19, n=4, w=.0028)
        return tint(ob(a * .15, y), RD, np.clip(co + .45 * gl, 0, 1)), .001 * co, co
    def hem_(a, d, P, R, hem, side):
        x = a * .26; y = P[..., 1]
        c = mix(ob(x, y), cr(x, y), (smooth(.66, .16, y) * .85)[..., None])
        fl = p_flame(x, (hem - .014) / .11, .052) * area(np.abs(hem - .068) - .054, .001)
        co, gl = bolts(a / TAU + .5, np.clip((y - .16) / .70, 0, 1), 23, n=5, w=.0026)
        e = edges(area(hem - .012), area(side - .012))
        c = tint(tint(c, RD, np.clip(.85 * fl + co + .4 * gl, 0, 1)), GD, e)
        return c, .0012 * edges(e, fl), edges(e, fl, co)
    def sleeve(a, v, P, end):
        x = a * .10; c = mix(ob(x, P[..., 1]), cr(x, P[..., 1]), (smooth(.35, 1., v) * .82)[..., None])
        e = edges(area(end - .010), line(end - .052, .002))
        return tint(c, RD, e), .0011 * e, e

    f.robe_top(top, inner=CR)
    f.skirt('under', lambda a, d, P, R, h, s: (ob(a * .2, P[..., 1]), 0 * a, 0 * a), hem=.34, wide=(.242, .214), off=-.016, seed=4., full=(8, 36), lite=(4, 20), closed=True)
    # Jagged diagonal-cut abyssal demon coat!
    f.skirt('robe', hem_, hem=.28, wide=(.315, .282), n=12, deep=.042, seed=1.9, gap=.94, face=-.24, lap=.50, hips=1.04,
            cut=lambda a, u: .14 * np.cos(a) + .065 * np.sin(4. * a + .7), full=(13, 62), lite=(8, 34))
    put_collars(f, bordered(ob, OB, RD), cr, shift=.020, tall=.048)
    f.sleeve(sleeve, end=.878, open_=(.052, .112), droop=.045, lining=RD * .75, full=(13, 20), lite=(8, 11), tight=1.12)
    f.cuff('demoncuff', .868, .995, .056, lambda a, v, P: (tint(OB * (.85 + .25 * fbm(P[..., 0] * 40, P[..., 1] * 50, 5, 3))[..., None], RD, line(np.sin(a * 3. + v * 8.), .12, .03)), .0012 * line(np.sin(a * 3.), .12, .03), .75 + 0 * v), METAL, flare=.012)
    f.hands()
    # One-sided dramatic crimson-black shoulder cape swept across the left!
    f.mantle('demoncape', 1.518, .66, .14, .40,
             lambda a, v, P, end: (tint(mix(ob(a * .18, P[..., 1]), cr(a * .18, P[..., 1]), (.75 * smooth(.25, .90, v))[..., None]), RD, area(end - .018)), .0014 * area(end - .018), area(end - .018)),
             cut=lambda a: .14 * np.sin(3. * a + .6), a0=.35, a1=3.55, full=(14, 38), lite=(7, 20), arm=.70, fold_=.015, n=9, deep=.92)
    hair = f.cap(thick=.015, part=-.10)
    f.head(iris='#b82a24', lip='#7d3c3a', brow='#141216', shadow='#6b4852', stern=.55, mark='#d63428')
    f.mane(end=.82, wide=1.18, n=11, seed=12); f.side_locks(hair, end=1.26, w=.011)
    f.fringe([(1, 1.18, 1.60, .012), (-1, 1.18, 1.60, .012), (1, .84, 1.24, .010), (-1, .84, 1.24, .010)], part=-.12)
    f.wuxia_bangs(part=-0.10, seed=31)
    f.bun((0, 1.782, -.034), (.036, .038, .036))
    # 4. Huyết Nguyệt Ma Tôn Unique Accessories: Asymmetric Broken-Crescent Blood Blade Hairpin + Hanging Demon Soul-Bell on Left Hip!
    f.crown(metal=OB * 1.8, gem=RD, tall=.082, c=(0, 1.786, -.034), pin=.150)
    rby_m = plain(RD, .14); ob_m = plain(OB * 1.8, .16)
    f.rod('mcrescent', [(-.045, 1.772, -.020), (.028, 1.825, -.010), (.115, 1.868, -.028)], [.004, .015, .002], rby_m, only('head'), METAL, r2=[.002] * 3, full=(7, 6), lite=(4, 4), face=(.2, .1, 1))
    f.rod('mbell_chain', [(.168, 1.062, .052), (.182, .982, .048), (.190, .912, .044)], [.0028, .0028, .0032], ob_m, w_trunk, METAL, full=(6, 4), lite=(3, 3))
    f.ball_part('mbell_body', (.192, .886, .042), (.024, .032, .024), rby_m, w_trunk, METAL, (6, 10), (3, 6))
    f.ball_part('mruby', (.002, 1.086, .126), (.024, .028, .011), rby_m, w_trunk, METAL, (6, 10), (3, 6))
    f.pony((1.776, -.068), end=.98, w=.058, n=8, seed=23)
    ch = only('chest'); o = np.array([0, 1.595, -.205]); pale = plain(RD, .18)
    def arc(R0, R1, th, a0, a1, w0):
        def at(u, v): a = (np.asarray(u, float) - .5) * TAU; b = mix(a0, a1, v); w_ = w0 * np.sin(np.pi * np.clip(v, .0, 1)) ** .8 + .0014; r = R0 + (R1 - R0) * np.sin(np.pi * v) + np.sin(a) * w_; return o + vec(np.sin(b) * r, np.cos(b) * r, np.cos(a) * th * (.3 + .7 * np.sin(np.pi * np.clip(v, 0, 1))))
        return at
    mid_ = lambda P: np.broadcast_to(P[:, :-1].mean(1, keepdims=True), P.shape)
    f.add(Patch('eclipse1', arc(.275, .260, .007, -2.5 + .4, 2.5 + .4, .026), (40, 6), (20, 4), (.06, 1.3), plain(GD, .15), ch, METAL, middle=mid_, tex=1.2))
    f.add(Patch('eclipse2', arc(.215, .215, .004, .4, 3.8, .0055), (24, 5), (12, 4), (.02, .7), pale, ch, METAL, middle=mid_))
    for k in range(5): b = -2.0 + .4 + k * 1.02; f.ball_part(f'dstar{k}', o + [math.sin(b) * .315, math.cos(b) * .315, 0], (.0095, .0135, .005), pale, ch, METAL, (4, 6), (2, 4))
    f.belt('sash', 1.028, 1.138, .014, lambda x, v, P: (tint(cr(x, P[..., 1]), GD, edges(line(v - .08, .04, .01), line(v - .92, .04, .01))), .002 * noise(x * 9, v * 5), edges(line(v - .08, .04, .01), line(v - .92, .04, .01))))
    f.tails('tail', [(-.13, .58, -.22, .046), (.14, .46, .20, .040), (-.21, .36, -.12, .028)], lambda u, v, L: (tint(mix(ob(u * .04, v * L), cr(u * .04, v * L), smooth(.3, 1., v)[..., None]), RD, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .006))), 0 * v, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .006))), out=-.10)
    f.legs(lambda a, v, P: (ob(a * .06, P[..., 1]), 0 * v, 0 * v), lambda a, v, P: (tint(OB * .85 * np.ones(v.shape + (1,)), RD, area(np.abs(P[..., 1] - .072) - .004) * (P[..., 2] > .05)), 0 * v, area(np.abs(P[..., 1] - .072) - .004) * (P[..., 2] > .05)), shaft=.42,
           wrap=lambda a, v, P: (tint(cr(a * .05, P[..., 1]), RD, line(np.sin(P[..., 1] * 36. - a * .12), .10, .02)), .0012 * line(np.sin(P[..., 1] * 36.), .10, .02), .35 + 0 * v))
    sword(f, (-.238, 1.48, -.325), (.185, .80, -.360), only('chest'), wood='#241014', metal='#d63428', wrap='#141218')
    return f


# ---------- 11. hoa-than-nu: Phượng Hoàng Thần Nữ (Nữ · Royal Phoenix Crown + Vân Kiên Cloud Collar + Gold Shoulder Wings + Brocade Empress Train) ----------
def hoa_than_nu():
    f = Figure(fem=True, broad=.96, waist=.88, skin='#f2d5c4', hair=('#181114', '#4d2b2b'))
    f.tip = (rgb('#e86228'), .85, 1.26, .90)
    CR = rgb('#741414'); DK = rgb('#1d0d13'); FL = rgb('#df5822'); GD = rgb('#e8b850'); IV = rgb('#efe1cc'); RB = rgb('#b81818')
    cr = cloth(CR * .82, CR * 1.18, 1); dk = cloth(DK * .82, DK * 1.22, 2); iv = cloth(IV * .90, IV, 3)

    def top(a, y, P):
        x = a * .16
        c = mix(dk(x, y), cr(x, y), smooth(1.04, 1.44, y)[..., None])
        # Embroidered antique-gold phoenix-cloud filigree across bodice & collar
        broc = p_flame(x * 1.4, np.clip((y - 1.08) / .34, 0, 1), .036) * smooth(1.06, 1.24, y)
        vtrim = line(np.abs(a) - .32, .022) * smooth(1.18, 1.46, y)
        g = edges(.55 * broc, vtrim)
        return tint(c, GD, g), .0014 * g, g
    def under_(a, d, P, R, hem, side):
        # Ivory silk underskirt with delicate gold cloud-scroll hem embroidery (no plain white sheet!)
        x = a * .22; y = P[..., 1]
        c = mix(iv(x, y), CR * .22 + iv(x, y) * .78, (smooth(.26, .04, hem) * .45)[..., None])
        fl = p_flame(x * 1.2, (hem - .012) / .085, .042) * area(np.abs(hem - .052) - .040, .001)
        e = edges(area(hem - .009), line(hem - .098, .0022), .75 * fl)
        return tint(c, GD, e), .0012 * e, e
    def hem_(a, d, P, R, hem, side):
        x = a * .26; y = P[..., 1]
        c = mix(cr(x, y), dk(x, y), (smooth(.70, .08, y) * .82)[..., None])
        fl = p_flame(x, (hem - .014) / .13, .046) * area(np.abs(hem - .078) - .064, .001)
        # Upper woven phoenix damask medallions on outer crimson train
        damask = p_flame(x * 1.5, np.clip((y - .38) / .45, 0, 1), .032) * smooth(.28, .55, y) * .42
        e = edges(area(hem - .012), line(hem - .145, .0026), line(hem - .158, .0016), area(side - .014), line(side - .026, .002))
        return tint(tint(c, FL, .80 * fl), GD, edges(e, .58 * fl, damask)), .0015 * edges(e, fl, damask), edges(e, fl, damask)
    def sleeve(a, v, P, end):
        x = a * .10; c = mix(cr(x, P[..., 1]), dk(x, P[..., 1]), (smooth(.32, 1., v) * .76)[..., None])
        fl = p_flame(x, (end - .012) / .085, .042) * area(np.abs(end - .054) - .042)
        e = edges(area(end - .011), line(end - .096, .0024), line(end - .108, .0015))
        return tint(tint(c, FL, .82 * fl), GD, edges(e, .58 * fl)), .0014 * edges(e, fl), edges(e, fl)

    f.robe_top(top, inner=IV)
    f.skirt('under', under_, hem=.055, wide=(.260, .232), off=-.012, seed=4., full=(10, 44), lite=(5, 22), closed=True)
    # High-front, floor-sweeping back Phoenix Empress split train!
    f.skirt('robe', hem_, hem=.20, wide=(.328, .298), n=14, deep=.042, seed=1.6, gap=.86, face=-.18, lap=.44,
            cut=lambda a, u: .148 * np.cos(a) + .042 * np.sin(3. * a), full=(13, 62), lite=(8, 36))
    put_collars(f, bordered(cr, CR, GD), iv, shift=.018, tall=.042)
    f.sleeve(sleeve, end=.862, open_=(.048, .210), droop=.26, lining=GD * .84, full=(13, 20), lite=(8, 11))
    # Forged Antique-Gold Phoenix Wrist Bracers (Phượng Hộ Uyển)
    f.cuff('phxcuff', .858, .982, .052, lambda a, v, P: (tint(DK * (.85 + .25 * fbm(P[..., 0] * 40, P[..., 1] * 50, 7, 3))[..., None], GD, edges(line(v - .12, .05, .01), line(v - .88, .05, .01), line(np.sin(a * 4. + v * 6.), .14, .03))), .0014 * line(np.sin(a * 4.), .14, .03), .88 + 0 * v), METAL, flare=.012)
    f.hands()
    # Royal Embroidered Cloud-Collar Yoke (Vân Kiên) draping over shoulders & upper chest!
    f.mantle('vankien', 1.486, 1.24, .11, .26,
             lambda a, v, P, end: (tint(mix(dk(a * .22, P[..., 1]), cr(a * .22, P[..., 1]), smooth(.15, .85, v)[..., None]), GD, edges(area(end - .016), line(end - .028, .0025), .48 * p_flame(a * .35, (end - .012) / .075, .032) * area(np.abs(end - .048) - .036))), .0016 * area(end - .028), edges(area(end - .016), line(end - .028, .0025))),
             cut=lambda a: .048 * np.cos(4. * a) + .022 * np.cos(8. * a), a0=-3.05, a1=3.05, full=(10, 36), lite=(6, 20), arm=.42, fold_=.005, n=8, deep=.35)
    # Broad Sweeping Crimson-Gold Phoenix Back Cape with feathered tail cut!
    f.mantle('phoenixcape', 1.502, .44, .135, .44,
             lambda a, v, P, end: (tint(mix(dk(a * .18, P[..., 1]), cr(a * .18, P[..., 1]), smooth(.10, .65, v)[..., None]), GD, edges(area(end - .020), line(end - .038, .0028), .62 * p_flame(a * .24, (end - .015) / .12, .042) * area(np.abs(end - .072) - .056))), .0016 * area(end - .024), edges(area(end - .020), line(end - .038, .0028))),
             cut=lambda a: .16 * np.sin(2. * a + .55) + .06 * np.sin(5. * a), a0=1.14, a1=4.92, full=(15, 44), lite=(8, 22), arm=.64, fold_=.014, n=9, deep=.92)
    hair = f.cap(thick=.014, part=0.)
    f.head(iris='#8c3822', lip='#c43c38', brow='#241414', shadow='#c47264', stern=.18, mark='#e85028')
    f.mane(end=.74, wide=1.18, n=10, seed=5); f.side_locks(hair, end=1.22, w=.011)
    f.fringe([(1, 1.20, 1.60, .011), (-1, 1.20, 1.60, .011), (1, .86, 1.26, .009), (-1, .86, 1.26, .009)], part=0.)
    f.wuxia_bangs(part=0.0, seed=41)
    f.bun((0, 1.784, -.036), (.046, .034, .038))
    gld = plain(GD, .16); rby = plain(RB, .12)
    # Majestic 3-Tiered Golden Phoenix Crown (Phượng Quan) + Central Crest + Ruby Gem + Double Pearl Bộ Dao Earrings!
    # Crown front diadem arch
    f.rod('pcrown_band', [(-.076, 1.742, .012), (-.050, 1.776, .042), (0, 1.798, .054), (.050, 1.776, .042), (.076, 1.742, .012)], [.004, .008, .013, .008, .004], gld, only('head'), METAL, r2=[.0025] * 5, full=(10, 6), lite=(5, 4), face=(0, .3, 1))
    # Central Phoenix Crest Spire rising above the diadem
    f.rod('pcresta', [(0, 1.794, .048), (0, 1.842, .038), (0, 1.886, .018)], [.007, .015, .002], gld, only('head'), METAL, r2=[.0025] * 3, full=(6, 6), lite=(3, 4), face=(0, .2, 1))
    f.ball_part('pcrown_gem', (0, 1.806, .056), (.011, .015, .008), rby, only('head'), METAL, (5, 8), (3, 5))
    for e, n in ((1, 'L'), (-1, 'R')):
        # 3-Tiered Sweeping Golden Phoenix Wing-Pins on Crown
        for k, (ox, oy, oz, dx, dy, dz, w_) in enumerate((
            (.032, 1.790, .034, .052, .078, -.016, .018),
            (.064, 1.762, .006, .064, .046, -.020, .016),
            (.076, 1.740, -.012, .056, .008, -.024, .012),
        )):
            f.rod(f'pwing{k}{n}', [(e * ox, oy, oz), (e * (ox + dx * .52), oy + dy * .68, oz + dz), (e * (ox + dx), oy + dy, oz + dz * 2.1)], [.004, w_, .0025], gld, only('head'), METAL, r2=[.0018] * 3, full=(6, 6), lite=(3, 4), face=(e * .25, -.15, 1), twin=None if e > 0 else f'pwing{k}L', tex=1.5)
        # Double Hanging Golden Pearl Bộ Dao Tassel Chains framing the cheeks
        f.rod('pchain' + n, [(e * .082, 1.742, .002), (e * .092, 1.682, .006), (e * .090, 1.622, .008), (e * .088, 1.568, .010)], [.0016, .0016, .0022, .0056], gld, only('head'), METAL, full=(6, 4), lite=(3, 3), twin=None if e > 0 else 'pchainL')
        f.ball_part('pdrop' + n, (e * .088, 1.564, .010), (.006, .009, .006), rby, only('head'), METAL, (4, 6), (3, 4))
        # Sculpted 3D Golden Phoenix Shoulder Wing-Pauldrons (Phượng Dực Kiên Giáp)
        for k, (dy, dz, spread, w_) in enumerate(((.022, -.005, .075, .024), (-.010, -.018, .062, .020))):
            f.rod(f'pshldr{k}{n}', [(e * .142, 1.472 + dy, dz), (e * (.195 + spread * .45), 1.488 + dy * 1.4, dz - .010), (e * (.215 + spread), 1.466 + dy * 1.8, dz - .028)], [.006, w_, .004], gld, w_trunk, METAL, r2=[.003] * 3, full=(7, 6), lite=(4, 4), face=(e * .35, .65, .65), twin=None if e > 0 else f'pshldr{k}L')
    # Ornate Imperial Phoenix Waist Corset + Sculpted Gold Wing Clasp + Double Hanging Jade-Gold Pendant!
    f.belt('sash', 1.032, 1.158, .013, lambda x, v, P: (tint(dk(x, P[..., 1]), GD, edges(line(v - .06, .045, .01), line(v - .94, .045, .01), line(v - .50, .032, .01) * .55, .45 * p_flame(x * 1.6, v, .035))), .0022 * noise(x * 9, v * 5), edges(line(v - .06, .045, .01), line(v - .94, .045, .01))))
    f.tails('tail', [(-.10, .62, -.20, .048), (.11, .52, .16, .042), (-.18, .42, -.12, .030), (.02, .56, .18, .032)], lambda u, v, L: (tint(mix(cr(u * .04, v * L), dk(u * .04, v * L), smooth(.3, 1., v)[..., None]), GD, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .005))), 0 * v, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .005))), out=-.08)
    f.ball_part('ruby', (.002, 1.096, .122), (.028, .032, .012), rby, w_trunk, METAL, (6, 12), (4, 8))
    for e, n in ((1, 'L'), (-1, 'R')):
        f.rod('wbuckle' + n, [(e * .020, 1.098, .120), (e * .058, 1.112, .112), (e * .088, 1.096, .096)], [.006, .015, .004], gld, w_trunk, METAL, r2=[.003] * 3, full=(6, 5), lite=(3, 4), face=(e * .2, .1, 1), twin=None if e > 0 else 'wbuckleL')
        f.rod('wtassel' + n, [(e * .036, 1.052, .118), (e * .042, .960, .126), (e * .046, .875, .132)], [.0022, .0030, .0075], gld, w_trunk, METAL, full=(6, 4), lite=(3, 3), twin=None if e > 0 else 'wtasselL')
    f.legs(lambda a, v, P: (dk(a * .06, P[..., 1]), 0 * v, 0 * v), lambda a, v, P: (tint(CR * .9 * np.ones(v.shape + (1,)), GD, area(np.abs(P[..., 1] - .07) - .0035) * (P[..., 2] > .06)), 0 * v, 0 * v), shaft=.30)
    K = np.array([(.288, .44, .02), (.296, .66, -.02), (.278, .92, -.06), (.264, 1.08, -.02), (.236, 1.12, -.10), (.13, 1.08, -.195), (0, 1.05, -.220), (-.13, 1.08, -.195), (-.236, 1.12, -.10), (-.264, 1.08, -.02), (-.278, .92, -.06), (-.296, .66, -.02), (-.288, .44, .02)])
    def rib(u, v): c = curve(K, v); x = (u - .5) * .15; q = np.abs(2 * v - 1); return c + vec(.10 * x * np.sin(v * 40), x * mix(1., .25, smooth(.45, .75, q)), x * smooth(.45, .75, q) + .010 * np.sin(v * 60 + u * 4))
    def w_rib(P, u, v): k = smooth(.10, .24, np.abs(P[..., 0])); r = P[..., 0] > 0; return w17(chest=(1 - k) * .4, spine=(1 - k) * .6, foreL=k * r, foreR=k * ~r)
    f.add(Patch('fribbon', rib, (44, 2), (22, 1), (.16, 2.4), lambda u, v, P: (tint(mix(cr(u * .1, v * 2.4), FL, (.55 * smooth(.35, 0, np.minimum(v, 1 - v)))[..., None]), GD, area(np.minimum(u, 1 - u) - .06, .02)), 0 * v, area(np.minimum(u, 1 - u) - .06, .02)), w_rib, closed=False, tex=.7, middle=lambda P: vec(0 * P[..., 0], P[..., 1], .1 + 0 * P[..., 0])))
    return f


# ---------- 12. dai-thua-ton: Cửu Thiên Đế Tôn (Nam · Grand Split Emperor Coat + Floor-Sweeping Starlight Cloak + One-Sided Star Crest + Triple Halo + Silver Ponytail) ----------
def dai_thua_ton():
    f = Figure(fem=False, broad=1.10, waist=.95, skin='#eed8c8', hair=('#c4ccd9', '#eff4fc'))
    f.tip = (rgb('#f0cb6e'), .85, 1.28, .92)
    IND = rgb('#161d30'); ST = rgb('#34466b'); IV = rgb('#ede8dc'); GD = rgb('#f0cb6e'); SIL = rgb('#dce4f2')
    ind = cloth(IND * .85, IND * 1.22, 1); st = cloth(ST * .85, ST * 1.15, 2); iv = cloth(IV * .92, IV, 3)

    def top(a, y, P):
        co, gl = bolts(a / TAU + .5, np.clip((y - 1.05) / .42, 0, 1), 31, n=4, w=.0025)
        c = mix(ind(a * .15, y), iv(a * .15, y), (smooth(1.16, 1.46, y) * .65)[..., None])
        return tint(c, GD, np.clip(.7 * co + .35 * gl, 0, 1)), .001 * co, co
    def hem_(a, d, P, R, hem, side):
        x = a * .26; y = P[..., 1]
        c = mix(iv(x, y), ind(x, y), (smooth(.76, .12, y) * .90)[..., None])
        m = hills(x, np.clip((y - .12) / .50, 0, 1), 29, rows=4)
        c = c * (1 - .65 * m * smooth(.68, .52, y))[..., None]
        rg = p_ring(x, (hem - .015) / .105, .078) * area(np.abs(hem - .066) - .050, .001)
        co, gl = bolts(a / TAU + .5, np.clip((y - .12) / .72, 0, 1), 37, n=5, w=.0024)
        e = edges(area(hem - .012), line(hem - .122, .0024), area(side - .012))
        return tint(c, GD, edges(e, .88 * rg, .75 * co, .3 * gl)), .0013 * edges(e, rg), edges(e, rg, co)
    def sleeve(a, v, P, end):
        x = a * .10; c = mix(iv(x, P[..., 1]), ind(x, P[..., 1]), (smooth(.30, 1., v) * .85)[..., None])
        rg = p_ring(x, (end - .012) / .062, .058) * area(np.abs(end - .042) - .030)
        e = edges(area(end - .011), line(end - .076, .0022))
        return tint(c, GD, edges(e, .88 * rg)), .0012 * edges(e, rg), edges(e, rg)

    f.robe_top(top, inner=IV)
    f.skirt('under', lambda a, d, P, R, h, s: (iv(a * .2, P[..., 1]), 0 * a, 0 * a), hem=.09, wide=(.258, .228), off=-.014, seed=4., full=(8, 40), lite=(4, 22), closed=True)
    # Grand split Star-Emperor outer coat with wave-cut front opening!
    f.skirt('robe', hem_, hem=.16, wide=(.320, .288), n=14, deep=.040, seed=2.9, gap=.86, face=-.20, lap=.46, hips=1.04,
            cut=lambda a, u: .115 * np.cos(a) + .046 * np.sin(3. * a + .5), full=(13, 62), lite=(8, 36))
    put_collars(f, bordered(ind, IND, GD), iv, shift=.020, tall=.046)
    f.sleeve(sleeve, end=.872, open_=(.054, .148), droop=.12, lining=GD * .78, full=(13, 20), lite=(8, 11), tight=1.06)
    f.cuff('starcuff', .862, .985, .058, lambda a, v, P: (tint(IND * (.85 + .3 * fbm(P[..., 0] * 40, P[..., 1] * 50, 7, 3))[..., None], GD, line(np.sin(a * 4. + v * 8.), .12, .03)), .0012 * line(np.sin(a * 4.), .12, .03), .85 + 0 * v), METAL, flare=.010)
    f.hands()
    # Massive Floor-Sweeping Celestial Starlight Back Cloak + One-Sided Imperial Gold Shoulder Crest!
    f.mantle('starcloak', 1.518, .44, .15, .44,
             lambda a, v, P, end: (tint(mix(ind(a * .18, P[..., 1]), st(a * .18, P[..., 1]), (.55 * smooth(.2, .85, v))[..., None]), GD, area(end - .018)), .0014 * area(end - .018), area(end - .018)),
             cut=lambda a: .14 * np.sin(2. * a + .5) + .05 * np.sin(5. * a), a0=1.15, a1=4.90, full=(15, 42), lite=(8, 22), arm=.68, fold_=.014, n=9, deep=.92)
    f.mantle('starcrest', 1.522, 1.280, .145, .242,
             lambda a, v, P, end: (tint(GD * (.82 + .28 * fbm(P[..., 0] * 44, P[..., 1] * 50, 14, 3))[..., None], IND, line(np.sin(a * 4. + v * 6.), .12, .03)), .0014 * area(end - .02), 1. + 0 * v),
             cut=lambda a: .058 * np.cos(3. * a + .4), a0=.12, a1=1.48, full=(12, 30), lite=(7, 17), arm=.72, fold_=.004, n=8, deep=.86)
    hair = f.cap(thick=.015, part=.06)
    f.head(iris='#b89038', lip='#a8665e', brow='#7a8294', shadow='#8a7e88', stern=.32, mark='#f0cb6e')
    f.mane(end=.82, wide=1.18, n=11, seed=8); f.side_locks(hair, end=1.28, w=.010)
    f.fringe([(1, 1.18, 1.60, .011), (-1, 1.18, 1.60, .011), (1, .84, 1.24, .009), (-1, .84, 1.24, .009)], part=.08)
    f.wuxia_bangs(part=0.06, seed=51)
    f.bun((0, 1.784, -.034), (.038, .040, .038))
    # 5. Cửu Thiên Đế Tôn Unique Crown: Traditional Imperial Bead-Curtain Emperor Crown (Miện Quan — Flat Jade-Gold Board + 5 Front & 5 Back Pearl Strings!)
    f.crown(metal=GD, gem=SIL, tall=.078, c=(0, 1.788, -.034), pin=.148)
    gld_d = plain(GD, .16); sil_d = plain(SIL, .12); ind_m = plain(IND * 1.3, .14)
    # Horizontal Flat Imperial Mortarboard (Miện Bản: wide in Z, thin in Y!)
    f.rod('mian_board', [(-.086, 1.844, -.016), (0, 1.846, -.016), (.086, 1.844, -.016)], [.084, .086, .084], ind_m, only('head'), METAL, r2=[.006] * 3, full=(4, 6), lite=(3, 4), face=(0, 1, 0))
    f.rod('mian_rim', [(-.088, 1.845, .068), (0, 1.846, .070), (.088, 1.845, .068)], [.004, .0045, .004], gld_d, only('head'), METAL, full=(4, 5), lite=(3, 4))
    # 5 Delicate Front Golden Pearl Bead-Strings (Lưu) + 5 Back Strings
    for idx, bx in enumerate((-.066, -.033, 0.0, .033, .066)):
        f.rod(f'mliuF{idx}', [(bx, 1.840, .068), (bx, 1.772, .072), (bx, 1.712, .074)], [.0014, .0016, .0038], sil_d if idx % 2 else gld_d, only('head'), METAL, full=(5, 4), lite=(3, 3))
        f.rod(f'mliuB{idx}', [(bx, 1.840, -.100), (bx, 1.772, -.104), (bx, 1.712, -.106)], [.0014, .0016, .0038], gld_d, only('head'), METAL, full=(5, 4), lite=(3, 3))
    f.ball_part('dstar_gem', (.002, 1.088, .128), (.028, .032, .012), sil_d, w_trunk, METAL, (6, 12), (4, 8))
    f.pony((1.778, -.068), end=.96, w=.058, n=8, seed=41)
    ch = only('chest'); o = np.array([0, 1.600, -.205]); gld = plain(GD, .14, 4, 40, 40); silp = plain(SIL, .14)
    def arc(R0, R1, th, a0, a1, w0):
        def at(u, v): a = (np.asarray(u, float) - .5) * TAU; b = mix(a0, a1, v); w_ = w0 * np.sin(np.pi * np.clip(v, .0, 1)) ** .8 + .0014; r = R0 + (R1 - R0) * np.sin(np.pi * v) + np.sin(a) * w_; return o + vec(np.sin(b) * r, np.cos(b) * r, np.cos(a) * th * (.3 + .7 * np.sin(np.pi * np.clip(v, 0, 1))))
        return at
    mid_ = lambda P: np.broadcast_to(P[:, :-1].mean(1, keepdims=True), P.shape)
    f.add(Patch('halo1', arc(.280, .265, .007, -2.6 + .5, 2.6 + .5, .026), (40, 6), (20, 4), (.06, 1.3), gld, ch, METAL, middle=mid_, tex=1.2))
    f.add(Patch('halo2', arc(.215, .215, .004, .5, 3.8, .005), (24, 5), (12, 4), (.02, .7), silp, ch, METAL, middle=mid_))
    f.add(Patch('halo3', arc(.335, .335, .004, 3.3, 5.8, .005), (22, 5), (11, 4), (.02, .7), gld, ch, METAL, middle=mid_))
    for k in range(5): b = -2.0 + .5 + k * 1.02; f.ball_part(f'cstar{k}', o + [math.sin(b) * .325, math.cos(b) * .325, 0], (.0095, .0140, .005), silp, ch, METAL, (4, 6), (2, 4))
    f.belt('sash', 1.030, 1.142, .014, lambda x, v, P: (tint(ind(x, P[..., 1]), GD, edges(line(v - .08, .04, .01), line(v - .92, .04, .01))), .002 * noise(x * 9, v * 5), edges(line(v - .08, .04, .01), line(v - .92, .04, .01))))
    f.tails('tail', [(-.12, .64, -.24, .046), (.13, .54, .18, .040), (-.20, .40, -.12, .028)], lambda u, v, L: (tint(mix(iv(u * .04, v * L), ind(u * .04, v * L), smooth(.3, 1., v)[..., None]), GD, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .006))), 0 * v, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .006))), out=-.10)
    f.ball_part('starjade', (.002, 1.086, .125), (.026, .026, .011), silp, w_trunk, METAL, (6, 10), (3, 7))
    f.legs(lambda a, v, P: (ind(a * .06, P[..., 1]), 0 * v, 0 * v), lambda a, v, P: (tint(IND * .85 * np.ones(v.shape + (1,)), GD, area(np.abs(P[..., 1] - .072) - .004) * (P[..., 2] > .05)), 0 * v, area(np.abs(P[..., 1] - .072) - .004) * (P[..., 2] > .05)), shaft=.38,
           wrap=lambda a, v, P: (tint(st(a * .05, P[..., 1]), GD, line(np.sin(P[..., 1] * 34. - a * .12), .10, .02)), .0012 * line(np.sin(P[..., 1] * 34.), .10, .02), .40 + 0 * v))
    sword(f, (-.240, 1.48, -.335), (.188, .82, -.368), only('chest'), wood='#1c2438', metal='#f0cb6e', wrap='#dce4f2')
    return f


# ---------- 13. thanh-lien-kiem: Thanh Liên · Trúc Lâm Kiếm Quân (Nam · New Face + Emerald-Ivory Bamboo-Leaf Robe + Half-Shoulder Mantle + White-Jade Lotus Crown + Ribbon Streamers) ----------
def thanh_lien_kiem():
    f = Figure(fem=False, broad=1.06, waist=.94, skin='#ebd3c0', hair=('#121618', '#2a3438'))
    f.tip = (rgb('#5eb898'), .85, 1.24, .90)
    JD = rgb('#245448'); IV = rgb('#eae7dc'); EM = rgb('#4a8c76'); GD = rgb('#d8ba72'); WJ = rgb('#dceae4')
    jd = cloth(JD * .85, JD * 1.18, 1); iv = cloth(IV * .92, IV, 2); em = cloth(EM * .86, EM * 1.15, 3)

    def top(a, y, P):
        c = mix(iv(a * .15, y), jd(a * .15, y), (smooth(1.36, 1.06, y) * .72)[..., None])
        return c, 0 * a, 0 * a
    def hem_(a, d, P, R, hem, side):
        x = a * .26; y = P[..., 1]
        c = mix(iv(x, y), jd(x, y), (smooth(.74, .12, y) * .88)[..., None])
        m = hills(x + .6, np.clip((y - .12) / .48, 0, 1), 43, rows=4)
        c = tint(c, em(x, y), .52 * m * smooth(.66, .52, y))
        wv = p_wave(x, (hem - .014) / .095, .052) * area(np.abs(hem - .062) - .046, .001)
        e = edges(area(hem - .012), line(hem - .114, .0022), area(side - .012))
        return tint(c, GD, edges(e, .82 * wv)), .0012 * edges(e, wv), edges(e, wv)
    def sleeve(a, v, P, end):
        x = a * .10; c = mix(iv(x, P[..., 1]), jd(x, P[..., 1]), (smooth(.32, 1., v) * .80)[..., None])
        e = edges(area(end - .011), line(end - .068, .002))
        return tint(c, GD, e), .001 * e, e

    f.robe_top(top, inner=IV)
    f.skirt('under', lambda a, d, P, R, h, s: (iv(a * .2, P[..., 1]), 0 * a, 0 * a), hem=.085, wide=(.256, .226), off=-.013, seed=5., full=(8, 40), lite=(4, 22), closed=True)
    f.skirt('robe', hem_, hem=.14, wide=(.312, .280), n=13, deep=.036, seed=3.1, gap=.82, face=-.16, lap=.42, hips=1.03,
            cut=lambda a, u: .095 * np.cos(a) + .035 * np.sin(4. * a), full=(13, 60), lite=(8, 34))
    # Overlapping celadon-jade front scholar tabard panel
    f.skirt('jtabard', lambda a, d, P, R, hem, side: (tint(em(a * .24, P[..., 1]), GD, edges(area(side - .010), area(hem - .012))), .001 * area(hem - .012), edges(area(side - .010), area(hem - .012))),
            hem=.26, wide=(.318, .286), off=.016, n=9, deep=.018, seed=3.1, face=0., span=.34, hips=1.03, full=(9, 10), lite=(5, 5))
    put_collars(f, bordered(jd, JD, GD), iv, shift=.020, tall=.044)
    f.sleeve(sleeve, end=.885, open_=(.050, .142), droop=.11, lining=EM * .82, full=(12, 18), lite=(7, 10), tight=1.06)
    # Fitted bamboo-jade & gold wrist bracers
    f.cuff('jadecuff', .872, .995, .054, lambda a, v, P: (tint(JD * (.88 + .24 * fbm(P[..., 0] * 40, P[..., 1] * 50, 9, 3))[..., None], GD, edges(line(v - .10, .04, .01), line(v - .90, .04, .01))), .0012 * line(v - .5, .15, .03), .78 + 0 * v), METAL, flare=.008)
    f.hands()
    # Asymmetric Half-Shoulder Celadon Brocade Scarf-Mantle (Bán Kiên Phi Phong) over left shoulder!
    f.mantle('halfcape', 1.505, .74, .11, .34,
             lambda a, v, P, end: (tint(mix(jd(a * .20, P[..., 1]), em(a * .20, P[..., 1]), smooth(.15, .85, v)[..., None]), GD, edges(area(end - .016), line(end - .030, .0022))), .0013 * area(end - .022), edges(area(end - .016), line(end - .030, .0022))),
             cut=lambda a: .09 * np.sin(3. * a + .3), a0=-.15, a1=2.45, full=(12, 32), lite=(7, 16), arm=.52, fold_=.010, n=7, deep=.75)
    hair = f.cap(thick=.014, part=.08)
    f.head(iris='#346a58', lip='#ad6860', brow='#182220', shadow='#8c7e7a', stern=.28, mark='#5eb898')
    f.mane(end=.84, wide=1.14, n=10, seed=13); f.side_locks(hair, end=1.28, w=.010)
    f.fringe([(1, 1.18, 1.60, .011), (-1, 1.18, 1.60, .011), (1, .84, 1.24, .009), (-1, .84, 1.24, .009)], part=.08)
    f.wuxia_bangs(part=0.08, seed=61)
    f.bun((0, 1.786, -.034), (.036, .038, .036))
    # Tall Carved White-Jade Lotus Hair Crown (Bạch Ngọc Liên Quan) + Twin Flowing Jade Ribbon Streamers!
    f.crown(metal=WJ, gem=EM, tall=.072, c=(0, 1.790, -.034), pin=.138)
    wjp = plain(WJ, .12); gld = plain(GD, .15)
    f.rod('jcrest', [(0, 1.805, .012), (0, 1.855, .004), (0, 1.892, -.008)], [.006, .013, .002], wjp, only('head'), METAL, r2=[.003] * 3, full=(5, 6), lite=(3, 4))
    for i, (x, e) in enumerate([(-.024, 1.36), (.024, 1.32)]):
        f.lock(f'jstream{i}', [(x, 1.765, -.058), (x * 1.9, 1.68, -.125), (x * 2.5, 1.54, -.148), (x * 3.1, e, -.162)], [.007, .012, .014, .012], [.0018] * 4, w_mane, (8, 5), (4, 4))
        f.parts[-1].paint = plain(EM, .14); f.parts[-1].mat = CLOTH
    f.belt('sash', 1.032, 1.140, .013, lambda x, v, P: (tint(jd(x, P[..., 1]), GD, edges(line(v - .08, .04, .01), line(v - .92, .04, .01))), .002 * noise(x * 9, v * 5), edges(line(v - .08, .04, .01), line(v - .92, .04, .01))))
    f.tails('tail', [(-.10, .62, -.18, .042), (.10, .52, .16, .038)], lambda u, v, L: (tint(mix(iv(u * .04, v * L), em(u * .04, v * L), smooth(.3, 1., v)[..., None]), GD, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .006))), 0 * v, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .006))), out=-.08)
    f.ball_part('jbi', (.0, 1.086, .124), (.025, .025, .010), wjp, w_trunk, METAL, (6, 10), (3, 7))
    f.legs(lambda a, v, P: (jd(a * .06, P[..., 1]), 0 * v, 0 * v), lambda a, v, P: (tint(JD * .85 * np.ones(v.shape + (1,)), GD, area(np.abs(P[..., 1] - .072) - .004) * (P[..., 2] > .05)), 0 * v, 0 * v), shaft=.38)
    return f


# ---------- 14. cuu-vi-yeu-co: Cửu Vĩ · Hồng Trần Yêu Cơ (Nữ · New Face + Plum-Amethyst & Silver Fairy-Demon Gown + Sculpted Fox-Ear Hair Ornaments + Twin Braids + Amethyst Waist Chain) ----------
def cuu_vi_yeu_co():
    f = Figure(fem=True, broad=.94, waist=.88, skin='#f4dfd4', hair=('#181220', '#483458'))
    f.tip = (rgb('#d868a8'), .82, 1.26, .92)
    PL = rgb('#3a1c38'); RS = rgb('#8a3058'); SV = rgb('#dce2ee'); AM = rgb('#b86ad8'); DK = rgb('#1a101c')
    pl = cloth(PL * .84, PL * 1.18, 1); rs = cloth(RS * .86, RS * 1.16, 2); dk = cloth(DK * .85, DK * 1.2, 3)

    def top(a, y, P):
        c = mix(rs(a * .15, y), pl(a * .15, y), (smooth(1.42, 1.12, y) * .78)[..., None])
        return c, 0 * a, 0 * a
    def hem_(a, d, P, R, hem, side):
        x = a * .26; y = P[..., 1]
        c = mix(pl(x, y), dk(x, y), (smooth(.72, .12, y) * .82)[..., None])
        c = mix(c, rs(x, y), (smooth(.18, .0, hem) * .65)[..., None])
        fl = p_flame(x, (hem - .012) / .095, .048) * area(np.abs(hem - .058) - .044, .001)
        e = edges(area(hem - .011), line(hem - .108, .0022), area(side - .011))
        return tint(c, SV, edges(e, .82 * fl)), .0012 * edges(e, fl), edges(e, fl)
    def sleeve(a, v, P, end):
        x = a * .10; c = mix(rs(x, P[..., 1]), pl(x, P[..., 1]), (smooth(.28, 1., v) * .82)[..., None])
        e = edges(area(end - .010), line(end - .064, .002))
        return tint(c, SV, e), .001 * e, e

    f.robe_top(top, inner=SV)
    f.skirt('under', lambda a, d, P, R, h, s: (rs(a * .2, P[..., 1]), 0 * a, 0 * a), hem=.08, wide=(.260, .232), off=-.012, seed=6., full=(8, 40), lite=(4, 22), closed=True)
    # High-slit lotus-petal layered fairy-demon skirt
    f.skirt('robe', hem_, hem=.16, wide=(.330, .298), n=14, deep=.040, seed=4.2, gap=.92, face=-.18, lap=.40,
            cut=lambda a, u: .155 * np.cos(a) + .055 * np.cos(3. * a), full=(13, 62), lite=(8, 36))
    put_collars(f, bordered(pl, PL, SV), cloth(SV * .90, SV, 4), shift=.018, tall=.038)
    f.sleeve(sleeve, end=.860, open_=(.048, .215), droop=.28, lining=AM * .72, full=(13, 20), lite=(8, 11))
    f.cuff('foxcuff', .858, .976, .048, lambda a, v, P: (tint(DK * (.86 + .24 * fbm(P[..., 0] * 40, P[..., 1] * 50, 8, 3))[..., None], SV, edges(line(v - .12, .05, .01), line(v - .88, .05, .01))), .0012 * line(v - .5, .14, .03), .85 + 0 * v), METAL, flare=.010)
    f.hands()
    # Delicate scalloped lotus-shoulder veil collar
    f.mantle('foxveil', 1.480, 1.28, .09, .24,
             lambda a, v, P, end: (tint(mix(pl(a * .22, P[..., 1]), rs(a * .22, P[..., 1]), smooth(.2, .85, v)[..., None]), SV, edges(area(end - .014), line(end - .026, .0022))), .0012 * area(end - .024), edges(area(end - .014), line(end - .026, .0022))),
             cut=lambda a: .045 * np.cos(5. * a), a0=-3.05, a1=3.05, full=(9, 34), lite=(5, 18), arm=.40, fold_=.005, n=8, deep=.32)
    hair = f.cap(thick=.014, part=0.)
    f.head(iris='#8e467a', lip='#b8324c', brow='#221626', shadow='#b85878', stern=.05, mark='#e2547c')
    f.mane(end=.72, wide=1.20, n=11, seed=19); f.side_locks(hair, end=1.20, w=.011)
    f.fringe([(1, 1.20, 1.60, .011), (-1, 1.20, 1.60, .011), (1, .86, 1.26, .009), (-1, .86, 1.26, .009)], part=0.)
    f.wuxia_bangs(part=0.0, seed=73)
    # Sculpted Twin Silver-Gold Fox-Ear Hair Ornaments (Hồ Nhĩ Trâm) + Hanging Amethyst Ear-Drops!
    svp = plain(SV, .14); amp = plain(AM, .12)
    for e, n in ((1, 'L'), (-1, 'R')):
        f.bun((e * .048, 1.786, -.026), (.028, .028, .028), name='fbun' + n)
        # Sculpted swept fox-ear filigree spire
        f.rod('foxear' + n, [(e * .038, 1.788, -.010), (e * .070, 1.842, -.004), (e * .092, 1.886, -.014)], [.010, .020, .003], svp, only('head'), METAL, r2=[.005, .008, .002], full=(6, 6), lite=(3, 4), face=(e * .2, .1, 1), twin=None if e > 0 else 'foxearL')
        f.rod('foxinner' + n, [(e * .042, 1.792, -.004), (e * .068, 1.838, .002), (e * .085, 1.872, -.008)], [.005, .011, .0015], amp, only('head'), METAL, r2=[.003] * 3, full=(5, 5), lite=(3, 4), face=(e * .2, .1, 1), twin=None if e > 0 else 'foxinnerL')
        # Hanging silver bell chain beside cheeks
        f.rod('fchain' + n, [(e * .082, 1.745, .004), (e * .090, 1.675, .008), (e * .088, 1.605, .010)], [.0016, .0018, .0046], svp, only('head'), METAL, full=(5, 4), lite=(3, 3), twin=None if e > 0 else 'fchainL')
        f.ball_part('fbell' + n, (e * .088, 1.600, .010), (.006, .008, .006), amp, only('head'), METAL, (4, 6), (3, 4))
    # High waist corset + glowing amethyst crystal clasp + silver waist chain
    f.belt('sash', 1.040, 1.152, .012, lambda x, v, P: (tint(dk(x, P[..., 1]), SV, edges(line(v - .07, .04, .01), line(v - .93, .04, .01))), .002 * noise(x * 9, v * 5), edges(line(v - .07, .04, .01), line(v - .93, .04, .01))))
    f.tails('tail', [(-.09, .62, -.16, .044), (.09, .54, .14, .040), (-.16, .42, -.10, .028)], lambda u, v, L: (tint(mix(rs(u * .04, v * L), pl(u * .04, v * L), smooth(.3, 1., v)[..., None]), SV, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .005))), 0 * v, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .005))), out=-.06)
    f.ball_part('amethyst', (.0, 1.096, .120), (.024, .030, .011), amp, w_trunk, METAL, (6, 10), (4, 7))
    f.legs(lambda a, v, P: (dk(a * .06, P[..., 1]), 0 * v, 0 * v), lambda a, v, P: (tint(PL * .9 * np.ones(v.shape + (1,)), SV, area(np.abs(P[..., 1] - .07) - .0035) * (P[..., 2] > .06)), 0 * v, 0 * v), shaft=.30)
    # Floating Silk Pibo Ribbon
    K = np.array([(.290, .44, .02), (.298, .66, -.02), (.280, .92, -.06), (.264, 1.08, -.02), (.236, 1.12, -.10), (.13, 1.08, -.195), (0, 1.05, -.220), (-.13, 1.08, -.195), (-.236, 1.12, -.10), (-.264, 1.08, -.02), (-.280, .92, -.06), (-.298, .66, -.02), (-.290, .44, .02)])
    def rib(u, v): c = curve(K, v); x = (u - .5) * .14; q = np.abs(2 * v - 1); return c + vec(.10 * x * np.sin(v * 40), x * mix(1., .25, smooth(.45, .75, q)), x * smooth(.45, .75, q) + .010 * np.sin(v * 60 + u * 4))
    def w_rib(P, u, v): k = smooth(.10, .24, np.abs(P[..., 0])); r = P[..., 0] > 0; return w17(chest=(1 - k) * .4, spine=(1 - k) * .6, foreL=k * r, foreR=k * ~r)
    f.add(Patch('yribbon', rib, (44, 2), (22, 1), (.16, 2.4), lambda u, v, P: (tint(mix(rs(u * .1, v * 2.4), AM, (.55 * smooth(.35, 0, np.minimum(v, 1 - v)))[..., None]), SV, area(np.minimum(u, 1 - u) - .06, .02)), 0 * v, area(np.minimum(u, 1 - u) - .06, .02)), w_rib, closed=False, tex=.7, middle=lambda P: vec(0 * P[..., 0], P[..., 1], .1 + 0 * P[..., 0])))
    return f


# ---------- 15. loi-de-kiem: Lôi Đế · Tử Tiêu Kiếm Hoàng (Nam · New Face + Thunder-Violet & Silver Armored War-Coat + Jagged Lightning Pauldron + Silver Thunder-Crown + High Silver-Streaked Ponytail) ----------
def loi_de_kiem():
    f = Figure(fem=False, broad=1.12, waist=.94, skin='#ebd4c2', hair=('#222436', '#98a6cc'))
    f.tip = (rgb('#92a8ff'), .84, 1.28, .92)
    VI = rgb('#242042'); DK = rgb('#141224'); LT = rgb('#5666b8'); SV = rgb('#dce6f8'); GD = rgb('#d4c084')
    vi = cloth(VI * .85, VI * 1.18, 1); dk = cloth(DK * .85, DK * 1.22, 2); lt = cloth(LT * .86, LT * 1.16, 3)

    def top(a, y, P):
        co, gl = bolts(a / TAU + .5, np.clip((y - 1.04) / .44, 0, 1), 51, n=4, w=.0026)
        c = mix(dk(a * .15, y), vi(a * .15, y), (smooth(1.08, 1.44, y) * .85)[..., None])
        return tint(tint(c, LT, .35 * gl), SV, .85 * co), .001 * co, co
    def hem_(a, d, P, R, hem, side):
        x = a * .26; y = P[..., 1]
        c = mix(vi(x, y), dk(x, y), (smooth(.72, .12, y) * .86)[..., None])
        co, gl = bolts(x + .5, np.clip((y - .10) / .56, 0, 1), 57, n=7, w=.0024)
        c = tint(c, LT, .45 * gl)
        e = edges(area(hem - .012), line(hem - .092, .0022), area(side - .012))
        return tint(c, SV, edges(e, .90 * co)), .0012 * edges(e, co), edges(e, co)
    def sleeve(a, v, P, end):
        x = a * .10; c = mix(vi(x, P[..., 1]), dk(x, P[..., 1]), (smooth(.30, 1., v) * .82)[..., None])
        e = edges(area(end - .011), line(end - .062, .002))
        return tint(c, SV, e), .001 * e, e

    f.robe_top(top, inner=SV)
    f.skirt('under', lambda a, d, P, R, h, s: (lt(a * .2, P[..., 1]), 0 * a, 0 * a), hem=.12, wide=(.248, .218), off=-.012, seed=7., full=(8, 40), lite=(4, 22), closed=True)
    # Jagged thunder-bolt cut imperial war-coat skirt
    f.skirt('robe', hem_, hem=.16, wide=(.310, .278), n=12, deep=.038, seed=4.8, gap=.92, face=-.18, lap=.42, hips=1.04,
            cut=lambda a, u: .125 * np.cos(a) + .065 * np.abs(np.sin(4. * a)), full=(13, 60), lite=(8, 34))
    put_collars(f, bordered(dk, DK, SV), cloth(SV * .88, SV, 4), shift=.020, tall=.046)
    f.sleeve(sleeve, end=.915, open_=(.046, .085), droop=.04, lining=LT * .85, full=(11, 18), lite=(6, 10), tight=1.08)
    # Sculpted Silver-Violet Thunder Wrist Vambraces
    f.cuff('thundercuff', .880, 1.025, .048, lambda a, v, P: (tint(DK * (.86 + .28 * fbm(P[..., 0] * 40, P[..., 1] * 50, 11, 3))[..., None], SV, edges(line(v - .08, .04, .01), line(v - .92, .04, .01), p_bolt(a * .05, v, .06))), .0015 * p_bolt(a * .05, v, .06), .92 + 0 * v), METAL, flare=.010)
    f.hands()
    # High Standing Thunder-Collar + Asymmetric Left-Shoulder Silver Lightning Pauldron & War-Cape!
    f.mantle('thundercape', 1.512, .56, .12, .38,
             lambda a, v, P, end: (tint(mix(dk(a * .18, P[..., 1]), vi(a * .18, P[..., 1]), smooth(.15, .85, v)[..., None]), SV, edges(area(end - .016), line(end - .030, .0022))), .0014 * area(end - .020), edges(area(end - .016), line(end - .030, .0022))),
             cut=lambda a: .11 * np.abs(np.sin(3. * a + .4)), a0=.05, a1=3.20, full=(13, 36), lite=(7, 18), arm=.56, fold_=.012, n=8, deep=.84)
    f.mantle('thunderpauld', 1.518, 1.295, .142, .248,
             lambda a, v, P, end: (tint(SV * (.82 + .24 * fbm(P[..., 0] * 42, P[..., 1] * 48, 16, 3))[..., None], LT, p_bolt(a * .08, v, .06)), .0016 * area(end - .02), 1. + 0 * v),
             cut=lambda a: .062 * np.abs(np.cos(3. * a)), a0=.12, a1=1.42, full=(10, 26), lite=(6, 14), arm=.70, fold_=.004, n=7, deep=.82)
    hair = f.cap(thick=.014, part=.08)
    f.head(iris='#5c68b8', lip='#a86662', brow='#222436', shadow='#787ca8', stern=.36, mark='#8fa2ff')
    f.mane(end=.88, wide=1.12, n=9, seed=23); f.side_locks(hair, end=1.32, w=.010)
    f.fringe([(1, 1.18, 1.60, .011), (-1, 1.18, 1.60, .011), (1, .84, 1.24, .009), (-1, .84, 1.24, .009)], part=.08)
    f.wuxia_bangs(part=0.08, seed=83)
    f.bun((0, 1.786, -.044), (.034, .038, .034))
    f.pony((1.772, -.066), end=.92, w=.056, n=8, seed=67)
    # Sculpted Silver Thunder-Crown (Tử Tiêu Lôi Quan) with twin sweeping lightning-bolt prongs!
    f.crown(metal=SV, gem=LT, tall=.076, c=(0, 1.788, -.044), pin=.145)
    svp = plain(SV, .14); ltp = plain(LT, .12)
    for e, n in ((1, 'L'), (-1, 'R')):
        f.rod('lprong' + n, [(e * .026, 1.805, -.020), (e * .068, 1.858, -.032), (e * .048, 1.878, -.038), (e * .088, 1.922, -.048)], [.005, .010, .008, .002], svp, only('head'), METAL, r2=[.003] * 4, full=(6, 5), lite=(3, 4), twin=None if e > 0 else 'lprongL')
    f.belt('sash', 1.028, 1.138, .014, lambda x, v, P: (tint(dk(x, P[..., 1]), SV, edges(line(v - .08, .04, .01), line(v - .92, .04, .01))), .002 * noise(x * 9, v * 5), edges(line(v - .08, .04, .01), line(v - .92, .04, .01))))
    f.tails('tail', [(-.09, .60, -.18, .040), (.10, .50, .16, .036)], lambda u, v, L: (tint(mix(vi(u * .04, v * L), lt(u * .04, v * L), smooth(.3, 1., v)[..., None]), SV, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .005))), 0 * v, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .005))), out=-.08)
    f.ball_part('lgem', (.0, 1.084, .125), (.024, .028, .010), ltp, w_trunk, METAL, (6, 10), (3, 7))
    f.legs(lambda a, v, P: (dk(a * .06, P[..., 1]), 0 * v, 0 * v), lambda a, v, P: (tint(DK * .9 * np.ones(v.shape + (1,)), SV, area(np.abs(P[..., 1] - .072) - .004) * (P[..., 2] > .05)), 0 * v, 0 * v), shaft=.40)
    return f


# ---------- 16. u-minh-nu: Hồ U Liên · Quỷ Linh U Nữ (Nữ · New Face + Obsidian-Ink & Jade-Teal Ghost-Lantern Gown + Twin Jade-Bone Hairpins + Waist Soul-Bell + Sheer Veil Sleeves) ----------
def u_minh_nu():
    f = Figure(fem=True, broad=.93, waist=.88, skin='#f2e4dc', hair=('#0e1416', '#284448'))
    f.tip = (rgb('#52d4b8'), .82, 1.24, .92)
    OB = rgb('#161c20'); TL = rgb('#245a56'); JD = rgb('#62d0b4'); SV = rgb('#d2e2de'); GD = rgb('#bfa062')
    ob = cloth(OB * .85, OB * 1.22, 1); tl = cloth(TL * .85, TL * 1.18, 2); jd = cloth(JD * .84, JD * 1.12, 3)

    def top(a, y, P):
        c = mix(tl(a * .15, y), ob(a * .15, y), (smooth(1.42, 1.10, y) * .80)[..., None])
        return c, 0 * a, 0 * a
    def hem_(a, d, P, R, hem, side):
        x = a * .26; y = P[..., 1]
        c = mix(ob(x, y), tl(x, y), (smooth(.66, .10, y) * .78)[..., None])
        c = mix(c, jd(x, y), (smooth(.15, .0, hem) * .55)[..., None])
        wv = p_wave(x, (hem - .012) / .092, .048) * area(np.abs(hem - .056) - .044, .001)
        e = edges(area(hem - .011), line(hem - .106, .0022), area(side - .011))
        return tint(c, SV, edges(e, .80 * wv)), .0012 * edges(e, wv), edges(e, wv)
    def sleeve(a, v, P, end):
        x = a * .10; c = mix(ob(x, P[..., 1]), tl(x, P[..., 1]), (smooth(.28, 1., v) * .82)[..., None])
        c = mix(c, jd(x, P[..., 1]), (smooth(.72, 1., v) * .45)[..., None])
        e = edges(area(end - .010), line(end - .062, .002))
        return tint(c, SV, e), .001 * e, e

    f.robe_top(top, inner=SV)
    f.skirt('under', lambda a, d, P, R, h, s: (tl(a * .2, P[..., 1]), 0 * a, 0 * a), hem=.075, wide=(.260, .232), off=-.012, seed=8., full=(8, 40), lite=(4, 22), closed=True)
    f.skirt('robe', hem_, hem=.15, wide=(.328, .296), n=14, deep=.040, seed=5.4, gap=.88, face=-.18, lap=.42,
            cut=lambda a, u: .145 * np.cos(a) + .048 * np.sin(4. * a), full=(13, 62), lite=(8, 36))
    put_collars(f, bordered(ob, OB, JD), cloth(SV * .90, SV, 4), shift=.018, tall=.038)
    f.sleeve(sleeve, end=.858, open_=(.048, .218), droop=.28, lining=JD * .76, full=(13, 20), lite=(8, 11))
    f.cuff('ghostcuff', .858, .974, .048, lambda a, v, P: (tint(OB * (.88 + .24 * fbm(P[..., 0] * 40, P[..., 1] * 50, 12, 3))[..., None], JD, edges(line(v - .12, .05, .01), line(v - .88, .05, .01))), .0012 * line(v - .5, .14, .03), .84 + 0 * v), METAL, flare=.010)
    f.hands()
    # Draped Obsidian-Jade Ghost-Lotus Mantle Collar
    f.mantle('ghostcollar', 1.482, 1.26, .095, .25,
             lambda a, v, P, end: (tint(mix(ob(a * .22, P[..., 1]), tl(a * .22, P[..., 1]), smooth(.2, .85, v)[..., None]), JD, edges(area(end - .014), line(end - .026, .0022))), .0012 * area(end - .024), edges(area(end - .014), line(end - .026, .0022))),
             cut=lambda a: .048 * np.cos(6. * a), a0=-3.05, a1=3.05, full=(9, 34), lite=(5, 18), arm=.40, fold_=.005, n=8, deep=.34)
    hair = f.cap(thick=.014, part=0.)
    f.head(iris='#3a9888', lip='#a83c54', brow='#162222', shadow='#5a8a84', stern=.10, mark='#58e0c4')
    f.mane(end=.72, wide=1.18, n=11, seed=29); f.side_locks(hair, end=1.20, w=.011)
    f.fringe([(1, 1.20, 1.60, .011), (-1, 1.20, 1.60, .011), (1, .86, 1.26, .009), (-1, .86, 1.26, .009)], part=0.)
    f.wuxia_bangs(part=0.0, seed=91)
    f.bun((0, 1.786, -.034), (.042, .034, .036))
    # Twin Carved Jade-Bone Crossed Hairpins + Crescent Silver Comb + Hanging Jade Soul-Bell at Waist!
    jdp = plain(JD, .12); svp = plain(SV, .14); gdp = plain(GD, .15)
    f.rod('gcomb', [(-.066, 1.762, .016), (0, 1.808, .034), (.066, 1.762, .016)], [.004, .014, .004], svp, only('head'), METAL, r2=[.0025] * 3, full=(8, 5), lite=(4, 4))
    for e, n in ((1, 'L'), (-1, 'R')):
        f.rod('gpin' + n, [(e * -.055, 1.745, -.034), (0, 1.786, -.034), (e * .108, 1.842, -.026)], [.0022, .0038, .0085], jdp, only('head'), METAL, full=(6, 5), lite=(3, 4), twin=None if e > 0 else 'gpinL')
        f.rod('gdrop' + n, [(e * .105, 1.838, -.026), (e * .110, 1.765, -.022), (e * .112, 1.695, -.018)], [.0014, .0016, .0052], svp, only('head'), METAL, full=(5, 4), lite=(3, 3), twin=None if e > 0 else 'gdropL')
    f.belt('sash', 1.038, 1.150, .012, lambda x, v, P: (tint(ob(x, P[..., 1]), JD, edges(line(v - .07, .04, .01), line(v - .93, .04, .01))), .002 * noise(x * 9, v * 5), edges(line(v - .07, .04, .01), line(v - .93, .04, .01))))
    f.tails('tail', [(-.09, .62, -.16, .044), (.09, .54, .14, .040)], lambda u, v, L: (tint(mix(tl(u * .04, v * L), ob(u * .04, v * L), smooth(.3, 1., v)[..., None]), JD, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .005))), 0 * v, edges(area(np.minimum(u, 1 - u) - .08, .02), area(1 - v - .025, .005))), out=-.06)
    f.ball_part('gbuckle', (.0, 1.094, .120), (.024, .028, .010), jdp, w_trunk, METAL, (6, 10), (4, 7))
    # Hanging miniature jade-bronze soul bell at left hip
    f.rod('gbellcord', [(.112, 1.052, .085), (.138, .975, .095), (.148, .905, .098)], [.0024] * 3, gdp, only('hips'), METAL, full=(5, 4), lite=(3, 3), alt=hidden)
    f.ball_part('gbell', (.148, .886, .098), (.022, .026, .022), jdp, only('hips'), METAL, (6, 8), (3, 5), alt=hidden)
    f.legs(lambda a, v, P: (ob(a * .06, P[..., 1]), 0 * v, 0 * v), lambda a, v, P: (tint(TL * .9 * np.ones(v.shape + (1,)), JD, area(np.abs(P[..., 1] - .07) - .0035) * (P[..., 2] > .06)), 0 * v, 0 * v), shaft=.30)
    return f


from river_traveller import river_traveller

PEOPLE = {
    'lang-tieu': lang_tieu, 'bach-huyet-nu': bach_huyet_nu, 'kim-dan-de': kim_dan_de,
    'nguyen-anh-ma': nguyen_anh_ma, 'hoa-than-nu': hoa_than_nu, 'dai-thua-ton': dai_thua_ton,
    'thanh-lien-kiem': thanh_lien_kiem, 'cuu-vi-yeu-co': cuu_vi_yeu_co,
    'loi-de-kiem': loi_de_kiem, 'u-minh-nu': u_minh_nu,
    'thuy-vu': river_traveller, 'tan-tu': wanderer, 'tho': earth, 'thuy': water, 'loi': lightning, 'hoa': fire, 'hinh-nhan': puppets, 'thoi-mien': dreams,
    'thuy-nam': lambda: water(True), 'hoa-nam': lambda: fire(True), 'hinh-nhan-nam': lambda: puppets(True), 'thoi-mien-nam': lambda: dreams(True),
}
