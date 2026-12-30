# Writes one person as a small binary: a JSON header, then plain arrays. src/player/person.js reads it.
import json, struct
import numpy as np
from kit import *

SPAN = 2.4                       # positions are stored as 16-bit parts of this many metres
PLANE = (1.622, .100)            # the face picture: a square seen from straight ahead, its centre height and half size


# ---------- which vertices hang from which simulated points ----------
def soft_groups(parts, grids):
    """Groups of points that lag behind the body: rows run downward from a fixed line, columns run across."""
    G, where = [], {}; pts = {p.name: (g[2].reshape(-1, 3), p.weigh(g[2], g[0], g[1]).reshape(-1, 17)) for p, g in zip(parts, grids)}
    by = lambda f: [p.name for p in parts if f(p)]
    def group(kind, names, top, rows, cols, across, wrap=False, low=None, only_=None):
        if not names: return
        Q = np.concatenate([pts[n][0] for n in names]); W = np.concatenate([pts[n][1] for n in names]); c = across(Q)
        if only_ is not None: m = only_(Q); Q, W, c = Q[m], W[m], c[m]
        low = Q[:, 1].min() + .02 if low is None else low; ys = np.linspace(top, low, rows + 1); out = []
        for y in ys:
            for k in range(cols):
                d = np.abs(c - k); d = np.minimum(d, cols - d) if wrap else d; score = (d / .6) ** 2 + ((Q[:, 1] - y) / .05) ** 2 if cols > 1 else ((Q[:, 1] - y) / .04) ** 2; w = np.exp(-score * 2) + 1e-9
                if wrap: r = np.hypot(Q[:, 0], Q[:, 2]); w = w * np.exp((r - r.max()) * 30)          # the outer layer leads
                w /= w.sum(); p, b = w @ Q, w @ W; p[1] = y; i = np.argsort(-b)[:4]; q = b[i] / b[i].sum(); out.append([*[round(float(x), 4) for x in p], *[int(x) for x in i], *[round(float(x), 3) for x in q]])
        g = dict(kind=kind, rows=rows, cols=cols, wrap=wrap, at=sum(e['rows'] * e['cols'] for e in G), pts=out); G.append(g)
        for n in names: where.setdefault(n, []).append((g, ys, across, only_))
    flat = lambda half, n: (lambda Q: np.clip((Q[:, 0] / half + 1) / 2 * (n - 1), 0, n - 1)); one = lambda Q: 0 * Q[:, 0]
    round_ = lambda n: (lambda Q: np.mod(np.arctan2(Q[:, 0], Q[:, 2]) / TAU * n, n))
    skirts = by(lambda p: p.weigh is w_legs); lowest = min(pts[n][0][:, 1].min() for n in skirts); group('skirt', skirts, .98, 3, 9, round_(9), True)
    group('hair', by(lambda p: p.weigh is w_mane and not p.name.startswith('scarf')), 1.56, 4, 3, flat(.05, 3)); group('scarf', by(lambda p: p.name.startswith('scarfend')), 1.42, 3, 1, one)
    for e in 'LR': group('lock', by(lambda p: p.name.startswith('side') and p.name.endswith(e)), 1.60, 3, 1, one)
    group('tail', by(lambda p: p.name.startswith('tail')), 1.03, 3, 1, one); group('cape', by(lambda p: p.name == 'cape'), 1.34, 2, 4, lambda Q: np.clip((np.mod(np.arctan2(Q[:, 0], Q[:, 2]), TAU) - .1) / 3.45 * 3, 0, 3))
    for s in (1, -1): group('ribbon', by(lambda p: p.name == 'ribbon'), .92, 3, 1, one, only_=lambda Q, s=s: s * Q[:, 0] > .02)
    for e in 'LR':
        names = [n for n in ('sleeve' + e, 'sleevein' + e) if n in pts]; Q = pts[names[0]][0]; mouth = Q[Q[:, 1] < Q[:, 1].min() + .26]
        if np.ptp(mouth[:, 2]) > .17: a, b = mouth[:, 2].min(), mouth[:, 2].max(); group('sleeve', names, 1.08, 2, 2, lambda Q, a=a, b=b: np.clip((Q[:, 2] - a) / (b - a), 0, 1))
    return G, where

def hang(where, name, P):
    """Up to four simulated points and their weights for each vertex."""
    n = len(P); I, W = np.zeros((n, 4), int), np.zeros((n, 4))
    for g, ys, across, only_ in where.get(name, []):
        c = across(P); r = np.interp(-P[:, 1], -ys, np.arange(len(ys))); m = np.ones(n, bool) if only_ is None else only_(P); i = np.minimum(np.floor(r).astype(int), g['rows'] - 1); f = r - i; j = np.floor(c).astype(int); k = c - j; f = f if g['rows'] > 1 else smooth(0, 1, f)
        for q, (di, dj) in enumerate(((0, 0), (0, 1), (1, 0), (1, 1))):
            row = i + di - 1; col = np.mod(j + dj, g['cols']) if g['wrap'] else np.minimum(j + dj, g['cols'] - 1); w = (f if di else 1 - f) * (k if dj else 1 - k); w = np.where(row < 0, 0, w); I[m, q] = (g['at'] + np.maximum(row, 0) * g['cols'] + col)[m]; W[m, q] = w[m]
    return I, W


