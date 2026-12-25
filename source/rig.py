import numpy as np, math
from r3d import *

def ik(a, t, l1, l2, pole):
    a, t, pole = np.asarray(a, float), np.asarray(t, float), np.asarray(pole, float)
    d = t - a; D = np.linalg.norm(d) + 1e-9; dn = d / D; L = min(D, l1 + l2 - 1e-3)
    x = (L * L + l1 * l1 - l2 * l2) / (2 * L); h = math.sqrt(max(l1 * l1 - x * x, 0))
    pp = pole - dn * np.dot(pole, dn); pp = pp / (np.linalg.norm(pp) + 1e-9)
    return a + dn * x + pp * h, a + dn * L

def xf(S, mark, R, pivot, t=(0, 0, 0)):
    pivot = np.asarray(pivot, float); t = np.asarray(t, float)
    for i in range(mark, len(S.tri)):
        S.tri[i] = (S.tri[i] - pivot) @ R.T + pivot + t
        S.nrm[i] = S.nrm[i] @ R.T

SKIN = hexc('#d9a67e'); SKIN2 = hexc('#c48d66'); SKIN3 = hexc('#b97f5a')

def spear_head(S, tip, d, iron, size=1.0):
    d = norm(d); tip = np.asarray(tip, float)
    V, F = sphere(1.0, 10, 8); V = np.array(V) * np.array([0.036 * size, 0.15 * size, 0.011 * size])
    side = norm(np.cross(d, [0, 0, 1]) if abs(d[2]) < 0.95 else np.cross(d, [1, 0, 0])); Rm = np.column_stack([side, d, np.cross(side, d)])
    S.add(V, F, iron, 0.85, True, R=Rm, t=tip - d * 0.14 * size)                                   # leaf blade
    V, F = cyl(0.026 * size, 0.019 * size, 0.1 * size, 8); S.add(V, F, hexc('#5f666e'), 0.7, True, R=align_y(d), t=tip - d * 0.34 * size)   # socket
    V, F = cyl(0.03 * size, 0.03 * size, 0.014, 8, False); S.add(V, F, hexc('#9a8a6a'), 0.5, True, R=align_y(d), t=tip - d * 0.36 * size)

def spear(S, base, d, length, shaft, iron, pen=None, grip_at=None, leather=hexc('#5a3d24'), pike=False):
    d = norm(d); base = np.asarray(base, float); tip = base + d * length
    tube(S, base, tip - d * 0.2, 0.021, 0.0175, shaft, 0.0, 8)
    tube(S, base - d * 0.03, base + d * 0.12, 0.026, 0.026, hexc('#5f666e'), 0.6, 8)                 # iron butt cap
    if grip_at is not None:
        for g in grip_at: tube(S, base + d * (g - 0.1), base + d * (g + 0.1), 0.026, 0.026, leather, 0.0, 8)   # leather grip wrap
    spear_head(S, tip, d, iron, 1.0 if not pike else 0.9)
    if pen is not None:
        pa = tip - d * 0.42; side = norm(np.cross(d, [0, 0, 1]) if abs(d[2]) < 0.95 else np.cross(d, [1, 0, 0]))
        V, F = prism([(0, 0), (0.0, -0.20), (0.40, -0.10)], 0.006)
        # pennon flutters back from the shaft
        S.add(V, F, pen, 0.0, False, R=np.column_stack([-d * 0 + d, side * 0 + np.cross(d, side), side]) @ np.eye(3), t=pa)
    return tip

def shield(S, c, r, cols, R, boss, rim, wood, studs=True, th=0.05):
    Rz = rx(math.pi / 2)
    V, F = lathe([(1e-7, -th / 2), (r * 1.06, -th / 2), (r * 1.06, th / 2), (1e-7, th / 2)], 30); S.add(V, F, rim, 0.5, False, R=R @ Rz, t=c)
    V, F = lathe([(1e-7, -th / 2 - 0.004), (r * 0.95, -th / 2 - 0.004), (r * 0.95, th / 2 + 0.012), (1e-7, th / 2 + 0.012)], 30); S.add(V, F, wood, 0.0, False, R=R @ Rz, t=c)
    n = len(cols)
    for k in range(n):
        a0, a1 = 2 * math.pi * k / n, 2 * math.pi * (k + 1) / n
        poly = [(0, 0)] + [(r * 0.95 * math.cos(a0 + (a1 - a0) * q / 4), r * 0.95 * math.sin(a0 + (a1 - a0) * q / 4)) for q in range(5)]
        V, F = prism(poly, 0.012); V = np.array(V) + np.array([0, 0, th / 2 + 0.018]); S.add(V, F, cols[k], 0.1, False, R=R, t=c)
    if studs:
        for k in range(14):
            a = 2 * math.pi * k / 14; V, F = sphere(1.0, 6, 4); V = np.array(V) * 0.016; V = V + np.array([r * 0.99 * math.cos(a), r * 0.99 * math.sin(a), th / 2 + 0.02]); S.add(V, F, hexc('#c9b27a'), 0.8, True, R=R, t=c)
    V, F = sphere(1.0, 12, 7); V = np.array(V) * np.array([r * 0.2, r * 0.2, r * 0.11]); V[:, 2] += th / 2 + 0.03; S.add(V, F, boss, 0.8, True, R=R, t=c)
    V, F = cyl(0.018, 0.004, 0.07, 8); S.add(V, F, boss, 0.8, True, R=R @ rx(math.pi / 2) @ np.eye(3), t=c + R @ np.array([0, 0, th / 2 + 0.1]) - R @ np.array([0, 0.0, 0.0]))

def cone_(r, h):
    return lathe([(1e-7, 0), (r, 0), (1e-7, h)], 10)

