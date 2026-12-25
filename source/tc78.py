import sys, math, os; sys.path.insert(0, '/home/claude/work/prev3d')
import numpy as np
from PIL import Image, ImageDraw
import r3d
from r3d import *
from bld import *
import bld_b
from roster import crop
BRICK = hexc('#a4442f'); BRICKD = hexc('#7e3322'); WHITE = hexc('#ece6d6'); TILE = hexc('#b5522f'); LOG = hexc('#7a5230'); GRASS = hexc('#6f8f4a'); MARBLE = hexc('#d9d4c6'); COPPER = hexc('#5aa58f')
def posts(S, pts, h, r=0.12, col=None):
    for (x, z) in pts: tube(S, [x, 0, z], [x, h, z], r, r * 0.85, col if col is not None else WOODD, 0.0, 7)
def palisade(S, half, h=1.5, gap=0.0, step=0.5):
    n = int(2 * half / step)
    for i in range(n + 1):
        t = -half + i * step
        for (x, z) in ((t, half), (t, -half), (half, t), (-half, t)):
            if z == half and abs(x) < gap: continue
            tube(S, [x, 0, z], [x, h, z], 0.12, 0.05, WOODL, 0.0, 6)
def crenels(S, x0, z0, w, d, y, col=STONE, n=6):
    for i in range(n):
        t = i / (n - 1)
        for (x, z) in ((x0 + t * w, z0), (x0 + t * w, z0 + d)): bx(S, x - 0.12, y, z - 0.1, 0.24, 0.3, 0.2, col)
        for (x, z) in ((x0, z0 + t * d), (x0 + w, z0 + t * d)): bx(S, x - 0.1, y, z - 0.12, 0.2, 0.3, 0.24, col)
def colonnade(S, x0, x1, z, h, n, r=0.14, col=WHITE):
    for i in range(n): x = x0 + (x1 - x0) * i / (n - 1); tube(S, [x, 0, z], [x, h, z], r, r, col, 0.1, 10)
# ---------------------------------------------------------------- style A: timber hall -> stone keep
def A1():
    S = Scene(); pad(S, 0, 0, 9, 9); palisade(S, 4.0, 1.5, 0.9)
    timber(S, -2.2, 0, -1.6, 4.4, 1.3, 3.2, PLASTER, TIMBER, 1.1); roof(S, 0, 1.3, 0, 3.6, 4.8, 1.3, THATCH, 0.35, ridge='x', gable=PLASTER, rows=6)
    door(S, 0, 0, 1.6, 1.0, 1.1, 'z'); bx(S, 1.2, 2.2, -0.6, 0.35, 0.9, 0.35, STONED); flag(S, [-2.0, 2.0, 1.3], 1.3, BLUE)
    barrel(S, 3.0, 0, 2.6); crate(S, -3.0, 0, 2.8, 0.5); haybale(S, 2.4, 0, -2.8, 0.8); return S
def A2():
    S = Scene(); pad(S, 0, 0, 9.4, 8.6)
    stone(S, -3.2, 0, -2.4, 6.4, 0.8, 4.8, STONE, 0.5, 0.3); timber(S, -3.2, 0.8, -2.4, 6.4, 1.7, 4.8, PLASTER, TIMBER, 1.2)
    roof(S, 0, 2.5, 0, 4.9, 6.8, 1.7, TILE, 0.4, ridge='x', gable=PLASTER, rows=7); roof(S, 1.6, 2.5, 0, 3.4, 3.2, 1.2, TILE, 0.3, ridge='z', gable=PLASTER, rows=5)
    round_tower(S, -3.2, 2.4, 0.7, 3.2, STONE, 0.0, 1.4, SLATE, False, 14, BLUE); bx(S, -1.8, 3.9, -1.0, 0.5, 1.2, 0.5, STONED)
    door(S, 0, 0, 2.4, 1.4, 1.5, 'z'); [win(S, x, 1.2, 2.4, 0.45, 0.8, 'z', True) for x in (-2.2, 2.2)]; banner_wall(S, -1.1, 1.3, 2.4, 'z', BLUE, 0.5, 1.1); banner_wall(S, 1.1, 1.3, 2.4, 'z', BLUE, 0.5, 1.1)
    barrel(S, 3.4, 0, 3.2); barrel(S, 3.8, 0, 3.0); crate(S, -3.8, 0, 3.4, 0.5); return S