# ---------- the arrays ----------
def quant(w):
    """Weights as bytes that still add up to 255."""
    q = np.round(w * 255).astype(int); q[np.arange(len(q)), q.argmax(1)] += 255 - q.sum(1); return q.astype(np.uint8)

def arrays(parts, rects, side, lite, where):
    K = {k: [] for k in 'pos nrm uv bi bw alt altn si sw'.split()}; T, n = [], 0
    for p in parts:
        u, v, P, N, t = p.grid(lite); x, y, w, h = rects[p.name]; Q = P.reshape(-1, 3); M = N.reshape(-1, 3); W = p.weigh(P, u, v).reshape(-1, 17); W = np.where(W < .01, 0, W); o = np.argsort(-W, axis=1)[:, :4]; w4 = np.take_along_axis(W, o, 1); w4 /= w4.sum(1, keepdims=True)
        if p.alt:
            A = np.asarray(p.alt(u, v)).reshape(-1, 3); AN = p.normal(u, v, p.alt).reshape(-1, 3); acc = np.zeros_like(A); f = np.cross(A[t[:, 1]] - A[t[:, 0]], A[t[:, 2]] - A[t[:, 0]]); [np.add.at(acc, t[:, k], f) for k in range(3)]; AN = AN * np.where((AN * acc).sum() < 0, -1, 1); has = 1
        else: A, AN, has = (p.at(u, v).reshape(-1, 3) if p.mat == FACE else Q), M, 0
        I, S = hang(where, p.name, Q); c = lambda a, s: np.clip(np.round(a * s), -32767, 32767)
        K['pos'].append(np.concatenate([c(Q, 32767 / SPAN), np.full((len(Q), 1), p.mat)], 1).astype('<i2')); K['alt'].append(np.concatenate([c(A, 32767 / SPAN), np.full((len(Q), 1), has)], 1).astype('<i2'))
        for k, m in (('nrm', M), ('altn', AN)): K[k].append(np.concatenate([np.round(np.nan_to_num(m) * 127), np.zeros((len(m), 1))], 1).astype('i1'))
        K['uv'].append(np.clip(np.round(np.stack([(x + u * w) / side, 1 - (y + v * h) / side], -1).reshape(-1, 2) * 65535), 0, 65535).astype('<u2')); K['bi'].append(o.astype('u1')); K['bw'].append(quant(w4)); K['si'].append(I.astype('u1')); K['sw'].append(np.round(S * 255).astype('u1')); T.append(t + n); n += len(Q)
    K = {k: np.concatenate(v) for k, v in K.items()}; T = np.concatenate(T); used = np.unique(T); to = np.full(n, -1); to[used] = np.arange(len(used)); K = {k: v[used] for k, v in K.items()}; K['idx'] = to[T].ravel().astype('<u2'); assert len(used) < 65536; return K

def write(path, face_png, parts, full, rects, side, fig):
    G, where = soft_groups(parts, full); head = dict(span=SPAN, plane=PLANE, face=fig.face_info, skin=[round(float(x), 4) for x in fig.skin], soft=G, lod={}); blob = b''
    for name, lite in (('full', False), ('lite', True)):
        K = arrays(parts, rects, side, lite, where); e = dict(n=len(K['pos']), tri=len(K['idx']) // 3)
        for k, a in K.items(): blob += b'\0' * (-len(blob) % 4); e[k] = [len(blob), a.size]; blob += a.tobytes()
        head['lod'][name] = e
    j = json.dumps(head, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    with open(path, 'wb') as f: f.write(struct.pack('<I', len(j)) + j + blob)
    n = 1024; x, y = np.meshgrid((np.arange(n) + .5) / n * 2 - 1, 1 - (np.arange(n) + .5) / n * 2); X, Y = x * PLANE[1], PLANE[0] + y * PLANE[1]; c = np.clip(fig.face_paint(X, Y), 0, 1); a = 1 - smooth(.86, 1.0, np.hypot(X / .068, (Y - 1.614) / .074)); picture('face', np.concatenate([c, a[..., None]], -1), face_png)
    return dict(full=head['lod']['full']['tri'], lite=head['lod']['lite']['tri'], soft=sum(g['rows'] * g['cols'] for g in G), kinds=[g['kind'] for g in G], kB=round((len(blob) + len(j)) / 1024))
