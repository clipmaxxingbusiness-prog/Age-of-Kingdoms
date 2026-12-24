import sys, math; sys.path.insert(0, '/home/claude/work/prev3d')
import numpy as np
from r3d import *
from rig import xf
RNG = np.random.RandomState(7)
STONE = hexc('#a39d90'); STONED = hexc('#7d786d'); PLASTER = hexc('#eadfc6'); TIMBER = hexc('#5a3b22'); SLATE = hexc('#4a5c78'); SLATE2 = hexc('#3b4a63'); BLUE = hexc('#2c5ca6'); CREAM = hexc('#efe8d4')
THATCH = hexc('#c2a35a'); WOODL = hexc('#8a5f33'); WOODD = hexc('#5f4023'); IRON = hexc('#6f777f'); GOLD = hexc('#d6b04a'); HAY = hexc('#d8bb62'); DIRT = hexc('#8d7a58'); DARK = hexc('#1b1410'); RED = hexc('#a83a2e'); GRASSD = hexc('#6a8a3e')

def bx(S, x0, y0, z0, w, h, d, col, spec=0.0): cube(S, [x0 + w / 2, y0 + h / 2, z0 + d / 2], (w, h, d), col, spec)
def jit(c, a=0.10): return np.clip(np.asarray(c) * (1 - a + 2 * a * RNG.rand()), 0, 1)
PAD = False
def pad(S, cx, cz, w, d, col=DIRT):
    if PAD: bx(S, cx - w / 2, -0.06, cz - d / 2, w, 0.06, d, col)

def stone(S, x0, y0, z0, w, h, d, col=STONE, bw=0.5, bh=0.3):
    bx(S, x0, y0, z0, w, h, d, col * 0.86)
    nr = max(1, int(round(h / bh))); rh = h / nr
    for r in range(nr):
        off = (r % 2) * bw / 2; nx = int(math.ceil(w / bw)) + 1
        for i in range(nx):
            xa = x0 - off + i * bw; xb = min(x0 + w, xa + bw); xa = max(x0, xa)
            if xb - xa > 0.05: cube(S, [(xa + xb) / 2, y0 + (r + 0.5) * rh, z0 + d + 0.008], ((xb - xa) * 0.95, rh * 0.9, 0.03), jit(col), 0.0)
        nz = int(math.ceil(d / bw)) + 1
        for i in range(nz):
            za = z0 - off + i * bw; zb = min(z0 + d, za + bw); za = max(z0, za)
            if zb - za > 0.05: cube(S, [x0 - 0.008, y0 + (r + 0.5) * rh, (za + zb) / 2], (0.03, rh * 0.9, (zb - za) * 0.95), jit(col), 0.0)
def timber(S, x0, y0, z0, w, h, d, plaster=PLASTER, beam=TIMBER, step=1.1, brace=True):
    bx(S, x0, y0, z0, w, h, d, plaster)
    t = 0.045; bt = 0.11
    for zf, face in ((z0 + d + t / 2, 'z'), (x0 - t / 2, 'x')):
        L = w if face == 'z' else d; n = max(1, int(round(L / step)))
        for rail in (0.0, h / 2 if h > 1.6 else None, h - bt):
            if rail is None: continue
            if face == 'z': cube(S, [x0 + w / 2, y0 + rail + bt / 2, zf], (w + 0.06, bt, t), beam)
            else: cube(S, [zf, y0 + rail + bt / 2, z0 + d / 2], (t, bt, d + 0.06), beam)
        for i in range(n + 1):
            p = i * L / n
            if face == 'z': cube(S, [x0 + p, y0 + h / 2, zf], (bt, h, t), beam)
            else: cube(S, [zf, y0 + h / 2, z0 + p], (t, h, bt), beam)
        if brace:
            for i in range(n):
                p = (i + 0.5) * L / n; sgn = 1 if i % 2 == 0 else -1; ln = math.hypot(L / n * 0.8, h * 0.7); ang = math.atan2(h * 0.7, L / n * 0.8)
                if face == 'z': cube(S, [x0 + p, y0 + h * 0.5, zf], (ln, 0.07, t), beam, R=rz(sgn * ang))
                else: cube(S, [zf, y0 + h * 0.5, z0 + p], (t, 0.07, ln), beam, R=rx(-sgn * ang))