def build(kind, pose, pal, scene=None):
    """kind 'spear' or 'pike'. pose: dict, see defaults. Returns a Scene."""
    P = dict(hip=0.93, lean=0.0, twist=0.0, hyaw=0.0, hpitch=0.0, arm_sag=0.0,
             feet={1: (0.11, 0.05, 0.06), -1: (-0.11, 0.05, -0.05)},
             hands={1: (0.30, 1.14, 0.30), -1: (-0.26, 1.15, 0.28)},
             spear=dict(d=(0.0, 1.0, 0.0), g=1.15, hand=-1), shield=None, glob=None, drop_spear=None, drop_shield=None, mouth=0.0, eyes='open', hand2=None)
    P.update(pose); S = scene if scene is not None else Scene(); START = len(S.tri); by = 0.93; dy = P['hip'] - 0.93
    # ------------------------------------------------ pelvis frame: legs, skirt, belt
    mark0 = len(S.tri)
    for s in (1, -1):
        hip = np.array([s * 0.095, 0.93, 0.0]); foot = np.asarray(P['feet'][s], float)
        knee, ank = ik(hip + [0, dy, 0], foot + [0, 0.075, 0], 0.46, 0.44, [s * 0.10, 0.05, 1.0])
        hip = hip + [0, dy, 0]
        LG = not pal.get('long')
        if LG: tube(S, hip, knee, 0.082, 0.062, pal['pants'], 0.0, 10); ball(S, knee, 0.064, pal['pants'], 0.0, seg=10, rings=7)
        if LG: tube(S, knee, ank, 0.060, 0.046, pal['pants'], 0.0, 10)
        n = 6
        for q in range(n if LG else 0):
            a0 = knee + (ank - knee) * (0.30 + 0.12 * q); a1 = knee + (ank - knee) * (0.30 + 0.12 * q + 0.10)
            tube(S, a0, a1, 0.057 - 0.0035 * q, 0.056 - 0.0035 * q, pal['wrap'], 0.0, 9)
        tube(S, knee + (ank - knee) * 0.88, ank + [0, -0.03, 0], 0.062, 0.058, pal['boots'], 0.05, 9)
        PLg = pal.get('plate', 0)
        if PLg >= 2 and LG:
            tube(S, knee + (ank - knee) * 0.06, knee + (ank - knee) * 0.88, 0.068, 0.054, pal['iron'], 0.85, 10); ball(S, knee, 0.074, pal['iron'], 0.85, seg=10, rings=7)
        if pal.get('cuisse', PLg >= 3) and LG: tube(S, hip + (knee - hip) * 0.08, knee, 0.092, 0.072, pal['iron'], 0.85, 10)
        ball(S, ank + [0, -0.035, 0.075], 1.0, pal['boots'], 0.08, sc=(0.07, 0.058, 0.165), seg=10, rings=7)
        V, F = cyl(0.04, 0.04, 0.02, 8, False)
    # tunic skirt (follows the pelvis, not the lean)
    SL = pal.get('SL', 0.30) if not pal.get('long') else 0.92; RB = pal.get('skirtR', 0.252) if not pal.get('long') else 0.38
    V, F = cyl(0.30 if not pal.get('long') else 0.38, 0.215, SL, 16); S.add(V, F, pal.get('skirtc', pal['tunic']), 0.0, True, S=(1, 1, 0.74), t=[0, by + dy - SL + 0.08, 0])
    V, F = cyl(RB + 0.004, RB + 0.002, 0.05, 16, False); S.add(V, F, pal['trim'], 0.0, True, S=(1, 1, 0.74), t=[0, by + dy - SL + 0.085, 0])
    for q in range(16):                                                                          # woven pattern on the hem band
        a = 2 * math.pi * q / 16; cube(S, [RB * math.cos(a), by + dy - SL + 0.105, RB * 0.74 * math.sin(a)], (0.028, 0.026, 0.028), pal['trim2'], 0.0, R=ry(-a))
    # ------------------------------------------------ upper body in its own frame (pivot at the waist)
    mark = len(S.tri); W = np.array([0, by + 0.04, 0])
    tun, tun2, trim = pal['tunic'], pal['tunic2'], pal['trim']
    ball(S, [0, by + 0.20, 0], 1.0, tun, 0.0, sc=(0.175, 0.24, 0.115), seg=16, rings=10)               # waist
    ball(S, [0, by + 0.42, 0.01], 1.0, tun, 0.0, sc=(0.225, 0.17, 0.13), seg=16, rings=10)               # chest
    # leather vest / gambeson panel over the chest with stitching
    if pal.get('mailshirt'):
        ball(S, [0, by + 0.22, 0], 1.0, pal['mail'], 0.55, sc=(0.186, 0.27, 0.125), seg=16, rings=10); ball(S, [0, by + 0.42, 0.01], 1.0, pal['mail'], 0.55, sc=(0.235, 0.18, 0.14), seg=16, rings=10)
        V, F = cyl(0.21, 0.19, 0.2, 16); S.add(V, F, pal['mail'], 0.55, True, S=(1, 1, 0.72), t=[0, by - 0.16, 0])
    if pal.get('vest', True):
        ball(S, [0, by + 0.40, 0.035], 1.0, pal['leather'], 0.05, sc=(0.205, 0.15, 0.115), seg=14, rings=9)
        for q in range(5): cube(S, [0, by + 0.31 + 0.055 * q, 0.15], (0.17, 0.008, 0.01), pal['leather2'], 0.0)
        cube(S, [0, by + 0.40, 0.15], (0.012, 0.28, 0.012), pal['leather2'], 0.0)
    if pal.get('spots') is not None:
        for q in range(26):
            a = -2.0 + 4.0 * ((q * 0.618) % 1.0); yy = (q * 0.37) % 1.0
            if yy < 0.5: cc = np.array([0, by + 0.42, 0.01]); sc3 = np.array([0.225, 0.17, 0.13]); yo = (yy - 0.25) * 0.26
            else: cc = np.array([0, by + 0.20, 0.0]); sc3 = np.array([0.175, 0.24, 0.115]); yo = (yy - 0.75) * 0.44
            pos = cc + np.array([sc3[0] * math.sin(a), yo, sc3[2] * math.cos(a)]) * 1.0
            ball(S, pos + np.array([sc3[0] * math.sin(a) * 0.05, 0, sc3[2] * math.cos(a) * 0.05]), 1.0, pal['spots'], 0.0, sc=(0.032, 0.03, 0.02), seg=7, rings=5)
    if pal.get('paint') is not None:                                                         # war paint / body stripes (natives)
        for sa in (0.5, -0.5): cube(S, [0, by + 0.40, 0.145], (0.05, 0.30, 0.012), pal['paint'], 0.0, R=rz(sa))
        cube(S, [0, by + 0.22, 0.12], (0.2, 0.035, 0.012), pal['paint'], 0.0)
    PL = pal.get('plate', 0)
    if pal.get('tabard') is not None:
        emb = pal.get('emb'); ec = pal.get('embc', pal['gold'])
        for zz in (0.163, -0.15):
            sg = 1 if zz > 0 else -1; zf = zz + sg * 0.017
            cube(S, [0, by + 0.20, zz], (0.25, 0.62, 0.03), pal['tabard'], 0.0)
            if emb is None:
                cube(S, [0, by + 0.20, zf], (0.045, 0.62, 0.012), pal['gold'], 0.6); cube(S, [0, by + 0.34, zf], (0.2, 0.04, 0.012), pal['gold'], 0.6)
            elif emb == 'cross': cube(S, [0, by + 0.20, zf], (0.05, 0.60, 0.012), ec, 0.4); cube(S, [0, by + 0.32, zf], (0.23, 0.05, 0.012), ec, 0.4)
            elif emb == 'saltire':
                for sa in (0.42, -0.42): cube(S, [0, by + 0.28, zf], (0.04, 0.5, 0.012), ec, 0.4, R=rz(sa))
            elif emb == 'chevron':
                for sa in (0.7, -0.7): cube(S, [sa * -0.07, by + 0.32, zf], (0.04, 0.2, 0.012), ec, 0.4, R=rz(sa))
            elif emb == 'bend': cube(S, [0, by + 0.25, zf], (0.05, 0.62, 0.012), ec, 0.4, R=rz(0.5))
            elif emb == 'stripes':
                for k_ in range(3): cube(S, [0, by + 0.05 + 0.14 * k_ + 0.1, zf], (0.25, 0.04, 0.012), ec, 0.4)
            elif emb == 'disc': V, F = cyl(0.07, 0.07, 0.012, 14); S.add(V, F, ec, 0.4, True, R=rx(math.pi / 2), t=[0, by + 0.32, zf])
            elif emb == 'star':
                for sa in (0, 1.05, -1.05): cube(S, [0, by + 0.32, zf], (0.025, 0.2, 0.012), ec, 0.4, R=rz(sa))
            elif emb == 'halves': cube(S, [0.0625, by + 0.20, zf], (0.125, 0.62, 0.012), ec, 0.4)
            elif emb == 'lion': ball(S, [0, by + 0.30, zf], 1.0, ec, 0.4, sc=(0.07, 0.09, 0.012)); ball(S, [0, by + 0.40, zf], 1.0, ec, 0.4, sc=(0.04, 0.04, 0.012)); cube(S, [0, by + 0.12, zf], (0.11, 0.04, 0.012), ec, 0.4)
            cube(S, [0, by - 0.11, zz], (0.25, 0.03, 0.032), pal['gold'], 0.6)
    if pal.get('lam') is not None:
        lc = pal['lam']; dk = pal.get('lam2', lc * 0.45)
        ball(S, [0, by + 0.42, 0.014], 1.0, lc, 0.5, sc=(0.243, 0.185, 0.15), seg=16, rings=10); ball(S, [0, by + 0.22, 0.006], 1.0, lc, 0.5, sc=(0.196, 0.27, 0.134), seg=16, rings=10)
        for q in range(8): cube(S, [0, by + 0.07 + 0.065 * q, 0.158 - 0.004 * abs(q - 3)], (0.22 - 0.01 * abs(q - 3), 0.01, 0.012), dk, 0.0)
        for xx in np.linspace(-0.15, 0.15, 7): cube(S, [xx, by + 0.30, 0.162 - 0.14 * abs(xx)], (0.007, 0.5, 0.01), dk, 0.0)
        for sx in (1, -1): ball(S, [sx * 0.255, by + 0.50, 0.0], 1.0, lc, 0.5, sc=(0.075, 0.05, 0.075)); ball(S, [sx * 0.265, by + 0.46, 0.0], 1.0, lc * 0.85, 0.5, sc=(0.07, 0.05, 0.075))
        for q in range(3): V, F = cyl(0.215 - 0.004 * q, 0.213 - 0.004 * q, 0.05, 16); S.add(V, F, lc * (1 - 0.06 * q), 0.5, True, S=(1, 1, 0.72), t=[0, by - 0.04 - 0.05 * q, 0])
        for q in range(12): a = 2 * math.pi * q / 12; cube(S, [0.22 * math.cos(a), by - 0.09, 0.22 * 0.72 * math.sin(a)], (0.012, 0.16, 0.012), dk, 0.0, R=ry(-a))
    if PL >= 1:
        ball(S, [0, by + 0.42, 0.014], 1.0, pal['iron'], 0.85, sc=(0.243, 0.185, 0.15), seg=16, rings=10)
        ball(S, [0, by + 0.22, 0.006], 1.0, pal['iron'], 0.85, sc=(0.196, 0.27, 0.134), seg=16, rings=10)
        cube(S, [0, by + 0.40, 0.158], (0.014, 0.30, 0.012), pal['gold'] if PL >= 3 else pal['iron2'], 0.7)
        for q in range(3 if PL < 3 else 4):
            V, F = cyl(0.215 - 0.004 * q, 0.213 - 0.004 * q, 0.05, 16); S.add(V, F, pal['iron'], 0.85, True, S=(1, 1, 0.72), t=[0, by - 0.04 - 0.05 * q, 0])
            if PL >= 3: V, F = cyl(0.218 - 0.004 * q, 0.218 - 0.004 * q, 0.01, 16, False); S.add(V, F, pal['gold'], 0.8, True, S=(1, 1, 0.72), t=[0, by - 0.065 - 0.05 * q, 0])
    V, F = cyl(0.205, 0.202, 0.06, 16); S.add(V, F, pal['belt'], 0.15, True, S=(1, 1, 0.70), t=[0, by + 0.01, 0])
    cube(S, [0, by + 0.04, 0.146], (0.06, 0.05, 0.02), pal['gold'], 0.7); cube(S, [0, by + 0.04, 0.158], (0.03, 0.025, 0.012), pal['belt'], 0.1)
    ball(S, [0.17, by - 0.06, 0.09], 1.0, pal['belt'], 0.0, sc=(0.06, 0.09, 0.045))                           # pouch
    tube(S, [-0.19, by - 0.02, 0.03], [-0.24, by - 0.30, -0.15], 0.022, 0.02, pal['belt'], 0.1, 8)             # scabbard of the seax
    ball(S, [-0.2, by - 0.0, 0.02], 0.03, pal['gold'], 0.7)
    if pal.get('cloak_on', True):
        # cloak hanging from the shoulders (so there is more than a blue tunic)
        V, F = sphere(1.0, 14, 9); S.add(np.array(V) * np.array([0.25, 0.46, 0.07]), F, pal['cloak'], 0.0, True, R=rx(-0.18), t=[0, by + 0.20, -0.15])
        tube(S, [-0.20, by + 0.52, 0.02], [0.20, by + 0.52, 0.02], 0.025, 0.025, pal['cloak'], 0.0, 8)
        ball(S, [0.2, by + 0.5, 0.06], 0.035, pal['gold'], 0.8)                                                      # cloak brooch
    # neck
    tube(S, [0, by + 0.52, 0], [0, by + 0.64, 0.01], 0.052, 0.048, SKIN2, 0.0, 9)
    # collar trim
    V, F = cyl(0.12, 0.10, 0.04, 14); S.add(V, F, trim, 0.0, True, S=(1, 1, 0.8), t=[0, by + 0.49, 0.0])
    # ------------------------------------------------ head (its own pivot at the neck)
    mk_h = len(S.tri); neck = np.array([0, by + 0.64, 0.01]); hc = np.array([0, by + 0.64 + 0.12, 0.02])
    ball(S, hc, 1.0, SKIN, 0.0, sc=(0.125, 0.14, 0.13), seg=18, rings=12)                                       # skull
    ball(S, hc + [0, -0.075, 0.035], 1.0, SKIN, 0.0, sc=(0.098, 0.075, 0.095), seg=14, rings=8)                 # jaw
    ball(S, hc + [0, -0.015, 0.125], 1.0, SKIN2, 0.0, sc=(0.025, 0.04, 0.035), seg=8, rings=6)                  # nose
    for s in (1, -1):
        ball(S, hc + [s * 0.05, 0.02, 0.112], 1.0, hexc('#f1ece0'), 0.2, sc=(0.027, 0.02, 0.012), seg=10, rings=6)    # eye white
        ball(S, hc + [s * 0.05, 0.02, 0.121], 0.0115, hexc('#2c3e66'), 0.5, seg=8, rings=5)                         # iris
        ball(S, hc + [s * 0.05, 0.02, 0.1255], 0.006, hexc('#0b0b0d'), 0.7, seg=6, rings=4)
        cube(S, hc + [s * 0.052, 0.055, 0.112], (0.05, 0.011, 0.014), pal['hair'], 0.0, R=rz(s * 0.12))          # brow
        ball(S, hc + [s * 0.052, -0.045, 0.1], 1.0, SKIN3, 0.0, sc=(0.04, 0.025, 0.02), seg=8, rings=5)             # cheek shade
        ball(S, hc + [s * 0.125, -0.005, -0.01], 1.0, SKIN2, 0.0, sc=(0.02, 0.04, 0.03), seg=8, rings=5)           # ear
    # moustache + beard
    if pal.get('beard', True): cube(S, hc + [0, -0.052, 0.118], (0.09, 0.016, 0.02), pal['hair'], 0.0, R=None)
    cube(S, hc + [0, -0.082, 0.112], (0.04, 0.008, 0.012), hexc('#7a3a30'), 0.0)                                 # mouth line
    _bs = pal.get('beard', True); _bs = _bs if isinstance(_bs, str) else 'full'
    if pal.get('beard', True):
        if _bs == 'full':
            ball(S, hc + [0, -0.115, 0.07], 1.0, pal['hair'], 0.0, sc=(0.085, 0.07, 0.07), seg=12, rings=8)
            ball(S, hc + [0, -0.14, 0.085], 1.0, pal['hair'], 0.0, sc=(0.05, 0.06, 0.05), seg=10, rings=6)
        elif _bs == 'long':      # long, bushy beard down onto the chest
            ball(S, hc + [0, -0.12, 0.065], 1.0, pal['hair'], 0.0, sc=(0.1, 0.085, 0.075), seg=12, rings=8)
            ball(S, hc + [0, -0.19, 0.075], 1.0, pal['hair'], 0.0, sc=(0.075, 0.1, 0.06), seg=10, rings=6)
            ball(S, hc + [0, -0.265, 0.07], 1.0, pal['hair'], 0.0, sc=(0.045, 0.085, 0.04), seg=10, rings=6)
            for sx in (-1, 1): ball(S, hc + [sx * 0.09, -0.075, 0.06], 1.0, pal['hair'], 0.0, sc=(0.03, 0.06, 0.05), seg=8, rings=5)       # side whiskers
        elif _bs == 'goatee':    # moustache with drooping ends and a thin pointed chin tuft
            for sx in (-1, 1): ball(S, hc + [sx * 0.05, -0.075, 0.108], 1.0, pal['hair'], 0.0, sc=(0.018, 0.045, 0.014), seg=8, rings=5)
            ball(S, hc + [0, -0.125, 0.097], 1.0, pal['hair'], 0.0, sc=(0.032, 0.055, 0.03), seg=8, rings=6)
            ball(S, hc + [0, -0.18, 0.1], 1.0, pal['hair'], 0.0, sc=(0.016, 0.05, 0.016), seg=6, rings=4)
        # 'mus' = moustache only (drawn above)
    # hair at the back and sides under the helm
    ball(S, hc + [0, 0.0, -0.05], 1.0, pal['hair'], 0.0, sc=(0.132, 0.135, 0.1), seg=14, rings=9)
    # helmet
    if pal['helm'] == 'cap':
        V, F = dome(0.14, 16, 6, 0.145); S.add(V, F, pal['iron'], 0.75, True, t=hc + [0, 0.045, -0.005])
        V, F = cyl(0.145, 0.145, 0.032, 16, False); S.add(V, F, pal['gold'], 0.7, True, t=hc + [0, 0.04, -0.005])          # brow band
        cube(S, hc + [0, -0.01, 0.142], (0.022, 0.12, 0.014), pal['iron'], 0.7)                                          # nasal
        V, F = sphere(1.0, 12, 8); S.add(np.array(V) * np.array([0.15, 0.13, 0.13]), F, pal['mail'], 0.5, True, t=hc + [0, -0.07, -0.05])  # aventail
        for q in range(7):
            a = -0.9 + q * 0.3; ball(S, hc + [0.13 * math.sin(a) * 1.05, 0.085, 0.13 * math.cos(a) * 1.0 - 0.005], 0.011, pal['gold'], 0.8, seg=6, rings=4)
        ball(S, hc + [0, 0.19, -0.005], 0.02, pal['gold'], 0.8)
    elif pal['helm'] == 'kettle':   # kettle hat
        V, F = dome(0.15, 16, 6, 0.12); S.add(V, F, pal['iron'], 0.75, True, t=hc + [0, 0.07, 0])
        V, F = cyl(0.27, 0.235, 0.014, 20); S.add(V, F, pal['iron'], 0.75, True, R=rx(-0.04), t=hc + [0, 0.065, 0])
        V, F = cyl(0.15, 0.15, 0.02, 16, False); S.add(V, F, pal['iron2'], 0.6, True, t=hc + [0, 0.066, 0])
        ball(S, hc + [0, 0.205, 0], 0.016, pal['gold'], 0.8)
    elif pal['helm'] == 'conical':
        V, F = dome(0.14, 16, 7, 0.24); S.add(V, F, pal['iron'], 0.75, True, t=hc + [0, 0.04, -0.005])
        V, F = cyl(0.145, 0.145, 0.03, 16, False); S.add(V, F, pal['iron2'], 0.6, True, t=hc + [0, 0.035, -0.005])
        cube(S, hc + [0, -0.01, 0.142], (0.022, 0.13, 0.014), pal['iron'], 0.7)
        V, F = sphere(1.0, 12, 8); S.add(np.array(V) * np.array([0.155, 0.14, 0.14]), F, pal['mail'], 0.55, True, t=hc + [0, -0.075, -0.045])
        ball(S, hc + [0, 0.285, 0], 0.018, pal['gold'], 0.8)
    elif pal['helm'] == 'sallet':
        V, F = dome(0.148, 16, 7, 0.19); S.add(V, F, pal['iron'], 0.8, True, t=hc + [0, 0.04, -0.01])
        ball(S, hc + [0, -0.0, -0.15], 1.0, pal['iron'], 0.8, sc=(0.1, 0.075, 0.085), seg=10, rings=6)
        V, F = cyl(0.152, 0.152, 0.03, 16, False); S.add(V, F, pal['iron2'], 0.6, True, t=hc + [0, 0.04, -0.01])
        V, F = sphere(1.0, 12, 8); S.add(np.array(V) * np.array([0.16, 0.13, 0.15]), F, pal['mail'], 0.55, True, t=hc + [0, -0.085, -0.04])
        ball(S, hc + [0, 0.215, -0.01], 0.016, pal['gold'], 0.8)
    elif pal['helm'] == 'bascinet':
        V, F = dome(0.146, 16, 8, 0.30); S.add(V, F, pal['iron'], 0.85, True, t=hc + [0, 0.03, -0.01])
        V, F = cyl(0.148, 0.148, 0.03, 16, False); S.add(V, F, pal['gold'] if pal.get('plate', 0) >= 2 else pal['iron2'], 0.7, True, t=hc + [0, 0.03, -0.01])
        ball(S, hc + [0, 0.115, 0.135], 1.0, pal['iron'], 0.85, sc=(0.085, 0.06, 0.045), seg=10, rings=6)
        V, F = sphere(1.0, 12, 8); S.add(np.array(V) * np.array([0.172, 0.17, 0.15]), F, pal['mail'], 0.55, True, t=hc + [0, -0.095, -0.035])
        ball(S, hc + [0, 0.335, -0.01], 0.016, pal['gold'], 0.8)
    elif pal['helm'] == 'greathelm':
        V, F = cyl(0.152, 0.156, 0.31, 18); S.add(V, F, pal['iron'], 0.85, True, t=hc + [0, 0.02, 0.0])
        V, F = dome(0.15, 16, 5, 0.06); S.add(V, F, pal['iron'], 0.85, True, t=hc + [0, 0.175, 0.0])
        cube(S, hc + [0, 0.055, 0.156], (0.17, 0.02, 0.012), hexc('#0b0b0d'), 0.2); cube(S, hc + [0, -0.03, 0.159], (0.018, 0.22, 0.012), pal['iron2'], 0.8)
        for q in range(4): ball(S, hc + [0.04 + 0.022 * q, -0.06, 0.157], 0.008, hexc('#0b0b0d'), 0.2); ball(S, hc + [-0.04 - 0.022 * q, -0.06, 0.157], 0.008, hexc('#0b0b0d'), 0.2)
        V, F = cyl(0.158, 0.158, 0.024, 18, False); S.add(V, F, pal['gold'], 0.8, True, t=hc + [0, 0.12, 0.0]); V, F = cyl(0.158, 0.158, 0.024, 18, False); S.add(V, F, pal['gold'], 0.8, True, t=hc + [0, -0.07, 0.0])
    elif pal['helm'] == 'straw':
        V, F = cyl(0.21, 0.2, 0.014, 18); S.add(V, F, pal['straw'], 0.0, True, R=rx(-0.05), t=hc + [0, 0.085, 0])
        V, F = dome(0.135, 14, 5, 0.15); S.add(V, F, pal['straw'], 0.0, True, R=rx(-0.05), t=hc + [0, 0.085, 0])
        V, F = cyl(0.138, 0.134, 0.035, 14, False); S.add(V, F, pal['band'], 0.0, True, R=rx(-0.05), t=hc + [0, 0.095, 0])
    elif pal['helm'] == 'hood':
        V, F = sphere(1.0, 14, 9); S.add(np.array(V) * np.array([0.15, 0.15, 0.155]), F, pal['hood'], 0.0, True, t=hc + [0, 0.035, -0.035])
        V, F = cone_(0.1, 0.16); S.add(V, F, pal['hood'], 0.0, True, R=rx(-0.5), t=hc + [0, 0.13, -0.11])
        V, F = cyl(0.2, 0.12, 0.17, 14); S.add(V, F, pal['hood'], 0.0, True, S=(1, 1, 0.75), t=[0, by + 0.45, 0.0])
    elif pal['helm'] == 'hat':      # soft fur-trimmed hat
        V, F = dome(0.15, 14, 5, 0.12); S.add(V, F, pal['hood'], 0.0, True, t=hc + [0, 0.075, -0.005])
        V, F = cyl(0.165, 0.16, 0.06, 14, False); S.add(V, F, pal['fur'], 0.0, True, t=hc + [0, 0.065, -0.005])
    elif pal['helm'] == 'headband':
        V, F = cyl(0.135, 0.135, 0.03, 14, False); S.add(V, F, pal['band'], 0.0, True, t=hc + [0, 0.07, -0.005])
    elif pal['helm'] == 'turban':
        c1 = pal.get('hc1', hexc('#efe8d4')); c2 = pal.get('hc2', hexc('#c9a24a'))
        ball(S, hc + [0, 0.075, -0.005], 1.0, c1, 0.0, sc=(0.175, 0.115, 0.175), seg=16, rings=9)
        for q, yy in enumerate((0.03, 0.07, 0.11)): V, F = cyl(0.168 - 0.006 * q, 0.168 - 0.006 * q, 0.03, 16, False); S.add(V, F, c1 * (0.92 + 0.05 * q), 0.0, True, R=rx(-0.15 + 0.1 * q), t=hc + [0, yy, -0.005])
        ball(S, hc + [0, 0.19, 0.0], 0.025, c2, 0.7); ball(S, hc + [0.1, 0.0, -0.1], 1.0, c1, 0.0, sc=(0.045, 0.1, 0.045), seg=8, rings=6)
    elif pal['helm'] == 'kalpak':
        c1 = pal.get('hc1', hexc('#5a3b24')); c2 = pal.get('hc2', hexc('#8a3a30'))
        V, F = cyl(0.165, 0.155, 0.13, 16); S.add(V, F, c1, 0.0, True, t=hc + [0, 0.05, -0.005])
        V, F = dome(0.15, 14, 5, 0.06); S.add(V, F, c1 * 1.1, 0.0, True, t=hc + [0, 0.178, -0.005]); ball(S, hc + [0.06, 0.21, 0.0], 0.03, c2, 0.0)
    elif pal['helm'] == 'kabuto':
        c1 = pal.get('hc1', hexc('#3a2a22')); c2 = pal.get('hc2', hexc('#d6b04a'))
        V, F = dome(0.15, 16, 7, 0.17); S.add(V, F, pal['iron2'], 0.7, True, t=hc + [0, 0.05, -0.005])
        V, F = cyl(0.24, 0.16, 0.1, 16, False); S.add(V, F, c1, 0.3, True, S=(1, 1, 0.9), R=rx(0.18), t=hc + [0, -0.02, -0.06])
        V, F = cyl(0.17, 0.17, 0.025, 16, False); S.add(V, F, c1, 0.3, True, t=hc + [0, 0.05, -0.005])
        for sx in (1, -1): V, F = box(0.14, 0.02, 0.02); S.add(V, F, c2, 0.8, False, R=rz(sx * 0.7), t=hc + [sx * 0.07, 0.3, 0.1])
        ball(S, hc + [0, 0.12, 0.15], 0.03, c2, 0.8)
    elif pal['helm'] == 'jingasa':
        c1 = pal.get('hc1', hexc('#d8c890'))
        V, F = lathe([(0.3, 0), (0.12, 0.09), (1e-7, 0.14)], 18); S.add(V, F, c1, 0.0, False, t=hc + [0, 0.05, -0.005])
    elif pal['helm'] == 'crest':
        c1 = pal.get('hc1', hexc('#b53a2e'))
        V, F = dome(0.148, 16, 7, 0.17); S.add(V, F, pal['iron'], 0.8, True, t=hc + [0, 0.045, -0.005])
        for sx in (1, -1): cube(S, hc + [sx * 0.135, -0.04, 0.04], (0.025, 0.15, 0.12), pal['iron'], 0.7)
        cube(S, hc + [0, -0.02, 0.15], (0.02, 0.1, 0.012), pal['iron'], 0.7)
        for q in range(9):
            a = q / 8; ball(S, hc + [0, 0.215 - 0.04 * math.sin(a * 3.0) , 0.11 - 0.22 * a], 1.0, c1, 0.0, sc=(0.022, 0.075 + 0.02 * math.sin(a * 3.0), 0.045), seg=8, rings=6)
    elif pal['helm'] == 'headdress':
        c1 = pal.get('hc1', hexc('#2a8a6a')); c2 = pal.get('hc2', hexc('#d6b04a'))
        V, F = cyl(0.14, 0.14, 0.04, 14, False); S.add(V, F, c2, 0.5, True, t=hc + [0, 0.065, -0.005])
        for q in range(15):
            a = -1.3 + q * 0.186; cc = c1 if q % 2 == 0 else pal.get('hc3', hexc('#c0392b'))
            tube(S, hc + [0.13 * math.sin(a), 0.07, 0.13 * math.cos(a) * 0.9 - 0.04], hc + [0.19 * math.sin(a), 0.34 - 0.04 * abs(math.sin(a)), 0.18 * math.cos(a) * 0.9 - 0.12], 0.03, 0.022, cc, 0.0, 6)
    elif pal['helm'] == 'mongol':
        c1 = pal.get('hc1', hexc('#2f5a8a')); c2 = pal.get('hc2', hexc('#6a4a2a'))
        V, F = cyl(0.17, 0.16, 0.07, 16); S.add(V, F, c2, 0.0, True, t=hc + [0, 0.05, -0.005])
        V, F = cone_(0.14, 0.2); S.add(V, F, c1, 0.0, True, t=hc + [0, 0.085, -0.005]); ball(S, hc + [0, 0.29, -0.005], 0.03, pal.get('hc3', hexc('#b53a2e')), 0.0)
    elif pal['helm'] == 'fez':
        c1 = pal.get('hc1', hexc('#a82a2e'))
        V, F = cyl(0.115, 0.14, 0.15, 16); S.add(V, F, c1, 0.0, True, t=hc + [0, 0.06, -0.005])
        tube(S, hc + [0.0, 0.215, -0.005], hc + [0.12, 0.14, -0.03], 0.01, 0.01, pal['gold'], 0.5, 5); ball(S, hc + [0.12, 0.12, -0.03], 0.03, pal['gold'], 0.5)
    elif pal['helm'] == 'lamhelm':
        c1 = pal.get('hc1', pal['iron']); c2 = pal.get('hc2', hexc('#b5372a'))
        V, F = dome(0.15, 16, 7, 0.16); S.add(V, F, c1, 0.75, True, t=hc + [0, 0.045, -0.005])
        V, F = cyl(0.16, 0.16, 0.03, 16, False); S.add(V, F, pal['gold'], 0.7, True, t=hc + [0, 0.04, -0.005])
        V, F = lathe([(0.03, 0), (1e-7, 0.12)], 8); S.add(V, F, pal['gold'], 0.8, True, t=hc + [0, 0.205, -0.005]); ball(S, hc + [0, 0.19, -0.005], 0.04, c2, 0.0)
        cube(S, hc + [0, -0.045, -0.15], (0.27, 0.15, 0.03), pal.get('lam', c1) * 0.9, 0.5)
        for sx in (1, -1): cube(S, hc + [sx * 0.15, -0.03, -0.06], (0.03, 0.13, 0.16), pal.get('lam', c1) * 0.9, 0.5)
        tube(S, hc + [0, 0.22, -0.005], hc + [0, 0.3, -0.04], 0.012, 0.01, c2, 0.0, 5)
    elif pal['helm'] == 'jaguar':
        c1 = pal.get('hc1', hexc('#d89a30')); c2 = pal.get('hc2', hexc('#2a2018'))
        V, F = dome(0.16, 16, 7, 0.19); S.add(V, F, c1, 0.0, True, t=hc + [0, 0.03, -0.01])
        for sx in (1, -1): ball(S, hc + [sx * 0.1, 0.21, -0.03], 1.0, c1, 0.0, sc=(0.045, 0.05, 0.03)); ball(S, hc + [sx * 0.1, 0.21, -0.012], 0.022, c2, 0.0)
        ball(S, hc + [0, 0.12, 0.13], 1.0, c1, 0.0, sc=(0.11, 0.05, 0.08)); cube(S, hc + [0, 0.1, 0.19], (0.05, 0.02, 0.01), c2, 0.0)
        for q in range(14): a = q * 0.9; ball(S, hc + [0.15 * math.sin(a) * (0.5 + 0.5 * (q % 3) / 2), 0.05 + 0.011 * q, 0.15 * math.cos(a) * 0.9 - 0.01], 0.018, c2, 0.0, seg=6, rings=4)
        for sx in (1, -1): cube(S, hc + [sx * 0.04, 0.07, 0.15], (0.012, 0.04, 0.012), hexc('#f4efe0'), 0.2)
    elif pal['helm'] == 'eagle':
        c1 = pal.get('hc1', hexc('#e8e4d8')); c2 = pal.get('hc2', hexc('#d6a030')); c3 = pal.get('hc3', hexc('#6a4a2a'))
        V, F = dome(0.155, 16, 7, 0.18); S.add(V, F, c1, 0.1, True, t=hc + [0, 0.04, -0.01])
        V, F = lathe([(0.055, 0), (0.03, 0.06), (1e-7, 0.14)], 10); S.add(V, F, c2, 0.3, False, R=rx(math.pi / 2 + 0.25), t=hc + [0, 0.115, 0.13])
        V, F = lathe([(0.04, 0), (1e-7, 0.07)], 10); S.add(V, F, c2 * 0.85, 0.3, False, R=rx(math.pi / 2 - 0.2), t=hc + [0, 0.085, 0.17])
        for sx in (1, -1): ball(S, hc + [sx * 0.06, 0.16, 0.12], 0.025, hexc('#f4efe0'), 0.3); ball(S, hc + [sx * 0.06, 0.16, 0.14], 0.012, hexc('#101010'), 0.3)
        for q in range(11):
            a = -1.2 + q * 0.24; tube(S, hc + [0.14 * math.sin(a), 0.13, -0.03 + 0.12 * math.cos(a) * 0.8], hc + [0.24 * math.sin(a), 0.38 - 0.03 * abs(a), -0.06 + 0.12 * math.cos(a) * 0.7], 0.025, 0.012, c1 if q % 2 else c3, 0.0, 5)
    elif pal['helm'] == 'custom':
        pal['helmfn'](S, hc, pal)
    elif pal['helm'] == 'tonsure':
        V, F = dome(0.115, 14, 5, 0.06); S.add(V, F, SKIN, 0.0, True, t=hc + [0, 0.115, 0.0])
    if pal.get('plume') is not None:
        top = dict(lamhelm=0.3, jaguar=0.3, eagle=0.3, turban=0.2, kalpak=0.2, kabuto=0.28, crest=0.22, mongol=0.3, cap=0.19, conical=0.29, sallet=0.2, bascinet=0.34, greathelm=0.2, kettle=0.2).get(pal['helm'], 0.2)
        for q in range(7):
            a = q / 6; ball(S, hc + [0, top + 0.03 - 0.03 * math.sin(a * 3.1), -0.02 - 0.095 * a], 1.0, pal['plume'], 0.0, sc=(0.03, 0.075 + 0.03 * (1 - a), 0.07), seg=8, rings=6)
    # head pose
    xf(S, mk_h, ry(P['hyaw']) @ rx(P['hpitch']), neck)
    # ------------------------------------------------ arms (IK, in the upper-body frame)
    sh = {s: np.array([s * 0.235, by + 0.50, 0.0]) for s in (1, -1)}
    hands = {s: np.asarray(P['hands'][s], float) for s in (1, -1)}
    sp = P['spear']; hs = sp['hand'] if sp else -1
    Rs = None
    sh_cfg = P['shield']
    if sh_cfg is not None and sh_cfg != 'world':
        c = np.asarray(sh_cfg['c'], float); Rs = sh_cfg['R']; hands[1] = c - Rs @ np.array([0, 0, 0.07])
    hd = norm(sp['d']) if sp is not None else None
    if sp is not None and 'F' in sp:
        F_ = np.asarray(sp['F'], float); hands[1] = F_; hands[-1] = F_ - hd * sp['rear']
    # spear in hand
    if P['drop_spear'] is None and sp is not None:
        if 'F' in sp: base = np.asarray(sp['F'], float) - hd * (sp['rear'] + sp['tail'])
        else: base = hands[hs] - hd * sp['g']
        spear_args = (base, hd)
        if kind == 'pike' and P['hand2'] is not None:
            hands[-hs] = base + hd * P['hand2']
    WR = {}
    for s in (1, -1):
        e, w = ik(sh[s], hands[s] + [0, 0, 0], 0.30, 0.29, [s * 0.75, -0.40, -0.55])
        ball(S, sh[s], 0.085, tun, 0.0, seg=12, rings=8)
        sl = pal['mail'] if pal.get('mailshirt') else tun; slm = 0.55 if pal.get('mailshirt') else 0.0
        tube(S, sh[s], e, 0.07, 0.058, sl, slm, 12); ball(S, e, 0.058, sl, slm, seg=12, rings=8)
        tube(S, e, w, 0.058, 0.046, sl, slm, 12); WR[s] = (e, w)
        PLa = pal.get('plate', 0)
        if PLa >= 2:
            ball(S, sh[s] + [s * 0.03, 0.035, 0], 1.0, pal['iron'], 0.85, sc=(0.108, 0.078, 0.108), seg=12, rings=8)
            if pal.get('spikes'): V, F = cone_(0.035, 0.13); S.add(V, F, pal['iron2'], 0.85, True, R=rz(-s * 0.5), t=sh[s] + [s * 0.07, 0.1, 0])
            if PLa >= 3: ball(S, sh[s] + [s * 0.045, -0.005, 0], 1.0, pal['iron'], 0.85, sc=(0.116, 0.05, 0.116), seg=12, rings=8); ball(S, sh[s] + [s * 0.03, 0.085, 0], 0.02, pal['gold'], 0.8)
            tube(S, e + (w - e) * 0.10, e + (w - e) * 0.74, 0.064, 0.052, pal['iron'], 0.85, 10); ball(S, e, 0.066, pal['iron'], 0.85, seg=10, rings=7)
        tube(S, e + (w - e) * 0.78, w, 0.052, 0.052, trim, 0.0, 10)                                              # cuff
        tube(S, e + (w - e) * 0.68, e + (w - e) * 0.74, 0.056, 0.056, pal['trim2'], 0.0, 10)
        ball(S, w + (w - e) * 0.12, 0.05, SKIN, 0.0, sc=(1.0, 1.1, 1.0), seg=10, rings=7)
        ball(S, w + (w - e) * 0.2 + [0, 0.0, 0.03], 0.022, SKIN2, 0.0, seg=6, rings=4)                            # thumb
    if P['drop_spear'] is None and sp is not None:
        tip = spear(S, spear_args[0], spear_args[1], P.get('slen') or (2.2 if kind == 'spear' else 3.7), pal['shaft'], pal['iron'], pen=pal['tunic'] if kind == 'spear' else pal['pen'], grip_at=([sp['rear'] + sp['tail'], sp['tail']] if 'F' in sp else [sp['g']]), pike=(kind == 'pike'))
    if pal.get('kit'): pal['kit'](S, WR, pal, P)
    if sh_cfg is not None and sh_cfg != 'world':
        shield(S, sh_cfg['c'], sh_cfg['r'], pal['shield_cols'], Rs, pal['gold'], pal['iron2'], pal['wood'])
    # ------------------------------------------------ put the upper body into its pose
    Ru = rx(P['lean']) @ ry(P['twist'])
    xf(S, mark, Ru, W, t=[0, dy, 0])
    # ------------------------------------------------ global rotation (falling over)
    g = P['glob']
    if g is not None:
        xf(S, START, g['R'], g['pivot'], t=g.get('t', (0, 0, 0)))
        T = np.concatenate(S.tri[START:]); ymin = T[..., 1].min()
        if g.get('ground', True):
            for i in range(START, len(S.tri)): S.tri[i] = S.tri[i] + np.array([0, -ymin + 0.01, 0])
    # ------------------------------------------------ weapons on the ground
    if P['drop_spear'] is not None:
        b, d = P['drop_spear']; spear(S, b, d, 2.2 if kind == 'spear' else 3.7, pal['shaft'], pal['iron'], pen=pal['tunic'], pike=(kind == 'pike'))
    if P['drop_shield'] is not None:
        c, R_ = P['drop_shield']; shield(S, c, 0.36, pal['shield_cols'], R_, pal['gold'], pal['iron2'], pal['wood'])
    return S