def A3(): return bld_b.town_center()
def A4():
    S = bld_b.town_center(); pad(S, 0, 0, 11.4, 11.4)
    for (x, z) in ((5.2, 5.2), (-5.2, 5.2), (5.2, -5.2), (-5.2, -5.2)): round_tower(S, x, z, 0.8, 2.6, STONE, 0.0, 1.5, SLATE, True, 14, BLUE)
    bx(S, -5.2, 0, 5.1, 10.4, 1.0, 0.25, STONE); bx(S, -5.2, 0, -5.35, 10.4, 1.0, 0.25, STONE); bx(S, 5.1, 0, -5.2, 0.25, 1.0, 10.4, STONE); bx(S, -5.35, 0, -5.2, 0.25, 1.0, 10.4, STONE)
    ball(S, [0, 7.4, 0], 0.18, GOLD, 0.9); [flag(S, [x, 2.6, z], 1.6, BLUE) for (x, z) in ((5.2, 5.2), (-5.2, -5.2))]; return S
# ---------------------------------------------------------------- style B: colonial -> Victorian hall
def B1():
    S = Scene(); pad(S, 0, 0, 9, 8); bx(S, -2.6, 0, -1.8, 5.2, 1.6, 3.6, LOG); [bx(S, -2.6, 0.3 * i, 1.8, 5.2, 0.05, 0.05, LOG * 0.6) for i in range(5)]
    roof(S, 0, 1.6, 0, 4.0, 6.0, 1.2, WOODL, 0.4, ridge='x', gable=LOG, rows=6); posts(S, [(-2.2, 2.6), (-0.7, 2.6), (0.7, 2.6), (2.2, 2.6)], 1.5)
    bx(S, -2.5, 1.5, 1.8, 5.0, 0.1, 1.0, WOODL); door(S, 0, 0, 1.8, 1.0, 1.2, 'z'); bx(S, 1.6, 2.4, -1.0, 0.5, 1.0, 0.5, STONED); flag(S, [-2.4, 2.4, -1.5], 1.2, BLUE); barrel(S, 3.4, 0, 2.0); crate(S, -3.6, 0, 2.4, 0.5); return S
def B2():
    S = Scene(); pad(S, 0, 0, 9.4, 8.6); bx(S, -3.4, 0, -2.4, 6.8, 2.4, 4.8, WHITE); bx(S, -3.4, 0, -2.4, 6.8, 0.2, 4.8, STONED)
    roof(S, 0, 2.4, 0, 5.2, 7.4, 1.5, TILE, 0.4, ridge='x', gable=WHITE, rows=7); [bx(S, x, 3.2, -0.6, 0.5, 1.5, 0.5, BRICK) for x in (-2.4, 2.4)]
    colonnade(S, -2.6, 2.6, 2.7, 2.3, 5); bx(S, -3.0, 2.3, 2.3, 6.0, 0.15, 0.9, WHITE); door(S, 0, 0, 2.4, 1.2, 1.7, 'z', WOODD, WHITE)
    for x in (-2.4, -1.2, 1.2, 2.4): win(S, x, 0.9, 2.4, 0.5, 0.95, 'z', True)
    for x in (-2.4, 0, 2.4): win(S, x, 2.0, 2.4, 0.4, 0.6, 'z', True)
    flag(S, [0, 3.9, 0], 1.6, BLUE); barrel(S, 3.8, 0, 3.0); crate(S, -4.0, 0, 3.2, 0.5); return S