def arch_poly(w, h):
    return [(-w / 2, 0), (w / 2, 0), (w / 2, 0.58 * h), (0.36 * w, 0.8 * h), (0.13 * w, 0.95 * h), (0, h), (-0.13 * w, 0.95 * h), (-0.36 * w, 0.8 * h), (-w / 2, 0.58 * h)]
def arch(S, x, y0, z, w, h, col=DARK, face='z', frame=STONE, th=0.06):
    """pointed-arch opening on the +z face (face='z') or the -x face (face='x'); (x,z) = surface point"""
    if face == 'z':
        if frame is not None: V, F = prism(arch_poly(w * 1.3, h * 1.12), th); S.add(V, F, frame, 0.0, False, t=[x, y0 - 0.02, z + 0.012])
        V, F = prism(arch_poly(w, h), th); S.add(V, F, col, 0.0, False, t=[x, y0, z + 0.03])
    else:
        R = ry(-math.pi / 2)
        if frame is not None: V, F = prism(arch_poly(w * 1.3, h * 1.12), th); S.add(V, F, frame, 0.0, False, R=R, t=[x - 0.012, y0 - 0.02, z])
        V, F = prism(arch_poly(w, h), th); S.add(V, F, col, 0.0, False, R=R, t=[x - 0.03, y0, z])
def door(S, x, y0, z, w, h, face='z', col=WOODD, frame=STONE):
    arch(S, x, y0, z, w, h, col, face, frame)
    if face == 'z':
        cube(S, [x, y0 + h * 0.45, z + 0.07], (0.04, h * 0.9, 0.02), IRON, 0.5); ball(S, [x + w * 0.3, y0 + h * 0.42, z + 0.08], 0.03, GOLD, 0.8)
        for q in (0.25, 0.6): cube(S, [x, y0 + h * q, z + 0.07], (w * 0.95, 0.04, 0.02), IRON, 0.5)
    else:
        cube(S, [x - 0.07, y0 + h * 0.45, z], (0.02, h * 0.9, 0.04), IRON, 0.5); ball(S, [x - 0.08, y0 + h * 0.42, z + w * 0.3], 0.03, GOLD, 0.8)
        for q in (0.25, 0.6): cube(S, [x - 0.07, y0 + h * q, z], (0.02, 0.04, w * 0.95), IRON, 0.5)
def win(S, x, y0, z, w, h, face='z', shutters=True):
    arch(S, x, y0, z, w, h, hexc('#2a3340'), face, STONE, 0.05)
    if face == 'z':
        cube(S, [x, y0 + h * 0.5, z + 0.05], (0.03, h * 0.85, 0.015), WOODD); cube(S, [x, y0 + h * 0.45, z + 0.05], (w * 0.9, 0.03, 0.015), WOODD)
        if shutters:
            for s in (1, -1): cube(S, [x + s * (w * 0.72), y0 + h * 0.4, z + 0.04], (w * 0.38, h * 0.8, 0.03), BLUE)
    else:
        cube(S, [x - 0.05, y0 + h * 0.5, z], (0.015, h * 0.85, 0.03), WOODD); cube(S, [x - 0.05, y0 + h * 0.45, z], (0.015, 0.03, w * 0.9), WOODD)
        if shutters:
            for s in (1, -1): cube(S, [x - 0.04, y0 + h * 0.4, z + s * (w * 0.72)], (0.03, h * 0.8, w * 0.38), BLUE)
def roof(S, cx, y0, cz, span, length, rh, col=SLATE, ov=0.3, thick=0.13, ridge='z', gable=PLASTER, gcol2=None, rows=7):
    m = len(S.tri); a_ = []
    for sg in (1, -1):
        u = np.array([sg * span / 2, -rh]); u /= np.linalg.norm(u); E = np.array([sg * span / 2, 0]) + u * ov; R0 = np.array([0, rh]); L = np.linalg.norm(E - R0); ang = math.atan2(E[1] - R0[1], E[0] - R0[0])
        nrm = np.array([-(E[1] - R0[1]), E[0] - R0[0]]); nrm /= np.linalg.norm(nrm); nrm *= (1 if nrm[1] > 0 else -1)
        c = (E + R0) / 2 + nrm * thick / 2
        V, F = box(L, thick, length + 2 * ov); S.add(V, F, col, 0.1, False, R=rz(ang), t=[c[0], c[1], 0])
        for k in range(rows):
            p = R0 + (E - R0) * (k + 0.5) / rows + nrm * (thick + 0.012)
            V, F = box(L / rows * 0.18, 0.03, length + 2 * ov - 0.04); S.add(V, F, SLATE2 if col is SLATE else col * 0.78, 0.0, False, R=rz(ang), t=[p[0], p[1], 0])
    cube(S, [0, rh + thick * 0.7, 0], (0.2, 0.12, length + 2 * ov + 0.04), col * 0.7, 0.0)
    if gable is not None:
        for zs in (1, -1):
            V, F = prism([(-span / 2, 0), (span / 2, 0), (0, rh)], 0.12); S.add(V, F, gable, 0.0, False, t=[0, 0, zs * (length / 2 - 0.03)])
    xf(S, m, ry(0.0 if ridge == 'z' else math.pi / 2), (0, 0, 0), t=(cx, y0, cz))
