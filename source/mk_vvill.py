import sys, json, base64, io, os, glob
import numpy as np
from PIL import Image
D = '/home/claude/work/vic/vvill'; PQ = 74
def enc(k):
    m = json.load(open(f'{D}/{k}.json')); raw = Image.open(f'{D}/{k}.webp').convert('RGBA'); b = io.BytesIO(); raw.save(b, 'WEBP', quality=PQ, alpha_quality=85, method=4)
    im = np.array(Image.open(f'{D}/{k}_m.png').convert('RGBA')); im[..., 3] = (np.round(im[..., 3] / 255.0 * 5) / 5 * 255).astype(np.uint8); mb = io.BytesIO(); Image.fromarray(im).save(mb, 'PNG', optimize=True)
    return '{m:%s,i:"%s",k:"%s"}' % (json.dumps(m, separators=(',', ':')), base64.b64encode(b.getvalue()).decode(), base64.b64encode(mb.getvalue()).decode())
names = sorted(os.path.basename(f)[:-5] for f in glob.glob(D + '/villager*.json'))
parts = ['%s:%s' % (json.dumps('vicv/' + n), enc(n)) for n in names]
js = '(function(){var D=window.SPR55_DATA=window.SPR55_DATA||{};Object.assign(D,{' + ',\n'.join(parts) + '});})();\n'
open('/tmp/hdpk/vic_v.js', 'w').write(js); print(len(js) // 1024, 'KB', names)
