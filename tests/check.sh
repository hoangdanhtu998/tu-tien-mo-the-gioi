# bash tests/check.sh : syntax, reach test on three tiers, six stills and eight place stills
cd "$(dirname "$0")/.." && mkdir -p proof/wip
for f in src/world/*.js src/render/*.js tests/*.mjs; do node --check "$f" || exit 1; done
for t in low medium high; do node tests/places.mjs $t > proof/wip/p-$t.txt 2>&1 & done
(node tests/run.mjs ${1:-now} 0,60,120,180,240,300; node tests/place-stills.mjs ${1:-now}-places) > proof/wip/run.txt 2>&1 &
wait; cut -c1-260 proof/wip/p-*.txt proof/wip/run.txt
python tests/sheet.py proof/${1:-now} proof/wip/sheet.png; python - "${1:-now}" <<'PY'
import sys
from PIL import Image
P=['square','tea','landing','herbs','array','cave','pavilion','gate']; S=Image.new('RGB',(1600,1800))
for i,p in enumerate(P): S.paste(Image.open(f'proof/{sys.argv[1]}-places/{p}.png').convert('RGB').resize((800,450),Image.LANCZOS),((i%2)*800,(i//2)*450))
S.save('proof/wip/places.png')
PY
