"""Town centers that grow with the ages (style A): 1 timber hall inside a palisade, 2 half-timbered hall with tower, 3 = the people's own keep, 4 = that keep inside a curtain wall with corner towers."""
import sys, math; sys.path.insert(0, '/home/claude/work/prev3d')
import numpy as np
from r3d import *
from bld import *
import civ_sig
def _palisade(S, half, h=1.5, gap=0.9, step=0.5):
    n = int(2 * half / step)
    for i in range(n + 1):
        t = -half + i * step
        for (x, z) in ((t, half), (t, -half), (half, t), (-half, t)):
            if z == half and abs(x) < gap: continue
            tube(S, [x, 0, z], [x, h, z], 0.12, 0.05, WOODL, 0.0, 6)
def a1():
    S = Scene(); pad(S, 0, 0, 9, 9); _palisade(S, 4.0, 1.5, 0.9)
    timber(S, -2.2, 0, -1.6, 4.4, 1.3, 3.2, PLASTER, TIMBER, 1.1); roof(S, 0, 1.3, 0, 3.6, 4.8, 1.3, THATCH, 0.35, ridge='x', gable=PLASTER, rows=6)
    door(S, 0, 0, 1.6, 1.0, 1.1, 'z'); bx(S, 1.2, 2.2, -0.6, 0.35, 0.9, 0.35, STONED); flag(S, [-2.0, 2.0, 1.3], 1.3, BLUE)
    barrel(S, 3.0, 0, 2.6); crate(S, -3.0, 0, 2.8, 0.5); haybale(S, 2.4, 0, -2.8, 0.8); return S
def a2():
    S = Scene(); pad(S, 0, 0, 9.4, 8.6)
    stone(S, -3.2, 0, -2.4, 6.4, 0.8, 4.8, STONE, 0.5, 0.3); timber(S, -3.2, 0.8, -2.4, 6.4, 1.7, 4.8, PLASTER, TIMBER, 1.2)
    roof(S, 0, 2.5, 0, 4.9, 6.8, 1.7, SLATE, 0.4, ridge='x', gable=PLASTER, rows=7); roof(S, 1.6, 2.5, 0, 3.4, 3.2, 1.2, SLATE, 0.3, ridge='z', gable=PLASTER, rows=5)
    round_tower(S, -3.2, 2.4, 0.7, 3.2, STONE, 0.0, 1.4, SLATE, False, 14, BLUE); bx(S, -1.8, 3.9, -1.0, 0.5, 1.2, 0.5, STONED)
    door(S, 0, 0, 2.4, 1.4, 1.5, 'z'); [win(S, x, 1.2, 2.4, 0.45, 0.8, 'z', True) for x in (-2.2, 2.2)]; banner_wall(S, -1.1, 1.3, 2.4, 'z', BLUE, 0.5, 1.1); banner_wall(S, 1.1, 1.3, 2.4, 'z', BLUE, 0.5, 1.1)
    barrel(S, 3.4, 0, 3.2); barrel(S, 3.8, 0, 3.0); crate(S, -3.8, 0, 3.4, 0.5); return S
def a4(base_fn):
    def f():
        S = base_fn(); top, ex, ez = civ_sig.top_of(S); R = max(ex, ez) + 1.5; R = min(max(R, 4.4), 7.0)
        pad(S, 0, 0, 2 * R + 1.6, 2 * R + 1.6)
        for (x, z) in ((R, R), (-R, R), (R, -R), (-R, -R)): round_tower(S, x, z, 0.8, 2.6, STONE, 0.0, 1.5, SLATE, True, 14, BLUE if (x > 0 and z > 0) else None)
        bx(S, -R, 0, R - 0.1, 2 * R, 1.0, 0.25, STONE); bx(S, -R, 0, -R - 0.15, 2 * R, 1.0, 0.25, STONE); bx(S, R - 0.1, 0, -R, 0.25, 1.0, 2 * R, STONE); bx(S, -R - 0.15, 0, -R, 0.25, 1.0, 2 * R, STONE)
        ball(S, [0, top + 0.1, 0], 0.18, GOLD, 0.9); return S
    return f
