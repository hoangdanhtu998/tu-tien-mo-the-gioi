# python tests/sheet.py <dir> <out.png> : six stills on one sheet
import sys, glob, os
from PIL import Image
f = sorted(glob.glob(os.path.join(sys.argv[1], 't*.png'))); W, H = 960, 540
s = Image.new('RGB', (W * 2, H * ((len(f) + 1) // 2)))
for i, p in enumerate(f): s.paste(Image.open(p).convert('RGB').resize((W, H), Image.LANCZOS), ((i % 2) * W, (i // 2) * H))
s.save(sys.argv[2])
