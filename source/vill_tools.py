"""Villager tool + carry sets: axe, pickaxe, hammer, fishing rod, basket, and walking while carrying wood / stone / gold / food / fish.
usage (inside a bake process, after bake / civ skin are set up):  import vill_tools; vill_tools.install(); vill_tools.bake_all(OUTDIR)"""
import sys, math; sys.path.insert(0, '/home/claude/work/prev3d')
import numpy as np
import rig, r3d, goth, gen, bake
from r3d import *
from goth import hp, hexc

def V(*a): return np.array(a, float)
WOOD = hexc('#8a5a2e'); WOODD = hexc('#6a4220'); WOODL = hexc('#c9a066'); STEEL = hexc('#b3b9c0'); IRON = hexc('#5f666e')

# ------------------------------------------------------------------ tools (all in the upper-body frame; hand s holds the grip)
def _shaft(S, h, d, p, back, ln, r0=0.034, r1=0.028):
    base = h - d * back; tube(S, base, base + d * ln, r0, r1, p['shaft'], 0.0, 8); return base + d * ln
def kit_axe_v(S, WR, p, P):
    h = hp(WR, -1); d = norm(P.get('hd', [0.05, 0.9, 0.35])); t = _shaft(S, h, d, p, 0.30, 1.0)
    side = norm(np.cross(d, [0, 0, 1])); fwd = np.cross(d, side)
    V_, F = prism([(0, -0.2), (0.0, 0.16), (0.27, 0.27), (0.36, 0.0), (0.27, -0.27)], 0.03)
    S.add(V_, F, STEEL, 0.9, False, R=np.column_stack([d, side, fwd]), t=t - d * 0.12)
    tube(S, t - d * 0.12, t + d * 0.05, 0.05, 0.05, IRON, 0.6, 8)
    ball(S, [0, 1.28, -0.22], 1.0, hexc('#c8b890'), 0.0, sc=(0.15, 0.18, 0.11))
def kit_pick_v(S, WR, p, P):
    h = hp(WR, -1); d = norm(P.get('hd', [0.05, 0.9, 0.35])); t = _shaft(S, h, d, p, 0.30, 1.05)
    side = norm(np.cross(d, [0, 0, 1])); fwd = np.cross(d, side)
    tube(S, t - d * 0.05, t + d * 0.06, 0.06, 0.06, IRON, 0.5, 8)
    for sg in (-1, 1):
        a = t + side * sg * 0.05; b = t + side * sg * 0.42 - d * 0.14; tube(S, a, b, 0.05, 0.012, STEEL, 0.9, 6)
    ball(S, [0, 1.28, -0.22], 1.0, hexc('#8a8a86'), 0.0, sc=(0.15, 0.18, 0.11))
def kit_hammer_v(S, WR, p, P):
    h = hp(WR, 1); d = norm(P.get('hd', [0.0, 0.9, 0.4])); base = h - d * 0.08; tip = base + d * 0.5
    tube(S, base, tip, 0.034, 0.03, p['shaft'], 0.0, 8)
    side = V(1, 0, 0); cube(S, tip + d * 0.02, (0.24, 0.13, 0.13), hexc('#6c727a'), 0.7, R=np.column_stack([side, d, np.cross(side, d)]))
    # a plank held in the other hand
    hl = hp(WR, -1); cube(S, hl + [0.0, 0.0, 0.16], (0.07, 0.04, 0.46), WOODL, 0.1, R=rx(-0.2))
    ball(S, [0, 1.28, -0.22], 1.0, hexc('#c8b890'), 0.0, sc=(0.15, 0.18, 0.11))
def kit_rod_v(S, WR, p, P):
    h = hp(WR, 1); d = norm(P.get('hd', [0.05, 0.5, 0.85])); base = h - d * 0.35; tip = base + d * 2.3
    n = 10; pts = [base + d * 2.3 * (i / n) + V(0, -0.05 * (i / n) ** 2 * 2.0 * 0, 0) for i in range(n + 1)]
    # the rod bends a little under the weight of the line
    bend = np.array([0, -1, 0.0]) * 0.17
    pts = [base + d * 2.3 * (i / n) + bend * (i / n) ** 2 for i in range(n + 1)]
    for i in range(n): tube(S, pts[i], pts[i + 1], 0.032 - 0.02 * i / n, 0.032 - 0.02 * (i + 1) / n, p['shaft'], 0.0, 6)
    tip = pts[-1]; bob = tip + V(0.0, -0.95 + 0.0, 0.08 * 0)
    tube(S, tip, bob, 0.012, 0.012, hexc('#f4f0e0'), 0.0, 4); ball(S, bob + V(0, -0.02, 0), 0.08, hexc('#d63a3a'), 0.6)
    hl = hp(WR, -1); ball(S, [0, 1.28, -0.22], 1.0, hexc('#c8b890'), 0.0, sc=(0.15, 0.18, 0.11))
