"""0.6.0 Victorian buildings (brick, white trim, slate, chimneys). Shared by every Victorian nation; the team colour sentinel is BLUE (#2c5ca6)."""
import sys, math; sys.path.insert(0, '/home/claude/work/prev3d')
import numpy as np
from r3d import *
from bld import *
from bld import jit
BRICK = hexc('#a2523b'); BRICKD = hexc('#85412f'); TRIM = hexc('#e9e3d3'); ROOF = hexc('#3a4557'); GLASS = hexc('#25364d'); GREYS = hexc('#8f8b84'); GREYD = hexc('#6e6a64'); BLACK = hexc('#201c1a')
WOODV = hexc('#3b2a20'); COPPER = hexc('#4f8f7a'); SANDB = hexc('#b8a67e')

def brick(S, x0, y0, z0, w, h, d, col=BRICK, step=0.2):
    bx(S, x0, y0, z0, w, h, d, col)
    n = int(h / step)
    for k in range(1, n):
        y = y0 + k * step
        cube(S, [x0 + w / 2, y, z0 + d + 0.006], (w * 0.995, 0.012, 0.012), col * 0.8, 0.0); cube(S, [x0 - 0.006, y, z0 + d / 2], (0.012, 0.012, d * 0.995), col * 0.8, 0.0)
def quoins(S, x0, y0, z0, w, h, d, step=0.42):
    for k in range(int(h / step)):
        y = y0 + k * step + step / 2; ww = 0.2 if k % 2 == 0 else 0.13
        cube(S, [x0 + w - ww / 2, y, z0 + d + 0.012], (ww, step * 0.9, 0.03), TRIM); cube(S, [x0 + ww / 2, y, z0 + d + 0.012], (ww, step * 0.9, 0.03), TRIM)
        cube(S, [x0 - 0.012, y, z0 + ww / 2 if k % 2 else z0 + 0.1], (0.03, step * 0.9, ww), TRIM); cube(S, [x0 - 0.012, y, z0 + d - 0.1], (0.03, step * 0.9, 0.2), TRIM)
def sash(S, x, y0, z, w, h, face='z', arch_top=False):
    if face == 'z':
        cube(S, [x, y0 + h / 2, z + 0.018], (w + 0.12, h + 0.12, 0.03), TRIM); cube(S, [x, y0 + h / 2, z + 0.036], (w, h, 0.02), GLASS)
        cube(S, [x, y0 + h / 2, z + 0.05], (0.035, h, 0.014), TRIM); cube(S, [x, y0 + h * 0.5, z + 0.05], (w, 0.035, 0.014), TRIM); cube(S, [x, y0 + h * 0.75, z + 0.05], (w, 0.025, 0.014), TRIM)
        cube(S, [x, y0 + h + 0.08, z + 0.03], (w + 0.22, 0.07, 0.07), TRIM); cube(S, [x, y0 - 0.02, z + 0.04], (w + 0.18, 0.05, 0.07), TRIM)
    else:
        cube(S, [z - 0.018, y0 + h / 2, x], (0.03, h + 0.12, w + 0.12), TRIM); cube(S, [z - 0.036, y0 + h / 2, x], (0.02, h, w), GLASS)
        cube(S, [z - 0.05, y0 + h / 2, x], (0.014, h, 0.035), TRIM); cube(S, [z - 0.05, y0 + h * 0.5, x], (0.014, 0.035, w), TRIM)
        cube(S, [z - 0.03, y0 + h + 0.08, x], (0.07, 0.07, w + 0.22), TRIM); cube(S, [z - 0.04, y0 - 0.02, x], (0.07, 0.05, w + 0.18), TRIM)
def door_v(S, x, y0, z, w, h, steps=True):
    cube(S, [x, y0 + h / 2, z + 0.02], (w + 0.2, h + 0.1, 0.035), TRIM); cube(S, [x, y0 + h / 2, z + 0.045], (w, h, 0.03), WOODV)
    cube(S, [x, y0 + h / 2, z + 0.065], (0.03, h, 0.01), BLACK); cube(S, [x, y0 + h * 0.75, z + 0.065], (w * 0.8, 0.03, 0.01), BLACK); cube(S, [x, y0 + h * 0.3, z + 0.065], (w * 0.8, 0.03, 0.01), BLACK)
    V, F = prism([(-w / 2 - 0.2, 0), (w / 2 + 0.2, 0), (0, 0.22)], 0.06); S.add(V, F, TRIM, 0.0, False, t=[x, y0 + h + 0.06, z + 0.03])
    ball(S, [x + w * 0.3, y0 + h * 0.45, z + 0.085], 0.03, GOLD, 0.8)
    if steps:
        for k in range(2): cube(S, [x, y0 + 0.05 - 0.07 * k, z + 0.15 + 0.14 * k], (w + 0.4 + 0.2 * k, 0.1, 0.3), GREYS)
def cornice(S, x0, y, z0, w, d, th=0.12):
    cube(S, [x0 + w / 2, y, z0 + d + 0.06], (w + 0.14, th, 0.16), TRIM); cube(S, [x0 - 0.06, y, z0 + d / 2], (0.16, th, d + 0.14), TRIM)
def chimney(S, x, y0, z, h, w=0.5):
    brick(S, x - w / 2, y0, z - w / 2, w, h, w, BRICKD); bx(S, x - w * 0.6, y0 + h, z - w * 0.6, w * 1.2, 0.1, w * 1.2, TRIM)
    for sx in (-1, 1): V, F = cyl(0.07, 0.07, 0.3, 8); S.add(V, F, hexc('#a8603f'), 0.0, True, t=[x + sx * 0.12, y0 + h + 0.1, z])
def smoke(S, x, y, z, n=4, r=0.22):
    for k in range(n): ball(S, [x + 0.12 * k, y + 0.3 * k, z - 0.05 * k], r + 0.06 * k, hexc('#d8d6d2') * (1 - 0.06 * k), 0.0, sc=(1, 0.85, 1))
def facade(S, x0, y0, z0, w, d, floors, fh, wins, col=BRICK, door_x=None, door=True, side_wins=0):
    brick(S, x0, y0, z0, w, floors * fh, d, col); quoins(S, x0, y0, z0, w, floors * fh, d)
    for f in range(1, floors): cube(S, [x0 + w / 2, y0 + f * fh, z0 + d + 0.02], (w, 0.07, 0.04), TRIM)
    cornice(S, x0, y0 + floors * fh, z0, w, d)
    for f in range(floors):
        for wx in wins:
            if f == 0 and door_x is not None and abs(wx - door_x) < 0.5: continue
            sash(S, wx, y0 + f * fh + 0.3, z0 + d, 0.42, fh * 0.62, 'z')
    for f in range(floors):
        for k in range(side_wins):
            sash(S, z0 + d * (k + 0.5) / side_wins, y0 + f * fh + 0.3, x0, 0.42, fh * 0.62, 'x')
    if door and door_x is not None: door_v(S, door_x, y0, z0 + d, 0.6, fh * 0.78)
def flagv(S, x, y, z, h=1.8): flag(S, [x, y, z], h, BLUE, False)

