"""python3 mk_vships.py  — packs vic/ships/ship_v_* into /tmp/hdpk/vic_ships.js"""
import json, base64, os, glob, io
import numpy as np
from PIL import Image
d='/home/claude/work/vic/ships'; parts=[]
for f in sorted(glob.glob(d+'/ship_v_*.json')):
    k=os.path.basename(f)[:-5]
    m=json.load(open(f)); raw=open(f'{d}/{k}.webp','rb').read()
    b=io.BytesIO(); Image.open(io.BytesIO(raw)).convert('RGBA').save(b,'WEBP',quality=78,alpha_quality=80,method=6); raw=b.getvalue()
    im=np.array(Image.open(f'{d}/{k}_m.png').convert('RGBA')); im[...,3]=(np.round(im[...,3]/255.0*5)/5*255).astype(np.uint8)
    b=io.BytesIO(); Image.fromarray(im).save(b,'PNG',optimize=True); mb=b.getvalue()
    parts.append('%s:{m:%s,i:"%s",k:"%s"}'%(json.dumps(k),json.dumps(m,separators=(',',':')),base64.b64encode(raw).decode(),base64.b64encode(mb).decode()))
open('/tmp/hdpk/vic_ships.js','w').write('(function(){var D=window.SPR55_DATA=window.SPR55_DATA||{};Object.assign(D,{'+',\n'.join(parts)+'});})();\n')
print(len(parts),os.path.getsize('/tmp/hdpk/vic_ships.js')//1024,'KB')
