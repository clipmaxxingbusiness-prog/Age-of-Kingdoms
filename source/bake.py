"""Sprite baker: renders every pose of every unit, packs frames into atlases (+ team-colour masks), writes JSON meta."""
import sys, math, os, json, time, io; sys.path.insert(0, '/home/claude/work/prev3d')
import numpy as np, cv2
from PIL import Image
import os as _os
if _os.environ.get('CIV'):
    import skin as _skin; _skin.install(getattr(_skin, _os.environ['CIV'].upper()))
import rig, r3d, anim, goth, goth_t
from r3d import *

CIV = os.environ.get('CIV', '')
OUT = os.environ.get('BAKE_OUT') or ('/home/claude/work/sprites' + ('_' + CIV if CIV else ''))
os.makedirs(OUT, exist_ok=True)
PPM = int(__import__('os').environ.get('BAKE_PPM', '30'))
SS = int(os.environ.get('BAKE_SS', '3'))
YAWS = [0.0, math.pi / 4, math.pi / 2, 3 * math.pi / 4, math.pi]     # S, SE, E, NE, N  (the other three are mirrored in game)
TEAM = np.array([0.0, 0.85, 0.25]); TEAM2 = np.array([0.0, 0.76, 0.22])

# ---- team colour: any scene colour that matches one of these becomes the team sentinel colour
TEAM_MAP = {}
def team_on(*hexes, dark=False):
    for h in hexes: TEAM_MAP[tuple(np.round(hexc(h) * 255).astype(int))] = TEAM2 if dark else TEAM
_orig_add = Scene.add
def _add(self, V, F, color, *a, **k):
    c = np.asarray(color, float)
    if c.ndim == 1:
        key = tuple(np.round(c * 255).astype(int))
        if key in TEAM_MAP: color = TEAM_MAP[key]
    return _orig_add(self, V, F, color, *a, **k)
Scene.add = _add
def set_team_colours(light=(), dark=()):
    TEAM_MAP.clear(); team_on(*light); team_on(*dark, dark=True)

# ---- capture how a builder calls rig.build
_rb = rig.build
def capture(builder, *args):
    cap = {}
    def w(kind, pose, pal, scene=None):
        cap.update(kind=kind, pose=dict(pose), pal=pal); return _rb(kind, pose, pal, scene)
    rig.build = w
    try: builder(*args)
    finally: rig.build = _rb
    return cap

DEF = dict(hip=0.93, lean=0.0, twist=0.0, hyaw=0.0, hpitch=0.0, feet={1: (0.11, 0.05, 0.06), -1: (-0.11, 0.05, -0.05)}, hands={1: (0.30, 1.14, 0.30), -1: (-0.26, 1.15, 0.28)},
           spear=dict(d=(0.0, 1.0, 0.0), g=1.15, hand=-1), shield=None)
def merged(pose):
    P = dict(DEF); P.update(pose); return P
def V3(*a): return np.array(a, float)

# =============================================================== animation poses
def walk_gait(P, k, n=8, stride=0.30, lift=0.14, bob=0.025, lean=0.05, twist=0.09):
    p = 2 * math.pi * k / n; s, c = math.sin(p), math.cos(p)
    f1 = P['feet'][1]; f2 = P['feet'][-1]; zc = 0.5 * (f1[2] + f2[2]); x1 = abs(f1[0]) * 0.92
    Q = dict(P)
    Q['feet'] = {1: (x1, 0.05 + lift * max(0, -c), zc - stride * s), -1: (-x1, 0.05 + lift * max(0, c), zc + stride * s)}
    Q['hip'] = P['hip'] - 0.015 + bob * math.cos(2 * p); Q['lean'] = P['lean'] + lean * 0.4
    Q['twist'] = P['twist'] * 0.3 - twist * s; Q['hyaw'] = P['hyaw'] * 0.3 + twist * s
    return Q, s, c, p
def bobhands(P, dy):
    H = {}
    for sd, h in P['hands'].items():
        h = np.asarray(h, float); H[sd] = tuple(h + ([0, dy, 0] if any(abs(h) > 1e-6) else 0))
    return H
