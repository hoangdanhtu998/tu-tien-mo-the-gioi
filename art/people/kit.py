# Kit for building people from formulas. Runs inside Blender 5.3 (numpy, mathutils, bpy; nothing downloaded).
# Every garment, lock of hair and tool is a patch: a grid of points at(u, v). The same formula gives the full mesh,
# the light mesh and the picture painted on it, so all three always fit. Metres, y up, the figure looks toward +z,
# its left is +x: the same frame as src/player/body.js.
import math
import numpy as np

TAU = math.tau
BONES = [('hips', -1, (0, .94, 0)), ('spine', 0, (0, 1.07, 0)), ('chest', 1, (0, 1.23, 0)), ('head', 2, (0, 1.50, -.005)),
         ('armL', 2, (.172, 1.415, 0)), ('foreL', 4, (.192, 1.145, 0)), ('armR', 2, (-.172, 1.415, 0)), ('foreR', 6, (-.192, 1.145, 0)),
         ('thighL', 0, (.09, .90, 0)), ('shinL', 8, (.09, .49, 0)), ('footL', 9, (.09, .085, 0)),
         ('thighR', 0, (-.09, .90, 0)), ('shinR', 11, (-.09, .49, 0)), ('footR', 12, (-.09, .085, 0)),
         ('hair1', 3, (0, 1.62, -.10)), ('hair2', 14, (0, 1.36, -.135)), ('sash', 0, (.045, 1.03, .125))]
B = {b[0]: i for i, b in enumerate(BONES)}
SKIN, HAIR, CLOTH, METAL, WOOD, FACE = 0, 1, 2, 3, 4, 5


# ---------- small maths ----------
def smooth(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

def mix(a, b, t): return a + (b - a) * t
def vec(*c): return np.stack(np.broadcast_arrays(*[np.asarray(x, float) for x in c]), -1)
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def dot(a, b): return (a * b).sum(-1)
def bump(x, w): return np.exp(-(np.asarray(x, float) / w) ** 2)
def turn(a): return np.arctan2(np.sin(a), np.cos(a))

def curve(keys, t):
    """Smooth curve through equally spaced keys (Catmull-Rom); t in 0..1, any shape."""
    k = np.asarray(keys, float); flat = k.ndim == 1
    if flat: k = k[:, None]
    n = len(k) - 1; x = np.clip(np.asarray(t, float), 0, 1) * n; i = np.minimum(x.astype(int), n - 1); f = (x - i)[..., None]
    p = np.concatenate([2 * k[:1] - k[1:2], k, 2 * k[-1:] - k[-2:-1]])
    a, b, c, d = p[i], p[i + 1], p[i + 2], p[i + 3]
    r = .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3)
    return r[..., 0] if flat else r

def _hash(i, j, s):
    x = np.sin(i * 127.1 + j * 311.7 + s * 74.7) * 43758.5453
    return x - np.floor(x)

def noise(x, y, s=0, px=0):
    """Value noise 0..1. px > 0 makes it repeat every px units of x."""
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); i, j = np.floor(x), np.floor(y); f, g = x - i, y - j
    f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g); w = (lambda q: np.mod(q, px)) if px else (lambda q: q)
    return mix(mix(_hash(w(i), j, s), _hash(w(i + 1), j, s), f), mix(_hash(w(i), j + 1, s), _hash(w(i + 1), j + 1, s), f), g)

def fbm(x, y, s=0, n=4):
    r, a = 0., .5
    for k in range(n): r = r + a * noise(x * 2 ** k, y * 2 ** k, s + k * 13); a *= .5
    return r / (1 - .5 ** n)

def line(d, w, soft=.0008): return 1 - smooth(w - soft, w + soft, np.abs(d))
def area(d, soft=.0008): return 1 - smooth(-soft, soft, d)          # 1 inside (d < 0)
def rgb(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def tint(c, col, k): return c + (np.asarray(col) - c) * np.asarray(k)[..., None]


# ---------- distance formulas for the head ----------
def ball(p, c, r):
    r = np.asarray(r, float)
    if r.ndim == 0: return np.linalg.norm(p - c, axis=-1) - r
    q = (p - c) / r; k0 = np.linalg.norm(q, axis=-1); k1 = np.linalg.norm(q / r, axis=-1)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-9)

