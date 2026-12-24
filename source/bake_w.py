import sys, math, os, json, time; sys.path.insert(0, '/home/claude/work/prev3d')
import numpy as np
import os
if os.environ.get('CIV') == 'franks':
    import bskin; bskin.install(bskin.FRANK_B)
import r3d, bld_c, bake
from r3d import *
from bake import OUT, save_atlas, pack, set_team_colours
EL = math.radians(38); WP = 14.0; Q = float(os.environ.get('BAKE_Q', '2')); BSS = int(os.environ.get('BAKE_SSB', '3')); SIGN = float(os.environ.get('SIGN', '1')); HS = float(os.environ.get('HS', '1.5'))
def one(fn, size, step_deg, wall):
    frames = []; N = int(round(90 / step_deg)) + 1
    for i in range(N):
        a = math.radians(i * step_deg); phi = math.atan2(math.sin(a), math.cos(a) * math.sin(EL)) if False else math.atan(math.tan(a) / math.sin(EL)) if i * step_deg < 90 else math.pi / 2
        f = math.sqrt(math.cos(phi) ** 2 + (math.sin(EL) * math.sin(phi)) ** 2)
        L = size / (WP * f); S = fn(L)
        for t in S.tri: t[..., 1] *= HS
        ppm = WP * Q; Wd = L * 1.2 + 6; Hd = 12.0; ox = Wd / 2; oy = 2.0
        img, mk = r3d.render(S, ppm=ppm, ss=BSS, W=Wd, H=Hd, ox=ox, oy=oy, yaw=SIGN * phi, shadow=False, team=True, el=EL) if 'el' in r3d.render.__code__.co_varnames else r3d.render(S, ppm=ppm, ss=BSS, W=Wd, H=Hd, ox=ox, oy=oy, yaw=SIGN * phi, shadow=False, team=True)
        al = img[..., 3]; ys, xs = np.where(al > 10); x0, x1, y0, y1 = max(0, xs.min() - 1), xs.max() + 2, max(0, ys.min() - 1), ys.max() + 2
        frames.append((img[y0:y1, x0:x1], mk[y0:y1, x0:x1], (ox * ppm - x0, (Hd - oy) * ppm - y0)))
    return frames, N
def bake_set(key, fn, size, step):
    set_team_colours(light=['#2c5ca6', '#2d5fa8'], dark=[]); t0 = time.time()
    fr, N = one(fn, size, step, True); A, M, pos = pack(fr)
    meta = {'anims': {'stand': [list(range(N))]}, 'fr': [[int(pos[i][0]), int(pos[i][1]), int(fr[i][0].shape[1]), int(fr[i][0].shape[0]), round(float(fr[i][2][0]), 1), round(float(fr[i][2][1]), 1)] for i in range(N)], 'k': round(1 / Q, 4), 'type': 'wall', 'step': step}
    save_atlas('b_' + key, A, M, quality=92); json.dump(meta, open(f'{OUT}/b_{key}.json', 'w'), separators=(',', ':')); print(key, N, A.shape, round(time.time() - t0, 1), flush=True)
SETS = {'w_wood': (lambda L: bld_c.wall(L, False), 42, 7.5), 'w_stone': (lambda L: bld_c.wall(L, True), 42, 7.5),
        'g_wood_c': (lambda L: bld_c.pgate(False, False, L), 56, 15), 'g_wood_o': (lambda L: bld_c.pgate(False, True, L), 56, 15),
        'g_stone_c': (lambda L: bld_c.pgate(True, False, L), 56, 15), 'g_stone_o': (lambda L: bld_c.pgate(True, True, L), 56, 15)}
if __name__ == '__main__':
    for k in sys.argv[1:]: bake_set(k, *SETS[k])