def kit_basket_v(S, WR, p, P):
    # wicker basket on the left hip, berries spilling over the top
    c = V(-0.40, 0.88, 0.16)
    V_, F = r3d.lathe([(1e-7, 0.0), (0.17, 0.0), (0.22, 0.16), (0.24, 0.3), (0.22, 0.31), (1e-7, 0.29)], 12); S.add(V_, F, hexc('#b88a48'), 0.1, True, t=c - V(0, 0.15, 0))
    for i in range(7): a = i * 0.9; ball(S, c + V(0.09 * math.cos(a), 0.17 + 0.03 * (i % 3), 0.09 * math.sin(a)), 0.05, [hexc('#d63a3a'), hexc('#3b4fb0'), hexc('#6aa84a')][i % 3], 0.5)
    tube(S, c + V(0.2, 0.28, 0), c + V(0.0, 0.46, 0), 0.012, 0.012, hexc('#8a6a38'), 0.0, 6); tube(S, c + V(0.0, 0.46, 0), c + V(-0.2, 0.28, 0), 0.012, 0.012, hexc('#8a6a38'), 0.0, 6)
def _sack_on_back(S, col):
    ball(S, [0.04, 1.27, -0.26], 1.0, col, 0.0, sc=(0.24, 0.27, 0.17), seg=12, rings=8); ball(S, [0.04, 1.56, -0.24], 1.0, col * 0.8, 0.0, sc=(0.1, 0.07, 0.08))
    tube(S, [-0.12, 1.5, 0.0], [0.04, 1.36, -0.22], 0.012, 0.012, hexc('#6a5238'), 0.0, 6); tube(S, [0.2, 1.5, 0.0], [0.04, 1.36, -0.22], 0.012, 0.012, hexc('#6a5238'), 0.0, 6)
def kit_c_wood(S, WR, p, P):
    # a bundle of logs on the right shoulder
    c = V(0.18, 1.56, -0.02); d = norm([0.12, -0.18, 1.0]); n = 3
    for i, off in enumerate([V(0, 0, 0), V(0.0, 0.17, 0.0), V(0.15, 0.07, 0.0)]):
        a = c + off - d * 0.5; b = c + off + d * 0.5; tube(S, a, b, 0.085, 0.085, WOOD, 0.0, 8); ball(S, b, 0.085, WOODL, 0.0, sc=(1, 1, 0.12), R=align_y(d) @ rx(0), seg=8, rings=4)
    tube(S, c + V(-0.05, 0.12, 0.25), c + V(0.1, 0.12, 0.25), 0.015, 0.015, hexc('#d8c8a0'), 0.0, 5)
def kit_c_sack(col):
    def k(S, WR, p, P): _sack_on_back(S, col)
    return k
def kit_c_food(S, WR, p, P):
    c = V(0.0, 0.98, 0.34); V_, F = r3d.lathe([(1e-7, 0.0), (0.2, 0.0), (0.27, 0.17), (0.3, 0.3), (0.27, 0.31), (1e-7, 0.29)], 12); S.add(V_, F, hexc('#b88a48'), 0.1, True, t=c - V(0, 0.15, 0))
    for i in range(10): a = i * 0.7 + 0.3; r = 0.14 * (0.4 + 0.6 * ((i * 37) % 10) / 10); ball(S, c + V(r * math.cos(a), 0.17 + 0.03 * (i % 3), r * math.sin(a)), 0.05, [hexc('#d63a3a'), hexc('#3b4fb0'), hexc('#d9c26a'), hexc('#6aa84a')][i % 4], 0.5)
