# Beta 0.4.10 - Rome, Carthage and Numidia get architecture of their own
#   Romans:        travertine + brick basilica with two tiers of round arches, terracotta roofs, red banners, gilded eagle
#   Carthaginians: Phoenician ashlar sandstone, flat roofs with stepped parapets, proto-Aeolic columns, Tyrian purple, Tanit sign
#   Numidians:     North-African mud-brick kasbah, palm-log beams, stepped towers, palms, Dougga-style mausoleum, mapalia huts
import math, numpy as np
from civ_tc import *
import civ_tc, civ_misc

SANDST = hexc('#dcc08e'); SANDD = hexc('#b8955f'); ADOBE = hexc('#cc9c62'); ADOBED = hexc('#a8773f'); ADOBEL = hexc('#dcb27a')
TYR = hexc('#7a2a8a'); TYRD = hexc('#5c1f6a'); TRAV = hexc('#ddd2b6'); TRAVD = hexc('#b9ad90'); BRK = hexc('#a8523a'); TERRA = hexc('#b8452e')
PALM = hexc('#5a8a3a'); PALMD = hexc('#3f6a2a'); TRUNK = hexc('#7a5a36'); LOG = hexc('#6a4526'); LIME = hexc('#f2e9d2')

def rarch(S, x, y0, z, w, h, col=None, frame=None, th=0.06):
    """round (semicircular) arch opening on the +z face; (x, z) = surface point"""
    col = DARK if col is None else col
    def poly(ww, hh):
        r = ww / 2; pts = [(-r, 0), (r, 0)]
        for a in np.linspace(0, math.pi, 11): pts.append((r * math.cos(a), hh - r + r * math.sin(a)))
        return pts
    if frame is not None:
        V, F = prism(poly(w * 1.28, h * 1.1), th); S.add(V, F, frame, 0.0, False, t=[x, y0 - 0.02, z + 0.012])
    V, F = prism(poly(w, h), th); S.add(V, F, col, 0.0, False, t=[x, y0, z + 0.03])

def banner_wall(S, x, y, z, face='z', col=None, w=0.5, h=1.0):
    """cloth banner with a gold hem and a gold sun/moon disc (no crosses)"""
    col = BLUE if col is None else col
    cube(S, [x, y, z + 0.05], (w, h, 0.03), col); cube(S, [x, y - h * 0.46, z + 0.07], (w, 0.08, 0.02), GOLD, 0.5); cube(S, [x, y + h * 0.5, z + 0.06], (w * 1.15, 0.05, 0.05), WOODD)
    V, F = disc(w * 0.22, 0.02, 12); S.add(V, F, GOLD, 0.6, True, R=rx(math.pi / 2), t=[x, y + h * 0.05, z + 0.075])

def slit(S, x, y, z, w=0.16, h=0.55, col=None):
    cube(S, [x, y, z + 0.03], (w, h, 0.05), DARK if col is None else col)

def rwin(S, x, y0, z, w, h, col=None):
    cube(S, [x, y0 + h / 2, z + 0.03], (w, h, 0.05), hexc('#2a1e14') if col is None else col)
    cube(S, [x, y0 + h + 0.05, z + 0.04], (w * 1.5, 0.1, 0.06), SANDD)
    cube(S, [x, y0 - 0.04, z + 0.05], (w * 1.4, 0.08, 0.08), SANDD)

def stepped_parapet(S, x0, y0, z0, w, d, col, every=0.7, front_only=False):
    """phoenician stepped crenellation: two little stairs back to back"""
    def stair(x, z, ax):
        cube(S, [x, y0 + 0.17, z], (0.34, 0.34, 0.2) if ax == 'z' else (0.2, 0.34, 0.34), jit(col, 0.05))
        cube(S, [x, y0 + 0.4, z], (0.2, 0.22, 0.2), jit(col, 0.05))
    n = int(w / every)
    for i in range(n):
        x = x0 + 0.3 + i * every; stair(x, z0 + d - 0.1, 'z')
        if not front_only: stair(x, z0 + 0.1, 'z')
    if not front_only:
        m = int(d / every)
        for i in range(m): z = z0 + 0.3 + i * every; stair(x0 + 0.1, z, 'x'); stair(x0 + w - 0.1, z, 'x')