def lunge(P, L, hip=0.10):
    Q = dict(P); Q['feet'] = {1: (0.17, 0.05, 0.07 + 0.25 * L), -1: (-0.17, 0.05, -0.04 - 0.26 * L)}; Q['hip'] = P['hip'] - hip * L; return Q

def lerp(a, b, t): return tuple((1 - t) * np.asarray(a, float) + t * np.asarray(b, float))
def key_interp(keys, k, n):
    """keys: list of dicts of numeric/tuple values; pick keyframe k (already n samples) – returns dict"""
    return keys[k]

# ---------------- generic die: stagger, then fall backwards
def die_frames(P, kind, spear_style=None, nsp=6, keep=False):
    out = []
    arms = lambda y: {1: (0.55, y, 0.05), -1: (-0.55, y, 0.05)}
    for k in range(nsp):
        Q = dict(P)
        if k == 0: Q.update(hip=P['hip'] - 0.03, lean=-0.12, hpitch=-0.3, hyaw=0.1)
        elif k == 1: Q.update(hip=P['hip'] - 0.08, lean=-0.26, hpitch=-0.4, hyaw=-0.2, feet={1: (0.14, 0.05, 0.12), -1: (-0.14, 0.05, -0.36)})
        else:
            a = {2: 0.55, 3: 1.0, 4: 1.42, 5: 1.54}[k]
            Q.update(hip=0.64 if k < 4 else 0.7, lean=-0.1 if k < 4 else 0.0, twist=0.1, hpitch=-0.1 if k < 5 else 0.1, hyaw=0.2,
                     feet={1: (0.16 + 0.03 * k, 0.05, 0.2 - 0.04 * k), -1: (-0.16 - 0.02 * k, 0.05, -0.2 + 0.03 * k)}, hands=arms(1.45 - 0.06 * (k - 2)),
                     glob=dict(R=rx(-a), pivot=np.array([0, 0.05, -0.2])))
            Q['shield'] = None if k >= 3 else P.get('shield')
            if kind == 'spear' and P.get('spear') and not keep: Q.update(spear=None, drop_spear=((-0.9, 0.0, -1.0), (0.12, 0.0, 1)))
            for kk in ('sword_d', 'jd'): pass
        out.append(Q)
    return out

# =============================================================== per-style fight sequences (return list of poses)
def fight_sword(P, great=False):
    out = []
    if great:
        hr0 = V3(*P['hands'][-1]); d0 = norm(P['sword_d'])
        keys = [  # d, hand, lean, twist, lunge
            ((0.12, 0.95, 0.30), (-0.07, 1.26, 0.40), 0.05, 0.0, 0.0),
            ((0.10, 0.95, -0.35), (-0.07, 1.55, 0.05), -0.12, -0.45, 0.0),
            ((0.10, 0.20, 0.90), (-0.07, 1.30, 0.50), 0.18, 0.12, 0.6),
            ((0.10, -0.45, 0.85), (-0.07, 0.98, 0.58), 0.30, 0.45, 1.0),
            ((0.10, -0.40, 0.85), (-0.07, 1.0, 0.58), 0.30, 0.45, 1.0),
            ((0.12, 0.70, 0.40), (-0.07, 1.20, 0.45), 0.10, 0.10, 0.2)]
        for d, h, ln, tw, L in keys:
            d = norm(d); h = V3(*h); Q = lunge(P, L); Q.update(lean=ln, twist=tw, hyaw=-tw * 0.7, hands={-1: tuple(h), 1: tuple(h - d * 0.24 + [0.05, 0, -0.02])}, sword_d=tuple(d)); out.append(Q)
    else:
        keys = [((-0.25, 1.28, 0.26), (-0.50, 0.85, 0.12), 0.05, 0.0, 0.0),
                ((-0.32, 1.58, -0.05), (-0.25, 0.95, -0.25), -0.10, -0.40, 0.0),
                ((-0.12, 1.50, 0.42), (-0.05, 0.55, 0.85), 0.14, 0.05, 0.6),
                ((0.02, 1.02, 0.58), (0.35, -0.30, 0.90), 0.26, 0.40, 1.0),
                ((0.00, 1.00, 0.58), (0.35, -0.25, 0.92), 0.26, 0.40, 1.0),
                ((-0.20, 1.22, 0.32), (-0.30, 0.80, 0.40), 0.10, 0.10, 0.2)]
        for h, d, ln, tw, L in keys:
            Q = lunge(P, L); Q.update(lean=ln, twist=tw, hyaw=-tw * 0.7); H = dict(P['hands']); H[-1] = h; Q['hands'] = H; Q['sword_d'] = norm(d)
            if P.get('shield'): Q['shield'] = dict(P['shield'], c=(P['shield']['c'][0] - 0.02 * L, P['shield']['c'][1], P['shield']['c'][2] + 0.1 * L))
            out.append(Q)
    return out
