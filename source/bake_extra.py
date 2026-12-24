"""Shared 3D sets the campaign needs that no civ pack has: camel_rider_0, cavalry_archer_0, bombard.   python3 bake_extra.py [keys]   -> BAKE_OUT (default hi/_shared)"""
import sys, os, json, time, math
sys.path.insert(0, '/home/claude/work/prev3d')
cid = 'britons'
SSV = int(os.environ.get('BAKE_SS', '2'))
import civs, skin, skin2, looks; looks.attach()
C = civs.CIVS[cid]; sk = C['sk']
import bake, bake_c, bake_s
bake.SS = SSV
OUTD = os.environ.get('BAKE_OUT') or '/home/claude/work/hi/_shared'; os.makedirs(OUTD, exist_ok=True)
for m in (bake, bake_c, bake_s): m.OUT = OUTD
try: bake_c.SS = SSV; bake_s.SS = SSV
except Exception: pass
skin.install_g(sk)
import gen, goth_t as T, goth2, r3d
from r3d import *
from goth2 import wheel, WOOD, WOOD2, IRON, IRON2
def lv0(fn):
    def g(): skin2.CTX['lvl'] = 0; return fn()
    return g
def bombard():
    S = Scene(); BR = hexc('#9a7236'); BR2 = hexc('#7a5626')
    cube(S, [0, 0.50, 0.0], (0.34, 0.16, 2.3), WOOD, 0.0); cube(S, [0.45, 0.62, -0.1], (0.10, 0.28, 2.0), WOOD2, 0.0); cube(S, [-0.45, 0.62, -0.1], (0.10, 0.28, 2.0), WOOD2, 0.0)
    cube(S, [0, 0.70, -0.9], (1.0, 0.12, 0.34), WOOD2, 0.0); cube(S, [0, 0.70, 0.6], (1.0, 0.12, 0.30), WOOD2, 0.0)
    tube(S, [0, 0.50, -1.2], [0, 0.30, -1.85], 0.07, 0.07, WOOD2, 0.0, 8)                        # trail
    for z in (-0.25,): wheel(S, [0.62, 0.46, z], 0.46, 0.16); wheel(S, [-0.62, 0.46, z], 0.46, 0.16)
    tube(S, [-0.62, 0.46, -0.25], [0.62, 0.46, -0.25], 0.05, 0.05, IRON2, 0.3, 8)
    tube(S, [0, 1.00, -0.85], [0, 1.16, 1.05], 0.30, 0.24, BR, 0.5, 18); ball(S, [0, 1.0, -0.88], 0.30, BR2, 0.4)
    for z in (-0.4, 0.1, 0.6): tube(S, [0, 1.0 + (z + 0.85) * 0.084, z - 0.04], [0, 1.0 + (z + 0.85) * 0.084, z + 0.04], 0.31 - 0.03 * (z + 0.85) / 1.9, 0.31 - 0.03 * (z + 0.85) / 1.9, IRON2, 0.4, 18)
    tube(S, [0, 1.15, 1.04], [0, 1.17, 1.16], 0.28, 0.24, BR2, 0.4, 18)
    return S
JOBS = {
  'camel_rider_0': ('cav', (lambda: skin2.CTX.__setitem__('lvl', 0) or gen.camel(weapon='spear', helm='cap', mail=True, cloth='#2c5ca6', trim='#d6b04a')), 'lance'),
  'cavalry_archer_0': ('cav', (lambda: skin2.CTX.__setitem__('lvl', 0) or gen.cav(weapon='bow', helm='conical', mail=True, cloth='#2c5ca6', coat='#6a4a2a')), 'lance'),
  'bombard': ('st', bombard, dict(W=7.0, H=4.4, ox=3.5, oy=1.0)),
}
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(JOBS)):
        t, b, extra = JOBS[k]
        if t == 'cav': bake_c.CAV[k] = (b, extra); bake_c.bake_cav(k)
        else: bake_s.ST[k] = (b, extra, 0.5); bake_s.bake_static(k)
