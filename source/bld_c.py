from bld_a import *
import bld_b
def post_pt(S, x, z, h, r, col):
    tube(S, [x, 0, z], [x, h, z], r, r, col, 0.0, 7)
    V, F = lathe([(r * 1.02, 0), (r * 0.7, h * 0.07), (1e-7, h * 0.22)], 7); S.add(V, F, col * 1.12, 0.0, False, t=[x, h, z])
def wall(L=3.0, stn=False):
    S = Scene()
    if not stn:
        n = max(3, int(round(L / 0.34))); xs = np.linspace(-L / 2 + 0.17, L / 2 - 0.17, n)
        for i, x in enumerate(xs):
            h = 2.05 + 0.22 * ((i * 7) % 3) / 2; post_pt(S, x, 0.0 + 0.04 * ((i * 5) % 3 - 1), h, 0.17, jit(hexc('#8a5a2e'), 0.12))
        for y in (0.55, 1.35): cube(S, [0, y, 0.2], (L, 0.12, 0.1), hexc('#4a2e16'), 0.0)
        for y in (0.55, 1.35):
            for x in xs[::3]: cube(S, [x, y, 0.255], (0.09, 0.16, 0.03), IRON, 0.5)
        cube(S, [0, 1.62, 0.0], (L, 0.1, 0.4), BLUE, 0.0)                               # team-colour band
        pass
    else:
        stone(S, -L / 2, 0, -0.45, L, 2.2, 0.9, STONE, 0.5, 0.3)
        cube(S, [0, 2.2, 0.0], (L + 0.04, 0.14, 1.02), STONED, 0.0)
        for zf in (0.38, -0.38):
            for i in range(int(L / 0.7)): cube(S, [-L / 2 + 0.35 + i * 0.7, 2.55, zf], (0.45, 0.5, 0.2), jit(STONE), 0.0)
        cube(S, [0, 1.75, 0.46], (L * 0.8, 0.22, 0.03), BLUE, 0.0)
    return S
def pgate(stn=False, open_=False, span=4.6):
    S = Scene(); tx = span / 2 - 0.55; pad(S, 0, 0, span + 0.4, 2.0)
    for sx in (-1, 1):
        x = sx * tx
        if stn:
            round_tower(S, x, 0.0, 0.8, 3.7, STONE, 0.0, 1.3, SLATE, True, 16, BLUE if sx > 0 else None)
        else:
            for dx, dz in ((-.28, -.28), (.28, -.28), (-.28, .28), (.28, .28)): tube(S, [x + dx, 0, dz], [x + dx, 3.6, dz], 0.16, 0.14, jit(hexc('#7a4e28'), 0.1), 0.0, 7)
            for y in (0.9, 1.9, 2.9): cube(S, [x, y, 0.0], (0.74, 0.1, 0.74), hexc('#4a2e16'), 0.0)
            cube(S, [x, 3.7, 0], (1.1, 0.14, 1.1), hexc('#5a3b22'), 0.0); pyramid(S, x, 3.78, 0, 0.9, 0.9, 0.95, hexc('#8a6a3a'), 0.25)
    gw = 2 * tx - 1.0
    if stn:
        stone(S, -tx, 2.5, -0.45, 2 * tx, 0.9, 0.9, STONE, 0.5, 0.3); merlons(S, -tx, 3.4, -0.45, 2 * tx, 0.9)
        cube(S, [0, 2.6, 0.47], (gw * 0.5, 0.5, 0.04), BLUE, 0.0)
    else:
        cube(S, [0, 3.0, 0], (2 * tx + 0.4, 0.34, 0.5), hexc('#6b4226'), 0.0); cube(S, [0, 3.02, 0.27], (1.1, 0.5, 0.05), BLUE, 0.0)
    dc = hexc('#5f5a52') if stn else hexc('#7c4d2b')
    if not open_:
        n = max(6, int(gw / 0.3))
        for k in range(n): cube(S, [-gw / 2 + (k + 0.5) * gw / n, 1.25, 0.05], (gw / n - 0.02, 2.5, 0.14), jit(dc, 0.1), 0.0)
        for y in (0.6, 1.5, 2.2): cube(S, [0, y, 0.16], (gw, 0.11, 0.05), IRON, 0.5)
        cube(S, [0, 1.25, 0.17], (0.05, 2.5, 0.05), DARK, 0.0)
    else:
        cube(S, [0, 1.25, -0.3], (gw, 2.5, 0.05), hexc('#14100c'), 0.0)
        for sx in (-1, 1): cube(S, [sx * (gw / 2 - 0.05), 1.25, 0.1], (0.12, 2.5, 0.5), dc, 0.0)
    return S