def rod_d(p, a, b, ra, rb=None):
    a, b = np.asarray(a, float), np.asarray(b, float); ab = b - a; h = np.clip(dot(p - a, ab) / dot(ab, ab), 0, 1)
    return np.linalg.norm(p - a - ab * h[..., None], axis=-1) - mix(ra, ra if rb is None else rb, h)

def join(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
def carve(a, b, k): return -join(-a, b, k)

def cast(f, c, d, far=.16):
    """Distance along rays from c (inside) to the surface."""
    lo, hi = np.zeros(d.shape[:-1]), np.full(d.shape[:-1], np.nan); s = np.linspace(.03, far, 14)
    for q in s[1:]:
        out = f(c + d * q) > 0; hi = np.where(np.isnan(hi) & out, q, hi)
    hi = np.where(np.isnan(hi), far, hi); lo = hi - (far - .03) / 13
    for _ in range(15):
        m = (lo + hi) / 2; out = f(c + d * m[..., None]) > 0; hi = np.where(out, m, hi); lo = np.where(out, lo, m)
    return (lo + hi) / 2


# ---------- weights ----------
def w17(**k):
    n = np.broadcast_arrays(*k.values()); w = np.zeros(n[0].shape + (17,))
    for name, x in zip(k, n): w[..., B[name]] = x
    return w

def only(b): return lambda P, u, v: w17(**{b: np.ones(P.shape[:-1])})
def w_trunk(P, u=None, v=None):
    a, b = smooth(1.02, 1.12, P[..., 1]), smooth(1.15, 1.27, P[..., 1]); return w17(hips=1 - a, spine=a * (1 - b), chest=a * b)
def w_legs(P, u=None, v=None):
    y = P[..., 1]; low = smooth(.62, .30, y) * .78; t = smooth(.98, .70, y) * mix(.92, 1, smooth(0, .3, low)); s = smooth(-.11, .11, P[..., 0])
    return w17(hips=1 - t, thighL=t * s * (1 - low), thighR=t * (1 - s) * (1 - low), shinL=t * s * low, shinR=t * (1 - s) * low)
def w_arm(e):
    up, fo = ('armL', 'foreL') if e > 0 else ('armR', 'foreR')
    def f(P, u=None, v=None):
        y = P[..., 1]; sh, el = smooth(1.46, 1.36, y), smooth(1.21, 1.09, y); return w17(chest=1 - sh, **{up: sh * (1 - el), fo: sh * el})
    return f
def w_mane(P, u=None, v=None):
    a, b = smooth(1.63, 1.50, P[..., 1]), smooth(1.44, 1.24, P[..., 1]); return w17(head=1 - a, hair1=a * (1 - b), hair2=a * b)


def bigger_head(P, k=.085):
    """Heads a little larger than life read better from a few metres away."""
    c = np.array([0, 1.530, -.015]); return c + (P - c) * (1 + k * smooth(1.49, 1.56, P[..., 1]))[..., None]


# ---------- patches ----------
class Patch:
    def __init__(s, name, at, full, lite, size, paint, weigh, mat=CLOTH, closed=True, alt=None, us=None, vs=None, twin=None, tex=1., middle=None, turned=False, soft=None, calm=0.):
        s.__dict__.update(name=name, at=at, full=full, lite=lite, size=size, paint=paint, weigh=weigh, mat=mat, closed=closed, alt=alt,
                          us=us or (lambda t: t), vs=vs or (lambda t: t), twin=twin, tex=tex, middle=middle, turned=turned, soft=soft, calm=calm)

    def normal(s, u, v, at=None):
        at = at or s.at; e = 2e-3; v0, v1 = np.clip(v - e, 0, 1), np.clip(v + e, 0, 1)
        if s.closed: u0, u1 = u - e, u + e
        else: u0, u1 = np.clip(u - e, 0, 1), np.clip(u + e, 0, 1)
        du, dv = at(u1, v) - at(u0, v), at(u, v1) - at(u, v0); n = np.cross(dv, du); L = np.linalg.norm(n, axis=-1, keepdims=True)
        if (L < 1e-10).any():       # a pole: take the direction just beside it
            q = np.clip(v, .02, .98); n2 = np.cross(at(u, np.clip(q + e, 0, 1)) - at(u, q - e), at(u1, q) - at(u0, q)); n = np.where(L < 1e-10, n2, n)
        return unit(n)

    def real(s, u, v): return bigger_head(s.at(u, v))

    def grid(s, lite):
        nv, nu = s.lite if lite else s.full
        u, v = np.meshgrid(s.us(np.linspace(0, 1, nu + 1)), s.vs(np.linspace(0, 1, nv + 1))); P = s.real(u, v); N = s.normal(u, v, s.real)
        c = s.middle(P) if s.middle else (P[:, :-1].mean(1, keepdims=True) if s.closed else vec(0 * P[..., 0], P[..., 1], 0 * P[..., 0]))
        sign = 1 if (dot(N, P - c)).sum() > 0 else -1
        if s.turned: sign = -sign
        i = np.arange((nv + 1) * (nu + 1)).reshape(nv + 1, nu + 1); a, b, c0, d = i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]
        t = np.concatenate([np.stack([a, d, b], -1).reshape(-1, 3), np.stack([b, d, c0], -1).reshape(-1, 3)])   # normal of a,d,b is dv x du
        if sign < 0: t = t[:, ::-1]
        Q = P.reshape(-1, 3); ar = np.linalg.norm(np.cross(Q[t[:, 1]] - Q[t[:, 0]], Q[t[:, 2]] - Q[t[:, 0]]), axis=-1); t = t[ar > 1e-9]
        N = N * sign
        if s.soft: c, m = s.soft; N = unit(mix(N, unit(P - np.asarray(c)), m(P)[..., None]))       # light falls on it as on a simpler shape
        return u, v, P, N, t


