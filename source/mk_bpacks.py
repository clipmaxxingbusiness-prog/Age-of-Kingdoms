"""Build packs/<civ>_b.js (building sprites only: straight + diagonal views) from /home/claude/work/hib3/<civ>/ . usage: mk_bpacks.py OUTDIR civ..."""
import sys, os, json, base64, io, glob
import numpy as np
from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); PQ = int(os.environ.get('PQ', '78'))
SRC = os.environ.get('BSRC', '/home/claude/work/hib3'); tot = 0
for c in sys.argv[2:]:
    d = f'{SRC}/{c}'; parts = []
    PAT = os.environ.get('BPAT', 'b_'); PFX = os.environ.get('BPFX')
    for jf in sorted(glob.glob(d + '/' + PAT + '*.json')):
        k = os.path.basename(jf)[:-5]
        if k.startswith('b_w_') or k.startswith('b_g_'): continue
        kk = k[4:] if PFX else k
        if not (os.path.exists(f'{d}/{k}.webp') and os.path.exists(f'{d}/{k}_m.png')): continue
        m = json.load(open(jf)); raw = Image.open(f'{d}/{k}.webp').convert('RGBA'); b = io.BytesIO(); raw.save(b, 'WEBP', quality=PQ, alpha_quality=85, method=4)
        im = np.array(Image.open(f'{d}/{k}_m.png').convert('RGBA')); im[..., 3] = (np.round(im[..., 3] / 255.0 * 5) / 5 * 255).astype(np.uint8); mb = io.BytesIO(); Image.fromarray(im).save(mb, 'PNG', optimize=True)
        parts.append('%s:{m:%s,i:"%s",k:"%s"}' % (json.dumps((PFX or c) + '/' + kk), json.dumps(m, separators=(',', ':')), base64.b64encode(b.getvalue()).decode(), base64.b64encode(mb.getvalue()).decode()))
    js = '(function(){var D=window.SPR55_DATA=window.SPR55_DATA||{};Object.assign(D,{' + ',\n'.join(parts) + '});})();\n'
    open(f'{OUT}/' + (os.environ.get('BOUT') or f'{c}_b') + '.js', 'w').write(js); tot += len(js); print(c, len(parts), 'sets', len(js) // 1024, 'KB', flush=True)
print('total', tot // 1024 // 1024, 'MB')