def B3():
    S = Scene(); pad(S, 0, 0, 10.4, 9); bx(S, -3.8, 0, -2.6, 7.6, 3.0, 5.2, BRICK); bx(S, -3.9, 0, -2.7, 7.8, 0.25, 5.4, MARBLE); bx(S, -3.9, 1.5, -2.7, 7.8, 0.1, 5.4, MARBLE)
    pyramid(S, 0, 3.0, 0, 7.6, 5.2, 1.6, SLATE, 0.45); [bx(S, x, 3.4, z, 0.5, 1.4, 0.5, BRICKD) for (x, z) in ((-2.6, -1.0), (2.6, -1.0), (-2.6, 1.0), (2.6, 1.0))]
    bx(S, -0.9, 4.4, -0.9, 1.8, 0.9, 1.8, WHITE); pyramid(S, 0, 5.3, 0, 1.8, 1.8, 1.1, COPPER, 0.15); ball(S, [0, 6.5, 0], 0.1, GOLD, 0.8); flag(S, [0, 6.5, 0], 1.2, BLUE)
    colonnade(S, -1.5, 1.5, 2.9, 3.0, 4, 0.17); roof(S, 0, 3.0, 2.8, 4.0, 0.9, 0.7, WHITE, 0.1, ridge='x', gable=WHITE, rows=2)
    door(S, 0, 0, 2.6, 1.3, 1.9, 'z', WOODD, WHITE); [win(S, x, 0.9, 2.6, 0.55, 1.1, 'z', True) for x in (-3.0, -2.0, 2.0, 3.0)]; [win(S, x, 2.0, 2.6, 0.5, 0.8, 'z', True) for x in (-3.0, -1.6, 1.6, 3.0)]
    barrel(S, 4.4, 0, 3.4); crate(S, -4.6, 0, 3.6, 0.5); return S
def B4():
    S = B3(); pad(S, 0, 0, 12.4, 10.6)
    bx(S, -5.6, 0, -2.2, 1.9, 2.5, 4.4, BRICK); bx(S, 3.7, 0, -2.2, 1.9, 2.5, 4.4, BRICK); pyramid(S, -4.65, 2.5, 0, 1.9, 4.4, 0.9, SLATE, 0.3); pyramid(S, 4.65, 2.5, 0, 1.9, 4.4, 0.9, SLATE, 0.3)
    bx(S, -1.2, 5.3, -1.2, 2.4, 0.2, 2.4, MARBLE); V, F = lathe([(1.1, 0), (1.0, 0.3), (0.7, 0.9), (0.3, 1.3), (1e-7, 1.45)], 16); S.add(V, F, COPPER, 0.4, False, t=[0, 5.45, 0]); ball(S, [0, 6.95, 0], 0.14, GOLD, 0.9)
    ball(S, [0, 4.9, 1.0], 0.38, WHITE, 0.2, sc=(1, 1, 0.12)); ball(S, [0, 4.9, 1.05], 0.3, hexc('#222222'), 0.0, sc=(1, 1, 0.1)); [win(S, x, 1.0, 2.2, 0.5, 1.0, 'z', True) for x in (-5.0, -4.2, 4.2, 5.0)]; return S
# ---------------------------------------------------------------- style C: stockade -> star fort
def C1():
    S = Scene(); pad(S, 0, 0, 9.6, 9.6); palisade(S, 4.2, 1.8, 1.0)
    bx(S, -1.5, 0, -1.5, 3.0, 1.1, 3.0, LOG); roof(S, 0, 1.1, 0, 3.0, 3.8, 1.0, WOODL, 0.3, ridge='x', gable=LOG, rows=5)
    posts(S, [(3.3, 3.3), (3.9, 3.3), (3.3, 3.9), (3.9, 3.9)], 3.0, 0.14); bx(S, 3.1, 3.0, 3.1, 1.0, 0.15, 1.0, WOODL); pyramid(S, 3.6, 3.15, 3.6, 1.0, 1.0, 0.7, WOODD, 0.25); flag(S, [3.6, 3.85, 3.6], 1.1, BLUE)
    for (x, z) in ((-4.2, -4.2), (4.2, -4.2), (-4.2, 4.2)): posts(S, [(x, z)], 2.1, 0.17)
    barrel(S, -2.6, 0, 2.2); crate(S, 2.4, 0, 2.4, 0.5); return S
