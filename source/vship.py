"""0.6.2 Victorian navy models (software 3D).  Every builder returns a Scene; the bow points +z (same as goth3)."""
import sys, math; sys.path.insert(0, '/home/claude/work/prev3d')
import numpy as np
from r3d import *
from goth import *
from goth2 import WOOD, WOOD2, IRON, IRON2, ROPE, HIDE, BLUE, CREAM
import goth3
from goth3 import hull, mast, sq_sail, lateen, tube, ball, cube
BLK = hexc('#2a2b30'); BLK2 = hexc('#1c1d21'); STR = hexc('#d9c58a'); TAN = hexc('#c9b07a'); PLK = hexc('#9a7345'); SAILC = hexc('#ece3cc'); RUST = hexc('#7a3a22')
BRZ = hexc('#b08a3a'); GUN = hexc('#2d3036'); WHT = hexc('#e8e2d0'); RED = hexc('#a83a2e'); GRN = hexc('#3d5a3a'); TEAK = hexc('#7a5230'); IRN = hexc('#4a4e55'); IRN2 = hexc('#6b7078')
SH = dict(W=14.0, H=11.0, ox=7.0, oy=2.2)
SHB = dict(W=17.0, H=13.0, ox=8.5, oy=2.6)

def _w(h, z): return float(np.interp(z, [p[2] for p in h['top']], [p[0] for p in h['top']]))
def _y(h, z): return float(np.interp(z, [p[2] for p in h['top']], [p[1] for p in h['top']]))
def guns_row(S, h, n, z0, z1, drop, port=True, r=0.07):
    for sx in (1, -1):
        for z in np.linspace(z0, z1, n):
            wi = _w(h, z); y = _y(h, z) - drop
            cube(S, [sx * (wi - 0.03), y, z], (0.06, 0.22, 0.26), BLK2, 0.0)
            tube(S, [sx * (wi - 0.05), y, z], [sx * (wi + 0.28), y, z], r, r * 0.9, GUN, 0.6, 8)
def stripe(S, h, y_off, col=STR):
    for sx in (1, -1):
        prev = None
        for (w, ty, z) in h['top']:
            p = np.array([sx * (w + 0.015), ty - y_off, z])
            if prev is not None: tube(S, prev, p, 0.035, 0.035, col, 0.0, 5)
            prev = p
def flag(S, base, col=BLUE, s=1.0):
    cube(S, base + np.array([0, 0.0, -0.28 * s]), (0.02, 0.32 * s, 0.56 * s), col, 0.0)
def square_rig(S, h, z, hgt, w, tiers=3, col=SAILC, cross=BLUE, bul=0.18, mr=0.08):
    dh = h['dh']; mast(S, np.array([0, dh, z]), hgt, mr)
    ws = [1.0, 0.82, 0.58, 0.4][:tiers]; ys = [0.36, 0.60, 0.80, 0.94][:tiers]; hs = [0.30, 0.24, 0.18, 0.12][:tiers]
    for i in range(tiers):
        sq_sail(S, np.array([0, dh + hgt * ys[i], z]), w * ws[i], hgt * hs[i], col, cross if i == 0 else None, bul)
    return np.array([0, dh + hgt, z])
def bowsprit(S, h, L=1.5, dh_up=0.5, jib=True):
    dh = h['dh']; zf = h['L'] / 2
    tube(S, [0, dh + 0.3, zf - 0.6], [0, dh + dh_up + 0.5, zf + L], 0.07, 0.04, WOOD, 0.0, 6)
    if jib:
        V, F = prism([(0, 0), (L * 1.5, 0), (0.1, 1.9)], 0.02)
        S.add(V, F, SAILC, 0.0, False, R=np.column_stack([[0, 0, 1], [0, 1, 0], [1, 0, 0]]), t=[0, dh + 0.7, zf - 1.0])
def deckhouse(S, h, z, w, ln, ht, col=BLK2):
    dh = h['dh']; cube(S, [0, dh + ht / 2, z], (w, ht, ln), col, 0.0); cube(S, [0, dh + ht + 0.03, z], (w + 0.1, 0.06, ln + 0.1), WOOD, 0.0)