def palm(S, x, z, h=3.4, lean=0.15, s=1.0):
    n = 9
    for k in range(n):
        a0 = lean * (k / n) ** 1.5; x0 = x + h * a0 * 0.5
    top = np.array([x + lean * h * 0.5, h, z])
    tube(S, [x, 0, z], list(top), 0.17 * s, 0.11 * s, TRUNK, 0.0, 7)
    for k in range(7): yy = 0.3 + k * h / 8.5; cube(S, [x + lean * h * 0.5 * (yy / h) ** 1.5, yy, z + 0.12 * s], (0.3 * s, 0.05, 0.05), jit(TRUNK, 0.1))
    for k in range(9):
        a = k * 2 * math.pi / 9 + 0.3; dx, dz = math.cos(a), math.sin(a)
        mid = top + np.array([dx * 0.9 * s, 0.35 * s, dz * 0.9 * s]); end = top + np.array([dx * 1.75 * s, -0.35 * s, dz * 1.75 * s])
        tube(S, list(top), list(mid), 0.05 * s, 0.045 * s, PALM if k % 2 else PALMD, 0.0, 5)
        tube(S, list(mid), list(end), 0.045 * s, 0.01 * s, PALM if k % 2 else PALMD, 0.0, 5)
        cube(S, list((mid + end) / 2), (1.15 * s, 0.03, 0.3 * s), PALM if k % 2 else PALMD, 0.0, R=ry(-a))
    ball(S, list(top - [0, 0.1, 0]), 0.14 * s, hexc('#b8782a'), 0.0)

def vigas(S, x0, y, z0, w, d, col=None, every=0.55, face='z'):
    """palm-log beam ends sticking out of a mud-brick wall"""
    col = LOG if col is None else col
    if face == 'z':
        for i in range(int(w / every)): x = x0 + 0.25 + i * every; tube(S, [x, y, z0 + d - 0.05], [x, y, z0 + d + 0.28], 0.07, 0.07, col, 0.0, 6)
    else:
        for i in range(int(d / every)): z = z0 + 0.25 + i * every; tube(S, [x0 + 0.05, y, z], [x0 - 0.28, y, z], 0.07, 0.07, col, 0.0, 6)

def mud(S, x0, y0, z0, w, h, d, col=None, bw=0.9, bh=0.5):
    col = ADOBE if col is None else col
    bx(S, x0, y0, z0, w, h, d, col)
    n = max(1, int(h / bh))
    for r in range(1, n):                                    # soft horizontal courses (rammed earth)
        yy = y0 + r * h / n; cube(S, [x0 + w / 2, yy, z0 + d + 0.01], (w * 0.99, 0.035, 0.03), col * 0.82, 0.0)
        cube(S, [x0 - 0.01, yy, z0 + d / 2], (0.03, 0.035, d * 0.99), col * 0.82, 0.0)
    for k in range(int(w / 1.1)): cube(S, [x0 + 0.5 + k * 1.1, y0 + h * (0.35 + 0.3 * ((k * 7) % 5) / 5), z0 + d + 0.015], (0.5, 0.35, 0.02), jit(col, 0.09), 0.0)

def tower_sq(S, cx, cz, w, h, col=None, y0=0.0, cap=True):
    col = ADOBE if col is None else col
    mud(S, cx - w / 2, y0, cz - w / 2, w, h, w, col, 0.8, 0.5)
    bx(S, cx - w / 2 - 0.08, y0 + h, cz - w / 2 - 0.08, w + 0.16, 0.18, w + 0.16, ADOBED)
    if cap:
        bx(S, cx - w / 2 + 0.1, y0 + h + 0.18, cz - w / 2 + 0.1, w - 0.2, 0.28, w - 0.2, col * 0.95); bx(S, cx - w / 4, y0 + h + 0.46, cz - w / 4, w / 2, 0.26, w / 2, col * 0.9)
    for sx in (-1, 1): slit(S, cx + sx * w * 0.2, y0 + h * 0.62, cz + w / 2 + 0.005, 0.1, 0.5)

