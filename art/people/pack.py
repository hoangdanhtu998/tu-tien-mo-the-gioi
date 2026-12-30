# System Python with PIL: turns the pictures in art/people/out into the game's WebP files.  python art/people/pack.py [ids]
# col: colour, alpha = .5 + .5 * trim mask.  nor: normal x, normal y, openness.  face: the drawn face, alpha = where it lies.
import sys, os
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); out = os.path.join(here, '..', '..', 'public', 'people'); ids = sys.argv[1:] or ['tan-tu', 'tho', 'thuy', 'loi', 'hoa', 'hinh-nhan', 'thoi-mien', 'thuy-nam', 'hoa-nam', 'hinh-nhan-nam', 'thoi-mien-nam']
for p in ids:
    col, nor, face = (Image.open(os.path.join(here, 'out', f'{p}-{k}.png')) for k in ('col', 'nor', 'face')); x, y, m, o = nor.convert('RGBA').split()
    c = col.convert('RGB'); c.putalpha(m.point(lambda v: 128 + v // 2)); c.save(f'{out}/{p}-col.webp', quality=88, method=4, exact=True); Image.merge('RGB', (x, y, o)).save(f'{out}/{p}-nor.webp', quality=90, method=4); face.convert('RGBA').save(f'{out}/{p}-face.webp', quality=92, method=4, exact=True)
    print(p, {k: os.path.getsize(f'{out}/{p}-{k}.webp') // 1024 for k in ('col', 'nor', 'face')}, 'kB', os.path.getsize(f'{out}/{p}.bin') // 1024, 'kB')