def C2():
    S = Scene(); pad(S, 0, 0, 10.4, 10.4)
    for (x0, z0, w, d) in ((-4.6, -4.6, 9.2, 0.5), (-4.6, 4.1, 3.4, 0.5), (1.2, 4.1, 3.4, 0.5), (-4.6, -4.6, 0.5, 9.2), (4.1, -4.6, 0.5, 9.2)): stone(S, x0, 0, z0, w, 1.8, d, STONE, 0.5, 0.3)
    for (x, z) in ((-4.4, -4.4), (4.4, -4.4), (-4.4, 4.4), (4.4, 4.4)): round_tower(S, x, z, 0.75, 2.6, STONE, 0.0, 1.2, SLATE, False, 12, BLUE if x > 0 and z > 0 else None)
    bx(S, -1.2, 0, 4.0, 2.4, 2.7, 1.2, STONED); roof(S, 0, 2.7, 4.6, 2.6, 1.6, 0.9, SLATE, 0.2, ridge='z', gable=STONED, rows=3); door(S, 0, 0, 5.2, 1.4, 1.7, 'z')
    timber(S, -1.8, 0, -1.8, 3.6, 1.5, 3.6, PLASTER, TIMBER, 1.2); pyramid(S, 0, 1.5, 0, 3.6, 3.6, 1.4, TILE, 0.4); flag(S, [0, 2.9, 0], 1.3, BLUE); return S
def C3():
    S = Scene(); pad(S, 0, 0, 10.4, 10.4); stone(S, -3.2, 0, -3.2, 6.4, 3.4, 6.4, STONE, 0.6, 0.35); crenels(S, -3.2, -3.2, 6.4, 6.4, 3.4, STONE, 8)
    for (x, z) in ((3.2, 3.2), (-3.2, 3.2), (3.2, -3.2), (-3.2, -3.2)): round_tower(S, x, z, 0.95, 4.4, STONE, 0.0, 1.6, SLATE, True, 16, BLUE if x > 0 and z > 0 else None)
    stone(S, -1.4, 3.4, -1.4, 2.8, 1.6, 2.8, STONED, 0.4, 0.3); crenels(S, -1.4, -1.4, 2.8, 2.8, 5.0, STONED, 5); flag(S, [0, 5.0, 0], 2.0, BLUE)
    door(S, 0, 0, 3.2, 1.6, 2.0, 'z'); [win(S, x, 1.6, 3.2, 0.3, 0.8, 'z', False) for x in (-2.0, 2.0)]; banner_wall(S, -1.2, 1.8, 3.2, 'z', BLUE, 0.5, 1.2); banner_wall(S, 1.2, 1.8, 3.2, 'z', BLUE, 0.5, 1.2); barrel(S, 4.0, 0, 4.2); return S
def C4():
    S = Scene(); pad(S, 0, 0, 12, 12); R45 = ry(math.pi / 4)
    cube(S, [0, 0.5, 0], (8.2, 1.0, 8.2), STONED, 0.0, R=R45); cube(S, [0, 0.5, 0], (8.2, 1.0, 8.2), STONED); 
    for (x, z) in ((4.4, 4.4), (-4.4, 4.4), (4.4, -4.4), (-4.4, -4.4)): cube(S, [x, 0.9, z], (2.6, 1.8, 2.6), STONE, 0.0, R=R45); ball(S, [x, 1.9, z], 0.3, hexc('#2a2a2a'), 0.4, sc=(1.6, 0.5, 0.7))
    stone(S, -2.6, 1.0, -2.6, 5.2, 2.6, 5.2, STONE, 0.6, 0.35); crenels(S, -2.6, -2.6, 5.2, 5.2, 3.6, STONE, 7); stone(S, -1.2, 3.6, -1.2, 2.4, 1.6, 2.4, STONED, 0.4, 0.3)
    pyramid(S, 0, 5.2, 0, 2.4, 2.4, 1.3, COPPER, 0.3); ball(S, [0, 6.6, 0], 0.12, GOLD, 0.9); flag(S, [0, 6.6, 0], 1.3, BLUE); door(S, 0, 0, 2.6, 1.6, 2.0, 'z'); barrel(S, 3.4, 0, 3.6); return S
