# build packs for goths / franks from hi/<civ> :  python3 mk_fg.py OUTDIR
import json, base64, os, sys, glob, io, re
import numpy as np
from PIL import Image
Q = 78; SH = re.compile(r'^(ram|mang|scorp|treb|donkey|ship_)')
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
for civ in ['goths', 'franks']:
    d = '/home/claude/work/hi/' + civ; parts = []
    for f in sorted(glob.glob(d + '/*.json')):
        k = os.path.basename(f)[:-5]
        if k.startswith('_') or k.endswith('_m') or SH.match(k): continue
        if not (os.path.exists(f'{d}/{k}.webp') and os.path.exists(f'{d}/{k}_m.png')): continue
        m = json.load(open(f)); raw = open(f'{d}/{k}.webp', 'rb').read()
        b = io.BytesIO(); Image.open(io.BytesIO(raw)).convert('RGBA').save(b, 'WEBP', quality=Q, alpha_quality=80, method=6); raw = b.getvalue()
        im = np.array(Image.open(f'{d}/{k}_m.png').convert('RGBA')); im[..., 3] = (np.round(im[..., 3] / 255.0 * 5) / 5 * 255).astype(np.uint8)
        b = io.BytesIO(); Image.fromarray(im).save(b, 'PNG', optimize=True); mb = b.getvalue()
        parts.append('%s:{m:%s,i:"%s",k:"%s"}' % (json.dumps(civ + '/' + k), json.dumps(m, separators=(',', ':')), base64.b64encode(raw).decode(), base64.b64encode(mb).decode()))
    open(f'{out}/{civ}.js', 'w').write('(function(){var D=window.SPR55_DATA=window.SPR55_DATA||{};Object.assign(D,{' + ',\n'.join(parts) + '});})();\n')
    print(civ, len(parts), os.path.getsize(f'{out}/{civ}.js') // 1024, 'KB')