# ====================================================================== ROME
def tc_roman():
    S = Scene(); pad(S, 0, 0, 9.4, 9.0)
    stone(S, -4.3, 0, -3.9, 8.6, 0.6, 7.8, TRAV, 0.8, 0.3); stairs(S, 0, 3.9, 3.8, 4, 0.15, 0.3, 0.0, TRAV)
    # two-storey brick-and-travertine basilica with round-arched arcades
    stone(S, -3.4, 0.6, -3.3, 6.8, 3.4, 6.2, BRK, 0.5, 0.25)
    for sx in (-1, 1): bx(S, sx * 3.4 - 0.25 - (0.0 if sx > 0 else 0), 0.6, 2.7, 0.5, 3.45, 0.5, TRAV)
    for i, x in enumerate(np.linspace(-2.5, 2.5, 5)):
        rarch(S, x, 0.62, 2.88, 0.9, 1.75, hexc('#1c1511'), TRAV, 0.08)
        rarch(S, x, 2.55, 2.88, 0.62, 1.1, hexc('#24190f'), TRAV, 0.06)
    for x in np.linspace(-3.0, 3.0, 6): bx(S, x - 0.09, 0.6, 2.88, 0.18, 3.4, 0.14, TRAV)        # pilasters between the arches
    bx(S, -3.6, 2.45, -3.5, 7.2, 0.16, 6.9, TRAVD)                                                 # string course
    bx(S, -3.65, 3.95, -3.55, 7.3, 0.3, 7.0, TRAVD); bx(S, -3.55, 4.25, -3.45, 7.1, 0.12, 6.8, TRAV)
    roof(S, 0, 4.37, -0.1, 7.0, 7.0, 0.95, SLATE, 0.25, 0.14, ridge='x', gable=BRK, rows=9)
    # clerestory with a gilded eagle
    bx(S, -1.5, 4.9, -1.6, 3.0, 1.3, 3.2, TRAV)
    for x in (-0.9, 0, 0.9): rarch(S, x, 5.05, 1.62, 0.5, 0.9, hexc('#1c1511'), TRAVD, 0.05)
    roof(S, 0, 6.2, 0, 3.0, 3.4, 0.6, SLATE, 0.2, 0.12, ridge='x', gable=TRAV, rows=5)
    cube(S, [0, 7.15, 0], (0.12, 0.5, 0.12), GOLD, 0.8); cube(S, [0, 7.45, 0], (1.0, 0.1, 0.14), GOLD, 0.8)
    for sx in (-1, 1): cube(S, [sx * 0.55, 7.55, 0], (0.4, 0.28, 0.12), GOLD, 0.8, R=rz(-sx * 0.5))
    ball(S, [0, 7.6, 0], 0.13, GOLD, 0.8)
    for x in (-3.0, -1.5, 1.5, 3.0): banner_wall(S, x, 2.9 if abs(x) < 2 else 3.2, 2.95, 'z', hexc('#a31f1f'), 0.45, 1.3)
    flag(S, [-4.1, 0, 3.8], 3.1, hexc('#a31f1f'), False); flag(S, [4.1, 0, 3.8], 3.1, hexc('#a31f1f'), False); barrel(S, 4.5, 0, 2.6)
    return S

# ====================================================================== CARTHAGE
def punic_col(S, x, z, h=3.6, y0=0.0):
    """tall slender proto-Aeolic column: shaft, ring and the two volutes"""
    V, F = cyl(0.2, 0.17, h, 12); S.add(V, F, SANDST * 1.05, 0.0, True, t=[x, y0, z])
    cube(S, [x, y0 + 0.08, z], (0.55, 0.16, 0.55), SANDD)
    V, F = cyl(0.23, 0.23, 0.1, 12); S.add(V, F, SANDD, 0.0, True, t=[x, y0 + h * 0.86, z])
    cube(S, [x, y0 + h + 0.06, z], (0.28, 0.2, 0.28), SANDD)
    for s in (-1, 1):
        V, F = cyl(0.17, 0.17, 0.1, 14); S.add(V, F, GOLD * 0.95, 0.5, True, R=rx(math.pi / 2), t=[x + s * 0.27, y0 + h + 0.26, z - 0.05])
    cube(S, [x, y0 + h + 0.2, z], (0.5, 0.14, 0.2), SANDST)
    cube(S, [x, y0 + h + 0.34, z], (0.7, 0.12, 0.45), SANDD)

def tanit(S, x, y, z, s=1.0):
    V, F = prism([(-0.4 * s, 0), (0.4 * s, 0), (0.0, 0.8 * s)], 0.05); S.add(V, F, GOLD, 0.8, False, t=[x, y, z])
    cube(S, [x, y + 0.84 * s, z + 0.02], (0.9 * s, 0.07 * s, 0.05), GOLD, 0.8)
    V, F = disc(0.15 * s, 0.05, 12); S.add(V, F, GOLD, 0.8, True, R=rx(math.pi / 2), t=[x, y + 1.0 * s, z + 0.02])