# ---------------------------------------------------------------- small ships
def fishing():
    S = Scene(); h = hull(S, 3.6, 1.3, 0.5, rise_bow=0.35, rise_stern=0.25, col=hexc('#3d5a7a'), rim=hexc('#e8e2d0')); dh = h['dh']
    mast(S, np.array([0, dh, 0.5]), 2.3, 0.05)
    V, F = prism([(0, 0), (1.5, 0), (0, 1.9)], 0.03); S.add(V, F, SAILC, 0.0, False, R=np.column_stack([[0, 0, 1], [0, 1, 0], [1, 0, 0]]), t=[0, dh + 0.5, -1.0])
    cube(S, [0, dh + 0.55, -1.0], (0.03, 0.03, 0.4), WOOD, 0.0)
    ball(S, [0.0, dh + 0.13, -0.9], 1.0, ROPE, 0.0, sc=(0.38, 0.14, 0.3))
    for k in range(5): ball(S, [-0.25 + 0.12 * k, dh + 0.08, 0.2 + 0.05 * (k % 2)], 1.0, hexc('#9aa6b0'), 0.4, sc=(0.04, 0.025, 0.12))
    flag(S, np.array([0, dh + 2.3, 0.5]), BLUE, 0.5)
    return S
def gunboat():     # small flat sloop with one big gun at the bow
    S = Scene(); h = hull(S, 5.0, 1.6, 0.5, rise_bow=0.2, rise_stern=0.3, col=hexc('#a8302c'), rim=WHT); dh = h['dh']
    mast(S, np.array([0, dh, -0.2]), 3.0, 0.06); sq_sail(S, np.array([0, dh + 1.7, -0.2]), 1.6, 1.2, SAILC, BLUE, 0.12)
    V, F = prism([(0, 0), (1.6, 0), (0, 1.8)], 0.03); S.add(V, F, SAILC, 0.0, False, R=np.column_stack([[0, 0, 1], [0, 1, 0], [1, 0, 0]]), t=[0, dh + 0.5, -2.0])
    tube(S, [0, dh + 0.3, 0.9], [0, dh + 0.33, 2.8], 0.15, 0.12, GUN, 0.6, 10); cube(S, [0, dh + 0.12, 0.9], (0.5, 0.24, 0.6), WOOD2, 0.0)
    for sx in (1, -1): tube(S, [sx * 0.5, dh + 0.1, -1.0], [sx * 0.55, dh + 0.1, 0.3], 0.06, 0.06, WOOD, 0.0, 5)
    flag(S, np.array([0, dh + 3.0, -0.2]), BLUE, 0.6)
    return S
# ---------------------------------------------------------------- merchant
def fluyt():
    S = Scene(); h = hull(S, 6.6, 2.5, 1.0, rise_bow=0.4, rise_stern=0.9, col=hexc('#5a3a1e'), rim=hexc('#3a2610')); dh = h['dh']
    cube(S, [0, dh + 0.5, -2.2], (1.9, 1.0, 1.5), HULL2 if False else hexc('#4a2f18'), 0.0); cube(S, [0, dh + 1.04, -2.2], (2.0, 0.07, 1.6), WOOD, 0.0)
    for sx in (-1, 1):
        for k in range(3): cube(S, [sx * 0.97, dh + 0.55, -2.8 + 0.55 * k], (0.04, 0.2, 0.22), hexc('#d6b04a'), 0.4)
    square_rig(S, h, 0.9, 4.8, 2.9, 3, SAILC, BLUE, 0.2)
    square_rig(S, h, -0.7, 4.2, 2.6, 2, SAILC, None, 0.2)
    V, F = prism([(0, 0), (1.3, 0), (0, 1.5)], 0.03); S.add(V, F, SAILC, 0.0, False, R=np.column_stack([[0, 0, 1], [0, 1, 0], [1, 0, 0]]), t=[0, dh + 1.1, -2.9])
    bowsprit(S, h, 1.4)
    for k in range(4): V2, F2 = cyl(0.17, 0.17, 0.34, 10); S.add(V2, F2, TEAK, 0.0, True, t=[-0.45 + 0.3 * k, dh, 1.9 + 0.08 * (k % 2)])
    return S