def fight_spear(P, kind):
    if kind == 'pike': return [dict(P, **anim.pk_fight(k)) for k in range(6)]
    out = []
    for k in range(6):
        Q = dict(P); Q.update(anim.sp_fight(k)); out.append(Q)
    return out
def fight_polearm(P):
    out = []; d = norm(P['spear']['d'])
    keys = [(0.0, 0.0, 0.0, 0.0), (-0.18, 0.4, -0.30, 0.1), (0.25, 0.7, 0.25, 0.6), (0.60, 1.0, 0.45, 1.0), (0.58, 1.0, 0.45, 1.0), (0.2, 0.3, 0.15, 0.3)]
    for dd, L, tw, ln in keys:
        Q = lunge(P, L); H = {s: tuple(V3(*h) + d * dd) for s, h in P['hands'].items()}; Q.update(hands=H, twist=tw, hyaw=-tw * 0.7, lean=P.get('lean', 0) + ln * 0.2); out.append(Q)
    return out
def fight_bow(P):
    hl = V3(*P['hands'][1]); out = []
    keys = [((-0.04, 1.38, 0.30), True, False, 0.0), ((-0.09, 1.38, 0.15), True, False, 0.0), ((-0.14, 1.39, 0.03), True, False, 0.0), ((-0.17, 1.40, -0.02), True, False, 0.0),
            ((-0.18, 1.41, -0.04), False, True, 0.0), ((-0.10, 1.25, -0.06), False, True, 0.0)]
    for h, arrow, slack, _ in keys:
        Q = dict(P); H = dict(P['hands']); H[-1] = h; Q['hands'] = H; Q['arrow'] = arrow; Q['slack'] = slack; out.append(Q)
    out[3]['arrow'] = True; out[4]['arrow'] = False
    return out
def fight_xbow(P):
    out = []
    keys = [dict(l=0.0, nb=False, h=0.0), dict(l=-0.05, nb=True, h=0.0, dz=-0.05), dict(l=-0.02, nb=True, h=-0.1), dict(l=0.04, nb=True, h=-0.28, tw=0.15), dict(l=0.04, nb=False, h=-0.18, tw=0.1), dict(l=0.0, nb=False, h=0.0)]
    for kf in keys:
        Q = dict(P); Q['lean'] = P.get('lean', 0) + kf['l']; H = {}
        for s, h in P['hands'].items(): H[s] = tuple(V3(*h) + [0, kf['h'], kf.get('dz', 0.0)])
        Q['hands'] = H; Q['nobolt'] = kf['nb']; Q['twist'] = P.get('twist', 0) + kf.get('tw', 0); Q['hpitch'] = -0.35 if kf.get('h', 0) < -0.1 else P.get('hpitch', 0); out.append(Q)
    return out