GOTH = dict(tunic=hexc('#2c5ca6'), tunic2=hexc('#244f94'), trim=hexc('#efe4c2'), trim2=hexc('#b8923a'), pants=hexc('#6b5338'), wrap=hexc('#cdb98c'), boots=hexc('#3a2a1c'),
            belt=hexc('#4a3220'), hair=hexc('#b8893e'), iron=hexc('#8d949c'), iron2=hexc('#5f666e'), mail=hexc('#7f8892'), gold=hexc('#d6b04a'), wood=hexc('#8a5f33'),
            shaft=hexc('#a8793f'), leather=hexc('#7a5530'), leather2=hexc('#4d3520'), cloak=hexc('#8a3d2e'), helm='cap', pen=hexc('#2c5ca6'),
            shield_cols=[hexc('#2c5ca6'), hexc('#efe8d4')] * 4)
PIKE = dict(GOTH); PIKE.update(tunic=hexc('#7a2f2a'), tunic2=hexc('#6a2723'), trim=hexc('#e2d3a4'), pants=hexc('#4f4a40'), cloak=hexc('#3f4a36'), leather=hexc('#5d4a35'), leather2=hexc('#3a2c1e'),
            hair=hexc('#5a3b24'), helm='kettle', pen=hexc('#d9c27a'), wrap=hexc('#9c8e72'))