def tc_punic():
    S = Scene(); pad(S, 0, 0, 9.4, 9.0)
    stone(S, -4.4, 0, -4.0, 8.8, 0.5, 8.0, SANDST, 0.9, 0.3); stairs(S, 0, 4.0, 3.2, 3, 0.16, 0.3, 0.0, SANDST)
    stone(S, -3.6, 0.5, -3.4, 7.2, 3.7, 6.4, SANDST, 0.7, 0.35)
    bx(S, -3.85, 4.2, -3.65, 7.7, 0.22, 6.9, SANDD)                                                   # cavetto cornice
    bx(S, -3.95, 4.42, -3.75, 7.9, 0.1, 7.1, SANDST)
    stepped_parapet(S, -3.7, 4.5, -3.5, 7.4, 6.6, SANDST)
    # entrance portico: two proto-Aeolic columns and a lintel under the Tanit sign
    bx(S, -1.9, 0.5, 2.9, 3.8, 0.16, 1.2, SANDD)
    bx(S, -1.1, 0.66, 3.0, 2.2, 2.4, 0.18, hexc('#1c1511')); bx(S, -1.35, 3.0, 2.9, 2.7, 0.3, 0.4, SANDD)
    for x in (-1.55, 1.55): punic_col(S, x, 3.6, 3.15, 0.66)
    bx(S, -2.0, 4.0, 3.45, 4.0, 0.16, 0.34, SANDD)
    tanit(S, 0, 3.4, 3.12, 0.8)
    for x in (-3.0, 3.0): rwin(S, x, 1.6, 2.82, 0.5, 0.9)
    for x in (-3.0, 3.0): banner_wall(S, x, 2.6, 2.9, 'z', TYR, 0.5, 1.6)
    # upper storey / keep with a purple awning terrace
    stone(S, -2.0, 4.5, -2.0, 4.0, 2.3, 4.0, SANDST, 0.7, 0.35); bx(S, -2.2, 6.8, -2.2, 4.4, 0.2, 4.4, SANDD); stepped_parapet(S, -2.1, 7.0, -2.1, 4.2, 4.2, SANDST)
    for x in (-1.0, 0, 1.0): slit(S, x, 5.6, 2.0, 0.14, 0.7)
    for (px, pz) in ((-1.7, -1.7), (1.7, -1.7), (-1.7, 1.7), (1.7, 1.7)): tube(S, [px, 7.0, pz], [px, 8.3, pz], 0.06, 0.06, WOODD, 0.0, 6)
    bx(S, -1.9, 8.25, -1.9, 3.8, 0.07, 3.8, TYR)
    for x in np.linspace(-1.8, 1.8, 7): cube(S, [x, 8.32, 1.9], (0.3, 0.3, 0.03), TYRD if int((x + 2) * 2) % 2 else GOLD)
    V, F = lathe([(0.28, 0), (0.08, 0.5)], 10); S.add(V, F, GOLD, 0.8, True, t=[0, 8.3, 0])
    flag(S, [-4.2, 0.5, 3.8], 2.8, TYR, False); barrel(S, 4.5, 0.0, 3.4); crate(S, -4.6, 0.0, 3.9, 0.5)
    for (ax, az) in ((3.9, 3.9), (-3.9, 4.2)):                                                       # amphorae from the harbour
        V, F = lathe([(0.0, 0), (0.18, 0.12), (0.26, 0.4), (0.18, 0.7), (0.08, 0.85), (0.1, 1.0)], 10); S.add(V, F, hexc('#b8693a'), 0.0, True, t=[ax, 0.0, az])
    return S