# ------------------------------------------------------------------ buildings
def house():
    S = Scene(); pad(S, 0, 0, 3.6, 3.4)
    bx(S, -1.4, 0, -1.2, 2.8, 0.18, 2.4, GREYD)
    facade(S, -1.3, 0.18, -1.1, 2.6, 2.2, 2, 0.95, [-0.55, 0.55], door_x=0.0, side_wins=2)
    roof(S, 0, 2.08, 0, 2.9, 2.7, 1.1, ROOF, 0.28, ridge='x', gable=BRICK)
    chimney(S, 0.7, 2.2, -0.2, 1.2, 0.45); chimney(S, -0.9, 2.2, -0.2, 1.1, 0.42)
    barrel(S, 1.6, 0, 0.9); crate(S, -1.7, 0, 1.0, 0.4)
    return S
def town_center():
    S = Scene(); pad(S, 0, 0, 10.0, 8.0)
    bx(S, -4.4, 0, -3.2, 8.8, 0.3, 6.6, GREYD)
    brick(S, -2.6, 0.3, -2.4, 5.2, 3.6, 4.8); quoins(S, -2.6, 0.3, -2.4, 5.2, 3.6, 4.8, 0.5)
    for f in (1, 2): cube(S, [0, 0.3 + 1.2 * f, 2.42], (5.2, 0.08, 0.04), TRIM)
    cornice(S, -2.6, 3.9, -2.4, 5.2, 4.8, 0.2)
    for f in range(3):
        for wx in (-1.9, -1.0, 1.0, 1.9): sash(S, wx, 0.55 + 1.2 * f, 2.4, 0.5, 0.75, 'z')
        if f > 0: sash(S, 0, 0.55 + 1.2 * f, 2.4, 0.5, 0.75, 'z')
    for f in range(3):
        for k in range(3): sash(S, -1.6 + 1.6 * k, 0.55 + 1.2 * f, -2.6, 0.5, 0.75, 'x')
    for sx in (-1, 1):                                                       # wings
        brick(S, sx * 3.5 - 0.9 if sx > 0 else -4.3, 0.3, -2.0, 1.8, 2.4, 4.0)
        cornice(S, (3.5 - 0.9) if sx > 0 else -4.3, 2.7, -2.0, 1.8, 4.0, 0.14)
        for f in range(2): sash(S, sx * 3.5, 0.6 + 1.1 * f, 2.0, 0.45, 0.7, 'z')
    for sx in (-1, 1): bx(S, (3.4 if sx > 0 else -4.4), 2.82, -2.1, 1.0, 0.05, 4.2, ROOF)
    roof(S, 0, 3.95, 0, 5.0, 5.0, 1.4, ROOF, 0.3, ridge='x', gable=BRICK)
    roof(S, -3.4, 2.85, 0, 1.9, 4.2, 0.7, ROOF, 0.2, ridge='x', gable=BRICK) if False else None
    # portico: four columns, pediment, steps
    for k in range(4):
        x = -1.2 + 0.8 * k; V, F = cyl(0.16, 0.14, 2.6, 12); S.add(V, F, TRIM, 0.1, True, t=[x, 0.3, 2.95]); bx(S, x - 0.2, 0.3, 2.75, 0.4, 0.1, 0.4, TRIM); bx(S, x - 0.2, 2.8, 2.75, 0.4, 0.1, 0.4, TRIM)
    bx(S, -1.6, 2.9, 2.5, 3.2, 0.25, 0.9, TRIM)
    V, F = prism([(-1.7, 0), (1.7, 0), (0, 0.8)], 0.5); S.add(V, F, TRIM, 0.0, False, t=[0, 3.15, 2.9])
    V, F = prism([(-1.3, 0.1), (1.3, 0.1), (0, 0.6)], 0.05); S.add(V, F, BRICKD, 0.0, False, t=[0, 3.2, 3.17])
    door_v(S, 0, 0.3, 2.4, 0.9, 1.5, False)
    for k in range(4): cube(S, [0, 0.2 - 0.06 * k, 3.45 + 0.2 * k], (3.6 + 0.3 * k, 0.1, 0.4), GREYS)
    # clock tower
    brick(S, -1.0, 3.9, -1.0, 2.0, 2.6, 2.0, BRICK); quoins(S, -1.0, 3.9, -1.0, 2.0, 2.6, 2.0, 0.5); cornice(S, -1.0, 6.5, -1.0, 2.0, 2.0, 0.16)
    V, F = cyl(0.62, 0.62, 0.08, 24, False); S.add(V, F, TRIM, 0.2, True, R=rx(math.pi / 2), t=[0, 5.4, 1.06]); V, F = cyl(0.54, 0.54, 0.1, 24, False); S.add(V, F, hexc('#f4efe0'), 0.1, True, R=rx(math.pi / 2), t=[0, 5.4, 1.08])
    cube(S, [0, 5.55, 1.14], (0.04, 0.4, 0.02), BLACK); cube(S, [0.12, 5.4, 1.14], (0.28, 0.04, 0.02), BLACK)
    for k in range(12): a = k * math.pi / 6; cube(S, [0.46 * math.sin(a), 5.4 + 0.46 * math.cos(a), 1.14], (0.03, 0.07, 0.02), BLACK, R=rz(-a))
    for sx in (-1, 1): V, F = box(0.5, 0.9, 0.5); S.add(V, F, hexc('#33241c'), 0.0, False, t=[sx * 0.55, 6.5, 0.0])
    pyramid(S, 0, 6.66, 0, 1.9, 1.9, 1.7, COPPER, 0.2); ball(S, [0, 8.5, 0], 0.07, GOLD, 0.8); tube(S, [0, 8.4, 0], [0, 9.2, 0], 0.025, 0.02, WOODD, 0.0, 6); cube(S, [0.3, 9.0, 0.0], (0.6, 0.38, 0.025), BLUE)
    chimney(S, -2.0, 5.2, -1.4, 0.8, 0.5); chimney(S, 2.0, 5.2, -1.4, 0.8, 0.5)
    barrel(S, 3.7, 0, 2.7); crate(S, 4.2, 0, 2.2, 0.5); crate(S, -3.9, 0, 2.5, 0.45)
    return S
