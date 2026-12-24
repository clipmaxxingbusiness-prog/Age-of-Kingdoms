import sys, os, json, math, random, io, base64
sys.path.insert(0, '/home/claude/work/prev3d')
import numpy as np
from PIL import Image
import r3d, props as P, props2 as Q
from props import *
OUT = '/home/claude/work/spr_props'; os.makedirs(OUT, exist_ok=True)
HDK = 1.5
YAWS = [0.0, math.pi / 4, math.pi / 2, 3 * math.pi / 4, math.pi]

def fprad(S):
    T = np.concatenate(S.tri).reshape(-1, 3); r = np.hypot(T[:, 0], T[:, 2]); return float(np.percentile(r, 92))
def render_fr(S, ppm, W, H, ox, oy, yaw, ss=2):
    img = r3d.render(S, ppm=ppm, ss=ss, W=W, H=H, ox=ox, oy=oy, yaw=yaw, shadow=False)
    a = img[..., 3]; ys, xs = np.where(a > 10)
    if len(xs) == 0: return None
    x0, x1, y0, y1 = max(0, xs.min() - 1), xs.max() + 2, max(0, ys.min() - 1), ys.max() + 2
    return img[y0:y1, x0:x1], (ox * ppm - x0, (H - oy) * ppm - y0)
def pack(frames, maxw=1024):
    order = sorted(range(len(frames)), key=lambda i: -frames[i][0].shape[0]); x = y = rowh = 0; pos = [None] * len(frames)
    for i in order:
        h, w = frames[i][0].shape[:2]
        if x + w > maxw: x = 0; y += rowh; rowh = 0
        pos[i] = (x, y); x += w; rowh = max(rowh, h)
    A = np.zeros((y + rowh, maxw, 4), np.uint8)
    for i, (img, an) in enumerate(frames): px, py = pos[i]; h, w = img.shape[:2]; A[py:py + h, px:px + w] = img
    return A, pos