def tavern():
    S = Scene(); pad(S, 0.0, 0.2, 6.6, 5.4)
    stone(S, -2.3, 0, -1.4, 4.6, 0.55, 2.8, STONE, 0.45, 0.2)
    timber(S, -2.3, 0.55, -1.4, 4.6, 1.5, 2.8, PLASTER, TIMBER, 1.1, True)
    timber(S, -2.45, 2.05, -1.55, 4.9, 1.2, 3.1, hexc('#e3d6b8'), TIMBER, 1.0, True)
    roof(S, 0, 3.25, 0, 3.7, 5.0, 1.55, THATCH, 0.38, 0.2, ridge='x', gable=hexc('#e3d6b8'), rows=9)
    # cross wing at the back right
    timber(S, 0.5, 0.55, -3.1, 1.9, 1.5, 1.8, PLASTER, TIMBER, 1.1, True); stone(S, 0.5, 0, -3.1, 1.9, 0.55, 1.8, STONE, 0.45, 0.2)
    roof(S, 1.45, 2.05, -2.2, 2.4, 2.3, 1.1, THATCH, 0.3, 0.18, ridge='z', gable=PLASTER, rows=7)
    door(S, -0.6, 0.55, 1.4, 0.85, 1.35); arch(S, -0.6, 1.95, 1.43, 0.9, 0.1, DARK, 'z', None, 0.05) if False else None
    for x in (-1.7, 0.6, 1.7): win(S, x, 0.95, 1.4, 0.5, 0.6, 'z', True)
    for x in (-1.6, -0.3, 1.0, 1.9): win(S, x, 2.4, 1.55, 0.45, 0.6, 'z', True)
    for z in (-0.6, 0.5): win(S, -2.45, 2.4, z, 0.5, 0.6, 'x', True)
    bx(S, -2.15, 3.0, -1.2, 0.6, 2.3, 0.6, STONE); bx(S, -2.2, 5.25, -1.25, 0.7, 0.12, 0.7, STONED)      # chimney
    # hanging sign
    tube(S, [2.55, 2.9, 1.5], [2.55, 2.9, 2.5], 0.04, 0.04, WOODD, 0.0, 6); tube(S, [2.55, 2.9, 1.5], [2.55, 2.4, 1.5], 0.03, 0.03, WOODD, 0.0, 6)
    cube(S, [2.55, 2.45, 2.35], (0.07, 0.6, 0.7), BLUE, 0.0); V, F = cyl(0.14, 0.12, 0.32, 10); S.add(V, F, GOLD, 0.7, True, t=[2.6, 2.3, 2.35])
    barrel(S, 2.9, 0, 0.5); barrel(S, 3.2, 0, 1.0); barrel(S, 2.75, 0, 1.3, 0.8); crate(S, 3.1, 0, -0.4, 0.5)
    cube(S, [-1.9, 0.28, 2.1], (1.4, 0.07, 0.5), WOODL, 0.0); cube(S, [-2.4, 0.14, 2.1], (0.07, 0.28, 0.4), WOODD); cube(S, [-1.4, 0.14, 2.1], (0.07, 0.28, 0.4), WOODD)   # bench
    V, F = cyl(0.4, 0.4, 0.06, 12); S.add(V, F, WOODL, 0.0, True, t=[-0.4, 0.55, 2.6]); tube(S, [-0.4, 0, 2.6], [-0.4, 0.55, 2.6], 0.05, 0.05, WOODD, 0.0, 6)
    flag(S, [2.0, 4.4, -0.6], 1.2, BLUE, False)
    return S