def sweep(name, path, wide, thick, full, lite, paint, weigh, mat=CLOTH, face=(0, 0, 1), square=1., tex=1., alt=None, twin=None, roll=0., vs=None):
    """A tube along a path. wide and thick are half sizes along it (keys); face is where its flat side looks (a direction or a function of points)."""
    path = np.asarray(path, float); L = np.linalg.norm(np.diff(curve(path, np.linspace(0, 1, 60)), axis=0), axis=-1).sum()
    def frame(v):
        c = curve(path, v); t = unit(curve(path, np.clip(v + .01, 0, 1)) - curve(path, np.clip(v - .01, 0, 1))); f = face(c) if callable(face) else np.broadcast_to(np.asarray(face, float), c.shape)
        f = unit(f - t * dot(f, t)[..., None]); r = np.cross(t, f)
        if roll: q = roll * np.asarray(v)[..., None]; f, r = f * np.cos(q) + r * np.sin(q), r * np.cos(q) - f * np.sin(q)
        return c, r, f
    def at(u, v):
        u, v = np.broadcast_arrays(np.asarray(u, float), np.asarray(v, float)); c, r, f = frame(v); a = u * TAU; p = lambda x: np.sign(x) * np.abs(x) ** square
        return c + r * (p(np.sin(a)) * curve(wide, v))[..., None] + f * (p(np.cos(a)) * curve(thick, v))[..., None]
    return Patch(name, at, full, lite, (2 * (max(wide) + max(thick)) * 1.4, L), paint, weigh, mat, True, alt, tex=tex, twin=twin, vs=vs)


# ---------- picture and shade ----------
def pack(rects, side):
    """Shelf packing; returns places or None."""
    o = sorted(range(len(rects)), key=lambda i: -rects[i][1]); x = y = h = 0; at = [None] * len(rects)
    for i in o:
        w, q = rects[i]
        if x + w > side: x, y, h = 0, y + h, 0
        if w > side or y + q > side: return None
        at[i] = (x, y); x += w; h = max(h, q)
    return at

