# python tests/same.py <dirA> <dirB> [...pairs] : pixels that differ by more than 2/255 between stills of the same name
import sys, os
from PIL import Image, ImageChops
bad = 0
for a, b in zip(sys.argv[1::2], sys.argv[2::2]):
    for n in sorted(os.listdir(a)):
        if not n.endswith('.png'): continue
        d = ImageChops.difference(Image.open(f'{a}/{n}').convert('RGB'), Image.open(f'{b}/{n}').convert('RGB')); r, g, l = d.split(); m = ImageChops.lighter(ImageChops.lighter(r, g), l).histogram()
        over = sum(m[3:]); top = max(i for i in range(256) if m[i]); share = over / sum(m); bad += share > 0.001; print('FAIL' if share > 0.001 else 'same', a, n, f'{over} px over 2, largest {top}')
sys.exit(1 if bad else 0)