def ca_punic():
    S = Scene(); S.k = 0.88; pad(S, 0, 0, 13, 13)
    for (x0, z0, w, d) in ((-6.0, -6.0, 12.0, 1.0), (-6.0, 5.0, 4.4, 1.0), (1.6, 5.0, 4.4, 1.0), (-6.0, -6.0, 1.0, 12.0), (5.0, -6.0, 1.0, 12.0)):
        stone(S, x0, 0, z0, w, 2.8, d, SANDST, 0.9, 0.4); bx(S, x0 - 0.05, 2.8, z0 - 0.05, w + 0.1, 0.16, d + 0.1, SANDD); stepped_parapet(S, x0, 2.96, z0, w, d, SANDST, 0.7)
    for sx in (-1, 1):
        for sz in (-1, 1):
            stone(S, sx * 5.6 - 1.0, 0, sz * 5.6 - 1.0, 2.0, 4.6, 2.0, SANDST, 0.8, 0.4); bx(S, sx * 5.6 - 1.15, 4.6, sz * 5.6 - 1.15, 2.3, 0.2, 2.3, SANDD); stepped_parapet(S, sx * 5.6 - 1.1, 4.8, sz * 5.6 - 1.1, 2.2, 2.2, SANDST, 0.6)
            cube(S, [sx * 5.6, 4.0, sz * 5.6 + (1.01 if sz > 0 else -1.01)], (0.12, 0.6, 0.05), DARK)
    for sx in (-1, 1): stone(S, sx * 1.9 - 0.7, 0, 4.8, 1.4, 4.0, 1.6, SANDST, 0.8, 0.4); bx(S, sx * 1.9 - 0.8, 4.0, 4.7, 1.6, 0.14, 1.8, SANDD)
    bx(S, -1.2, 2.6, 4.8, 2.4, 0.5, 1.6, SANDD); bx(S, -1.0, 0, 6.38, 2.0, 2.5, 0.12, hexc('#1a1410')); bx(S, -1.2, 2.5, 6.3, 2.4, 0.22, 0.3, SANDD)
    # the citadel: a purple-roofed temple-palace above the harbour
    stone(S, -2.8, 0, -2.8, 5.6, 4.4, 5.6, SANDST, 0.8, 0.4); bx(S, -3.0, 4.4, -3.0, 6.0, 0.25, 6.0, SANDD); stepped_parapet(S, -2.9, 4.65, -2.9, 5.8, 5.8, SANDST, 0.6)
    for x in (-1.6, -0.5, 0.5, 1.6): slit(S, x, 2.4, 2.8, 0.16, 0.9)
    for (px, pz) in ((-1.0, 1.4), (1.0, 1.4)): punic_col(S, px, pz, 2.4, 4.65)
    bx(S, -2.2, 6.95, -2.2, 4.4, 0.16, 4.4, TYR); tanit(S, 0, 3.0, 2.85, 0.7); flag(S, [0, 7.0, -0.6], 2.0, TYR, False)
    banner_wall(S, -1.0, 3.1, 6.45, 'z', TYR, 0.5, 1.0); banner_wall(S, 1.0, 3.1, 6.45, 'z', TYR, 0.5, 1.0)
    return S

def house_punic():
    S = Scene(); S.k = 1.12; pad(S, 0, 0, 3.6, 3.4)
    stone(S, -1.2, 0, -1.0, 2.4, 2.2, 2.0, SANDST, 0.6, 0.3); bx(S, -1.3, 2.2, -1.1, 2.6, 0.16, 2.2, SANDD)
    stepped_parapet(S, -1.2, 2.36, -1.0, 2.4, 2.0, SANDST, 0.6)
    bx(S, -0.85, 2.4, -0.7, 1.7, 0.9, 1.4, SANDST); bx(S, -0.95, 3.3, -0.8, 1.9, 0.1, 1.6, SANDD)        # little upper room
    bx(S, -0.35, 0.0, 1.0, 0.7, 1.35, 0.06, hexc('#2a1a10')); bx(S, -0.45, 1.35, 1.0, 0.9, 0.12, 0.1, TYR)
    rwin(S, -0.9, 1.3, 1.0, 0.3, 0.5); rwin(S, 0.9, 1.3, 1.0, 0.3, 0.5)
    bx(S, 0.6, 2.35, -0.2, 0.5, 0.03, 0.9, TYR)
    tube(S, [1.3, 0.0, 0.3], [1.3, 1.1, 0.3], 0.03, 0.03, WOODD, 0.0, 5)
    V, F = lathe([(0.0, 0), (0.18, 0.12), (0.26, 0.4), (0.18, 0.7), (0.08, 0.85), (0.1, 1.0)], 10); S.add(V, F, hexc('#b8693a'), 0.0, True, t=[1.5, 0.0, 1.2])
    return S

