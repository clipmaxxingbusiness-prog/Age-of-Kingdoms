"""Build packs/<civ>.js from /home/claude/work/spr_<civ>/ . usage: mk_packs.py OUTDIR [civs...]   (env PQ = webp quality, default 80)"""
import sys, os, json, base64, io, glob
import numpy as np
from PIL import Image
sys.path.insert(0, '/home/claude/work/prev3d')
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
PQ = int(os.environ.get('PQ', '80'))
civs_ = sys.argv[2:] or sorted(os.path.basename(d)[4:] for d in glob.glob('/home/claude/work/spr_*') if os.path.exists(d + '/_done'))
def ustyle(uid, kind):
    u = uid.lower()
    if kind == 'c': return 'spear'
    if kind in ('e', 'w'): return 'sword'
    if any(k in u for k in ('axe', 'throwing')): return 'jav'
    if any(k in u for k in ('bow', 'archer', 'chukonu', 'sling')): return 'bow'
    if any(k in u for k in ('spear', 'pike', 'kamayuk', 'halberd', 'lancer', 'pikes')): return 'spear'
    if any(k in u for k in ('gun', 'janissary', 'conquistador', 'musket')): return 'gun'
    return 'great' if uid == 'teutonic_knight' else 'sword'
tot = 0; made = []
for c in civs_:
    d = (os.environ.get('SPRFMT') or '/home/claude/work/spr_%s') % c; parts = []
    for jf in sorted(glob.glob(d + '/*.json')):
        k = os.path.basename(jf)[:-5]
        if k.startswith('_') or k.endswith('_m'): continue
        if not (os.path.exists(f'{d}/{k}.webp') and os.path.exists(f'{d}/{k}_m.png')): continue
        m = json.load(open(jf)); raw = Image.open(f'{d}/{k}.webp').convert('RGBA'); b = io.BytesIO(); raw.save(b, 'WEBP', quality=PQ, alpha_quality=85, method=4)
        im = np.array(Image.open(f'{d}/{k}_m.png').convert('RGBA')); im[..., 3] = (np.round(im[..., 3] / 255.0 * 5) / 5 * 255).astype(np.uint8); mb = io.BytesIO(); Image.fromarray(im).save(mb, 'PNG', optimize=True)
        parts.append('%s:{m:%s,i:"%s",k:"%s"}' % (json.dumps(c + '/' + k), json.dumps(m, separators=(',', ':')), base64.b64encode(b.getvalue()).decode(), base64.b64encode(mb.getvalue()).decode()))
    uni = {}
    if os.path.exists(d + '/_unique.json'):
        for uid, nm, kind, e in json.load(open(d + '/_unique.json'))['unique']: uni[uid] = [ustyle(uid, kind), kind]
    js = '(function(){var D=window.SPR55_DATA=window.SPR55_DATA||{};Object.assign(D,{' + ',\n'.join(parts) + '});var U=window.SPR56_UNI=window.SPR56_UNI||{};U[%s]=%s;})();\n' % (json.dumps(c), json.dumps(uni))
    open(f'{OUT}/{c}.js', 'w').write(js); sz = len(js); tot += sz; made.append(c); print(c, len(parts), 'sets', sz // 1024, 'KB', flush=True)
print('total', tot // 1024 // 1024, 'MB')
open(f'{OUT}/_manifest.js', 'w').write('window.SPR56_PACKS={' + ','.join('%s:1' % json.dumps(c) for c in sorted(set(made) | set(os.path.basename(f)[:-3] for f in glob.glob(OUT + '/*.js') if not os.path.basename(f).startswith('_')))) + '};\n')