def fight_jav(P):
    out = []
    keys = [((-0.17, 1.55, 0.04), (0, 0.45, 1), False, -0.3, 0.05, 0.0), ((-0.22, 1.72, -0.28), (0, 0.15, 0.55), False, -0.65, -0.05, 0.1),
            ((-0.10, 1.62, 0.30), (0, 0.35, 1), False, 0.0, 0.14, 0.7), ((0.00, 1.20, 0.55), (0, 0.4, 1), True, 0.5, 0.26, 1.0),
            ((0.02, 1.10, 0.52), (0, 0.4, 1), True, 0.45, 0.26, 1.0), ((-0.15, 1.0, 0.15), (0, 0.45, 1), True, -0.1, 0.08, 0.3)]
    for h, jd, nj, tw, ln, L in keys:
        Q = lunge(P, L, 0.08); H = dict(P['hands']); H[-1] = h; Q.update(hands=H, jd=jd, nojav=nj, twist=tw, hyaw=-tw * 0.6, lean=ln); out.append(Q)
    return out
def fight_gun(P):
    out = []
    keys = [(0.0, False, 0.0), (-0.07, True, 0.0), (-0.09, False, -0.04), (-0.02, False, 0.0), (0.0, False, 0.0), (0.0, False, 0.0)]
    for i, (l, fl, dz) in enumerate(keys):
        Q = dict(P); Q['lean'] = P.get('lean', 0) + l; Q['flash'] = fl
        H = {}
        for s, h in P['hands'].items(): H[s] = tuple(V3(*h) + [0, 0.0, dz])
        if i in (3, 4):                                  # reload: gun to the chest
            H = {1: (0.12, 1.12, 0.36), -1: (-0.10, 1.06, 0.22)}; Q['hpitch'] = 0.35
        Q['hands'] = H; out.append(Q)
    return out
def fight_priest(P):
    out = []
    for i, (hr, hl, hp_) in enumerate([((-0.26, 1.14, 0.22), (0.12, 1.12, 0.30), 0.12), ((-0.26, 1.35, 0.30), (0.18, 1.35, 0.32), 0.0), ((-0.24, 1.62, 0.34), (0.26, 1.62, 0.34), -0.25),
                                       ((-0.24, 1.70, 0.34), (0.28, 1.68, 0.34), -0.3), ((-0.24, 1.62, 0.34), (0.26, 1.62, 0.34), -0.25), ((-0.26, 1.30, 0.28), (0.15, 1.2, 0.30), 0.0)]):
        Q = dict(P); Q['hands'] = {-1: hr, 1: hl}; Q['hpitch'] = hp_; Q['lean'] = -0.04 if i in (2, 3, 4) else 0.0; out.append(Q)
    return out
def fight_work(P):
    out = []
    keys = [((-0.28, 1.12, 0.24), (0.03, 1, 0.12), 0.0, 0.0), ((-0.26, 1.58, -0.04), (0.0, 0.9, -0.45), -0.12, -0.3), ((-0.2, 1.42, 0.28), (0.0, 0.6, 0.8), 0.10, 0.0),
            ((-0.12, 0.95, 0.52), (0.0, -0.45, 0.9), 0.35, 0.25), ((-0.12, 0.95, 0.52), (0.0, -0.4, 0.9), 0.35, 0.25), ((-0.22, 1.25, 0.30), (0.0, 0.8, 0.3), 0.12, 0.05)]
    for h, d, ln, tw in keys:
        d = norm(d); Q = dict(P); H = {-1: h, 1: tuple(V3(*h) - d * 0.42 + [0.05, 0, 0])}; Q.update(hands=H, hd=tuple(d), lean=ln, twist=tw, hyaw=-tw * 0.6); out.append(Q)
    return out

# =============================================================== unit table
def make_tables():
    set_team_colours(light=['#2c5ca6', '#3d6aa6', '#3f5f8a', '#9a7a4a', '#4a7a48', '#8a6a3a'], dark=['#244f94', '#355079', '#8a6a3a', '#3f6a3a', '#7a5a2a', '#4d5c30'])

