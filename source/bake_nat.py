"""Beta 0.4.10 - 3D huts for the native villages (trade posts). Bakes straight-view sprites 'nat_<kind>_<reg>' -> /home/claude/work/hib3/_nat ; packed by mk_nat.py into packs/natives60.js"""
import sys, os, math, json, time; sys.path.insert(0, '/home/claude/work/prev3d')
import numpy as np
os.environ.setdefault('BAKE_YAW', '0')
import r3d, bld, bld_a, bld_b, bld_c, bake_b
from r3d import *
from bld import *
from bake import save_atlas, pack, set_team_colours
import bake as _bake
OUT = '/home/claude/work/hib3/_nat'; os.makedirs(OUT, exist_ok=True); _bake.OUT = OUT; bake_b.OUT = OUT
EL = math.radians(38); Q = 3; BSS = 2
WALL = dict(eu='#a89a78', af='#c8a060', as_='#b89a6a', sa='#a8884a', na='#b89a6a')
def C(h): return hexc(h)
def door_(S, x, w, h, z, col='#2a1a10'): bx(S, x - w / 2, 0, z, w, h, 0.08, C(col)); bx(S, x - w / 2 - 0.08, h, z - 0.02, w + 0.16, 0.12, 0.14, WOODD)
def h_round(wall, roof):
    S = Scene(); V, F = cyl(1.6, 1.6, 1.5, 18); S.add(V, F, C(wall), 0.0, True)
    for k in range(5): V, F = cyl(1.63, 1.63, 0.05, 18, False); S.add(V, F, C(wall) * 0.82, 0.0, True, t=[0, 0.2 + k * 0.3, 0])
    V, F = lathe([(2.3, 0), (2.1, 0.08), (0.1, 2.0)], 18); S.add(V, F, C(roof), 0.0, True, t=[0, 1.5, 0])
    for k in range(4): r = 2.0 - k * 0.45; V, F = cyl(r * 0.99, r * 0.99, 0.06, 18, False); S.add(V, F, C(roof) * 0.72, 0.0, True, t=[0, 1.58 + k * 0.42, 0])
    door_(S, 0, 0.7, 1.15, 1.58); ball(S, [0, 3.55, 0], 0.12, C('#8a6a3a'), 0.0)
    for k in range(3): V, F = cyl(0.2, 0.18, 0.3, 8); S.add(V, F, C('#a06a3a'), 0.0, True, t=[1.9 + 0.0, 0, 0.6 - k * 0.4])
    return S
def h_turf(wall, roof):
    S = Scene(); V, F = dome(2.4, 18, 7, 1.7); S.add(V, F, C(roof), 0.0, True)
    rs = np.random.RandomState(5)
    for k in range(14): a = rs.rand() * 6.28; r = rs.rand() * 1.5; ball(S, [math.cos(a) * r, 0.85 + (1 - (r / 2.4) ** 2) * 0.8 - 0.2, math.sin(a) * r * 0.9 + 0.2], 0.28 + rs.rand() * 0.2, C(roof) * (0.85 + 0.3 * rs.rand()), 0.0)
    bx(S, -0.55, 0, 1.9, 1.1, 1.2, 0.5, C('#6a4a2a')); bx(S, -0.4, 0, 2.38, 0.8, 1.0, 0.06, C('#1c1208')); bx(S, -0.65, 1.2, 1.85, 1.3, 0.14, 0.6, WOODD)
    tube(S, [0.6, 1.7, -0.2], [0.6, 2.4, -0.2], 0.13, 0.1, C('#5a4a3a'), 0.0, 8)
    for k in range(4): tube(S, [-2.3 + k * 0.3, 0, 0.5], [-2.3 + k * 0.3, 0.9, 0.5], 0.04, 0.04, WOODL, 0.0, 5)
    return S
def h_yurt(wall, roof):
    S = Scene(); V, F = cyl(2.0, 2.0, 1.3, 22); S.add(V, F, C('#efe9d8'), 0.0, True)
    V, F = lathe([(2.2, 0), (2.1, 0.08), (0.6, 1.2), (0.2, 1.5)], 22); S.add(V, F, C('#f4efe2'), 0.0, True, t=[0, 1.3, 0])
    V, F = cyl(2.03, 2.03, 0.1, 22, False); S.add(V, F, C('#a83a2e'), 0.0, True, t=[0, 1.12, 0]); V, F = cyl(2.25, 2.25, 0.06, 22, False); S.add(V, F, C('#8a2a22'), 0.0, True, t=[0, 1.35, 0])
    bx(S, -0.4, 0, 1.96, 0.8, 1.15, 0.08, C('#a83a2e')); cube(S, [0, 0.55, 2.02], (0.05, 1.1, 0.03), GOLD)
    V, F = cyl(0.45, 0.4, 0.12, 12); S.add(V, F, C('#5a3a2a'), 0.0, True, t=[0, 2.7, 0]); ball(S, [0, 2.85, 0], 0.1, GOLD, 0.8)
    for k in range(10): a = k * math.pi / 5; tube(S, [math.sin(a) * 0.5, 2.62, math.cos(a) * 0.5], [math.sin(a) * 2.0, 1.38, math.cos(a) * 2.0], 0.015, 0.015, C('#c8bfa8'), 0.0, 4)
    return S