# ---------------------------------------------------------------- style D: market hall -> civic cathedral
def D1():
    S = Scene(); pad(S, 0, 0, 9.4, 8); posts(S, [(-3, -2), (3, -2), (-3, 2), (3, 2), (0, -2), (0, 2)], 2.0, 0.15)
    roof(S, 0, 2.0, 0, 5.0, 7.2, 1.3, THATCH, 0.4, ridge='x', gable=None, rows=6); bx(S, -2.4, 0, -0.5, 4.8, 0.8, 1.0, WOODL); bx(S, -2.5, 0.8, -0.6, 5.0, 0.1, 1.2, WOODD)
    for x in (-1.6, 0, 1.6): crate(S, x, 0.9, 0.0, 0.4)
    flag(S, [3.0, 2.0, 2.0], 1.4, BLUE); bx(S, -3.6, 0, 2.6, 1.2, 0.5, 1.2, STONE); ball(S, [-3.0, 0.8, 3.2], 0.35, HAY, 0.0); barrel(S, 3.4, 0, -3.0); crate(S, 3.8, 0, 2.8, 0.5); return S
def D2():
    S = Scene(); pad(S, 0, 0, 9.8, 8.4); stone(S, -3.6, 0, -2.6, 7.2, 1.4, 5.2, STONE, 0.5, 0.3)
    for i in range(5):
        x = -2.8 + i * 1.4; arch(S, x, 0, 2.62, 1.0, 1.1, hexc('#1c1a18'), 'z', STONED, 0.08)
    timber(S, -3.6, 1.4, -2.6, 7.2, 1.7, 5.2, PLASTER, TIMBER, 1.3); roof(S, 0, 3.1, 0, 5.8, 8.0, 1.6, TILE, 0.45, ridge='x', gable=PLASTER, rows=7)
    bx(S, -0.8, 3.8, -0.8, 1.6, 1.6, 1.6, PLASTER); pyramid(S, 0, 5.4, 0, 1.6, 1.6, 1.2, TILE, 0.2); ball(S, [0, 6.65, 0], 0.1, GOLD, 0.8); flag(S, [0, 6.65, 0], 1.2, BLUE); [win(S, x, 1.9, 2.62, 0.4, 0.7, 'z', True) for x in (-2.5, -0.8, 0.8, 2.5)]; barrel(S, 4.0, 0, 3.4); return S
def D3():
    S = Scene(); pad(S, 0, 0, 10, 8.6); bx(S, -3.4, 0, -2.4, 6.8, 3.6, 4.8, BRICK); bx(S, -3.5, 1.2, -2.5, 7.0, 0.12, 5.0, MARBLE); bx(S, -3.5, 2.4, -2.5, 7.0, 0.12, 5.0, MARBLE)
    for k, (w, y0, h) in enumerate(((5.4, 3.6, 0.9), (4.0, 4.5, 0.9), (2.6, 5.4, 0.9), (1.4, 6.3, 0.8))): bx(S, -w / 2, y0, 0.9, w, h, 1.4, BRICK if k % 2 == 0 else BRICKD); bx(S, -w / 2 - 0.1, y0 + h, 0.85, w + 0.2, 0.1, 1.5, MARBLE)
    ball(S, [0, 7.4, 1.6], 0.14, GOLD, 0.9); roof(S, 0, 3.6, -0.8, 4.4, 4.0, 1.1, SLATE, 0.3, ridge='x', gable=BRICK, rows=5)
    door(S, 0, 0, 2.4, 1.5, 1.8, 'z', WOODD, MARBLE); [win(S, x, 0.9 + y, 2.4, 0.5, 0.8, 'z', True) for x in (-2.6, -1.4, 1.4, 2.6) for y in (0, 1.2)]; flag(S, [3.2, 3.7, 2.0], 1.4, BLUE); barrel(S, 4.0, 0, 3.4); return S