def pyramid(S, cx, y0, cz, w, d, h, col=SLATE, ov=0.25):
    V, F = lathe([((w / 2 + ov) * math.sqrt(2), 0), (1e-7, h)], 4); S.add(V, F, col, 0.1, False, R=ry(math.pi / 4), t=[cx, y0, cz], S=(1, 1, (d + 2 * ov) / (w + 2 * ov)))
def spire(S, cx, y0, cz, r, h, col=SLATE, seg=8, ov=0.12):
    V, F = lathe([(r + ov, 0), (r * 0.9, h * 0.03), (1e-7, h)], seg); S.add(V, F, col, 0.1, False, t=[cx, y0, cz])
def round_tower(S, cx, cz, r, h, col=STONE, y0=0.0, roofh=None, roofc=SLATE, crenel=False, seg=20, flagc=None):
    V, F = cyl(r * 1.08, r, h, seg); S.add(V, F, col * 0.9, 0.0, True, t=[cx, y0, cz])
    nb = int(h / 0.45)
    for k in range(1, nb): V, F = cyl(r * (1.08 - 0.08 * k / nb) + 0.015, r * (1.08 - 0.08 * k / nb) + 0.015, 0.045, seg, False); S.add(V, F, jit(col, 0.12) * 0.8, 0.0, True, t=[cx, y0 + k * h / nb, cz])
    for k in range(5): 
        a = -0.9 + k * 0.45
        for j in range(nb // 2 + 1):
            ang = a + (j % 2) * 0.22; yy = y0 + 0.2 + j * 0.9
            if yy < y0 + h - 0.4: cube(S, [cx + r * 1.02 * math.cos(ang + 2.2), yy + 0.3, cz + r * 1.02 * math.sin(ang + 2.2)], (0.04, 0.3, 0.04), DARK) if False else None
    for yy in (0.35 * h, 0.7 * h):                                              # arrow slits facing the camera
        vx, vz = -0.6, 0.8; cube(S, [cx + vx * r * 1.0, y0 + yy, cz + vz * r * 1.0], (0.06, 0.38, 0.06), DARK, R=ry(math.atan2(vx, vz)))
    if crenel:
        n = 10
        for k in range(n):
            ang = 2 * math.pi * k / n; V, F = box(r * 0.5, 0.35, 0.22); S.add(V, F, col, 0.0, False, R=ry(-ang + math.pi / 2), t=[cx + (r * 1.04) * math.cos(ang), y0 + h + 0.17, cz + (r * 1.04) * math.sin(ang)])
        V, F = cyl(r * 1.12, r * 1.12, 0.1, seg); S.add(V, F, col * 0.75, 0.0, True, t=[cx, y0 + h - 0.05, cz])
    if roofh:
        V, F = lathe([(r * 1.3, 0), (r * 1.22, 0.05), (1e-7, roofh)], seg); S.add(V, F, roofc, 0.1, False, t=[cx, y0 + h, cz])
        ball(S, [cx, y0 + h + roofh, cz], 0.07, GOLD, 0.8)
        if flagc is not None: tube(S, [cx, y0 + h + roofh, cz], [cx, y0 + h + roofh + 1.0, cz], 0.025, 0.02, WOODD, 0.0, 6); cube(S, [cx, y0 + h + roofh + 0.82, cz + 0.28], (0.02, 0.32, 0.56), flagc)
def merlons(S, x0, y0, z0, w, d, col=STONE, n=None, every=0.8):
    for zf in (z0 + d - 0.12, z0 + 0.12):
        for i in range(int(w / every)): cube(S, [x0 + 0.3 + i * every, y0 + 0.25, zf], (0.5, 0.5, 0.24), jit(col), 0.0)
    for xf_ in (x0 + 0.12, x0 + w - 0.12):
        for i in range(int(d / every)): cube(S, [xf_, y0 + 0.25, z0 + 0.3 + i * every], (0.24, 0.5, 0.5), jit(col), 0.0)
def flag(S, base, h, col=BLUE, cross=True):
    base = np.asarray(base, float); tube(S, base, base + [0, h, 0], 0.03, 0.025, WOODD, 0.0, 6); ball(S, base + [0, h, 0], 0.05, GOLD, 0.8)
    cube(S, base + [0.3, h - 0.4, 0.0], (0.6, 0.7, 0.025), col)          # 0.4.10: the cloth faces the camera (buildings now stand straight)
    if cross: cube(S, base + [0.3, h - 0.4, 0.02], (0.08, 0.5, 0.02), CREAM); cube(S, base + [0.3, h - 0.28, 0.02], (0.36, 0.08, 0.02), CREAM)
def barrel(S, x, y, z, s=1.0):
    V, F = cyl(0.2 * s, 0.24 * s, 0.22 * s, 10); S.add(V, F, hexc('#7a5230'), 0.0, True, t=[x, y, z]); V, F = cyl(0.24 * s, 0.2 * s, 0.22 * s, 10); S.add(V, F, hexc('#7a5230'), 0.0, True, t=[x, y + 0.22 * s, z])
    for q in (0.05, 0.4): V, F = cyl(0.235 * s, 0.235 * s, 0.03 * s, 10, False); S.add(V, F, IRON, 0.5, True, t=[x, y + q * s, z])
def crate(S, x, y, z, s=0.5): cube(S, [x, y + s / 2, z], (s, s, s), hexc('#9a7345')); cube(S, [x, y + s / 2, z + s / 2 + 0.01], (s * 0.9, 0.05, 0.02), WOODD); cube(S, [x, y + s * 0.5, z + s / 2 + 0.01], (0.05, s * 0.9, 0.02), WOODD)
def haybale(S, x, y, z, w=0.7): V, F = cyl(0.28, 0.28, w, 10); S.add(V, F, HAY, 0.0, True, R=rz(math.pi / 2), t=[x - w / 2, y + 0.28, z]); tube(S, [x - w / 2 + 0.05, y + 0.28, z], [x + w / 2 - 0.05, y + 0.28, z], 0.29, 0.29, hexc('#b89a40'), 0.0, 10) if False else None
def fence(S, x0, z0, x1, z1, h=0.5, step=0.6, col=WOODL):
    L = math.hypot(x1 - x0, z1 - z0); n = max(1, int(L / step))
    for i in range(n + 1): p = i / n; cube(S, [x0 + (x1 - x0) * p, h / 2, z0 + (z1 - z0) * p], (0.07, h, 0.07), col)
    for hh in (h * 0.4, h * 0.8): tube(S, [x0, hh, z0], [x1, hh, z1], 0.025, 0.025, col, 0.0, 5)
def banner_wall(S, x, y, z, face='z', col=BLUE, w=0.5, h=1.0):
    if face == 'z': cube(S, [x, y, z + 0.05], (w, h, 0.03), col); cube(S, [x, y, z + 0.07], (0.07, h * 0.7, 0.01), CREAM); cube(S, [x, y + 0.1, z + 0.07], (w * 0.6, 0.07, 0.01), CREAM)
    else: cube(S, [x - 0.05, y, z], (0.03, h, w), col); cube(S, [x - 0.07, y, z], (0.01, h * 0.7, 0.07), CREAM); cube(S, [x - 0.07, y + 0.1, z], (0.01, 0.07, w * 0.6), CREAM)
def shield_on_wall(S, x, y, z, face='z', col=BLUE):
    R = None if face == 'z' else ry(-math.pi / 2)
    V, F = disc(0.2, 0.04, 14); S.add(V, F, col, 0.1, True, R=rx(math.pi / 2) if face == 'z' else rx(math.pi / 2) @ ry(0) , t=[x, y, z + 0.05] if face == 'z' else [x - 0.05, y, z]) if face == 'z' else None
    if face == 'z': ball(S, [x, y, z + 0.08], 0.05, GOLD, 0.8)