def atlas(patches, side, pad=3):
    own = [p for p in patches if not p.twin]; lo, hi = 50., 4000.
    size = lambda k: [(max(6, round(p.size[0] * p.tex * k)) + 2 * pad, max(6, round(p.size[1] * p.tex * k)) + 2 * pad) for p in own]
    for _ in range(24):
        m = (lo + hi) / 2
        if pack(size(m), side): lo = m
        else: hi = m
    r = size(lo); at = pack(r, side); out = {p.name: (x + pad, y + pad, w - 2 * pad, h - 2 * pad) for p, (x, y), (w, h) in zip(own, at, r)}
    for p in patches:
        if p.twin: out[p.name] = out[p.twin]
    return out, lo

def shade(patches, grids, rays=40, far=.16):
    """How open each vertex of the grids is to the sky around it (1 open), by casting rays at the whole figure."""
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    V, T, n = [], [], 0
    for u, v, P, N, t in grids: V.append(P.reshape(-1, 3)); T.append(t + n); n += V[-1].shape[0]
    tree = BVHTree.FromPolygons([tuple(p) for p in np.concatenate(V)], [tuple(map(int, t)) for t in np.concatenate(T)])
    k = np.arange(rays) + .5; ph = np.arccos(np.sqrt(1 - k / rays)); th = math.pi * (1 + 5 ** .5) * k; D = np.stack([np.sin(ph) * np.cos(th), np.sin(ph) * np.sin(th), np.cos(ph)], -1); out = {}
    for p, (u, v, P, N, t) in zip(patches, grids):
        if p.twin: continue
        q = P.reshape(-1, 3); m = N.reshape(-1, 3); s = np.where(np.abs(m[:, :1]) > .8, [[0, 1., 0]], [[1., 0, 0]]); a = unit(np.cross(m, s)); b = np.cross(m, a); r = np.zeros(len(q))
        for i in range(len(q)):
            o = Vector(q[i] + m[i] * .003); h = 0.
            for d in D[:, :1] * a[i] + D[:, 1:2] * b[i] + D[:, 2:] * m[i]:
                hit = tree.ray_cast(o, Vector(d), far)[3]
                if hit is not None: h += 1 - (hit / far) ** .7
            r[i] = 1 - h / rays
        out[p.name] = (p.us(np.linspace(0, 1, P.shape[1])), p.vs(np.linspace(0, 1, P.shape[0])), r.reshape(P.shape[:2]))
    return out

def lookup(tab, u, v):
    us, vs, A = tab; f = lambda g, x: (lambda i: (i, np.clip((x - g[i]) / np.maximum(g[i + 1] - g[i], 1e-9), 0, 1)))(np.clip(np.searchsorted(g, x) - 1, 0, len(g) - 2))
    i, a = f(us, np.clip(u, 0, 1)); j, b = f(vs, np.clip(v, 0, 1))
    return mix(mix(A[j, i], A[j, i + 1], a), mix(A[j + 1, i], A[j + 1, i + 1], a), b)

def paint_all(patches, rects, open_, side, pad=3):
    """Two pictures: colour, and (normal x, normal y, trim mask, openness)."""
    col, nor = np.zeros((side, side, 3)), np.zeros((side, side, 4)); nor[..., :2] = .5; nor[..., 3] = 1
    for p in patches:
        if p.twin: continue
        x, y, w, h = rects[p.name]; i, j = np.meshgrid(np.arange(-pad, w + pad), np.arange(-pad, h + pad)); u, v = (i + .5) / w, (j + .5) / h
        if not p.closed: u = np.clip(u, 0, 1)
        v = np.clip(v, 0, 1); P = p.at(u, v); r = p.paint(u, v, P); c, H, m = r if isinstance(r, tuple) else (r, 0 * u, 0 * u)
        du = np.maximum(np.linalg.norm(np.gradient(P, axis=1), axis=-1), 1e-5); dv = np.maximum(np.linalg.norm(np.gradient(P, axis=0), axis=-1), 1e-5)
        H = np.broadcast_to(H, u.shape); nx, ny = -np.gradient(H, axis=1) / du, -np.gradient(H, axis=0) / dv; q = np.sqrt(nx * nx + ny * ny + 1); s = (slice(y - pad, y + h + pad), slice(x - pad, x + w + pad))
        col[s] = np.clip(np.broadcast_to(c, u.shape + (3,)), 0, 1); nor[s] = np.stack([nx / q * .5 + .5, ny / q * .5 + .5, np.broadcast_to(m, u.shape), mix(lookup(open_[p.name], u, v), 1., p.calm)], -1)
    return col, np.clip(nor, 0, 1)