def temple_punic():
    S = Scene(); civ_misc._court(S)
    stone(S, -3.4, 0, -2.4, 6.8, 0.5, 4.8, SANDST, 0.8, 0.3); stairs(S, 0, 2.4, 2.6, 3, 0.16, 0.3, 0.0, SANDST)
    stone(S, -2.4, 0.5, -1.9, 4.8, 2.8, 3.8, SANDST, 0.7, 0.35)
    bx(S, -2.65, 3.3, -2.15, 5.3, 0.22, 4.3, SANDD); bx(S, -2.75, 3.52, -2.25, 5.5, 0.1, 4.5, SANDST); stepped_parapet(S, -2.5, 3.6, -2.1, 5.0, 4.0, SANDST, 0.6)
    bx(S, -0.6, 0.5, 1.9, 1.2, 2.0, 0.12, hexc('#1a1410')); tanit(S, 0, 2.7, 2.0, 0.55)
    for x in (-1.5, 1.5): punic_col(S, x, 2.4, 2.8, 0.5)
    bx(S, -2.0, 3.3, 2.2, 4.0, 0.14, 0.4, SANDD)
    for s in (-1, 1):                                                                              # the two sacred stelae
        cube(S, [s * 3.8, 0.9, 1.4], (0.5, 1.8, 0.4), SANDST * 0.96); V, F = prism([(-0.25, 0), (0.25, 0), (0.0, 0.35)], 0.4); S.add(V, F, SANDD, 0.0, False, t=[s * 3.8, 1.8, 1.2])
    V, F = dome(0.45, 12, 6, 0.45); S.add(V, F, GOLD, 0.8, True, t=[0, 3.7, 0]); V, F = prism([(-0.4, 0), (0.4, 0), (0, 0.0)], 0.01)
    flag(S, [3.6, 0.5, -1.8], 2.4, TYR, False)
    return S

# ====================================================================== NUMIDIA
def tc_numid():
    S = Scene(); pad(S, 0, 0, 9.4, 9.0, hexc('#c9a870'))
    mud(S, -3.9, 0, -3.4, 7.8, 3.3, 6.8, ADOBE)
    bx(S, -4.0, 3.3, -3.5, 8.0, 0.2, 7.0, ADOBED); vigas(S, -3.9, 3.0, -3.4, 7.8, 6.8, LOG, 0.5, 'z'); vigas(S, -3.9, 3.0, -3.4, 7.8, 6.8, LOG, 0.5, 'x')
    for sx in (-1, 1):
        for sz in (-1, 1): tower_sq(S, sx * 3.7, sz * 3.1, 1.7, 4.6 if sz > 0 else 4.2, ADOBEL, 0.0)
    # recessed gateway with a log lintel
    bx(S, -1.1, 0, 3.4, 2.2, 3.7, 0.3, ADOBED); bx(S, -0.8, 0, 3.7, 1.6, 2.5, 0.08, hexc('#1c1208')); bx(S, -1.0, 2.5, 3.65, 2.0, 0.22, 0.2, LOG)
    for k in range(7): tube(S, [-0.9 + k * 0.3, 2.62, 3.7], [-0.9 + k * 0.3, 2.62, 3.95], 0.06, 0.06, LOG, 0.0, 6)
    for x in (-2.1, 2.1): rwin(S, x, 1.5, 3.42, 0.4, 0.8, hexc('#1c1208'))
    # upper terrace palace
    mud(S, -2.3, 3.5, -2.0, 4.6, 1.9, 4.2, ADOBEL); bx(S, -2.4, 5.4, -2.1, 4.8, 0.18, 4.4, ADOBED); vigas(S, -2.3, 5.2, -2.0, 4.6, 4.2, LOG, 0.5, 'z')
    for x in (-1.3, 0, 1.3): rwin(S, x, 4.2, 2.2, 0.36, 0.7, hexc('#1c1208'))
    stepped = [(2.4, 0.5), (1.7, 0.5), (1.0, 0.5)]
    y = 5.58
    for (w, h) in stepped: bx(S, -w, y, -w, w * 2, h, w * 2, ADOBEL * (1 - 0.03 * (y - 5.5))); y += h                       # stepped ziggurat roof
    # palm-log shade pergola with straw and a gold finial
    for (px, pz) in ((-1.9, -1.9), (1.9, -1.9), (-1.9, 1.9), (1.9, 1.9)): tube(S, [px, 5.58, pz], [px, 7.2, pz], 0.06, 0.06, LOG, 0.0, 6)
    for k in range(9): tube(S, [-2.0, 7.22, -1.9 + k * 0.48], [2.0, 7.22, -1.9 + k * 0.48], 0.045, 0.045, hexc('#b89a50'), 0.0, 5)
    V, F = lathe([(0.3, 0), (0.08, 0.6)], 10); S.add(V, F, GOLD, 0.8, True, t=[0, 7.28, 0]); flag(S, [0, 7.3, 0], 1.5, hexc('#2a7a3a'), False)
    palm(S, -4.5, 3.9, 3.4, 0.2, 0.9); palm(S, 4.6, 4.1, 3.0, -0.18, 0.85)
    banner_wall(S, -1.5, 2.1, 3.72, 'z', hexc('#2a7a3a'), 0.5, 1.3); banner_wall(S, 1.5, 2.1, 3.72, 'z', hexc('#2a7a3a'), 0.5, 1.3)
    barrel(S, 4.1, 0, 3.6); crate(S, -4.2, 0, 3.7, 0.5)
    return S