def merchant():    # brig with deck cargo
    S = Scene(); h = hull(S, 6.0, 2.1, 0.9, rise_bow=0.4, rise_stern=0.6, col=hexc('#2e4a3a'), rim=WHT); dh = h['dh']
    stripe(S, h, 0.2, STR)
    square_rig(S, h, 0.7, 4.4, 2.6, 3, SAILC, BLUE, 0.18); square_rig(S, h, -1.1, 4.0, 2.4, 2, SAILC, None, 0.18)
    bowsprit(S, h, 1.3)
    for k in range(3):
        for j in range(2): cube(S, [-0.4 + 0.8 * j, dh + 0.2, -0.1 + 0.0 + 0.0 * k + 0.5 * k - 0.4], (0.6, 0.4, 0.45), hexc('#a8793f'), 0.0)
    cube(S, [0, dh + 0.3, -2.4], (1.3, 0.6, 0.8), BLK2, 0.0)
    return S
# ---------------------------------------------------------------- sailing warships
def brig(tier=0):  # caravel line tier 0: small 2-masted warship
    S = Scene(); h = hull(S, 6.4, 2.1, 0.85, rise_bow=0.45, rise_stern=0.55, col=BLK, rim=hexc('#3a2610')); dh = h['dh']
    stripe(S, h, 0.18); guns_row(S, h, 4, -1.4, 1.4, 0.55)
    square_rig(S, h, 0.8, 4.6, 2.7, 3, SAILC, BLUE); square_rig(S, h, -1.1, 4.2, 2.5, 2, SAILC, None)
    bowsprit(S, h, 1.4); cube(S, [0, dh + 0.3, -2.4], (1.3, 0.6, 0.8), BLK2, 0.0); flag(S, np.array([0, dh + 4.6, 0.8]), BLUE, 0.6)
    return S
def frigate():
    S = Scene(); h = hull(S, 8.4, 2.5, 1.0, rise_bow=0.55, rise_stern=0.8, col=BLK, rim=hexc('#3a2610')); dh = h['dh']
    stripe(S, h, 0.2); stripe(S, h, 0.6); guns_row(S, h, 6, -2.4, 2.4, 0.4)
    square_rig(S, h, 2.0, 5.2, 3.0, 3, SAILC, BLUE); square_rig(S, h, 0.0, 5.8, 3.4, 3, SAILC, BLUE); square_rig(S, h, -2.2, 4.4, 2.6, 2, SAILC, None)
    bowsprit(S, h, 1.7); cube(S, [0, dh + 0.4, -3.4], (1.9, 0.8, 1.2), BLK2, 0.0); flag(S, np.array([0, dh + 5.8, 0.0]), BLUE, 0.7)
    return S
def ship_of_line():
    S = Scene(); h = hull(S, 9.8, 3.1, 1.5, rise_bow=0.7, rise_stern=1.1, col=BLK, rim=hexc('#3a2610')); dh = h['dh']
    for off in (0.2, 0.6, 1.0): stripe(S, h, off)
    guns_row(S, h, 8, -3.0, 3.0, 0.35); guns_row(S, h, 8, -3.0, 3.0, 0.75); guns_row(S, h, 6, -2.4, 2.4, 1.15)
    square_rig(S, h, 2.6, 6.0, 3.6, 4, SAILC, BLUE); square_rig(S, h, 0.2, 7.0, 4.2, 4, SAILC, BLUE); square_rig(S, h, -2.6, 5.2, 3.0, 3, SAILC, None)
    bowsprit(S, h, 2.0); cube(S, [0, dh + 0.55, -3.9], (2.4, 1.1, 1.6), BLK2, 0.0); cube(S, [0, dh + 1.15, -3.9], (2.5, 0.07, 1.7), WOOD, 0.0)
    for k in range(6): cube(S, [-1.0 + 0.4 * k, dh + 0.7, -3.1], (0.28, 0.32, 0.03), BRZ, 0.4)
    flag(S, np.array([0, dh + 7.0, 0.2]), BLUE, 0.9)
    return S