def barracks():
    S = Scene(); pad(S, 0, 0, 7.8, 6.0)
    bx(S, -3.2, 0, -2.0, 6.4, 0.2, 4.2, GREYD)
    facade(S, -3.0, 0.2, -1.8, 6.0, 3.6, 2, 1.25, [-2.2, -1.3, 1.3, 2.2], door_x=0.0, side_wins=3)
    for f in range(2): sash(S, -0.6, 0.5 + 1.25 * f, 1.8, 0.42, 0.78, 'z') if f == 1 else None
    for f in range(2): sash(S, 0.6, 0.5 + 1.25 * f, 1.8, 0.42, 0.78, 'z') if f == 1 else None
    roof(S, 0, 2.7, 0, 4.2, 6.2, 1.2, ROOF, 0.3, ridge='x', gable=BRICK)
    chimney(S, -1.8, 3.0, -0.2, 1.0, 0.5); chimney(S, 1.8, 3.0, -0.2, 1.0, 0.5)
    flagv(S, 2.7, 3.2, -1.2, 1.9)
    for k in range(5): tube(S, [-3.9, 0.05, 1.3 + 0.14 * k], [-3.75, 1.5, 1.3 + 0.14 * k], 0.02, 0.02, WOODL, 0.0, 5)                # musket rack
    for k in range(3):
        tube(S, [3.5 + 0.12 * k, 0.05, 2.5], [3.5 + 0.12 * k - 0.08, 1.4, 2.5], 0.018, 0.018, WOODL, 0.0, 5); tube(S, [3.5 + 0.12 * k - 0.08, 1.4, 2.5], [3.5 + 0.12 * k - 0.08, 1.8, 2.5], 0.01, 0.005, hexc('#c9d0d6'), 0.9, 4)
    for k in range(3): ball(S, [-3.3 + 0.2 * k, 0.15, 2.7], 0.1, hexc('#2a2a2e'), 0.4)
    barrel(S, 3.7, 0, 1.4); crate(S, -3.6, 0, 3.0, 0.5)
    return S
def archery():
    S = Scene(); pad(S, 0, 0.6, 8.0, 7.0)
    bx(S, -3.0, 0, -2.2, 6.0, 0.18, 1.6, GREYD)
    brick(S, -3.0, 0.18, -2.2, 6.0, 1.5, 0.3);
    for sx in (-1, 1): brick(S, sx * 2.85 - 0.15, 0.18, -2.2, 0.3, 1.5, 1.6)
    for k in range(5):
        x = -2.4 + 1.2 * k; V, F = cyl(0.07, 0.07, 1.8, 8); S.add(V, F, TRIM, 0.1, True, t=[x, 0.18, -0.7])
    roof(S, 0, 1.95, -1.4, 1.9, 6.3, 0.55, ROOF, 0.25, ridge='x', gable=None)
    flagv(S, 2.6, 1.7, -2.0, 1.6)
    for k, x in enumerate((-2.4, 0.0, 2.4)):                                     # targets
        tube(S, [x, 0, 2.6], [x, 1.0, 2.6], 0.04, 0.04, WOODD, 0.0, 6)
        for r, c in ((0.38, TRIM), (0.28, RED), (0.17, TRIM), (0.08, RED)): V, F = cyl(r, r, 0.04 + 0.01 * (0.38 - r) * 10, 16, False); S.add(V, F, c, 0.0, True, R=rx(math.pi / 2), t=[x, 1.2, 2.66 + (0.38 - r) * 0.1])
    for k in range(4): bx(S, -2.8 + 0.7 * k, 0.0, 0.6, 0.55, 0.3, 0.3, SANDB)
    barrel(S, 3.4, 0, 0.4); crate(S, -3.5, 0, 0.5, 0.45)
    return S
def stable():
    S = Scene(); pad(S, 0, 0, 8.0, 6.0)
    bx(S, -3.2, 0, -2.0, 6.4, 0.2, 4.0, GREYD)
    brick(S, -3.0, 0.2, -1.8, 6.0, 1.5, 3.6); quoins(S, -3.0, 0.2, -1.8, 6.0, 1.5, 3.6, 0.4); cornice(S, -3.0, 1.7, -1.8, 6.0, 3.6, 0.1)
    for x in (-1.7, 1.7):
        cube(S, [x, 0.95, 1.83], (1.0, 1.4, 0.05), TRIM); cube(S, [x, 0.95, 1.86], (0.9, 1.3, 0.04), WOODV); cube(S, [x, 1.25, 1.9], (0.9, 0.04, 0.02), BLACK); cube(S, [x, 0.7, 1.9], (0.04, 0.9, 0.02), BLACK)
    door_v(S, 0, 0.2, 1.8, 1.0, 1.3, False)
    for k in range(2): sash(S, -0.9 + 1.8 * k, 0.9, 1.8, 0.4, 0.5, 'z'); sash(S, -2.6 + 5.2 * k, 0.9, 1.8, 0.4, 0.5, 'z') if False else None
    for z in (-0.8, 0.5): sash(S, z, 0.9, -3.0, 0.4, 0.5, 'x')
    brick(S, -3.0, 1.7, -1.8, 6.0, 0.9, 3.6, hexc('#7a5a3a'))
    roof(S, 0, 2.6, 0, 4.0, 6.2, 1.2, ROOF, 0.3, ridge='x', gable=hexc('#7a5a3a'))
    cube(S, [0, 2.2, 1.83], (0.9, 0.8, 0.05), TRIM); cube(S, [0, 2.2, 1.86], (0.8, 0.7, 0.04), WOODV)                      # hayloft hatch
    chimney(S, 2.2, 2.9, -0.4, 0.8, 0.4); flagv(S, -2.7, 3.0, -1.2, 1.6)
    for k in range(3): haybale(S, 3.5, 0, -0.5 + 0.7 * k, 0.7)
    tube(S, [-3.4, 0.0, 2.5], [-3.4, 0.9, 2.5], 0.05, 0.05, WOODD, 0.0, 6); tube(S, [-2.4, 0.0, 2.5], [-2.4, 0.9, 2.5], 0.05, 0.05, WOODD, 0.0, 6); tube(S, [-3.4, 0.85, 2.5], [-2.4, 0.85, 2.5], 0.05, 0.05, WOODD, 0.0, 6)
    return S