# ---------- Blender side ----------
def to_blender(P): return np.stack([P[..., 0], -P[..., 2], P[..., 1]], -1)

def picture(name, a, path):
    import bpy
    h, w = a.shape[:2]; im = bpy.data.images.new(name, w, h, alpha=a.shape[-1] == 4); im.alpha_mode = 'CHANNEL_PACKED'; px = np.ones((h, w, 4), np.float32); px[..., :a.shape[-1]] = a
    im.pixels.foreach_set(px[::-1].ravel()); im.filepath_raw = path; im.file_format = 'PNG'; im.save(); return im

def mesh(name, patches, rects, side, lite, rig):
    import bpy
    V, N, UV, W, A, H, M, T, n = [], [], [], [], [], [], [], [], 0
    for p in patches:
        u, v, P, m, t = p.grid(lite); x, y, w, h = rects[p.name]; k = P.shape[0] * P.shape[1]
        V.append(P.reshape(-1, 3)); N.append(m.reshape(-1, 3)); UV.append(np.stack([(x + u * w) / side, 1 - (y + v * h) / side], -1).reshape(-1, 2)); W.append(p.weigh(P, u, v).reshape(-1, 17))
        A.append((p.alt(u, v) if p.alt else P).reshape(-1, 3)); H.append(np.full(k, 1. if p.alt else 0.)); M.append(np.full(k, float(p.mat))); T.append(t + n); n += k
    V, N, UV, W, A, H, M, T = map(np.concatenate, (V, N, UV, W, A, H, M, T)); used = np.unique(T); to = np.full(n, -1); to[used] = np.arange(len(used)); T = to[T]; V, N, UV, W, A, H, M = (q[used] for q in (V, N, UV, W, A, H, M))
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(q) for q in to_blender(V)], [], [tuple(map(int, t)) for t in T]); me.uv_layers.new(name='UVMap').data.foreach_set('uv', UV[T.ravel()].astype(np.float32).ravel())
    me.polygons.foreach_set('use_smooth', np.ones(len(T), bool)); me.normals_split_custom_set_from_vertices([tuple(q) for q in to_blender(N)])
    me.attributes.new('_ALT', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', A.astype(np.float32).ravel())
    me.attributes.new('_HAS', 'FLOAT', 'POINT').data.foreach_set('value', H.astype(np.float32)); me.attributes.new('_PART', 'FLOAT', 'POINT').data.foreach_set('value', M.astype(np.float32))
    ob = bpy.data.objects.new(name, me); bpy.context.collection.objects.link(ob); W = np.where(W < .01, 0, W); order = np.argsort(-W, axis=1)[:, 4:]; np.put_along_axis(W, order, 0, 1); W /= W.sum(1, keepdims=True)
    for b in range(17):
        g = ob.vertex_groups.new(name=BONES[b][0])
        for i in np.nonzero(W[:, b])[0]: g.add([int(i)], float(W[i, b]), 'REPLACE')
    ob.parent = rig; ob.modifiers.new('rig', 'ARMATURE').object = rig
    return ob, len(T)

def skeleton():
    import bpy
    a = bpy.data.armatures.new('bones'); o = bpy.data.objects.new('rig', a); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; bpy.ops.object.mode_set(mode='EDIT')
    for n, parent, j in BONES:
        e = a.edit_bones.new(n); e.head = (j[0], -j[2], j[1]); e.tail = (j[0], -j[2], j[1] + .05)
        if parent >= 0: e.parent = a.edit_bones[BONES[parent][0]]
    bpy.ops.object.mode_set(mode='OBJECT'); return o