def save(key, frames, anims, ppm, fp, extra=None):
    A, pos = pack(frames); Image.fromarray(A).save(f'{OUT}/{key}.webp', 'WEBP', quality=82, alpha_quality=90, method=5)
    meta = {'anims': anims, 'ppm': ppm, 'fp': round(fp, 3), 'fr': [[int(pos[i][0]), int(pos[i][1]), int(frames[i][0].shape[1]), int(frames[i][0].shape[0]), round(float(frames[i][1][0]), 1), round(float(frames[i][1][1]), 1)] for i in range(len(frames))]}
    if extra: meta.update(extra)
    json.dump(meta, open(f'{OUT}/{key}.json', 'w'), separators=(',', ':')); print(key, A.shape, os.path.getsize(f'{OUT}/{key}.webp') // 1024, 'KB', flush=True)
def bake_static(key, S, ppm=44, W=9, H=12, ox=4.5, oy=0.6, yaw=0.0):
    ppm = int(ppm * HDK); H += 1.2; oy += 1.2; W += 1; ox += 0.5
    f = render_fr(S, ppm, W, H, ox, oy, yaw); save(key, [f], {'stand': [[0] * 5]}, ppm, fprad(S))

# ---------------- glass relic
def relic_glass():
    S = Scene(); plinth(S); y = 0.55
    V, F = r3d.lathe([(1e-7, 0), (0.45, 0), (0.42, 0.5), (0.3, 0.95), (0.4, 1.2), (0.3, 1.45), (1e-7, 1.5)], 12); S.add(V, F, C(GOLD2), 0.55, True, t=(0, y, 0))
    ball(S, (0, y + 1.75, 0), 0.3, C(GOLD), 0.6); ball(S, (0, y + 1.7, 0.28), 0.06, C('#c8283c'), 0.8, seg=6, rings=4)
    for sgn in (-1, 1): tube(S, (sgn * 0.3, y + 1.2, 0), (sgn * 0.65, y + 0.7, 0.2), 0.09, 0.07, C(GOLD2), 0.5, seg=6)
    return S
def glass_case():
    S = Scene(); y0, y1, w = 0.55, 2.55, 0.85; gl = C('#bfe6f2')
    # panes (thin boxes) and frame
    for sx in (-1, 1): cube(S, (sx * w, (y0 + y1) / 2, 0), (0.03, y1 - y0, 2 * w), gl, 0.9)
    for sz in (-1, 1): cube(S, (0, (y0 + y1) / 2, sz * w), (2 * w, y1 - y0, 0.03), gl, 0.9)
    cube(S, (0, y1, 0), (2 * w, 0.03, 2 * w), gl, 0.9)
    return S
def frame_case():
    S = Scene(); y0, y1, w = 0.55, 2.55, 0.85; fc = C('#e8f6fb')
    for sx in (-1, 1):
        for sz in (-1, 1): tube(S, (sx * w, y0, sz * w), (sx * w, y1, sz * w), 0.045, 0.045, fc, 0.9, seg=5)
    for yy in (y0, y1):
        for sx in (-1, 1): tube(S, (sx * w, yy, -w), (sx * w, yy, w), 0.04, 0.04, fc, 0.9, seg=5); tube(S, (-w, yy, sx * w), (w, yy, sx * w), 0.04, 0.04, fc, 0.9, seg=5)
    return S
def bake_relic():
    ppm, W, H, ox, oy = 90, 6, 8, 3, 1.5
    a = r3d.render(relic_glass(), ppm=ppm, ss=2, W=W, H=H, ox=ox, oy=oy, yaw=0.6, shadow=False).astype(np.float32)
    g = r3d.render(glass_case(), ppm=ppm, ss=2, W=W, H=H, ox=ox, oy=oy, yaw=0.6, shadow=False).astype(np.float32)
    f = r3d.render(frame_case(), ppm=ppm, ss=2, W=W, H=H, ox=ox, oy=oy, yaw=0.6, shadow=False).astype(np.float32)
    out = a.copy()
    ga = g[..., 3:4] / 255 * 0.26; out[..., :3] = out[..., :3] * (1 - ga) + g[..., :3] * ga; out[..., 3:4] = np.maximum(out[..., 3:4], ga * 255 * 0.9)
    fa = f[..., 3:4] / 255 * 0.7; out[..., :3] = out[..., :3] * (1 - fa) + f[..., :3] * fa; out[..., 3:4] = np.maximum(out[..., 3:4], fa * 255)
    img = np.clip(out, 0, 255).astype(np.uint8); al = img[..., 3]; ys, xs = np.where(al > 8)
    x0, x1, y0, y1 = max(0, xs.min() - 1), xs.max() + 2, max(0, ys.min() - 1), ys.max() + 2
    save('relic_idol', [(img[y0:y1, x0:x1], (ox * ppm - x0, (H - oy) * ppm - y0))], {'stand': [[0] * 5]}, ppm, 1.0)

# ---------------- trees, mines, food
def trees():
    TV = {'oak': lambda v: P.oak(1 + v), 'maple': lambda v: P.oak(11 + v, '#c8581f', '#e8a02a'), 'birch': lambda v: P.birch(21 + v, '#6a9a3a', '#b0cc50'),
          'pine': lambda v: P.pine(31 + v), 'snowpine': lambda v: P.pine(41 + v, '#2c5d4a', '#41806a', True), 'snowfir': lambda v: P.pine(51 + v, '#25495a', '#3c6b7c', True),
          'palm': lambda v: Q.palm2(61 + v), 'acacia': lambda v: P.acacia(71 + v), 'jungle': lambda v: P.jungle(81 + v), 'banyan': lambda v: P.jungle(91 + v)}
    for k, fn in TV.items():
        for v in range(3):
            S = fn(v)
            if k in ('pine', 'snowpine', 'snowfir'): S.k = 0.9 + 0.12 * v
            bake_static(f'tree_{k}_{v}', S, 44, 9, 12, 4.5, 0.6, [0.0, 1.0, 2.0][v] * 1.1)
def mines():
    G = [P.gold_a, Q.vein_cliff, P.gold_c, P.gold_d, Q.ore_cart]
    for i, fn in enumerate(G): bake_static(f'gold_{i}', fn(), 48, 9, 7, 4.5, 0.8, 0.0)
    St = [P.stone_a, P.stone_b, P.stone_c, P.stone_d, Q.basalt2]
    for i, fn in enumerate(St): bake_static(f'stone_{i}', fn(), 48, 9, 7, 4.5, 0.8, 0.0)
def food():
    def single(col_leaf, col_berry, seed):
        S = Scene(); P.bush(S, (0, 0, 0), 1.5, col_leaf, col_berry, 26, seed); P.bush(S, (0.9, 0, 0.5), 0.8, col_leaf, col_berry, 8, seed + 3); return S
    bake_static('food_red', single('#3f7a35', '#d63a3a', 1), 52, 6, 5, 3, 0.6, 0.0); bake_static('food_blue', single('#2f6a45', '#3b4fb0', 4), 52, 6, 5, 3, 0.6, 0.0)
    bake_static('food_apple', Q.fruit_tree(), 48, 8, 8, 4, 0.6, 0.3); bake_static('food_grape', P.food_c(), 48, 8, 6, 4, 0.7, 0.3); bake_static('food_mush', Q.mushrooms2(), 60, 6, 5, 3, 0.6, 0.0)

# ---------------- animals from the game's own parameter table
SPJ = json.load(open('/tmp/sp.json'))
def horns(S, a, kind, sz, col='#d8caa4'):
    a = np.array(a, float)
    if kind == 'short': tube(S, a, a + np.array([-0.05, 0.28, sz * 0.12]), 0.05, 0.02, C(col), seg=5)
    elif kind == 'back': b = a + np.array([-0.1, 0.35, sz * 0.05]); tube(S, a, b, 0.05, 0.035, C(col), seg=5); tube(S, b, b + np.array([-0.35, 0.12, sz * 0.02]), 0.035, 0.012, C(col), seg=5)
    elif kind == 'lyre': b = a + np.array([0.0, 0.3, sz * 0.18]); tube(S, a, b, 0.03, 0.025, C('#2a2218'), seg=5); tube(S, b, b + np.array([0.05, 0.28, sz * -0.05]), 0.025, 0.01, C('#2a2218'), seg=5)
    elif kind == 'straight': tube(S, a, a + np.array([-0.55, 0.8, sz * 0.06]), 0.04, 0.012, C('#2a2218'), seg=5)
    elif kind == 'curved': b = a + np.array([0.0, 0.1, sz * 0.3]); tube(S, a, b, 0.06, 0.04, C('#d8d0b8'), seg=5); tube(S, b, b + np.array([0.0, 0.3, sz * 0.05]), 0.04, 0.012, C('#d8d0b8'), seg=5)
    elif kind == 'spiral':
        p = a
        for i in range(5): n = p + np.array([-0.03 * i, 0.13, sz * 0.05 * math.sin(i * 1.3)]); tube(S, p, n, 0.03, 0.025, C('#2a2218'), seg=5); p = n
def mk_animal(name, sp, ph=None):
    k = 0.17; feats = sp.get('feats') or []; fs = ' '.join(feats)
    L = sp['bl'] * k; H = sp['bh'] * 0.14; leg = sp['ll'] * 0.095; legr = sp['lw'] * 0.075 / 1.55; nk = sp['nk']
    nx = 0.35 + 0.07 * nk[0]; ny = -nk[1] * 0.13 + (0.25 if nk[1] > -2 else 0)
    if name == 'giraffe': ny = 4.0
    head = sp['hh'] * 0.095 / 1.22; snout = sp['hl'] * 0.05; ear = 0.3 if sp.get('ears') == 'long' else 0.14
    S = quad(sp['col'], sp['bel'], L, H, leg, legr, (nx, ny), head, snout, 0.3, ear, kind='deer' if 'antlers' in fs else 'plain', ph=ph, seed=len(name), hoof=sp['dk'])
    hx, hy, by = S.hx, S.hy, S.by; dk = sp['dk']
    if 'antlers' in fs:
        big = 'big' in fs; pal = 'palm' in fs
        for sz in (-1, 1):
            a = np.array([hx, hy + 0.25, sz * 0.13])
            if pal:
                b = a + np.array([0, 0.2, sz * 0.7]); tube(S, a, b, 0.05, 0.04, C('#cdbd98'), seg=5)
                V, F = r3d.prism([(0, 0), (0.15, 0.55), (0.05, 0.85), (-0.3, 0.75), (-0.45, 0.4), (-0.2, 0.2)], 0.05); S.add(V, F, C('#cdbd98'), 0.0, False, R=rx(sz * 0.55), t=b)
            else:
                m = 0.8 if big else 0.5; tube(S, a, a + np.array([-0.1, m, sz * 0.15]), 0.04, 0.03, C('#d8caa4'), seg=5)
                for kk in range(4 if big else 3): p = a + np.array([-0.1 + 0.06 * kk, m + 0.12 * kk * (1.2 if big else 1), sz * (0.15 + 0.12 * kk)]); tube(S, p, p + np.array([0.2, 0.28, sz * 0.05]), 0.03, 0.015, C('#d8caa4'), seg=5)
    for fz in feats:
        if fz.startswith('horns:'):
            for sz in (-1, 1): horns(S, [hx - 0.02, hy + 0.2, sz * 0.09], fz.split(':')[1], sz)
        if fz in ('tusks', 'tusksBig'):
            tl = 0.25 if fz == 'tusks' else 0.5
            for sz in (-1, 1): tube(S, (hx + head * 0.9 + snout * 0.5, hy - head * 0.3, sz * 0.12), (hx + head * 0.9 + snout * 0.8, hy - head * 0.3 + tl, sz * 0.2), 0.04, 0.012, C('#efe6cf'), seg=5)
        if fz in ('bristle', 'mane', 'shaggy'):
            for i in range(8): x = L * 0.4 - i * L * 0.11; ball(S, (x, by + H * 0.45 + (0.05 if fz != 'mane' else 0.0), 0), 0.1, C(dk), 0.0, sc=(0.6, 1.4, 0.45), seg=5, rings=3)
            if fz in ('mane', 'shaggy'):
                for i in range(4): ball(S, (hx - 0.25 - i * 0.18, hy - 0.1 - i * 0.18, 0), 0.14, C(dk), 0.0, sc=(1, 1.2, 0.7), seg=6, rings=4)
        if fz == 'hump': ball(S, (L * 0.22, by + H * 0.5, 0), 1, C(sp['col']), 0.0, sc=(0.4, H * 0.38, H * 0.4), seg=9, rings=6)
        if fz == 'stripes':
            for i in range(9):
                u = -0.85 + i * 0.2; rr = math.sqrt(max(0.05, 1 - u * u))
                for sz in (-1, 1): ball(S, (u * L * 0.5, by, sz * H * 0.5 * rr * 0.985), 1, C('#26221e'), 0.0, sc=(0.05, H * 0.46 * rr, 0.05), seg=6, rings=4)
        if fz == 'spots':
            rnd = random.Random(3)
            for i in range(14):
                u = rnd.uniform(-0.8, 0.8); rr = math.sqrt(max(0.05, 1 - u * u)); sz = rnd.choice((-1, 1)); ball(S, (u * L * 0.5, by + rnd.uniform(-0.2, 0.25), sz * H * 0.5 * rr * 0.98), 0.12, C('#8a5a24'), 0.0, sc=(1, 1, 0.3), seg=6, rings=4)
        if fz == 'ossicones':
            for sz in (-1, 1): tube(S, (hx - 0.05, hy + 0.3, sz * 0.07), (hx - 0.05, hy + 0.55, sz * 0.07), 0.04, 0.03, C('#6a4a2a'), seg=5); ball(S, (hx - 0.05, hy + 0.57, sz * 0.07), 0.05, C('#4a3220'), 0.0, seg=5, rings=3)
        if fz in ('tapir', 'snout', 'blunt', 'bignose'): ball(S, (hx + head * 1.2 + snout * 0.5, hy - head * 0.2, 0), 1, C(sp['bel'] if fz != 'bignose' else sp['col']), 0.0, sc=(snout * 0.9, head * 0.55, head * 0.55))
        if fz == 'trunk':
            pts = [(hx + 0.55, hy - 0.25), (hx + 0.8, hy - 0.8), (hx + 0.8, hy - 1.35), (hx + 0.95, hy - 1.7), (hx + 1.15, hy - 1.75)]
            for i in range(4): tube(S, (pts[i][0], pts[i][1], 0), (pts[i + 1][0], pts[i + 1][1], 0), 0.2 - 0.03 * i, 0.17 - 0.03 * i, C(sp['col']), seg=8)
            for sz in (-1, 1): ball(S, (hx - 0.3, hy - 0.1, sz * 0.5), 1, shade(sp['col'], 0.9), 0.0, sc=(0.1, 0.65, 0.55), seg=9, rings=6)
        if fz == 'tusksBig':
            pass
    return S
def birds():
    for name in ('ostrich', 'turkey'):
        sp = SPJ[name]; ppm = int(40 * HDK); W, H, ox, oy = 9, 9, 4.5, 1.2; frames = []; stand = []; walk = [[] for _ in range(4)]
        for Y in YAWS:
            yaw = Y - math.pi / 2
            frames.append(render_fr(Q.bird(name, None), ppm, W, H, ox, oy, yaw)); stand.append(len(frames) - 1)
            for w in range(4): frames.append(render_fr(Q.bird(name, w * math.pi / 2), ppm, W, H, ox, oy, yaw)); walk[w].append(len(frames) - 1)
        save('an_' + name, frames, {'stand': [stand], 'walk': walk}, ppm, 1.0)
def animals():
    skip = {'ostrich', 'turkey'}
    for name, sp in SPJ.items():
        if name in skip: continue
        ppm = int((40 if sp['r'] < 20 else 32) * HDK); W, H, ox, oy = 9, 9, 4.5, 1.2
        frames = []; stand = []; walk = [[] for _ in range(4)]
        for yi, Y in enumerate(YAWS):
            yaw = Y - math.pi / 2
            f = render_fr(mk_animal(name, sp, None), ppm, W, H, ox, oy, yaw); frames.append(f); stand.append(len(frames) - 1)
            for w in range(4): f = render_fr(mk_animal(name, sp, w * math.pi / 2), ppm, W, H, ox, oy, yaw); frames.append(f); walk[w].append(len(frames) - 1)
        save('an_' + name, frames, {'stand': [stand], 'walk': walk}, ppm, 1.0)
if __name__ == '__main__':
    for a in sys.argv[1:] or ['relic', 'trees', 'mines', 'food', 'animals']:
        {'relic': bake_relic, 'trees': trees, 'mines': mines, 'food': food, 'animals': animals, 'birds': birds}[a]()