def siege_ws():
    S = Scene(); pad(S, 0, 0, 9.0, 7.0)
    bx(S, -3.4, 0, -2.4, 6.8, 0.2, 4.6, GREYD)
    facade(S, -3.2, 0.2, -2.2, 6.4, 4.2, 1, 2.2, [-2.3, -1.4, 1.4, 2.3], door_x=None, door=False, side_wins=3)
    cube(S, [0, 1.2, 2.04], (2.2, 1.9, 0.06), TRIM); cube(S, [0, 1.15, 2.08], (2.0, 1.75, 0.05), WOODV)
    for k in range(5): cube(S, [-0.8 + 0.4 * k, 1.15, 2.12], (0.03, 1.7, 0.02), BLACK)
    V, F = prism([(-1.2, 0), (1.2, 0), (0, 0.5)], 0.08); S.add(V, F, TRIM, 0.0, False, t=[0, 2.1, 2.06])
    for k in range(3): roof(S, -2.0 + 2.0 * k, 2.4, 0, 2.0, 4.4, 0.55, ROOF, 0.05, ridge='z', gable=BRICK) if False else None
    roof(S, 0, 2.4, 0, 4.4, 6.6, 0.9, ROOF, 0.3, ridge='x', gable=BRICK)
    V, F = cyl(0.42, 0.36, 5.6, 14); S.add(V, F, BRICKD, 0.0, True, t=[2.6, 0.2, -1.6])
    for k in range(1, 12): V, F = cyl(0.405 - 0.03 * k / 11, 0.405 - 0.03 * k / 11, 0.035, 14, False); S.add(V, F, BRICK * 0.8, 0.0, True, t=[2.6, 0.2 + k * 0.46, -1.6])
    V, F = cyl(0.47, 0.42, 0.18, 14); S.add(V, F, GREYD, 0.0, True, t=[2.6, 5.7, -1.6]); smoke(S, 2.6, 6.0, -1.6, 5, 0.22)
    chimney(S, -2.0, 3.0, -1.0, 0.9, 0.5); flagv(S, -2.9, 3.0, 1.2, 1.7)
    for k in range(3):                                                        # finished barrels and shot
        tube(S, [-4.2, 0.25 + 0.2 * k, 1.4 + 0.5 * k - 0.1 * k], [-3.2, 0.25 + 0.2 * k, 1.4 + 0.5 * k - 0.1 * k], 0.15, 0.12, hexc('#34363a'), 0.8, 10)
    for k in range(6): ball(S, [3.5 + 0.18 * (k % 3), 0.12 + 0.2 * (k // 3), 2.5], 0.11, hexc('#2a2a2e'), 0.4)
    return S
def blacksmith():
    S = Scene(); pad(S, 0, 0, 5.0, 4.5)
    bx(S, -2.0, 0, -1.6, 4.0, 0.15, 3.2, GREYD)
    brick(S, -1.8, 0.15, -1.4, 3.6, 1.7, 2.8, BRICKD); quoins(S, -1.8, 0.15, -1.4, 3.6, 1.7, 2.8, 0.4); cornice(S, -1.8, 1.85, -1.4, 3.6, 2.8, 0.1)
    cube(S, [-0.6, 0.9, 1.43], (1.3, 1.4, 0.05), TRIM); cube(S, [-0.6, 0.9, 1.46], (1.2, 1.3, 0.04), hexc('#2a1d16')); ball(S, [-0.6, 0.3, 1.5], 0.0001, BLACK)
    for k in range(3): ball(S, [-0.9 + 0.3 * k, 0.5, 1.52], 0.09, hexc('#ff8a2a'), 0.0)
    sash(S, 0.9, 0.7, 1.4, 0.5, 0.7, 'z'); sash(S, -0.4, 0.8, -1.4, 0.5, 0.6, 'x') if False else None
    roof(S, 0, 1.95, 0, 3.8, 3.8, 0.95, ROOF, 0.3, ridge='x', gable=BRICKD)
    chimney(S, 1.0, 2.2, -0.6, 1.6, 0.55); smoke(S, 1.0, 4.0, -0.6, 4, 0.22)
    cube(S, [2.3, 0.35, 1.5], (0.6, 0.12, 0.35), hexc('#3a3d42'), 0.6); cube(S, [2.3, 0.15, 1.5], (0.35, 0.3, 0.25), WOODD); cube(S, [2.55, 0.45, 1.5], (0.25, 0.08, 0.12), hexc('#3a3d42'), 0.6)
    barrel(S, -2.4, 0, 1.6); crate(S, 2.5, 0, 0.4, 0.4); flagv(S, -1.5, 2.6, -1.0, 1.4)
    return S
def market():
    S = Scene(); pad(S, 0, 0, 8.0, 6.0)
    bx(S, -3.2, 0, -2.2, 6.4, 0.15, 4.4, GREYS)
    brick(S, -3.0, 0.15, -2.0, 6.0, 0.9, 0.35); brick(S, -3.0, 0.15, -2.0, 0.35, 0.9, 3.0)
    for k in range(3):
        x = -2.0 + 2.0 * k
        for sx in (-0.8, 0.8): V, F = cyl(0.06, 0.06, 1.7, 8); S.add(V, F, WOODD, 0.0, True, t=[x + sx, 0.15, 1.7])
        for j in range(8):
            c = BLUE if j % 2 == 0 else TRIM; cube(S, [x - 0.7 + 0.2 * j, 1.82 - 0.0, 1.45], (0.2, 0.04, 1.3), c, R=None)
        cube(S, [x, 1.92, 1.0], (1.8, 0.2, 0.04), BLUE);
        cube(S, [x, 0.65, 1.9], (1.5, 0.12, 0.7), WOODL); cube(S, [x, 0.3, 1.9], (1.4, 0.3, 0.6), WOODD)
        for q in range(3): ball(S, [x - 0.4 + 0.4 * q, 0.82, 1.9], 0.13, [hexc('#b53a2e'), hexc('#d8a52e'), hexc('#6a8a3e')][q], 0.1)
    brick(S, -1.2, 0.15, -1.9, 2.4, 2.2, 1.4); cornice(S, -1.2, 2.35, -1.9, 2.4, 1.4, 0.1); roof(S, 0, 2.4, -1.2, 1.6, 2.6, 0.6, ROOF, 0.2, ridge='x', gable=BRICK)
    door_v(S, 0, 0.15, -0.5, 0.5, 1.0, False); sash(S, -0.7, 1.2, -0.5, 0.3, 0.5, 'z'); sash(S, 0.7, 1.2, -0.5, 0.3, 0.5, 'z')
    chimney(S, 0.7, 2.6, -1.6, 0.8, 0.4)
    for k in range(3): crate(S, -3.4, 0.0, 2.4 - 0.6 * k, 0.45)
    barrel(S, 3.4, 0, 2.4); flagv(S, 2.8, 2.5, -1.8, 1.4)
    return S
def tower():
    S = Scene(); pad(S, 0, 0, 3.6, 3.6)
    bx(S, -1.3, 0, -1.3, 2.6, 0.2, 2.6, GREYD)
    stone(S, -1.15, 0.2, -1.15, 2.3, 1.7, 2.3, GREYS, 0.5, 0.25)
    brick(S, -1.4, 1.9, -1.4, 2.8, 1.1, 2.8, BRICK); cornice(S, -1.4, 3.0, -1.4, 2.8, 2.8, 0.1)
    for k in range(5): cube(S, [-1.2 + 0.6 * k, 1.78, 1.38], (0.3, 0.12, 0.2), GREYD)
    for x in (-0.6, 0.6): sash(S, x, 2.2, 1.4, 0.36, 0.5, 'z')
    cube(S, [0, 1.0, 1.17], (0.4, 0.4, 0.05), BLACK)
    for z in (-0.4, 0.5): cube(S, [-1.17, 1.0, z], (0.05, 0.3, 0.3), BLACK)
    tube(S, [0, 1.0, 1.15], [0, 1.0, 1.55], 0.1, 0.09, hexc('#34363a'), 0.8, 10)
    pyramid(S, 0, 3.1, 0, 2.8, 2.8, 1.3, ROOF, 0.25); flagv(S, 0, 4.4, 0, 1.2)
    chimney(S, 0.9, 3.2, -0.9, 0.5, 0.35)
    return S
def monastery():
    S = Scene(); pad(S, 0, 0, 8.0, 7.0)
    bx(S, -3.4, 0, -2.6, 6.8, 0.2, 5.6, GREYD)
    brick(S, -3.0, 0.2, -2.4, 6.0, 2.2, 3.4); quoins(S, -3.0, 0.2, -2.4, 6.0, 2.2, 3.4, 0.45)
    for k in range(4): arch(S, -2.0 + 1.3 * k, 0.6, 1.0, 0.42, 1.3, hexc('#2a3a6a'), 'z', TRIM, 0.06); arch(S, -3.0, 0.6, -1.6 + 0.9 * k, 0.4, 1.3, hexc('#2a3a6a'), 'x', TRIM, 0.06)
    roof(S, 0, 2.4, -0.7, 3.4, 6.2, 1.5, ROOF, 0.3, ridge='x', gable=BRICK)
    brick(S, 3.0, 0.2, -1.4, 1.0, 1.5, 2.2, BRICK); roof(S, 3.5, 1.7, -0.3, 1.2, 2.4, 0.55, ROOF, 0.15, ridge='z', gable=BRICK)
    brick(S, -1.0, 0.2, 1.0, 2.0, 3.8, 2.0, BRICK); quoins(S, -1.0, 0.2, 1.0, 2.0, 3.8, 2.0, 0.5)
    arch(S, 0, 0.2, 3.0, 0.95, 1.7, hexc('#3a2a20'), 'z', TRIM, 0.07)
    arch(S, 0, 2.3, 3.0, 0.5, 1.1, hexc('#2a3a6a'), 'z', TRIM, 0.06)
    V, F = cyl(0.3, 0.3, 0.05, 20, False); S.add(V, F, hexc('#e8c050'), 0.3, True, R=rx(math.pi / 2), t=[0, 3.5, 3.02])
    cornice(S, -1.0, 4.0, 1.0, 2.0, 2.0, 0.14)
    spire(S, 0, 4.0, 2.0, 1.0, 3.0, COPPER, 4, 0.18); ball(S, [0, 7.0, 2.0], 0.07, GOLD, 0.8)
    cube(S, [0, 7.3, 2.0], (0.05, 0.5, 0.05), GOLD, 0.8); cube(S, [0, 7.45, 2.0], (0.3, 0.05, 0.05), GOLD, 0.8)
    for k in range(3): cube(S, [0, 0.12 - 0.05 * k, 3.2 + 0.2 * k], (1.6 + 0.3 * k, 0.1, 0.4), GREYS)
    flagv(S, -2.7, 0.2, 2.2, 1.6)
    return S
def university():
    S = Scene(); pad(S, 0, 0, 9.0, 7.0)
    bx(S, -3.6, 0, -2.6, 7.2, 0.3, 5.2, GREYD)
    bx(S, -3.4, 0.3, -2.4, 6.8, 2.7, 4.6, hexc('#d8d0bc'));
    for f in (1,): cube(S, [0, 0.3 + 1.35 * f, 2.22], (6.8, 0.07, 0.04), TRIM)
    for f in range(2):
        for x in (-2.7, -1.8, 1.8, 2.7): sash(S, x, 0.65 + 1.35 * f, 2.2, 0.5, 0.85, 'z')
    for f in range(2):
        for k in range(4): sash(S, -1.6 + 1.1 * k, 0.65 + 1.35 * f, -3.4, 0.5, 0.85, 'x')
    cornice(S, -3.4, 3.0, -2.4, 6.8, 4.6, 0.18)
    for k in range(6): x = -1.5 + 0.6 * k; V, F = cyl(0.14, 0.12, 2.5, 12); S.add(V, F, TRIM, 0.1, True, t=[x, 0.3, 2.7]); bx(S, x - 0.17, 2.8, 2.53, 0.34, 0.1, 0.34, TRIM)
    bx(S, -1.9, 2.9, 2.35, 3.8, 0.22, 0.75, TRIM)
    V, F = prism([(-2.0, 0), (2.0, 0), (0, 0.8)], 0.45); S.add(V, F, TRIM, 0.0, False, t=[0, 3.12, 2.65])
    door_v(S, 0, 0.3, 2.2, 0.8, 1.5, False)
    for k in range(4): cube(S, [0, 0.25 - 0.06 * k, 3.15 + 0.2 * k], (4.2 + 0.3 * k, 0.1, 0.4), GREYS)
    V, F = cyl(1.3, 1.3, 0.8, 24); S.add(V, F, TRIM, 0.0, True, t=[0, 3.2, -0.2])
    V, F = lathe([(1.3, 0), (1.25, 0.2), (0.9, 0.8), (0.5, 1.25), (0.15, 1.5), (1e-7, 1.55)], 24); S.add(V, F, COPPER, 0.5, False, t=[0, 4.0, -0.2])
    tube(S, [0, 5.5, -0.2], [0, 6.2, -0.2], 0.025, 0.02, WOODD, 0.0, 6); cube(S, [0.3, 6.0, -0.2], (0.6, 0.38, 0.025), BLUE)
    for k in range(10): a = k * math.pi / 5; sash(S, 0, 0, 0, 0.001, 0.001, 'z') if False else None; cube(S, [1.31 * math.sin(a), 3.6, -0.2 + 1.31 * math.cos(a)], (0.2, 0.4, 0.04), GLASS, R=ry(a))
    return S
def castle():
    S = Scene(); pad(S, 0, 0, 12.0, 10.0)
    stone(S, -4.6, 0, -3.8, 9.2, 0.6, 7.6, GREYS, 0.6, 0.3)
    for sx in (-1, 1):
        for sz in (-1, 1):                                                    # corner bastions (diamond blocks)
            cx, cz = sx * 4.5, sz * 3.7
            V, F = lathe([(1.5, 0), (1.25, 1.9)], 4); S.add(V, F, GREYS * 0.92, 0.0, True, R=ry(math.pi / 4), t=[cx, 0, cz])
            V, F = lathe([(1.25, 1.9), (1.3, 2.0)], 4); S.add(V, F, GREYD, 0.0, True, R=ry(math.pi / 4), t=[cx, 0, cz])
            bx(S, cx - 0.5, 1.9, cz - 0.5, 1.0, 0.25, 1.0, GREYD); V, F = cyl(0.14, 0.12, 0.7, 8); S.add(V, F, hexc('#34363a'), 0.8, True, R=rx(math.pi / 2 - 0.25), t=[cx, 2.2, cz + 0.15])
    for (x0, z0, w, d) in ((-3.4, 3.5, 6.8, 0.9), (-3.4, -4.4, 6.8, 0.9), (-5.3, -2.6, 0.9, 5.2), (4.4, -2.6, 0.9, 5.2)):
        stone(S, x0, 0.4, z0, w, 1.9, d, GREYS, 0.6, 0.3); merlons(S, x0, 2.3, z0, w, d, GREYS, None, 0.8)
    brick(S, -2.4, 0.5, -2.2, 4.8, 3.2, 4.2); quoins(S, -2.4, 0.5, -2.2, 4.8, 3.2, 4.2, 0.5); cornice(S, -2.4, 3.7, -2.2, 4.8, 4.2, 0.16)
    for f in range(2):
        for x in (-1.7, -0.9, 0.9, 1.7): sash(S, x, 0.9 + 1.4 * f, 2.0, 0.45, 0.8, 'z')
    for f in range(2):
        for k in range(3): sash(S, -1.2 + 1.2 * k, 0.9 + 1.4 * f, -2.4, 0.45, 0.8, 'x')
    door_v(S, 0, 0.5, 2.0, 0.8, 1.5, True)
    roof(S, 0, 3.9, 0, 4.6, 5.0, 1.4, ROOF, 0.3, ridge='x', gable=BRICK)
    chimney(S, -1.4, 4.4, -0.5, 1.0, 0.5); chimney(S, 1.4, 4.4, -0.5, 1.0, 0.5)
    brick(S, -0.6, 3.9, -0.6, 1.2, 1.6, 1.2); pyramid(S, 0, 5.5, 0, 1.2, 1.2, 0.8, ROOF, 0.12)
    tube(S, [0, 6.2, 0], [0, 8.0, 0], 0.035, 0.03, WOODD, 0.0, 6); cube(S, [0.5, 7.5, 0], (1.0, 0.65, 0.03), BLUE)
    for k in range(3): V, F = cyl(0.14, 0.12, 0.9, 8); S.add(V, F, hexc('#34363a'), 0.8, True, R=rx(math.pi / 2 - 0.2), t=[-0.7 + 0.7 * k, 0.8, 3.0])
    for k in range(5): ball(S, [-2.0 + 0.2 * (k % 3), 0.12 + 0.2 * (k // 3), 3.4], 0.1, hexc('#2a2a2e'), 0.4)
    return S
def tavern():
    S = Scene(); pad(S, 0, 0, 5.5, 4.5)
    bx(S, -2.1, 0, -1.7, 4.2, 0.15, 3.4, GREYD)
    facade(S, -1.9, 0.15, -1.5, 3.8, 3.0, 2, 1.1, [-1.2, 1.2, 1.2], door_x=-0.2, side_wins=2)
    sash(S, 0.6, 0.45, 1.5, 0.5, 0.65, 'z'); sash(S, 0.6, 1.55, 1.5, 0.5, 0.65, 'z')
    roof(S, 0, 2.35, 0, 3.2, 4.0, 1.1, ROOF, 0.3, ridge='x', gable=BRICK)
    chimney(S, 1.3, 2.6, -0.4, 1.0, 0.45); smoke(S, 1.3, 3.8, -0.4, 3, 0.2)
    tube(S, [-1.9, 2.0, 1.5], [-1.9, 2.0, 2.2], 0.025, 0.025, BLACK, 0.5, 5); cube(S, [-1.9, 1.7, 2.2], (0.04, 0.5, 0.6), hexc('#d6b04a')); ball(S, [-1.88, 1.7, 2.2], 0.12, BLUE, 0.1)
    barrel(S, 1.8, 0, 2.2); barrel(S, 2.2, 0, 1.8, 0.9); crate(S, -2.4, 0, 1.8, 0.4)
    return S
# ------------------------------------------------------------------ 0.6.1: farm, mill, camps, dock, wonder
GREENC = hexc('#5f8a3a'); GOLDC = hexc('#d9bb4a'); IRONC = hexc('#4a4f56'); STEAM = hexc('#d8d6d2')
def plantation():
    S = Scene(); bx(S, -1.9, -0.05, -1.9, 3.8, 0.1, 3.8, hexc('#5b4630'))
    for i in range(8):
        z = -1.7 + i * 0.4
        cube(S, [0, 0.16, z], (3.4, 0.2, 0.2), jit(hexc('#6a4a2c'), 0.08), 0.0)
        for j in range(13):
            x = -1.6 + j * 0.265; c = GREENC if i % 2 == 0 else GOLDC
            ball(S, [x, 0.36, z], 1.0, jit(c, 0.12), 0.0, sc=(0.13, 0.2, 0.13), seg=8, rings=6)
    for sx in (-1, 1): cube(S, [sx * 2.0, 0.3, 0], (0.05, 0.05, 4.0), TRIM); cube(S, [0, 0.3, sx * 2.0], (4.0, 0.05, 0.05), TRIM)
    for k in range(9):
        for sx in (-1, 1): cube(S, [sx * 2.0, 0.25, -1.9 + 0.475 * k], (0.07, 0.5, 0.07), TRIM); cube(S, [-1.9 + 0.475 * k, 0.25, sx * 2.0], (0.07, 0.5, 0.07), TRIM)
    brick(S, 1.1, 0.0, -1.6, 0.9, 0.8, 0.8, BRICK); roof(S, 1.55, 0.8, -1.2, 0.95, 1.0, 0.4, ROOF, 0.1, ridge='z', gable=BRICK)       # tool shed
    cube(S, [1.55, 0.4, -0.78], (0.28, 0.5, 0.03), WOODV)
    ball(S, [-1.2, 0.4, 1.4], 0.35, hexc('#c9a93a'), 0.0, sc=(1.2, 0.8, 1.0)); ball(S, [-1.7, 0.35, 1.3], 0.3, hexc('#c9a93a'), 0.0, sc=(1.2, 0.8, 1.0))   # hay
    tube(S, [0.2, 0, 1.4], [0.2, 1.5, 1.4], 0.04, 0.035, WOODV, 0.0, 6); tube(S, [-0.3, 1.2, 1.4], [0.7, 1.2, 1.4], 0.035, 0.035, WOODV, 0.0, 6)
    ball(S, [0.2, 1.0, 1.4], 1.0, BLUE, 0.0, sc=(0.2, 0.3, 0.14)); ball(S, [0.2, 1.52, 1.4], 0.13, hexc('#e3c089')); V, F = cyl(0.3, 0.2, 0.01, 12); S.add(V, F, hexc('#3a3a44'), 0.0, True, t=[0.2, 1.6, 1.4]); V, F = cyl(0.15, 0.15, 0.2, 10); S.add(V, F, hexc('#3a3a44'), 0.0, True, t=[0.2, 1.62, 1.4])
    return S
def mill():
    S = Scene(); pad(S, 0, 0.2, 5.2, 5.0)
    V, F = cyl(1.5, 1.05, 3.6, 18); S.add(V, F, BRICK, 0.0, True, t=[0, 0, 0])
    for k in range(1, 15): V, F = cyl(1.5 - 0.45 * k / 15 + 0.02, 1.5 - 0.45 * k / 15 + 0.02, 0.03, 18, False); S.add(V, F, BRICKD, 0.0, True, t=[0, k * 0.24, 0])
    V, F = cyl(1.56, 1.52, 0.16, 18, False); S.add(V, F, TRIM, 0.0, True, t=[0, 3.6, 0])
    V, F = lathe([(1.5, 0), (1.35, 0.14), (0.14, 1.7)], 18); S.add(V, F, ROOF, 0.1, False, t=[0, 3.7, 0]); ball(S, [0, 5.45, 0], 0.09, GOLD, 0.8)
    for sx in (0.0,): door_v(S, 0, 0, 1.45, 0.7, 1.1)
    for yy in (1.7, 2.7): sash(S, 0, yy, 1.32, 0.34, 0.6, 'z')
    hub = np.array([0, 4.0, 1.55]); ball(S, hub, 0.2, WOODV); tube(S, [0, 3.9, 0.8], hub, 0.14, 0.1, WOODV, 0.0, 8)
    for a in range(4):
        ang = a * math.pi / 2 + 0.5; d = np.array([math.cos(ang), math.sin(ang), 0.0]); tip = hub + d * 2.8
        tube(S, hub, tip, 0.06, 0.045, WOODV, 0.0, 6)
        for k in range(1, 6):
            p = hub + d * (0.55 + 0.42 * k); n = np.array([-d[1], d[0], 0.0]); cube(S, p + n * 0.22, (0.34, 0.34, 0.035), TRIM * 0.95, 0.0, R=rz(ang))
    cube(S, [1.9, 0.0 + 0.3, 1.2], (0.5, 0.6, 0.5), hexc('#d9cfa8')); cube(S, [1.9, 0.62, 1.2], (0.5, 0.04, 0.5), TRIM); barrel(S, -1.8, 0, 1.3)
    return S
def lumber():
    S = Scene(); pad(S, 0, 0, 5.4, 5.0)
    brick(S, -2.0, 0, -1.4, 3.2, 1.6, 2.4, BRICK); quoins(S, -2.0, 0, -1.4, 3.2, 1.6, 2.4); cornice(S, -2.0, 1.6, -1.4, 3.2, 2.4)
    roof(S, -0.4, 1.6, -0.2, 2.6, 3.4, 0.7, ROOF, 0.2, ridge='x', gable=BRICK)
    for x in (-1.4, -0.4, 0.6): sash(S, x, 0.55, 1.0, 0.4, 0.7, 'z')
    chimney(S, -1.4, 1.8, -0.6, 2.6, 0.5); smoke(S, -1.4, 4.7, -0.6, 4, 0.24)
    for k in range(3): V, F = cyl(0.55, 0.55, 0.6, 16); S.add(V, F, IRONC, 0.6, True, R=rz(math.pi / 2), t=[1.9, 0.55 + 0.05 * k, 0.6 - 0.5 * k]) if False else None
    V, F = cyl(0.62, 0.62, 0.05, 20, False); S.add(V, F, hexc('#b8bec4'), 0.9, True, R=rx(math.pi / 2), t=[1.8, 0.9, 0.4])
    for q in range(16): a = q * math.pi / 8; cube(S, [1.8 + 0.6 * math.cos(a), 0.9 + 0.6 * math.sin(a), 0.42], (0.07, 0.07, 0.03), hexc('#b8bec4'), 0.9)
    bx(S, 1.3, 0, -0.6, 1.2, 0.7, 2.4, WOODV); bx(S, 1.2, 0.7, -0.6, 1.4, 0.08, 2.5, hexc('#9a7345'))
    for r in range(3):
        for k in range(4 - r): V, F = cyl(0.24, 0.24, 1.8, 10); S.add(V, F, jit(hexc('#8a5f33'), 0.12), 0.0, True, R=rx(math.pi / 2), t=[-2.6 + 0.5 * k + 0.25 * r, 0.24 + 0.42 * r, 1.9])
    for k in range(3): bx(S, 2.6, 0.12 * k, 1.4 - 0.1 * k, 1.1, 0.1, 0.5, hexc('#d9c28a'))
    flagv(S, 2.3, 0, -1.2, 2.0)
    return S
def mining():
    S = Scene(); pad(S, 0, 0, 5.4, 5.0)
    for sx in (-1, 1): tube(S, [sx * 0.8, 0, -0.3], [sx * 0.15, 3.3, -0.3], 0.1, 0.08, IRONC, 0.5, 8); tube(S, [sx * 0.8, 0, 0.5], [sx * 0.15, 3.3, 0.5], 0.1, 0.08, IRONC, 0.5, 8)
    for yy in (0.8, 1.7, 2.6): tube(S, [-0.7 + 0.18 * yy / 0.8 * 0.5, yy, -0.3], [0.7 - 0.18 * yy / 0.8 * 0.5, yy, 0.5], 0.04, 0.04, IRONC, 0.4, 6); tube(S, [0.7 - 0.18 * yy / 0.8 * 0.5, yy, -0.3], [-0.7 + 0.18 * yy / 0.8 * 0.5, yy, 0.5], 0.04, 0.04, IRONC, 0.4, 6)
    V, F = cyl(0.52, 0.52, 0.16, 18); S.add(V, F, hexc('#3a3d42'), 0.7, True, R=rz(math.pi / 2), t=[-0.3, 3.4, 0.1]); V, F = cyl(0.52, 0.52, 0.16, 18); S.add(V, F, hexc('#3a3d42'), 0.7, True, R=rz(math.pi / 2), t=[0.3, 3.4, 0.1])
    tube(S, [0, 3.4, 0.1], [0, 0.4, 0.1], 0.015, 0.015, hexc('#2a2420'), 0.0, 4); bx(S, -0.4, 0.3, -0.1, 0.8, 0.4, 0.5, hexc('#5a5f66'), 0.5)
    brick(S, -2.6, 0, -1.4, 1.8, 1.4, 1.8, BRICK); roof(S, -1.7, 1.4, -0.5, 1.9, 2.0, 0.5, ROOF, 0.15, ridge='z', gable=BRICK); chimney(S, -2.2, 1.5, -0.9, 1.4, 0.4); smoke(S, -2.2, 3.1, -0.9, 3, 0.2)
    sash(S, -1.7, 0.5, 0.4, 0.4, 0.6, 'z'); door_v(S, -1.7, 0, 0.4, 0.5, 0.9)
    for sx in (-1, 1): bx(S, sx * 0.5 - 0.05, 0.0, 0.6, 0.1, 0.08, 2.0, hexc('#5a4a3a'))
    for k in range(10): bx(S, -0.6 + 0.0, 0.0, 0.7 + 0.18 * k, 1.3, 0.06, 0.08, hexc('#7a5f3a'))
    bx(S, -0.5, 0.08, 2.0, 1.0, 0.45, 0.8, hexc('#4a4f56'), 0.4)
    for k in range(7): ball(S, [-0.3 + 0.17 * (k % 4), 0.62 + 0.07 * (k // 4), 2.0 + 0.2 * (k % 2)], 0.17, jit(hexc('#7b4a38'), 0.2), 0.1)
    for k in range(5): ball(S, [2.2 + 0.2 * (k % 3), 0.15, -0.8 + 0.3 * k], 0.22, jit(hexc('#7b4a38'), 0.2), 0.1)
    flagv(S, 2.5, 0, 1.5, 2.0)
    return S
def dock():
    S = Scene(); bx(S, -4.0, -0.15, -1.6, 8.0, 0.2, 3.2, hexc('#6a4a2c'))
    for k in range(9): bx(S, -3.9 + k * 0.97, -0.17, -1.6, 0.08, 0.04, 3.2, hexc('#3b2a20'))
    for i in range(6):
        for sz in (-1.5, 1.5): tube(S, [-3.6 + i * 1.45, -0.9, sz], [-3.6 + i * 1.45, 0.4, sz], 0.1, 0.1, WOODV, 0.0, 6)
    brick(S, -3.6, 0.05, -1.3, 3.2, 1.9, 2.4, BRICK); quoins(S, -3.6, 0.05, -1.3, 3.2, 1.9, 2.4); cornice(S, -3.6, 1.95, -1.3, 3.2, 2.4)
    roof(S, -2.0, 1.95, -0.1, 2.6, 3.4, 0.75, ROOF, 0.2, ridge='x', gable=BRICK)
    for x in (-3.0, -2.0, -1.0): sash(S, x, 0.8, 1.1, 0.4, 0.8, 'z')
    for x in (-2.6, -1.4): door_v(S, x, 0.05, 1.1, 0.6, 0.9, False)
    chimney(S, -3.0, 2.2, -0.6, 1.0, 0.4)
    tube(S, [0.7, 0.05, 0.8], [0.7, 2.6, 0.8], 0.14, 0.11, IRONC, 0.6, 8); tube(S, [0.7, 2.6, 0.8], [2.9, 3.1, 0.8], 0.1, 0.07, IRONC, 0.6, 8); tube(S, [0.7, 1.6, 0.8], [2.0, 3.0, 0.8], 0.05, 0.05, IRONC, 0.5, 6)
    tube(S, [2.8, 3.05, 0.8], [2.8, 1.5, 0.8], 0.012, 0.012, hexc('#2a2420'), 0.0, 4); bx(S, 2.65, 1.2, 0.65, 0.3, 0.3, 0.3, hexc('#9a7345'))
    for k in range(3): crate(S, 1.6 + 0.0, 0.05 + 0.5 * k, -0.9, 0.5)
    barrel(S, 3.2, 0.05, -0.8); barrel(S, 3.6, 0.05, -1.0); barrel(S, 3.4, 0.05, -0.3)
    flagv(S, -3.9, 1.9, 1.3, 2.2)
    return S
def wonder():
    S = Scene(); pad(S, 0, 0, 10.8, 9.5)
    bx(S, -5.0, 0, -3.2, 10.0, 0.5, 6.4, GREYS); bx(S, -4.6, 0.5, -2.8, 9.2, 0.25, 5.6, GREYD)
    for sx in (-1, 1):
        for k in range(6):
            x = sx * (1.8 + 0.58 * k); h = 2.4 + 0.0 * k
            V, F = cyl(0.17, 0.17, h, 10); S.add(V, F, TRIM, 0.0, True, t=[x, 0.75, 2.4]); V, F = cyl(0.17, 0.17, h, 10); S.add(V, F, TRIM, 0.0, True, t=[x, 0.75, -2.4])
        cube(S, [sx * 3.45, 0.55, 0], (3.6, 0.12, 5.4), GREYS)
    cube(S, [0, 3.35, 2.4], (9.4, 0.2, 0.3), TRIM); cube(S, [0, 3.35, -2.4], (9.4, 0.2, 0.3), TRIM)
    for sx in (-1, 1):
        bx(S, sx * 4.4 - 0.9, 0.75, -2.5, 1.8, 2.5, 5.0, BRICK)
        for yy in (1.2, 2.2):
            for z in (-1.4, 0, 1.4): sash(S, sx * 4.4 + 0.0, yy, 2.5, 0.5, 0.8, 'z') if False else None
    for sx in (-1, 1): bx(S, sx * 3.0 - 1.2, 3.35, -2.2, 2.4, 0.9, 4.4, hexc('#9fc3d8'), 0.6)
    bx(S, -2.0, 0.75, -2.2, 4.0, 3.2, 4.4, hexc('#9fc3d8'), 0.6)
    for k in range(9): cube(S, [-1.9 + 0.475 * k, 2.3, 2.22], (0.05, 3.2, 0.05), TRIM)
    for k in range(5): cube(S, [0, 0.9 + 0.65 * k, 2.23], (4.0, 0.04, 0.04), TRIM)
    V, F = dome(2.2, 26, 10, 2.4); S.add(V, F, hexc('#a8d0e2'), 0.8, True, t=[0, 3.95, 0])
    for q in range(12): a = q * math.pi / 6; tube(S, [0, 3.95, 0], [2.2 * math.cos(a), 3.95, 2.2 * math.sin(a)], 0.03, 0.03, IRONC, 0.5, 5) if False else None
    for q in range(10):
        a = q * math.pi / 5
        for kk in range(8):
            t0 = kk / 8 * math.pi / 2; t1 = (kk + 1) / 8 * math.pi / 2
            p0 = np.array([2.2 * math.cos(t0) * math.cos(a), 3.95 + 2.4 * math.sin(t0), 2.2 * math.cos(t0) * math.sin(a)]); p1 = np.array([2.2 * math.cos(t1) * math.cos(a), 3.95 + 2.4 * math.sin(t1), 2.2 * math.cos(t1) * math.sin(a)])
            tube(S, p0, p1, 0.035, 0.035, IRONC, 0.6, 5)
    ball(S, [0, 6.4, 0], 0.2, GOLD, 0.8); tube(S, [0, 6.4, 0], [0, 7.5, 0], 0.03, 0.02, hexc('#2a2420'), 0.0, 4); flag(S, [0, 7.5, 0], 1.0, BLUE, False)
    for sx in (-1, 1):
        for sz in (-1, 1): bx(S, sx * 4.6 - 0.25, 0.5, sz * 3.0 - 0.25, 0.5, 4.3, 0.5, BRICK); chimney(S, sx * 4.6, 4.8, sz * 3.0, 0.8, 0.4)
    for sx in (-1, 1): bx(S, sx * 1.6 - 0.35, 0.0, 3.2 - 0.35, 0.7, 0.5, 0.7, GREYS)
    for k in range(7): bx(S, -1.2, 0.0 + 0.07 * k, 3.5 + 0.2 * k, 2.4, 0.07, 0.2, GREYS)
    return S

BLD = dict(house=(house, 'house', 62), town_center=(town_center, 'town_center', 116), barracks=(barracks, 'barracks', 88), archery=(archery, 'archery_range', 88), stable=(stable, 'stable', 92),
           siege_ws=(siege_ws, 'siege_workshop', 92), blacksmith=(blacksmith, 'blacksmith', 82), market=(market, 'market', 84), tower=(tower, 'watch_tower', 58), monastery=(monastery, 'monastery', 88),
           university=(university, 'university', 90), castle=(castle, 'castle', 124), tavern=(tavern, 'tavern', 76),
           farm=(plantation, 'farm', 68), mill=(mill, 'mill', 68), lumber=(lumber, 'lumber_camp', 68), mining=(mining, 'mining_camp', 68), dock=(dock, 'dock', 96), wonder=(wonder, 'wonder', 150))
if __name__ == '__main__':
    import r3d
    from PIL import Image
    ims = []
    for k, (fn, t, sz) in BLD.items():
        S = fn(); T, *_ = S.arrays(); ims.append((k, Image.fromarray(r3d.render(S, ppm=46, ss=2, W=14, H=11, ox=7, oy=0.9, yaw=0.0, shadow=False, team=False))))
    w, h = ims[0][1].size; cols = 4; rows = (len(ims) + cols - 1) // cols
    sh = Image.new('RGBA', (w * cols, h * rows), (86, 110, 64, 255))
    for i, (k, im) in enumerate(ims): sh.paste(im, ((i % cols) * w, (i // cols) * h), im)
    sh.save('/tmp/bvic_test.png'); print(sh.size, len(ims))
