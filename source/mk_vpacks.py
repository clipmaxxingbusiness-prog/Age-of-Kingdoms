"""usage: mk_vpacks.py OUTDIR civ...  -> OUTDIR/<civ>_v.js (Victorian units for that nation, slot-keyed, + UNI entries + unique aliases)"""
import sys, os, json, base64, io
import numpy as np
from PIL import Image
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True); PQ = int(os.environ.get('PQ', '74'))
R = json.load(open('/home/claude/work/vic_roster.json')); SLOT = R['slot']; STEM = R['stem']
def enc(d, k):
    m = json.load(open(f'{d}/{k}.json')); raw = Image.open(f'{d}/{k}.webp').convert('RGBA'); b = io.BytesIO(); raw.save(b, 'WEBP', quality=PQ, alpha_quality=85, method=4)
    im = np.array(Image.open(f'{d}/{k}_m.png').convert('RGBA')); im[..., 3] = (np.round(im[..., 3] / 255.0 * 5) / 5 * 255).astype(np.uint8); mb = io.BytesIO(); Image.fromarray(im).save(mb, 'PNG', optimize=True)
    return '{m:%s,i:"%s",k:"%s"}' % (json.dumps(m, separators=(',', ':')), base64.b64encode(b.getvalue()).decode(), base64.b64encode(mb.getvalue()).decode())
SH = {}
for slot, (sp, st, kd) in SLOT.items():
    if kd == 'w':
        for e in (0, 1): SH[(slot, e)] = enc('/home/claude/work/vic/vicsh', f'u_{STEM[sp]}_{e}')
tot = 0
for c in sys.argv[2:]:
    d = f'/home/claude/work/vic/{c}'; parts = []; uni = {}
    for slot, (sp, st, kd) in SLOT.items():
        uni[slot] = [st, kd]
        for e in (0, 1):
            data = SH[(slot, e)] if kd == 'w' else enc(d, f'u_{STEM[sp]}_{e}')
            parts.append('%s:%s' % (json.dumps(f'{c}/u_{slot}_{e}'), data))
    al = []
    for u in R['nations'][c]['un']:
        uni[u['id']] = [SLOT[u['slot']][1], SLOT[u['slot']][2]]
        if os.path.exists(f'{d}/u_{u["id"]}_0.webp'):
            parts.append('%s:%s' % (json.dumps(f'{c}/u_{u["id"]}_0'), enc(d, f'u_{u["id"]}_0')))
            al.append('D[%s]=D[%s];' % (json.dumps(f'{c}/u_{u["id"]}_1'), json.dumps(f'{c}/u_{u["id"]}_0')))
        else:
            for e in (0, 1): al.append('D[%s]=D[%s];' % (json.dumps(f'{c}/u_{u["id"]}_{e}'), json.dumps(f'{c}/u_{u["slot"]}_{e}')))
    js = '(function(){var D=window.SPR55_DATA=window.SPR55_DATA||{};Object.assign(D,{' + ',\n'.join(parts) + '});' + ''.join(al) + 'var U=window.SPR56_UNI=window.SPR56_UNI||{};U[%s]=Object.assign(U[%s]||{},%s);})();\n' % (json.dumps(c), json.dumps(c), json.dumps(uni))
    open(f'{OUT}/{c}_v.js', 'w').write(js); tot += len(js); print(c, len(js) // 1024, 'KB', flush=True)
print('total', tot // 1024 // 1024, 'MB')