def D4():
    S = Scene(); pad(S, 0, 0, 11, 10); bx(S, -2.6, 0, -4.0, 5.2, 3.2, 7.6, MARBLE); roof(S, 0, 3.2, -0.2, 5.4, 8.2, 1.9, SLATE, 0.35, ridge='z', gable=MARBLE, rows=7)
    bx(S, -4.4, 0, -3.0, 1.8, 2.4, 5.6, MARBLE); bx(S, 2.6, 0, -3.0, 1.8, 2.4, 5.6, MARBLE); roof(S, -3.5, 2.4, -0.2, 1.8, 5.8, 0.7, SLATE, 0.2, ridge='z', gable=MARBLE, rows=3); roof(S, 3.5, 2.4, -0.2, 1.8, 5.8, 0.7, SLATE, 0.2, ridge='z', gable=MARBLE, rows=3)
    for sx in (-1, 1):
        bx(S, sx * 1.9 - 0.65, 0, 3.4, 1.3, 4.4, 1.3, MARBLE); pyramid(S, sx * 1.9, 4.4, 4.05, 1.3, 1.3, 2.6, COPPER, 0.15); ball(S, [sx * 1.9, 7.1, 4.05], 0.1, GOLD, 0.9)
    ball(S, [0, 2.4, 3.7], 0.9, hexc('#3a5a8a'), 0.2, sc=(1, 1, 0.12)); door(S, 0, 0, 3.7, 1.6, 2.0, 'z', WOODD, MARBLE); [arch(S, x, 0.6, 3.7, 0.5, 1.5, hexc('#2a3a5a'), 'z', MARBLE, 0.05) for x in (-0.95, 0.95)]
    flag(S, [0, 5.1, -0.2], 1.6, BLUE); barrel(S, 4.8, 0, 3.6); return S
STY = {'A  Timber hall to stone keep': [A1, A2, A3, A4], 'B  Colonial to Victorian hall': [B1, B2, B3, B4], 'C  Stockade to star fort': [C1, C2, C3, C4], 'D  Market hall to cathedral hall': [D1, D2, D3, D4]}
def render(S, ppm=36):
    return crop(Image.fromarray(r3d.render(S, ppm=ppm, ss=2, W=18, H=15, ox=9, oy=4.0, yaw=0.7)))
if __name__ == '__main__':
    os.makedirs('/tmp/tc78', exist_ok=True)
    for name, fns in STY.items():
        ims = []
        for i, fn in enumerate(fns):
            try: ims.append(render(fn()))
            except Exception as e:
                import traceback; traceback.print_exc(); ims.append(Image.new('RGBA', (100, 100)))
        cw = 430; ch = 470; sh = Image.new('RGB', (cw * 4, ch + 40), (104, 138, 78)); d = ImageDraw.Draw(sh)
        for i, im in enumerate(ims):
            s = min((cw - 20) / im.width, (ch - 30) / im.height, 1.4); im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))))
            sh.paste(im, (i * cw + (cw - im.width) // 2, 40 + ch - im.height - 8), im); d.text((i * cw + 10, 6), 'Age %d' % (i + 1), fill=(255, 255, 255))
        d.text((10, 24), 'Town center style ' + name, fill=(255, 240, 180)); sh.save('/tmp/tc78/TC_style_%s.png' % name[0]); print('saved', name)