def ca_numid():
    S = Scene(); S.k = 0.88; pad(S, 0, 0, 13, 13, hexc('#c9a870'))
    for (x0, z0, w, d) in ((-6.0, -6.0, 12.0, 1.0), (-6.0, 5.0, 4.4, 1.0), (1.6, 5.0, 4.4, 1.0), (-6.0, -6.0, 1.0, 12.0), (5.0, -6.0, 1.0, 12.0)):
        mud(S, x0, 0, z0, w, 2.8, d, ADOBE, 0.9, 0.5); bx(S, x0 - 0.05, 2.8, z0 - 0.05, w + 0.1, 0.16, d + 0.1, ADOBED)
        for i in range(int(w / 0.8)): cube(S, [x0 + 0.4 + i * 0.8, 3.15, z0 + d - 0.1], (0.45, 0.45, 0.2), ADOBEL) if d < 1.5 else None
    for sx in (-1, 1):
        for sz in (-1, 1): tower_sq(S, sx * 5.6, sz * 5.6, 2.2, 5.0, ADOBEL)
    for sx in (-1, 1): mud(S, sx * 1.9 - 0.7, 0, 4.8, 1.4, 4.0, 1.6, ADOBEL, 0.8, 0.5); bx(S, sx * 1.9 - 0.8, 4.0, 4.7, 1.6, 0.14, 1.8, ADOBED)
    bx(S, -1.2, 2.6, 4.8, 2.4, 0.5, 1.6, ADOBED); bx(S, -0.9, 0, 6.38, 1.8, 2.4, 0.12, hexc('#1c1208')); bx(S, -1.1, 2.4, 6.34, 2.2, 0.22, 0.25, LOG)
    mud(S, -2.5, 0, -2.5, 5.0, 4.4, 5.0, ADOBEL, 0.8, 0.5); bx(S, -2.65, 4.4, -2.65, 5.3, 0.2, 5.3, ADOBED); vigas(S, -2.5, 4.1, -2.5, 5.0, 5.0, LOG, 0.5, 'z')
    for x in (-1.5, 0, 1.5): rwin(S, x, 2.2, 2.5, 0.4, 0.8, hexc('#1c1208'))
    mud(S, -1.4, 4.6, -1.4, 2.8, 1.8, 2.8, ADOBE); pyramid(S, 0, 6.4, 0, 2.8, 2.8, 1.7, ADOBED, 0.15); ball(S, [0, 8.15, 0], 0.16, GOLD, 0.8)
    banner_wall(S, -0.9, 3.0, 6.43, 'z', hexc('#2a7a3a'), 0.5, 1.0); banner_wall(S, 0.9, 3.0, 6.43, 'z', hexc('#2a7a3a'), 0.5, 1.0); flag(S, [0, 8.2, 0], 1.5, hexc('#2a7a3a'), False)
    palm(S, -6.8, 6.6, 3.2, 0.2, 0.8)
    return S