def kit_c_fish(S, WR, p, P):
    c = V(0.0, 0.98, 0.34); V_, F = r3d.lathe([(1e-7, 0.0), (0.2, 0.0), (0.27, 0.17), (0.3, 0.3), (0.27, 0.31), (1e-7, 0.29)], 12); S.add(V_, F, hexc('#9a7a48'), 0.1, True, t=c - V(0, 0.15, 0))
    for i in range(4):
        a = i * 1.5; q = c + V(0.1 * math.cos(a), 0.28 + 0.02 * i, 0.1 * math.sin(a)); ball(S, q, 1.0, hexc('#8fb4c8') if i % 2 else hexc('#c8a050'), 0.5, sc=(0.17, 0.06, 0.07), R=ry(a)); ball(S, q + V(0.15 * math.cos(a), 0, -0.15 * math.sin(a)), 1.0, hexc('#6a8a9a'), 0.2, sc=(0.05, 0.08, 0.02))

# ------------------------------------------------------------------ pose sets
def _tool_poses(P, keys, hand_main=-1, second=0.42):
    out = []
    for h, d, ln, tw in keys:
        d = norm(d); Q = dict(P); hh = V(*h)
        if hand_main == -1: H = {-1: tuple(hh), 1: tuple(hh - d * second + [0.05, 0, 0])}
        else: H = {1: tuple(hh), -1: tuple(hh - d * second - [0.05, 0, 0])}
        Q.update(hands=H, hd=tuple(d), lean=ln, twist=tw, hyaw=-tw * 0.6); out.append(Q)
    return out
def fight_axe(P):
    return _tool_poses(P, [((-0.2, 1.30, 0.30), (0.08, 0.8, 0.6), 0.02, 0.0), ((-0.24, 1.78, -0.10), (0.0, 1.0, -0.30), -0.14, -0.38), ((-0.20, 1.52, 0.18), (0.0, 0.75, 0.66), 0.06, -0.1),
                            ((-0.14, 0.90, 0.55), (0.0, -0.45, 0.89), 0.34, 0.26), ((-0.14, 0.88, 0.56), (0.0, -0.40, 0.92), 0.36, 0.26), ((-0.2, 1.20, 0.36), (0.05, 0.6, 0.8), 0.14, 0.08)], second=0.36)
def fight_pick(P):
    return _tool_poses(P, [((-0.2, 1.40, 0.20), (0.05, 0.9, 0.45), 0.0, 0.0), ((-0.24, 1.88, -0.14), (0.0, 1.0, -0.20), -0.2, -0.42), ((-0.20, 1.55, 0.20), (0.0, 0.7, 0.7), 0.04, -0.1),
                           ((-0.12, 0.82, 0.58), (0.0, -0.55, 0.83), 0.38, 0.28), ((-0.12, 0.84, 0.56), (0.0, -0.50, 0.86), 0.36, 0.28), ((-0.18, 1.0, 0.45), (0.0, -0.2, 0.97), 0.26, 0.15)], second=0.36)
def fight_hammer(P):
    keys = [((0.24, 1.28, 0.34), (0.0, 0.9, 0.35), 0.05, 0.0), ((0.26, 1.46, 0.28), (0.0, 1.0, 0.05), 0.03, -0.05), ((0.22, 1.14, 0.46), (0.0, 0.2, 0.98), 0.09, 0.05),
            ((0.20, 1.0, 0.52), (0.0, -0.15, 0.99), 0.11, 0.08), ((0.22, 1.2, 0.42), (0.0, 0.5, 0.85), 0.07, 0.02), ((0.26, 1.42, 0.3), (0.0, 0.95, 0.2), 0.04, -0.04)]
    out = []
    for h, d, ln, tw in keys:
        Q = dict(P); Q.update(hands={1: h, -1: (-0.15, 1.08, 0.50)}, hd=d, lean=ln, twist=tw, hyaw=-tw * 0.5); out.append(Q)
    return out
def fight_rod(P):
    keys = [((0.24, 1.24, 0.34), (0.05, 0.5, 0.86), 0.0), ((0.24, 1.36, 0.28), (0.05, 0.85, 0.5), -0.05), ((0.24, 1.40, 0.26), (0.05, 0.95, 0.30), -0.08),
            ((0.24, 1.26, 0.36), (0.05, 0.42, 0.9), 0.04), ((0.24, 1.2, 0.38), (0.05, 0.3, 0.95), 0.05), ((0.24, 1.22, 0.36), (0.05, 0.42, 0.9), 0.02)]
    out = []
    for h, d, ln in keys:
        Q = dict(P); Q.update(hands={1: h, -1: (-0.05, 1.22, 0.30)}, hd=d, lean=ln, twist=0.0, hyaw=0.0); out.append(Q)
    return out