def h_maloca(wall, roof):
    S = Scene(); V, F = dome(1.7, 20, 8, 2.4); S.add(V, F, C(roof), 0.0, True, t=[0, 0.4, 0], S=(1.75, 1.0, 1.0))
    bx(S, -2.9, 0, -1.4, 5.8, 0.45, 2.8, C(wall)); cube(S, [0, 0.45, 0], (6.0, 0.08, 3.0), WOODD)
    for k in range(9): x = -2.6 + k * 0.65; tube(S, [x, 0.5, -1.55], [x, 0.5, 1.55], 0.03, 0.03, C(roof) * 0.7, 0.0, 5)
    for k in range(5): x = -2.4 + k * 1.2; V, F = cyl(1.2 * (1 - abs(k - 2) * 0.15) * 1.0, 1.2 * (1 - abs(k - 2) * 0.15), 0.05, 16, False)
    bx(S, -0.45, 0, 1.38, 0.9, 1.25, 0.08, C('#1c1208')); bx(S, -0.6, 1.25, 1.34, 1.2, 0.12, 0.16, WOODD)
    for sx in (-1, 1): tube(S, [sx * 3.0, 0.4, 0.0], [sx * 3.4, 1.6, 0.0], 0.04, 0.03, WOODD, 0.0, 5)
    for k in range(3): V, F = cyl(0.22, 0.2, 0.34, 8); S.add(V, F, C('#a06a3a'), 0.0, True, t=[-2.2 + k * 0.5, 0, 1.8])
    return S
def h_longhouse(wall, roof):
    S = Scene(); bx(S, -3.0, 0, -1.3, 6.0, 1.15, 2.6, C('#7a5a3a'))
    for k in range(13): bx(S, -2.95 + k * 0.46, 0, 1.3, 0.04, 1.15, 0.04, C('#4a3220'))
    V, F = dome(1.5, 22, 9, 1.55); S.add(V, F, C('#8a6a44'), 0.0, True, t=[0, 1.1, 0], S=(2.0, 1.0, 0.92))
    for k in range(9): x = -2.6 + k * 0.65; tube(S, [x, 1.15, -1.3], [x, 1.15, 1.3], 0.03, 0.03, C('#5a4026'), 0.0, 5)
    bx(S, -0.45, 0, 1.3, 0.9, 1.0, 0.08, C('#1c1208')); bx(S, -0.6, 1.0, 1.28, 1.2, 0.12, 0.14, WOODD)
    for sx in (-1, 1): bx(S, sx * 3.05 - 0.05, 0.3, -0.5, 0.1, 0.9, 1.0, C('#1c1208'))
    for k in range(3): V, F = cyl(0.25, 0.2, 0.4, 8); S.add(V, F, C('#a06a3a'), 0.0, True, t=[2.2 + k * 0.1, 0, 1.8 - k * 0.5])
    return S
def h_pueblo(wall, roof):
    S = Scene(); W = C(wall)
    def blk(x0, y0, z0, w, h, d, f=1.0):
        bx(S, x0, y0, z0, w, h, d, W * f); bx(S, x0 - 0.06, y0 + h, z0 - 0.06, w + 0.12, 0.1, d + 0.12, W * f * 0.84)
        for i in range(int(w / 0.55)): tube(S, [x0 + 0.3 + i * 0.55, y0 + h * 0.8, z0 + d], [x0 + 0.3 + i * 0.55, y0 + h * 0.8, z0 + d + 0.25], 0.06, 0.06, C('#6a4526'), 0.0, 6)
    blk(-2.7, 0, -1.7, 5.4, 1.7, 3.4); blk(-2.0, 1.8, -1.4, 3.8, 1.5, 2.8, 1.04); blk(-1.1, 3.4, -1.0, 2.2, 1.3, 2.0, 1.08)
    for (x, y, z, w, h) in ((-1.8, 0, 1.7, 0.7, 1.0), (1.2, 0, 1.7, 0.7, 1.0), (-0.9, 1.8, 1.4, 0.6, 0.9), (0.9, 3.4, 1.0, 0.5, 0.8)): bx(S, x, y, z + 0.0, w, h, 0.06, C('#1c1208'))
    for k in range(2):                                                                  # ladders
        x = 2.0 + k * 0.0
    for sx in (-1, 1): tube(S, [1.0 + sx * 0.18, 0, 2.6], [1.0 + sx * 0.18, 2.0, 1.9], 0.04, 0.04, C('#6a4526'), 0.0, 5)
    for k in range(7): y = 0.25 + k * 0.28; cube(S, [1.0, y, 2.55 - y * 0.33], (0.4, 0.04, 0.05), C('#6a4526'))
    for k in range(3): V, F = cyl(0.26, 0.22, 0.4, 8); S.add(V, F, C('#a8522e'), 0.0, True, t=[-2.2 + k * 0.5, 1.8, 0.2])
    return S