def outpost():
    S = Scene(); pad(S, 0, 0, 2.6, 2.6)
    for dx, dz in ((-.8, -.8), (.8, -.8), (-.8, .8), (.8, .8)):
        tube(S, [dx * 0.9, 0, dz * 0.9], [dx * 0.6, 3.3, dz * 0.6], 0.14, 0.11, jit(hexc('#7a4e28'), 0.1), 0.0, 7)
    for y, s in ((0.8, 0.9), (1.8, 0.78), (2.7, 0.66)):
        for sgn in (-1, 1):
            cube(S, [0, y, sgn * s * 0.62 * 1.18], (s * 1.55, 0.09, 0.08), hexc('#4a2e16')); cube(S, [sgn * s * 0.62 * 1.18, y, 0], (0.08, 0.09, s * 1.55), hexc('#4a2e16'))
    cube(S, [0, 3.35, 0], (1.7, 0.14, 1.7), hexc('#8a6a3a'), 0.0)
    for sx in (-1, 1): cube(S, [sx * 0.8, 3.75, 0], (0.08, 0.7, 1.6), hexc('#7a4e28')); cube(S, [0, 3.75, sx * 0.8], (1.6, 0.7, 0.08), hexc('#7a4e28'))
    cube(S, [0, 3.95, 0.86], (1.5, 0.12, 0.04), BLUE)
    for dx, dz in ((-.8, -.8), (.8, -.8), (-.8, .8), (.8, .8)): tube(S, [dx, 4.0, dz], [dx, 4.9, dz], 0.06, 0.06, hexc('#5a3b22'), 0.0, 6)
    pyramid(S, 0, 4.9, 0, 1.6, 1.6, 0.8, hexc('#8a6a3a'), 0.3)
    tube(S, [0.35, 0, 0.9], [0.0, 3.3, 0.78], 0.05, 0.05, WOODL, 0.0, 6)          # ladder rails
    tube(S, [0.0, 0, 0.9], [-0.35, 3.3, 0.78], 0.05, 0.05, WOODL, 0.0, 6)
    for k in range(8): y = 0.35 + k * 0.4; cube(S, [0.0 - 0.0, y, 0.9 - 0.12 * y / 3.3 * 0.8], (0.7, 0.04, 0.05), WOODL)
    flag(S, [0, 5.7, 0], 1.2, BLUE, False)
    return S