def fight_basket(P):
    keys = [((0.30, 0.62, 0.55), 0.38, 0.05), ((0.32, 0.50, 0.58), 0.46, 0.08), ((0.20, 0.84, 0.42), 0.22, 0.0), ((-0.28, 0.96, 0.34), 0.10, -0.1), ((-0.30, 0.98, 0.32), 0.10, -0.1), ((0.20, 0.7, 0.5), 0.30, 0.04)]
    out = []
    for h, ln, tw in keys:
        Q = dict(P); Q.update(hands={1: h, -1: (-0.34, 0.92, 0.28)}, hd=(0, 1, 0.1), lean=ln, twist=tw, hyaw=-tw * 0.5, hip=P['hip'] - 0.05 * ln / 0.4); out.append(Q)
    return out

# name: (kit, fight fn or None, carried-pose dict used for walking)
SETS = {
    'villager_axe': (kit_axe_v, fight_axe, dict(hands={1: (0.27, 0.98, 0.14), -1: (-0.24, 1.32, 0.12)}, hd=(0.15, 1.0, -0.35))),
    'villager_pick': (kit_pick_v, fight_pick, dict(hands={1: (0.27, 0.98, 0.14), -1: (-0.24, 1.32, 0.12)}, hd=(0.15, 1.0, -0.35))),
    'villager_hammer': (kit_hammer_v, fight_hammer, dict(hands={1: (0.26, 0.96, 0.22), -1: (-0.28, 1.0, 0.2)}, hd=(0.0, -0.9, 0.3))),
    'villager_rod': (kit_rod_v, fight_rod, dict(hands={1: (0.26, 1.18, 0.3), -1: (-0.1, 1.1, 0.26)}, hd=(0.05, 0.75, 0.65))),
    'villager_basket': (kit_basket_v, fight_basket, dict(hands={1: (0.27, 0.98, 0.14), -1: (-0.34, 0.92, 0.28)}, hd=(0, 1, 0.1))),
    'villager_c_wood': (kit_c_wood, None, dict(hands={1: (0.30, 1.52, 0.18), -1: (-0.26, 1.08, 0.2)}, hd=(0, 1, 0.1))),
    'villager_c_stone': (kit_c_sack(hexc('#8a8a86')), None, dict(hands={1: (0.24, 1.46, 0.02), -1: (-0.24, 1.46, 0.02)}, hd=(0, 1, 0.1))),
    'villager_c_gold': (kit_c_sack(hexc('#d9b23a')), None, dict(hands={1: (0.24, 1.46, 0.02), -1: (-0.24, 1.46, 0.02)}, hd=(0, 1, 0.1))),
    'villager_c_food': (kit_c_food, None, dict(hands={1: (0.30, 1.0, 0.34), -1: (-0.30, 1.0, 0.34)}, hd=(0, 1, 0.1))),
    'villager_c_fish': (kit_c_fish, None, dict(hands={1: (0.30, 1.0, 0.34), -1: (-0.30, 1.0, 0.34)}, hd=(0, 1, 0.1))),
}
FIGHT = {'villager_axe': fight_axe, 'villager_pick': fight_pick, 'villager_hammer': fight_hammer, 'villager_rod': fight_rod, 'villager_basket': fight_basket}

_orig_pf = None
def install():
    global _orig_pf
    if _orig_pf is not None: return
    _orig_pf = bake.poses_for
    def pf(cap, style):
        if style.startswith('vt:'):
            name = style[3:]; fr = _orig_pf(cap, 'work'); P = bake.merged(cap['pose'])
            if name in FIGHT: fr['fight'] = FIGHT[name](P)
            return fr
        return _orig_pf(cap, style)
    bake.poses_for = pf

def builder(name):
    kit, fight, carry = SETS[name]
    def b():
        orig = rig.build
        def w(kind, pose, pal, scene=None):
            pose = dict(pose); pose.update(carry); pal = dict(pal); pal['kit'] = kit; return orig(kind, pose, pal, scene)
        rig.build = w
        try: return gen.villager()
        finally: rig.build = orig
    return b

def tabs():
    return {n: (builder(n), 'vt:' + n, dict(W=4.6, H=3.6, ox=2.3, oy=0.4) if n == 'villager_rod' else {}) for n in SETS}
def bake_all(only=None):
    install(); T = tabs()
    for n in (only or SETS):
        bake.bake_unit(n, T, only_anims=('walk', 'fight') if n in FIGHT else ('walk',))
