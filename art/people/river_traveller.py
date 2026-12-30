"""Vũ Thủy: a river adept in pearl silk, river-jade plates and rust-red ties.

All geometry and surface detail are generated locally. The old straw hat and
straight dark-teal robe are replaced with an asymmetrical shoulder crest,
back-swept mantle and split, wave-cut coat. The shared rig and blank face map
remain unchanged.
"""
from body import *


def river_traveller():
    f = Figure(fem=False, broad=1.015, waist=.955, skin='#c99e82', hair=('#171a18', '#56584f'))

    # A warm mineral palette keeps the water identity without navy cloth.
    pearl = rgb('#ded5c0')
    jade = rgb('#719b7e')
    celadon = rgb('#a8c2a4')
    moss = rgb('#557e69')
    cinnabar = rgb('#a64c37')
    bronze = rgb('#927451')
    darkwood = rgb('#3f3328')
    cloth_main = cloth(pearl * .91, pearl * 1.035, 23, .72)
    cloth_jade = cloth(jade * .87, celadon * 1.02, 31, .78)
    cloth_red = cloth(cinnabar * .86, cinnabar * 1.06, 37, .82)
    lining = cloth(rgb('#d6c7a9') * .8, pearl, 41, 1.1)
    metal = plain(bronze, .25, 14, 46, 15)
    riverstone = plain(jade, .22, 19, 70, 21)

    def ripple(x, y, phase=0.):
        # Irregular, shallow raised lines that bend across the weave.
        a = np.sin(x * 21. + y * 5.2 + phase)
        b = np.sin(x * 37. - y * 3.1 + phase * .73)
        return np.maximum(line(a, .045, .012), .55 * line(b, .052, .012))

    def top(a, y, P):
        q = smooth(1.20, 1.46, y)
        c = mix(cloth_jade(a * .09, y), cloth_main(a * .07, y), q[..., None])
        seam = line(np.sin(a * 2. + (y - 1.05) * 7.), .10, .025)
        # The crossing stays broad enough to read as a sewn inner collar.
        return tint(c, pearl, .16 * seam), .0012 * seam, .1 * seam

    def coat(a, d, P, R, hem, side):
        x = a * .23
        fade = smooth(.08, .83, d + .09 * np.sin(a * 2.3 + .4) + .055 * (fbm(a * 2.7, d * 4., 21, 3) - .5))
        c = mix(cloth_main(x, P[..., 1]), cloth_jade(x * .82, P[..., 1]), (fade * .64)[..., None])
        # A single rust-red under-facing flashes at the split when the coat moves.
        flash = smooth(.12, .02, hem + .025 * np.sin(a * 3. + .6)) * (np.cos(a) > .12)
        c = tint(c, cloth_red(x * .35, d), .66 * flash)
        scale = ripple(x, d, .5)
        selvedge = np.maximum(area(hem - .018), area(side - .013))
        stitch = line(hem - .037, .0016, .001) * (np.mod(a * 39., 1.) < .52)
        abrasion = smooth(.12, .005, hem + .025 * fbm(a * 8., d * 7., 7, 3))
        c = tint(c, bronze, .38 * selvedge + .26 * stitch)
        c = tint(c, celadon, .22 * scale * smooth(.18, .62, d))
        c = tint(c, pearl * .72, .27 * abrasion)
        return c, .0015 * scale + .0011 * selvedge, .20 * selvedge

    f.robe_top(top, inner=pearl)
    f.skirt('river-underlayer',
            lambda a, d, P, R, h, s: (lining(a * .20, P[..., 1]), 0 * a, 0 * a),
            hem=.13, wide=(.265, .232), off=-.022, seed=4.3,
            full=(9, 43), lite=(5, 24), closed=True)
    f.skirt('river-coat', coat, hem=.19, wide=(.315, .286), gap=.86,
            face=-.20, lap=.48, n=13, deep=.040, seed=8.1,
            full=(14, 64), lite=(8, 36), cut=lambda a, u: .105 * np.cos(a) + .052 * np.sin(3. * a + .55))

    # Two overlapping collar bands make a tailored, high-contrast chest shape.
    def collar_paint(c, x, y, seed=0):
        bead = line(np.sin(x * 15. + y * 7. + seed), .13, .02)
        return tint(c, celadon, .28 * bead), .001 * bead, .16 * bead
    f.collar('river-cross-inner', 1, .015, .090,
             lambda u, y, P: collar_paint(lining(u * .20, y), u, y, .2), .012, end=.78)
    f.collar('river-cross-outer', -1, .026, .072,
             lambda u, y, P: collar_paint(cloth_jade(u * .13, y), u, y, 1.1), -.010, end=.74)

    def sleeve(a, v, P, end):
        k = smooth(.22, .94, v)
        c = mix(cloth_main(a * .08, P[..., 1]), cloth_jade(a * .10, P[..., 1]), (.46 * k)[..., None])
        band = np.maximum(area(end - .012), line(end - .073, .0022, .001))
        wave = ripple(a * .12, v, .8)
        c = tint(c, cinnabar, .48 * band * (1. - .34 * k))
        c = tint(c, pearl, .27 * wave)
        return c, .0012 * wave + .001 * band, .34 * band

    f.sleeve(sleeve, end=.875, open_=(.057, .132), droop=.075,
             lining=pearl * .78, full=(14, 21), lite=(8, 12), tight=1.08)
    f.cuff('river-cuffs', .865, .985, .060,
           lambda a, v, P: (lambda n: (tint(jade * (.81 + .29 * n)[..., None], pearl,
               .23 * line(np.sin(a * 2. + v * 8.), .10, .03)), .001 * n, .18 * n))
               (fbm(P[..., 0] * 41. + P[..., 2] * 17., P[..., 1] * 54., 9, 3)),
           METAL, flare=.009)
    f.hands()

    # Back mantle: a broad, wind-carved silhouette with a soft cloth fall.
    def cape_paint(a, v, P, end):
        x = a * .18
        c = mix(cloth_main(x, P[..., 1]), cloth_jade(x * .7, P[..., 1]), (.72 * smooth(.16, .82, v))[..., None])
        bands = ripple(x, v, 2.4)
        border = np.maximum(area(end - .016), line(end - .071, .002, .001))
        c = tint(c, celadon, .32 * bands)
        c = tint(c, bronze, .34 * border)
        c = tint(c, cinnabar, .19 * border * smooth(.48, .95, v))
        return c, .0014 * bands + .0009 * border, .20 * border
    f.mantle('cape', 1.512, .995, .15, .405, cape_paint,
             cut=lambda a: .145 * np.sin(2. * a + .55) + .052 * np.sin(5. * a + .3),
             a0=1.06, a1=4.98, full=(15, 42), lite=(8, 23), arm=.68,
             fold_=.013, n=9, deep=.91)

    # The forward shoulder crest is intentionally one-sided; the opposite arm
    # stays readable and free for spell poses.
    def shoulder_paint(a, v, P, end):
        grain = fbm(P[..., 0] * 45. + P[..., 2] * 18., P[..., 1] * 52., 15, 3)
        edge = np.maximum(area(end - .022), line(end - .092, .002, .001))
        seam = line(np.sin(a * 3. + v * 6.), .10, .025)
        c = jade * (.80 + .36 * grain)[..., None]
        c = tint(c, pearl, .38 * seam)
        c = tint(c, bronze, .51 * edge)
        return c, .0014 * seam + .0013 * edge, .34 * edge
    f.mantle('river-shoulder-crest', 1.515, 1.285, .145, .235,
             shoulder_paint,
             cut=lambda a: .055 * np.cos(3. * a + .5) + .022 * np.sin(5. * a),
             a0=.12, a1=1.48, full=(12, 30), lite=(7, 17), arm=.72,
             fold_=.004, n=8, deep=.85)

    # Two stitched waist wraps and three long streamers. The existing fixed-step
    # soft points carry their delayed motion; no independent clock is introduced.
    f.belt('river-sash', 1.012, 1.116, .016,
           lambda u, v, P: (lambda q: (tint(cloth_red(u * .42, P[..., 1]),
               celadon, .25 * line(np.sin(u * 18. + v * 3.), .10, .02)),
               .0012 * q, .22 + 0 * v))(fbm(u * 21., v * 10., 8, 3)))
    f.belt('jade-binding', 1.062, 1.085, .024,
           lambda u, v, P: (lambda q: (tint(riverstone(u, v, P)[0], pearl,
               .28 * line(np.sin(u * 31.), .10, .03)), .001 * q, .32 + 0 * v))
               (fbm(P[..., 0] * 61., P[..., 1] * 40., 18, 2)), .003)
    f.tails('tail', [(-.112, .46, -.26, .042), (.128, .39, .19, .038),
                     (-.205, .31, -.13, .027)],
            lambda u, v, L: (lambda edge, grain:
                (tint(cloth_red(u * .28, v * L), jade if L < .40 else celadon,
                      .32 * smooth(.08, .88, v)),
                 .0012 * grain, .12 * edge))
                (np.maximum(area(np.minimum(u, 1. - u) - .055, .02),
                             area(1. - v - .02, .008)),
                 fbm(u * 25., v * 12., 11, 2)), out=-.10)

    # Heavy, grounded leg wraps and a worn leather sole keep the light fabrics
    # from reading as a floating costume.
    f.legs(lambda a, v, P: (cloth_main(a * .05, P[..., 1]) * .88,
                            .0008 * noise(a * 9., v * 14., 4), 0 * v),
           lambda a, v, P: (darkwood * (.76 + .34 * fbm(a * 5., P[..., 1] * 18., 4))[..., None],
                            .001 * noise(a * 11., v * 10., 5), .12 + 0 * v),
           shaft=.34,
           wrap=lambda a, v, P: (lambda q: (tint(jade * (.80 + .2 * q)[..., None],
                         pearl, .24 * line(np.sin(P[..., 1] * 33. - a * .12), .09, .02)),
                         .001 * q, .12 + 0 * v))
                 (fbm(P[..., 0] * 28., P[..., 1] * 44., 4, 2)))

    # Remove the old conical hat. A compact carved pin, braided crown and
    # separate swept locks give the head a deliberate profile without a close-up.
    hair = f.cap(thick=.014, part=.18, flow=.08)
    f.head(stern=.32, iris='#625b3d', brow='#292720', shadow='#9e7567')
    f.mane(end=.865, wide=1.06, n=11, seed=27, out=.012)
    f.side_locks(hair, end=1.40, w=.010, name='riverlock', count=2)
    f.fringe([(1, 1.18, 1.57, .010), (-1, 1.08, 1.51, .009),
              (1, .72, 1.22, .008), (-1, .68, 1.20, .008)], part=.10)
    f.bun((0, 1.765, -.040), (.034, .030, .034))
    # crown() expects a colour swatch; riverstone is the procedural paint
    # function used by the larger shoulder plate and would be nested as a color.
    f.crown(metal=bronze, gem=jade, tall=.074, c=(0, 1.775, -.036), pin=.138)
    f.pony((1.774, -.064), end=1.075, w=.052, n=7, seed=41)

    # Carved, sheathed river-steel blade; small enough to keep the two-hand
    # cast silhouette clean, thick enough to catch side light.
    sword(f, (-.244, 1.445, -.345), (.185, .835, -.372), only('chest'),
          wood='#4e4332', metal='#a89669', wrap='#a64c37')

    # The face remains blank in the shared texture. The game's saved face
    # system and no-close-up rule stay intact.
    f.face_paint = lambda X, Y: f.skin * np.ones(X.shape + (3,))
    return f