def house_numid():
    """mapalia: the long upturned-boat huts of the Numidian herdsmen"""
    S = Scene(); S.k = 1.2; pad(S, 0, 0, 3.8, 3.4, hexc('#c9a870'))
    V, F = dome(1.0, 18, 8, 1.4); S.add(V, F, hexc('#b89a50'), 0.0, True, t=[0, 0.5, 0], S=(1.75, 1.0, 1.0))
    bx(S, -1.7, 0, -0.95, 3.4, 0.55, 1.9, ADOBE); cube(S, [0, 0.55, 0], (3.6, 0.1, 2.1), ADOBED)
    for k in range(8): x = -1.55 + k * 0.44; tube(S, [x, 0.6, -0.98], [x, 0.6, 0.98], 0.025, 0.025, hexc('#8a6a30'), 0.0, 5)
    bx(S, -0.3, 0, 0.93, 0.6, 1.0, 0.07, hexc('#1c1208')); bx(S, -0.4, 1.0, 0.9, 0.8, 0.1, 0.12, LOG)
    for sx in (-1, 1): tube(S, [sx * 1.7, 1.0, 0.0], [sx * 2.1, 1.5, 0.0], 0.03, 0.02, LOG, 0.0, 5)
    palm(S, 2.0, 1.2, 2.4, 0.15, 0.55)
    V, F = lathe([(0.0, 0), (0.18, 0.12), (0.26, 0.4), (0.18, 0.7), (0.08, 0.85), (0.1, 1.0)], 10); S.add(V, F, hexc('#a8683a'), 0.0, True, t=[-1.3, 0.0, 1.35])
    return S

def mausoleum():
    """after the royal mausoleum of Dougga: stepped podium, a tier of columns, and a pyramid crown"""
    S = Scene(); civ_misc._court(S)
    for k, (w, h) in enumerate(((5.0, 0.35), (4.5, 0.35), (4.0, 0.35))): stone(S, -w / 2, k * 0.35, -w / 2 + 0.0, w, h, w, SANDST, 0.8, 0.3)
    stairs(S, 0, 2.3, 1.8, 3, 0.35, 0.3, 0.0, SANDST)
    stone(S, -1.6, 1.05, -1.6, 3.2, 1.6, 3.2, SANDST, 0.6, 0.3)
    for x in (-1.0, 1.0): cube(S, [x, 1.9, 1.62], (0.35, 0.9, 0.05), hexc('#a8895a')); cube(S, [x, 2.4, 1.64], (0.45, 0.1, 0.06), SANDD)
    bx(S, -0.4, 1.05, 1.6, 0.8, 1.2, 0.06, hexc('#1a1410')); bx(S, -0.55, 2.25, 1.58, 1.1, 0.14, 0.12, SANDD)
    bx(S, -1.75, 2.65, -1.75, 3.5, 0.16, 3.5, SANDD)
    for x in (-1.3, -0.45, 0.45, 1.3):
        for z in (-1.3, 1.3): column(S, x, 2.8, z, 1.7, 0.14, SANDST)
    for z in (-0.45, 0.45):
        for x in (-1.3, 1.3): column(S, x, 2.8, z, 1.7, 0.14, SANDST)
    bx(S, -1.1, 2.8, -1.1, 2.2, 1.7, 2.2, SANDD * 0.9)
    bx(S, -1.7, 4.6, -1.7, 3.4, 0.22, 3.4, SANDD); bx(S, -1.5, 4.82, -1.5, 3.0, 0.2, 3.0, SANDST)
    pyramid(S, 0, 5.02, 0, 2.6, 2.6, 1.6, SANDST, 0.0); cube(S, [0, 6.7, 0], (0.5, 0.5, 0.5), SANDD); ball(S, [0, 7.1, 0], 0.16, GOLD, 0.8)
    for s in (-1, 1): palm(S, s * 3.6, 1.8, 2.8, s * 0.2, 0.7)
    flag(S, [3.2, 0.0, -2.0], 2.6, hexc('#2a7a3a'), False)
    return S

# ---------------------------------------------------------------- hook everything into the bake pipeline
def install():
    civ_tc.FAMILIES['romans'] = ('roman basilica', tc_roman, lambda: civ_tc.ca_classic('roman'))
    civ_tc.FAMILIES['carthaginians'] = ('punic ashlar', tc_punic, ca_punic)
    civ_tc.FAMILIES['numidians'] = ('numidian kasbah', tc_numid, ca_numid)
    civ_misc.HOUSE['carthaginians'] = house_punic; civ_misc.HOUSE['numidians'] = house_numid
    civ_misc.MONA['carthaginians'] = temple_punic; civ_misc.MONA['numidians'] = mausoleum