def trade_post():
    S = Scene(); pad(S, 0, 0, 6.0, 7.0)
    # 0.4.10: a proper trading house behind the market stall (timber hall, slate roof, loading hoist, flag)
    stone(S, -2.3, 0, -4.2, 4.6, 0.5, 2.6, STONE, 0.7, 0.3)
    timber(S, -2.1, 0.5, -4.0, 4.2, 2.3, 2.2, PLASTER, TIMBER, 1.0)
    roof(S, 0, 2.8, -2.9, 3.0, 4.8, 1.3, SLATE, 0.3, 0.14, ridge='x', gable=PLASTER, rows=8)
    door(S, 0.0, 0.5, -1.78, 0.9, 1.6, 'z', WOODD, STONE)
    for x in (-1.4, 1.4): win(S, x, 1.3, -1.78, 0.5, 0.8)
    cube(S, [1.9, 2.25, -1.7], (0.1, 0.1, 0.9), WOODD); tube(S, [1.9, 2.3, -2.1], [1.9, 1.5, -1.1], 0.03, 0.03, WOODD, 0.0, 5)
    cube(S, [0, 4.35, -2.9], (0.14, 0.4, 0.14), WOODD); flag(S, [0, 4.5, -2.9], 1.4, BLUE, False)
    for k in range(6): barrel(S, -2.9 + (k % 3) * 0.5, 0.0, -3.4 + (k // 3) * 0.55, 0.9)
    crate(S, 2.9, 0.0, -3.3, 0.7); crate(S, 2.9, 0.7, -3.3, 0.5); crate(S, 3.4, 0.0, -2.6, 0.55)
    # (the market stall itself, shifted forward)
    S.k = 1.0
    cube(S, [0, 0.12, 0], (3.6, 0.24, 2.8), hexc('#7a5a36'), 0.0)                              # plank floor
    for dx in (-1.6, 1.6):
        for dz in (-1.1, 1.1): tube(S, [dx, 0, dz], [dx, 2.5, dz], 0.1, 0.09, jit(hexc('#7a4e28'), 0.1), 0.0, 7)
    cube(S, [0, 2.55, 0], (3.7, 0.14, 2.8), hexc('#5a3b22'), 0.0)
    for k in range(6):                                                                         # striped awning
        x = -1.5 + k * 0.6; cube(S, [x, 2.95, 0.0], (0.6, 0.05, 3.1), BLUE if k % 2 == 0 else CREAM, 0.0, R=rx(0.0))
    roof(S, 0, 2.62, 0, 3.4, 3.8, 0.55, hexc('#e8dcc0'), 0.1, 0.06, ridge='x', gable=None, rows=1) if False else None
    for k in range(7): x = -1.5 + k * 0.5; cube(S, [x, 2.4, 1.46], (0.5, 0.28, 0.03), BLUE if k % 2 == 0 else CREAM)       # scalloped valance
    cube(S, [0, 0.55, 0.9], (3.2, 0.95, 0.5), hexc('#8a5f33'), 0.0); cube(S, [0, 1.06, 0.9], (3.3, 0.07, 0.62), WOODL)       # counter
    for x, c in ((-1.1, hexc('#c8a050')), (-0.4, hexc('#a83a2e')), (0.3, hexc('#6a8a3e')), (1.0, hexc('#d9c9a0'))): ball(S, [x, 1.2, 0.9], 0.16, c, 0.1)
    cube(S, [0, 1.17, 0.5], (0.12, 0.05, 0.12), IRON); tube(S, [0.0, 1.25, 0.45], [0.0, 1.65, 0.45], 0.02, 0.02, GOLD, 0.8, 5); cube(S, [0, 1.65, 0.45], (0.7, 0.03, 0.03), GOLD, 0.8)
    for x in (-0.35, 0.35): V, F = disc(0.14, 0.02, 10); S.add(V, F, GOLD, 0.8, True, t=[x, 1.4, 0.45])
    for k, c in enumerate((hexc('#a83a2e'), hexc('#d6b04a'), hexc('#3f6a3a'))): cube(S, [-1.05 + k * 0.35, 0.5, -0.5], (0.3, 0.9 - 0.1 * k, 0.9), c, 0.0)   # bolts of cloth
    barrel(S, 1.3, 0.24, -0.6); barrel(S, 1.0, 0.24, -0.9, 0.8); crate(S, 0.5, 0.24, -0.8, 0.5); crate(S, 1.4, 0.24, 0.0, 0.4); haybale(S, -1.4, 0.24, -0.9, 0.6)
    barrel(S, 2.3, 0, 1.4); crate(S, -2.3, 0, 1.4, 0.55); crate(S, -2.1, 0.55, 1.4, 0.4)
    tube(S, [1.6, 2.6, 1.1], [1.6, 3.7, 1.1], 0.03, 0.025, WOODD, 0.0, 6); cube(S, [1.9, 3.35, 1.1], (0.6, 0.7, 0.025), BLUE)
    return S
def wonder():
    S = Scene(); R0 = 7.0
    for i, (r, h) in enumerate(((7.6, 0.35), (7.0, 0.35), (6.4, 0.35), (5.8, 0.35))):
        V, F = cyl(r, r, h, 10); S.add(V, F, jit(STONE, 0.04), 0.0, True, R=ry(math.pi / 10), t=[0, i * h, 0])
    y0 = 1.4; r1 = 4.5; seg = 10
    V, F = cyl(r1 * 1.06, r1, 3.2, seg); S.add(V, F, hexc('#b9b3a4'), 0.0, True, R=ry(math.pi / 10), t=[0, y0, 0])      # lower decagon
    for k in range(7): V, F = cyl(r1 * (1.05 - k * 0.002) + 0.02, r1 * 1.05 + 0.02, 0.05, seg, False); S.add(V, F, STONED, 0.0, True, R=ry(math.pi / 10), t=[0, y0 + 0.4 + k * 0.4, 0])
    ap = r1 * math.cos(math.pi / 10)
    for k in range(10):                                                                         # blind arches on every face
        a = 2 * math.pi * k / 10; fx, fz = math.sin(a), math.cos(a)
        ax, az = fx * (ap * 1.03), fz * (ap * 1.03)
        arch(S, ax, y0 + 0.1, az, 0.95, 2.1, hexc('#1b2430'), 'z', STONED, 0.07) if False else None
        cube(S, [ax, y0 + 1.25, az], (1.1, 2.2, 0.08), STONED, 0.0, R=ry(a)); cube(S, [ax, y0 + 1.2, az + 0.0], (0.8, 1.9, 0.1), hexc('#1b2430'), 0.0, R=ry(a)); cube(S, [fx * (ap * 1.04), y0 + 2.3, fz * (ap * 1.04)], (0.8, 0.5, 0.12), hexc('#1b2430'), 0.0, R=ry(a))
        cube(S, [fx * ap * 1.0, y0 + 2.4, fz * ap * 1.0], (1.3, 0.18, 0.2), STONED, 0.0, R=ry(a))
    V, F = cyl(r1 * 1.12, r1 * 1.12, 0.28, seg); S.add(V, F, STONED, 0.0, True, R=ry(math.pi / 10), t=[0, y0 + 3.2, 0])
    y1 = y0 + 3.48; r2 = 3.2
    V, F = cyl(r2 * 1.02, r2, 1.8, seg); S.add(V, F, hexc('#c4beaf'), 0.0, True, R=ry(math.pi / 10), t=[0, y1, 0])         # upper decagon
    ap2 = r2 * math.cos(math.pi / 10)
    for k in range(10):
        a = 2 * math.pi * k / 10; fx, fz = math.sin(a), math.cos(a); cube(S, [fx * ap2 * 1.02, y1 + 1.0, fz * ap2 * 1.02], (0.5, 0.9, 0.07), hexc('#1b2430'), 0.0, R=ry(a))
    V, F = cyl(r2 * 1.1, r2 * 1.1, 0.2, 20); S.add(V, F, STONED, 0.0, True, t=[0, y1 + 1.8, 0])
    y2 = y1 + 2.0                                                                                 # the monolithic dome
    V, F = dome(r2 * 1.12, 28, 12, 2.4); S.add(V, F, hexc('#b3ad9d'), 0.1, True, t=[0, y2, 0])
    for k in range(10):                                                                           # the lifting handles
        a = 2 * math.pi * k / 10 + math.pi / 10; fx, fz = math.sin(a), math.cos(a)
        cube(S, [fx * r2 * 1.1, y2 + 0.12, fz * r2 * 1.1], (0.32, 0.26, 0.36), STONED, 0.0, R=ry(a))
    ball(S, [0, y2 + 2.4 + 0.05, 0], 0.22, GOLD, 0.8); tube(S, [0, y2 + 2.4, 0], [0, y2 + 2.4 + 1.5, 0], 0.04, 0.03, GOLD, 0.8, 6)
    cube(S, [0.0, y2 + 2.4 + 1.1, 0.34], (0.025, 0.45, 0.66), BLUE)
    for k in range(4):                                                                            # golden braziers & banners at the cardinal faces
        a = math.pi / 2 * k + math.pi / 4; fx, fz = math.sin(a), math.cos(a)
        tube(S, [fx * 6.5, 1.4, fz * 6.5], [fx * 6.5, 3.0, fz * 6.5], 0.1, 0.08, STONED, 0.0, 8); V, F = cyl(0.35, 0.22, 0.3, 10); S.add(V, F, GOLD, 0.8, True, t=[fx * 6.5, 3.0, fz * 6.5]); ball(S, [fx * 6.5, 3.45, fz * 6.5], 0.2, hexc('#ff9a2a'))
    cube(S, [0, y0 + 1.3, ap * 1.07], (1.3, 0.12, 0.5), STONED); door(S, 0, y0, ap * 1.02, 1.0, 1.8, 'z') if False else None
    for k in range(3): cube(S, [0, 0.35 * 4 + k * 0.0, 7.0 - 0.0], (0.01, 0.01, 0.01), STONE) if False else None
    return S
