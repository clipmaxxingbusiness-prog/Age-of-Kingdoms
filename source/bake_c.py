import sys, math, os, json, time; sys.path.insert(0, '/home/claude/work/prev3d')
import numpy as np
import rig, r3d, units, goth_t, goth2, bake
from r3d import *
from bake import *
OVR = {}
_rb0 = bake._rb
def patched(kind, pose, pal, scene=None):
    p = dict(pose); p.update(OVR); return _rb0(kind, p, pal, scene)
CAV = {'scout_0': (lambda: goth_t.scout_t(0), 'sword'), 'scout_1': (lambda: goth_t.scout_t(1), 'sword'), 'scout_2': (lambda: goth_t.scout_t(2), 'sword'),
       'knight_0': (lambda: goth_t.knight_t(0), 'lance'), 'knight_1': (lambda: goth_t.knight_t(1), 'lance'), 'knight_2': (lambda: goth_t.knight_t(2), 'lance')}
def frames_for(style, base):
    hands = base['hands']; out = {'stand': [(None, {}, 0)], 'walk': [], 'fight': [], 'die': []}
    for k in range(8): out['walk'].append((2 * math.pi * k / 8, {'lean': base.get('lean', 0) + 0.02 * math.sin(2 * math.pi * k / 4)}, 0))
    if style == 'sword':
        keys = [((-0.25, 1.28, 0.26), (0.15, 0.95, 0.30), 0.08, 0.0), ((-0.32, 1.58, -0.05), (0.0, 0.95, -0.25), -0.04, -0.40), ((-0.12, 1.50, 0.42), (0.1, 0.55, 0.85), 0.14, 0.05),
                ((0.02, 1.10, 0.58), (0.35, -0.30, 0.90), 0.22, 0.40), ((0.00, 1.08, 0.58), (0.35, -0.25, 0.92), 0.22, 0.40), ((-0.20, 1.22, 0.32), (0.2, 0.80, 0.40), 0.10, 0.10)]
        for h, d, ln, tw in keys:
            H = dict(hands); H[-1] = h; out['fight'].append((None, dict(hands=H, sword_d=norm(d), lean=ln, twist=tw), 0))
    else:
        for L in (-0.12, 0.0, 0.5, 1.0, 0.9, 0.3):
            H = {s: tuple(np.asarray(h, float) + [0, 0, 0.38 * L]) for s, h in hands.items()}
            out['fight'].append((None, dict(hands=H, lean=base.get('lean', 0) + 0.12 * L, twist=-0.12 * L), 0))
    for k, a in enumerate([0.12, 0.35, 0.75, 1.15, 1.45, 1.57]):
        out['die'].append((0.6 + 0.5 * k if k < 4 else 0.4, {'lean': -0.15 - 0.1 * k if k < 4 else 0}, a))
    return out
def bake_cav(key):
    t0 = time.time(); make_tables(); set_team_colours(light=['#2c5ca6', '#3d6aa6', '#3f5f8a', '#8a3d2e', '#7a1f2a', '#a82a2e', '#1f3d7a'], dark=['#244f94'])
    builder, style = CAV[key][:2]; cv = dict(CAV[key][2]) if len(CAV[key]) > 2 else dict(W=7.6, H=4.6, ox=3.8, oy=0.5)
    cap = bake.capture(builder); base = merged(cap['pose'])
    plan = frames_for(style, base); rig.build = patched
    frames = []; meta = {'anims': {}, 'ppm': PPM}
    try:
        for an in ('stand', 'walk', 'fight', 'die'):
            idxs = []
            for gait, mod, dang in plan[an]:
                row = []
                for yaw in YAWS:
                    units.GAIT = gait; OVR.clear(); OVR.update(mod)
                    S = builder(); units.GAIT = None
                    if dang:
                        rig.xf(S, 0, rz(-dang), np.array([0, 0.0, 0.0])); T = np.concatenate(S.tri); ymin = T[..., 1].min()
                        for i in range(len(S.tri)): S.tri[i] = S.tri[i] + np.array([0, -ymin + 0.01, 0])
                    img, mk = r3d.render(S, ppm=PPM, ss=SS, W=cv['W'], H=cv['H'], ox=cv['ox'], oy=cv['oy'], yaw=yaw, shadow=False, team=True)
                    f = crop_frame(img, mk, cv['ox'], cv['oy'], cv['W'], cv['H'])
                    frames.append(f); row.append(len(frames) - 1)
                idxs.append(row)
            meta['anims'][an] = idxs
    finally: rig.build = bake._rb; units.GAIT = None; OVR.clear()
    A, M, pos = pack(frames)
    meta['fr'] = [[int(pos[i][0]), int(pos[i][1]), int(frames[i][0].shape[1]), int(frames[i][0].shape[0]), round(float(frames[i][2][0]), 1), round(float(frames[i][2][1]), 1)] for i in range(len(frames))]
    save_atlas(key, A, M); json.dump(meta, open(f'{OUT}/{key}.json', 'w'), separators=(',', ':'))
    print(key, len(frames), 'frames', A.shape, round(time.time() - t0, 1), 's', os.path.getsize(f'{OUT}/{key}.webp') // 1024, 'KB', flush=True)
if __name__ == '__main__':
    for k in (sys.argv[1:] or list(CAV)): bake_cav(k)