def h_tipi(wall, roof):
    S = Scene(); V, F = lathe([(1.7, 0), (1.5, 0.1), (0.1, 3.6)], 14); S.add(V, F, C('#e4d6b4'), 0.0, True)
    for k in range(9): a = k * 0.7; tube(S, [math.sin(a) * 1.0, 0.0, math.cos(a) * 1.0], [math.sin(a) * 0.1, 3.9, math.cos(a) * 0.1], 0.04, 0.03, C('#6a4526'), 0.0, 5)
    bx(S, -0.3, 0, 1.4, 0.6, 1.2, 0.05, C('#2a1a10'))
    return S
KINDS = {'turf': h_turf, 'round': h_round, 'yurt': h_yurt, 'maloca': h_maloca, 'longhouse': h_longhouse, 'pueblo': h_pueblo, 'tipi': h_tipi}
COMBOS = [('turf', 'eu', '#a89a78', '#6a8a46'), ('turf', 'as', '#a89a78', '#6a8a46'), ('turf', 'na', '#a89a78', '#7a9a4e'), ('round', 'af', '#c8a060', '#c8a448'), ('round', 'as', '#b89a6a', '#8a6a3a'), ('yurt', 'as', '#efe9d8', '#f4efe2'),
          ('maloca', 'sa', '#a8884a', '#7a9a3a'), ('longhouse', 'na', '#b89a6a', '#8a6a3a'), ('pueblo', 'na', '#c89a68', '#8a6a3a'), ('tipi', 'na', '#e4d6b4', '#8a6a3a')]
TARGET = dict(turf=52, round=38, yurt=46, maloca=80, longhouse=86, pueblo=72, tipi=40)       # width in game pixels of the ground footprint
def ground_w(S):
    T, *_ = S.arrays(); g = T[T[..., 1] < 0.6]; return g[..., 0].max() - g[..., 0].min()
def bake(kind, reg, wall, roof):
    set_team_colours(light=['#2c5ca6', '#2d5fa8'], dark=[]); S = KINDS[kind](wall, roof)
    T, *_ = S.arrays(); x0, x1 = T[..., 0].min(), T[..., 0].max(); y = T[..., 1] * math.cos(EL) - T[..., 2] * math.sin(EL); y0, y1 = y.min(), y.max()
    gw = ground_w(S); ppm_game = TARGET[kind] / gw; ppm = ppm_game * Q
    W = (x1 - x0) + 0.4; H = (y1 - y0) + 0.4; ox = -x0 + 0.2; oy = -y0 + 0.2
    img, mk = r3d.render(S, ppm=ppm, ss=BSS, W=W, H=H, ox=ox, oy=oy, yaw=0.0, shadow=False, team=True)
    a = img[..., 3]; ys, xs = np.where(a > 10); cx0, cx1, cy0, cy1 = max(0, xs.min() - 1), xs.max() + 2, max(0, ys.min() - 1), ys.max() + 2
    ax = ox * ppm - cx0; ay = (H - oy) * ppm - cy0
    fr = [(img[cy0:cy1, cx0:cx1], mk[cy0:cy1, cx0:cx1], (ax, ay))]
    A, M, pos = pack(fr, maxw=max(64, cx1 - cx0))
    meta = {'anims': {'stand': [[0]]}, 'fr': [[0, 0, int(cx1 - cx0), int(cy1 - cy0), round(float(ax), 1), round(float(ay), 1)]], 'k': round(1 / Q, 4), 'type': 'nat', 'ppm': round(ppm_game, 2)}
    key = f'nat_{kind}_{reg}'; save_atlas(key, A, M, quality=92); json.dump(meta, open(f'{OUT}/{key}.json', 'w'), separators=(',', ':')); print(key, A.shape, flush=True)
if __name__ == '__main__':
    only = sys.argv[1:]
    for c in COMBOS:
        if only and f'{c[0]}_{c[1]}' not in only: continue
        bake(*c)