def fire_brig(t=0):
    S = Scene(); h = hull(S, 6.4, 2.1, 0.85, rise_bow=0.45, rise_stern=0.55, col=hexc('#3a1f18'), rim=hexc('#1a0e0a')); dh = h['dh']
    square_rig(S, h, 0.8, 4.2, 2.5, 2, hexc('#b8a47a'), None); square_rig(S, h, -1.1, 3.8, 2.3, 2, hexc('#b8a47a'), None)
    bowsprit(S, h, 1.3, jib=False)
    for k in range(3 + t): cube(S, [-0.5 + 0.5 * (k % 3), dh + 0.25 + 0.2 * (k // 3), 0.2 - 0.25 * k], (0.5, 0.4, 0.4), hexc('#6a3a1a'), 0.0)
    for k, c in enumerate(['#e8501a', '#f58a1f', '#ffd24a']): V, F = lathe([(1e-7, 0), (0.28 - 0.07 * k, 0), (1e-7, 0.9 - 0.2 * k)], 8); S.add(V, F, hexc(c), 0.0, True, t=[0, dh + 0.5 + 0.1 * t, 0.2])
    flag(S, np.array([0, dh + 4.2, 0.8]), BLUE, 0.5)
    return S
def ketch(t=0):    # powder ketch: bomb-vessel, short and stout
    S = Scene(); h = hull(S, 5.6, 2.4, 0.9, rise_bow=0.35, rise_stern=0.5, col=hexc('#4a3a28'), rim=hexc('#241a10')); dh = h['dh']
    mast(S, np.array([0, dh, -1.2]), 3.6, 0.07); sq_sail(S, np.array([0, dh + 2.2, -1.2]), 2.0, 1.5, SAILC, BLUE, 0.15)
    mast(S, np.array([0, dh, 1.8]), 3.0, 0.06); sq_sail(S, np.array([0, dh + 1.9, 1.8]), 1.6, 1.2, SAILC, None, 0.15)
    V, F = cyl(0.5, 0.58, 0.55, 12); S.add(V, F, IRN, 0.5, True, t=[0, dh, 0.1]); ball(S, [0, dh + 0.55, 0.1], 0.55, IRN2, 0.5, sc=(1, 0.5, 1))
    for k in range(3 + t * 2): V2, F2 = cyl(0.19, 0.19, 0.38, 10); S.add(V2, F2, hexc('#7a3a22'), 0.0, True, t=[-0.7 + 0.28 * k, dh, -0.9 + 0.12 * (k % 2) - 0.0])
    flag(S, np.array([0, dh + 3.6, -1.2]), BLUE, 0.5)
    return S
def xebec():       # lateen-rigged raider with oars
    S = Scene(); h = hull(S, 7.8, 1.8, 0.7, rise_bow=0.5, rise_stern=0.6, col=hexc('#7a3a22'), rim=hexc('#2a1a10')); dh = h['dh']
    goth3.oars(S, h, 8); stripe(S, h, 0.16, hexc('#d6b04a'))
    for z, hh in ((1.6, 4.2), (-0.2, 5.0), (-2.2, 3.6)):
        mast(S, np.array([0, dh, z]), hh * 0.8, 0.06); lateen(S, np.array([0, dh + 0.8, z - 0.9]), np.array([0, dh + hh, z + 1.4]))
    tube(S, [0, dh + 0.3, 3.3], [0, dh + 1.0, 4.4], 0.07, 0.05, WOOD, 0.0, 6)
    flag(S, np.array([0, dh + 5.0, -0.2]), BLUE, 0.6)
    return S
def dhow():
    S = Scene(); h = hull(S, 6.6, 1.8, 0.8, rise_bow=0.9, rise_stern=0.9, col=hexc('#8a5a2a'), rim=hexc('#3a2610')); dh = h['dh']
    mast(S, np.array([0, dh, 0.5]), 4.2, 0.07); lateen(S, np.array([0, dh + 0.8, -1.8]), np.array([0, dh + 4.0, 2.1]), SAILC)
    mast(S, np.array([0, dh, -2.0]), 2.8, 0.05); lateen(S, np.array([0, dh + 0.6, -3.0]), np.array([0, dh + 2.6, -0.8]), hexc('#d6c08a'))
    cube(S, [0, dh + 0.35, -2.9], (1.3, 0.7, 0.8), hexc('#5a3a1e'), 0.0); guns_row(S, h, 3, -0.8, 1.0, 0.25)
    flag(S, np.array([0, dh + 4.2, 0.5]), BLUE, 0.6)
    return S
def junk():
    S = Scene(); h = hull(S, 7.0, 2.4, 0.9, rise_bow=0.7, rise_stern=1.0, col=hexc('#8a2a1c'), rim=hexc('#d6b04a')); dh = h['dh']
    stripe(S, h, 0.25, hexc('#d6b04a')); guns_row(S, h, 4, -1.4, 1.6, 0.3)
    cube(S, [0, dh + 0.7, -2.6], (1.9, 1.4, 1.5), hexc('#6a1c12'), 0.0); cube(S, [0, dh + 1.45, -2.6], (2.1, 0.1, 1.7), hexc('#3a2a1a'), 0.0)
    for z, hh, w in ((1.8, 4.2, 2.0), (0.0, 5.4, 2.8), (-1.8, 4.4, 2.2)):
        mast(S, np.array([0, dh, z]), hh, 0.07)
        for r in range(4):
            y = dh + 0.8 + (hh - 0.9) * r / 3.0 * 0.9
            cube(S, [0, y + 0.3, z + 0.1], (0.03, 0.75, w * (1.0 - 0.0 * r)), hexc('#a8301f' if r % 2 == 0 else '#8a2a1c'), 0.0)
            tube(S, [0, y, z - w / 2], [0, y, z + w / 2], 0.03, 0.03, WOOD2, 0.0, 5)
    flag(S, np.array([0, dh + 5.4, 0.0]), BLUE, 0.7)
    return S
def atakebune():   # armoured Japanese warship: box casemate with shields and a few masts
    S = Scene(); h = hull(S, 8.0, 3.0, 0.8, rise_bow=0.3, rise_stern=0.4, col=hexc('#2a2a2c'), rim=hexc('#c43a2a')); dh = h['dh']
    cube(S, [0, dh + 0.6, 0.0], (2.6, 1.2, 5.6), hexc('#3a3a3e'), 0.3); cube(S, [0, dh + 1.27, 0.0], (2.8, 0.14, 5.8), hexc('#2a1a1a'), 0.0)
    for sx in (1, -1):
        for k in range(8): cube(S, [sx * 1.32, dh + 0.62, -2.5 + 0.7 * k], (0.05, 0.5, 0.5), hexc('#1a1a1c'), 0.3)
        for z in np.linspace(-2.2, 2.2, 4): tube(S, [sx * 1.3, dh + 0.62, z], [sx * 1.75, dh + 0.62, z], 0.08, 0.07, GUN, 0.6, 8)
    for z, hh in ((1.4, 4.0), (-1.4, 3.4)):
        mast(S, np.array([0, dh + 1.2, z]), hh, 0.07); sq_sail(S, np.array([0, dh + 1.2 + hh * 0.55, z]), 2.0, hh * 0.6, hexc('#e8e0cc'), BLUE, 0.1)
    flag(S, np.array([0, dh + 5.2, 1.4]), BLUE, 0.6)
    return S
def war_canoe():
    S = Scene(); h = hull(S, 6.0, 1.0, 0.45, rise_bow=0.6, rise_stern=0.6, col=hexc('#7a5a34'), rim=hexc('#5a3a1e')); dh = h['dh']
    for k in range(7):
        z = -2.0 + 0.65 * k
        for s in (1, -1):
            tube(S, [s * 0.4, dh + 0.1, z], [s * 1.1, dh - 0.15, z - 0.3], 0.025, 0.022, WOOD, 0.0, 5); ball(S, [s * 1.1, dh - 0.15, z - 0.3], 0.1, WOOD, 0.0, sc=(0.3, 0.12, 0.6))
        ball(S, [0.0, dh + 0.25, z], 0.25, hexc('#c89a6a'), 0.0, sc=(0.8, 1.0, 0.8)); ball(S, [0.0, dh + 0.55, z], 0.14, hexc('#8a5f3a'), 0.0)
    cube(S, [0, dh + 0.32, 2.8], (0.04, 0.5, 0.04), BLUE, 0.0)
    return S
# ---------------------------------------------------------------- steam
def monitor():
    S = Scene(); h = hull(S, 7.4, 2.6, 0.38, y0=0.12, rise_bow=0.1, rise_stern=0.1, col=IRN, rim=IRN2, deck=hexc('#5a5f66')); dh = h['dh']
    V, F = cyl(0.95, 0.95, 0.75, 16); S.add(V, F, IRN2, 0.4, True, t=[0, dh, 0.8]); ball(S, [0, dh + 0.75, 0.8], 0.95, IRN2, 0.4, sc=(1, 0.08, 1))
    for sx in (-0.2, 0.2): tube(S, [sx, dh + 0.4, 1.6], [sx, dh + 0.4, 2.7], 0.12, 0.1, GUN, 0.6, 10)
    V, F = cyl(0.38, 0.32, 1.5, 12); S.add(V, F, hexc('#202226'), 0.2, True, t=[0, dh, -1.8]); cube(S, [0, dh + 0.25, -0.5], (1.2, 0.5, 1.2), IRN, 0.2)
    cube(S, [0, dh + 0.8, -0.5], (0.9, 0.35, 0.9), IRN2, 0.0)
    cube(S, [0, dh + 1.2, -2.8], (0.02, 0.4, 0.55), BLUE, 0.0)
    for k in range(5): ball(S, [0, 0.14, -3.3 - 0.12 * k], 0.15 - 0.02 * k, hexc('#d8e8f0'), 0.0, sc=(1.6, 0.3, 1.0))   # wash
    return S
def ironclad():
    S = Scene(); h = hull(S, 8.6, 2.6, 0.7, rise_bow=0.4, rise_stern=0.4, col=BLK, rim=hexc('#3a2610')); dh = h['dh']
    cube(S, [0, dh + 0.55, 0.3], (2.3, 1.1, 4.4), hexc('#34373d'), 0.3); cube(S, [0, dh + 1.13, 0.3], (2.4, 0.08, 4.5), hexc('#202226'), 0.0)
    for sx in (1, -1):
        for z in np.linspace(-1.4, 1.9, 5): tube(S, [sx * 1.12, dh + 0.55, z], [sx * 1.5, dh + 0.55, z], 0.09, 0.08, GUN, 0.6, 8)
    mast(S, np.array([0, dh + 1.1, 2.2]), 4.0, 0.06); sq_sail(S, np.array([0, dh + 1.1 + 2.2, 2.2]), 2.2, 1.6, SAILC, BLUE, 0.1)
    for z in (-0.5, -1.9):
        V, F = cyl(0.3, 0.26, 1.7, 12); S.add(V, F, hexc('#1a1b1f'), 0.2, True, t=[0, dh + 1.1, z])
    cube(S, [0, dh + 1.5, 2.9], (0.03, 0.5, 0.7), BLUE, 0.0) if False else None
    return S
BUILD = {
    'fish': (fishing, SH), 'fluyt': (fluyt, SH), 'merch': (merchant, SH),
    'brig_0': (brig, SH), 'brig_1': (frigate, SH), 'brig_2': (ship_of_line, SHB),
    'fire_0': (lambda: fire_brig(0), SH), 'fire_1': (lambda: fire_brig(1), SH), 'fire_2': (lambda: fire_brig(2), SH),
    'ketch_0': (lambda: ketch(0), SH), 'ketch_1': (lambda: ketch(1), SH), 'ketch_2': (lambda: ketch(2), SH),
    'mon_0': (monitor, SH), 'mon_1': (ironclad, SHB),
    'gun': (gunboat, SH), 'xebec': (xebec, SH), 'dhow': (dhow, SH), 'junk': (junk, SH), 'atake': (atakebune, SH), 'canoe': (war_canoe, SH),
}
