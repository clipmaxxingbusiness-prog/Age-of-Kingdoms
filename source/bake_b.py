import sys, math, os, json, time; sys.path.insert(0, '/home/claude/work/prev3d')
import numpy as np
import os
if os.environ.get('CIV') == 'franks':
    import bskin; bskin.install(bskin.FRANK_B)
import r3d, bld_a, bld_b, bld_c, bld_f, bake
from r3d import *
from bake import OUT, save_atlas, crop_frame, pack, TEAM, TEAM2, set_team_colours
YAW = float(os.environ.get('BAKE_YAW', '0.7')); EL = math.radians(38); SUF = os.environ.get('BAKE_SUF', '')
B = {   # key: (builder, game building type, size px)
    'house': (bld_a.house, 'house', 62), 'mill': (bld_a.mill, 'mill', 68), 'farm': (bld_a.farm, 'farm', 68), 'lumber': (bld_a.lumber, 'lumber_camp', 68), 'mining': (bld_a.mining, 'mining_camp', 68),
    'dock': (bld_a.dock, 'dock', 96), 'market': (bld_a.market, 'market', 84), 'blacksmith': (bld_a.blacksmith, 'blacksmith', 82), 'town_center': (bld_b.town_center, 'town_center', 116),
    'barracks': (bld_b.barracks, 'barracks', 88), 'archery': (bld_b.archery, 'archery_range', 88), 'stable': (bld_b.stable, 'stable', 92), 'siege_ws': (bld_b.siege_ws, 'siege_workshop', 92),
    'tower': (bld_b.tower, 'watch_tower', 58), 'monastery': (bld_b.monastery, 'monastery', 88), 'university': (bld_b.university, 'university', 90), 'castle': (bld_b.castle, 'castle', 124), 'tavern': (bld_c.tavern, 'tavern', 76), 'outpost': (bld_c.outpost, 'outpost', 34), 'trade_post': (bld_c.trade_post, 'trade_post', 84), 'wonder': (bld_c.wonder, 'wonder', 150),
}
if os.environ.get('CIV') == 'franks': B['town_center'] = (bld_f.town_center_f, 'town_center', 116); B['castle'] = (bld_f.castle_f, 'castle', 124)
def extents(S):
    T, *_ = S.arrays(); Ry = ry(YAW); P = T @ Ry.T; x = P[..., 0]; y = P[..., 1] * math.cos(EL) - P[..., 2] * math.sin(EL)
    return x.min(), x.max(), y.min(), y.max()
def ground_extent(S):
    T, *_ = S.arrays(); g = T[T[..., 1] < 0.5]
    return g[..., 0].min(), g[..., 0].max(), g[..., 2].min(), g[..., 2].max()
Q = float(os.environ.get('BAKE_Q', '2'))
BSS = int(os.environ.get('BAKE_SSB', '3'))
def bake_building(k):
    t0 = time.time(); set_team_colours(light=['#2c5ca6', '#2d5fa8'], dark=[])
    import bld
    fn, typ, size = B[k]; bld.PAD = True; S = fn(); gx0, gx1, gz0, gz1 = ground_extent(S); bld.PAD = False; S = fn(); x0, x1, y0, y1 = extents(S)       # scale is measured with the old ground pad so sizes do not change
    if os.environ.get('BAKE_REF') and k.startswith(os.environ['BAKE_REF'] + '_'):      # v80: age variants share the scale of the base building
        bld.PAD = True; Sr = B[os.environ['BAKE_REF']][0](); gx0, gx1, gz0, gz1 = ground_extent(Sr); bld.PAD = False
    if os.environ.get('BAKE_STRAIGHT'):      # 0.4.10: buildings stand straight on the grid; the footprint is measured at the old diagonal view so the on-screen size stays the same
        gw = (max(abs(gx0), abs(gx1)) + max(abs(gz0), abs(gz1))) * 2 / 2 * (math.cos(0.7) + math.sin(0.7)) / float(os.environ.get('BAKE_SK', '1.0'))
    else: gw = (max(abs(gx0), abs(gx1)) + max(abs(gz0), abs(gz1))) * 2 / 2 * (math.cos(YAW) + math.sin(YAW))     # diamond width of the footprint
    ppm_game = 1.25 * size / gw; ppm = ppm_game * Q
    W = (x1 - x0) + 0.4; H = (y1 - y0) + 0.4; ox = -x0 + 0.2; oy = -y0 + 0.2
    img, mk = r3d.render(S, ppm=ppm, ss=BSS, W=W, H=H, ox=ox, oy=oy, yaw=YAW, shadow=False, team=True)
    a = img[..., 3]; ys, xs = np.where(a > 10); cx0, cx1, cy0, cy1 = max(0, xs.min() - 1), xs.max() + 2, max(0, ys.min() - 1), ys.max() + 2
    ax = ox * ppm - cx0; ay = (H - oy) * ppm - cy0
    fr = [(img[cy0:cy1, cx0:cx1], mk[cy0:cy1, cx0:cx1], (ax, ay))]
    A, M, pos = pack(fr, maxw=max(64, cx1 - cx0))
    meta = {'anims': {'stand': [[0]]}, 'fr': [[0, 0, int(cx1 - cx0), int(cy1 - cy0), round(float(ax), 1), round(float(ay), 1)]], 'k': round(1 / Q, 4), 'type': typ, 'ppm': round(ppm_game, 2)}
    key = 'b_' + k + SUF; save_atlas(key, A, M, quality=92); json.dump(meta, open(f'{OUT}/{key}.json', 'w'), separators=(',', ':'))
    print(key, A.shape, 'ppm_game %.1f' % ppm_game, round(time.time() - t0, 1), 's', os.path.getsize(f'{OUT}/{key}.webp') // 1024, 'KB', flush=True)
if __name__ == '__main__':
    keys = sys.argv[1:] or list(B)
    for k in keys:
        bake_building(k)