# unit key -> (builder, style, canvas kw)
import fr_units, tt_units
def U():
    return {
        'villager': (goth.villager, 'work', {}),
        'militia_0': (lambda: goth_t.militia_t(0), 'sword', {}),
        'militia_1': (lambda: goth_t.militia_t(1), 'sword', {}),
        'militia_2': (lambda: goth_t.militia_t(2), 'sword', {}),
        'militia_3': (lambda: goth_t.militia_t(3), 'great', {}),
        'militia_4': (lambda: goth_t.militia_t(4), 'great', {}),
        'spear_0': (lambda: goth_t.spear_t(0), 'spear', dict(W=3.4, H=3.9, ox=1.7, oy=0.4)),
        'spear_1': (lambda: goth_t.spear_t(1), 'pike', dict(W=7.6, H=5.6, ox=3.8, oy=0.4)),
        'spear_2': (lambda: goth_t.spear_t(2), 'polearm', dict(W=5.4, H=4.4, ox=2.7, oy=0.4)),
        'husk_0': (lambda: goth_t.husk_t(0), 'sword', {}),
        'husk_1': (lambda: goth_t.husk_t(1), 'sword', {}),
        'archer_0': (lambda: goth_t.archer_t(0), 'bow', {}),
        'archer_1': (lambda: goth_t.archer_t(1), 'xbow', {}),
        'archer_2': (lambda: goth_t.archer_t(2), 'xbow', {}),
        'skirm_0': (lambda: goth_t.skirm_t(0), 'jav', dict(W=4.2, H=3.6, ox=2.1)),
        'skirm_1': (lambda: goth_t.skirm_t(1), 'jav', dict(W=4.2, H=3.6, ox=2.1)),
        'cannon': (goth.cannoneer, 'gun', dict(W=3.6, ox=1.8)),
        **({'axe_0': (fr_units.axeman, 'sword', {}), 'axe_1': (fr_units.axeman2, 'sword', {})} if CIV == 'franks' else {}),
        **({'tk_0': (tt_units.tk0, 'great', {}), 'tk_1': (tt_units.tk1, 'great', {})} if CIV == 'teutons' else {}),
        'priest': (goth.priest, 'priest', {}),
    }

def poses_for(cap, style):
    P = merged(cap['pose']); kind = cap['kind']; fr = {}
    fr['stand'] = [P]
    # walk
    walk = []
    for k in range(8):
        if style == 'spear': Q = dict(P); Q.update(anim.sp_walk(k))
        elif style == 'pike': Q = dict(P); Q.update(anim.pk_march(k))
        else:
            Q, s, c, p = walk_gait(P, k)
            if style in ('bow', 'xbow', 'gun', 'jav'):
                Q['twist'] = 0.0; Q['hyaw'] = 0.0; Q['feet'] = {1: (0.11, Q['feet'][1][1], Q['feet'][1][2]), -1: (-0.11, Q['feet'][-1][1], Q['feet'][-1][2])}
            Q['hands'] = bobhands(P, 0.012 * math.cos(2 * p))
            if P.get('shield'): Q['shield'] = dict(P['shield'], c=(P['shield']['c'][0], P['shield']['c'][1] + 0.012 * math.cos(2 * p), P['shield']['c'][2]))
        walk.append(Q)
    fr['walk'] = walk
    fr['fight'] = {'sword': lambda: fight_sword(P), 'great': lambda: fight_sword(P, True), 'spear': lambda: fight_spear(P, 'spear'), 'pike': lambda: fight_spear(P, 'pike'),
                   'polearm': lambda: fight_polearm(P), 'bow': lambda: fight_bow(P), 'xbow': lambda: fight_xbow(P), 'jav': lambda: fight_jav(P), 'gun': lambda: fight_gun(P),
                   'priest': lambda: fight_priest(P), 'work': lambda: fight_work(P)}[style]()
    if style == 'pike': die = [dict(P, **anim.pk_die(k)) for k in range(6)]
    elif style == 'spear': die = [dict(P, **anim.sp_die(k)) for k in range(6)]
    else: die = die_frames(P, kind, keep=(style == 'polearm'))
    fr['die'] = die
    return fr

# =============================================================== render + pack
def render_pose(cap, pose, yaw, cv):
    S = _rb(cap['kind'], pose, cap['pal'])
    return r3d.render(S, ppm=PPM, ss=SS, W=cv['W'], H=cv['H'], ox=cv['ox'], oy=cv['oy'], yaw=yaw, shadow=False, team=True)

def crop_frame(img, mask, ox, oy, W, H):
    a = img[..., 3]; ys, xs = np.where(a > 10)
    if len(xs) == 0: return None
    x0, x1, y0, y1 = max(0, xs.min() - 1), xs.max() + 2, max(0, ys.min() - 1), ys.max() + 2
    ax = ox * PPM - x0; ay = (H - oy) * PPM - y0
    return img[y0:y1, x0:x1], mask[y0:y1, x0:x1], (ax, ay)

def pack(frames, maxw=1024):
    """frames: list of (img, mask, anchor). shelf-pack -> atlas RGBA, atlas mask, positions"""
    order = sorted(range(len(frames)), key=lambda i: -frames[i][0].shape[0])
    x = y = rowh = 0; pos = [None] * len(frames)
    for i in order:
        h, w = frames[i][0].shape[:2]
        if x + w > maxw: x = 0; y += rowh; rowh = 0
        pos[i] = (x, y); x += w; rowh = max(rowh, h)
    H = y + rowh; A = np.zeros((H, maxw, 4), np.uint8); M = np.zeros((H, maxw), np.uint8)
    for i, (img, mk, an) in enumerate(frames):
        px, py = pos[i]; h, w = img.shape[:2]; A[py:py + h, px:px + w] = img; M[py:py + h, px:px + w] = mk
    return A, M, pos

def save_atlas(key, A, M, quality=90):
    im = Image.fromarray(A); im.save(f'{OUT}/{key}.webp', 'WEBP', quality=quality, alpha_quality=100, method=6)
    # team mask as an RGBA png (white, alpha = mask) so the browser can use it as a clip directly
    MM = np.dstack([np.full_like(M, 255), np.full_like(M, 255), np.full_like(M, 255), M]); Image.fromarray(MM).save(f'{OUT}/{key}_m.png', optimize=False, compress_level=9)

def bake_unit(key, tabs=None, only_anims=None):
    t0 = time.time(); make_tables(); tabs = tabs or U(); builder, style, cvk = tabs[key]
    cv = dict(W=3.0, H=3.3, ox=1.5, oy=0.4); cv.update(cvk)
    cap = capture(builder); fr = poses_for(cap, style)
    frames = []; meta = {'anims': {}, 'ppm': PPM}
    for an in ('stand', 'walk', 'fight', 'die'):
        if only_anims and an not in only_anims: continue
        idxs = []
        for pose in fr[an]:
            row = []
            for yaw in YAWS:
                img, mk = render_pose(cap, pose, yaw, cv); f = crop_frame(img, mk, cv['ox'], cv['oy'], cv['W'], cv['H'])
                if f is None: f = (np.zeros((2, 2, 4), np.uint8), np.zeros((2, 2), np.uint8), (1, 1))
                frames.append(f); row.append(len(frames) - 1)
            idxs.append(row)
        meta['anims'][an] = idxs
    A, M, pos = pack(frames)
    meta['fr'] = [[pos[i][0], pos[i][1], frames[i][0].shape[1], frames[i][0].shape[0], round(float(frames[i][2][0]), 1), round(float(frames[i][2][1]), 1)] for i in range(len(frames))]
    save_atlas(key, A, M); json.dump(meta, open(f'{OUT}/{key}.json', 'w'), separators=(',', ':'))
    print(key, len(frames), 'frames', A.shape, round(time.time() - t0, 1), 's', os.path.getsize(f'{OUT}/{key}.webp') // 1024, 'KB webp', os.path.getsize(f'{OUT}/{key}_m.png') // 1024, 'KB mask', flush=True)

if __name__ == '__main__':
    keys = sys.argv[1:] or list(U().keys())
    for k in keys: bake_unit(k)
