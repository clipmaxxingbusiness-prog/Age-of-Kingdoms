import sys, math, os; sys.path.insert(0, '/home/claude/work/prev3d')
import numpy as np
from PIL import Image, ImageDraw
import r3d, props as P
from props import *
from roster import crop
import bake_props as BP
def antlers(S, big, pal=False, col='#d8caa4'):
    c = C(col)
    for sz in (-1, 1):
        a = np.array([S.hx - 0.02, S.hy + 0.22, sz * 0.14])
        if not pal:
            tip = a + np.array([-0.25, 0.75, sz * 0.38]); tube(S, a, tip, 0.05, 0.03, c, seg=6)
            for k, t in enumerate((0.35, 0.6, 0.85)):
                p = a + (tip - a) * t; q = p + np.array([0.22, 0.28 - 0.05 * k, sz * 0.12]); tube(S, p, q, 0.035, 0.015, c, seg=5)
            tube(S, tip, tip + np.array([0.12, 0.2, sz * 0.05]), 0.03, 0.012, c, seg=5)
        else:
            m = a + np.array([-0.05, 0.25, sz * 0.5]); tube(S, a, m, 0.07, 0.06, c, seg=6)
            ball(S, m + np.array([0, 0.02, sz * 0.25]), 1, c, 0.0, sc=(0.32, 0.05, 0.42), seg=8, rings=4)
            for k in range(5): p = m + np.array([-0.2 + 0.11 * k, 0.04, sz * 0.3]); tube(S, p, p + np.array([0.04, 0.3, sz * 0.18]), 0.04, 0.012, c, seg=5)
HM = {'natural': 1.0, 'chunky': 1.45, 'faceted': 1.1, 'detailed': 0.88}
def build(kind, v):
    hs = {'natural': 0.85, 'chunky': 1.35, 'faceted': 0.95, 'detailed': 0.9}[v]; ls = {'natural': 1.05, 'chunky': 0.72, 'faceted': 1.0, 'detailed': 1.08}[v]
    hh = {'natural': 1.0, 'chunky': 1.18, 'faceted': 1.0, 'detailed': 1.0}[v]; lr = {'natural': 1.0, 'chunky': 1.35, 'faceted': 1.1, 'detailed': 0.95}[v]
    hoof = '#2a2018' if v != 'detailed' else '#171210'
    if kind == 'deer':
        S = quad('#a46a3c', '#efe0c6', 1.9, 0.7 * hh, 1.2 * ls, 0.062 * lr, (0.9, 0.95), 0.25 * hs * HM[v], 0.4, 0.2, 0.18, hoof=hoof, kind='deer'); antlers(S, False)
        if v == 'detailed': ball(S, (S.hx + 0.42, S.hy - 0.08, 0), 0.1, C('#f1e8d4'), 0.0, sc=(1.1, 0.8, 0.9), seg=8, rings=5); [ball(S, (-0.9 + 0.1 * i, S.by + 0.28, 0), 0.08, C('#7e5028'), 0.0, sc=(1, 0.5, 1.4), seg=6, rings=4) for i in range(5)]
    elif kind == 'boar':
        S = BP.boar2(None)
        if v == 'chunky': S = Scene(); S = BP.boar2(None)
    elif kind == 'wolf':
        S = quad('#7d7f82', '#cfcfca', 1.6, 0.6 * hh, 0.95 * ls, 0.055 * lr, (0.75, 0.35), 0.23 * hs * HM[v], 0.46, 0.6, 0.14, hoof=hoof, kind='wolf'); ball(S, (-1.0, S.by - 0.05, 0), 1, C('#6a6c70'), 0.0, sc=(0.5, 0.1, 0.13), seg=8, rings=4, R=rz(-0.4))
        if v == 'detailed': [ball(S, (-0.6 + 0.14 * i, S.by + 0.3, 0), 0.07, C('#55575b'), 0.0, sc=(1, 1.3, 1.2), seg=6, rings=4) for i in range(7)]; ball(S, (S.hx + 0.5, S.hy - 0.1, 0), 0.12, C('#26262a'), 0.0, seg=6, rings=4)
    elif kind == 'bear':
        S = quad('#4b3526', '#5a4231', 1.95, 1.15 * hh, 0.75 * ls, 0.15 * lr, (0.62, 0.0), 0.36 * hs * HM[v], 0.4, 0.1, 0.12, hoof='#1b140f', kind='bear'); ball(S, (0.55, S.by + 0.55, 0), 1, C('#4b3526'), 0.0, sc=(0.5, 0.35, 0.5))
        if v == 'detailed': ball(S, (S.hx + 0.5, S.hy - 0.1, 0), 0.12, C('#b79a78'), 0.0, sc=(1.1, 0.8, 1.0), seg=8, rings=5)
    elif kind == 'moose':
        S = quad('#4a3426', '#6a5036', 2.2, 1.0 * hh, 1.6 * ls, 0.075 * lr, (0.85, 0.2), 0.3 * hs * HM[v], 0.62, 0.15, 0.2, hoof=hoof, kind='bear'); antlers(S, True, True, '#cdbd95')
        ball(S, (0.6, S.by + 0.55, 0), 1, C('#4a3426'), 0.0, sc=(0.45, 0.35, 0.5))
    else:
        S = quad('#e6e2d4', '#f2efe6', 1.2, 0.7 * hh, 0.55 * ls, 0.05 * lr, (0.55, 0.3), 0.22 * hs * HM[v], 0.25, 0.15, 0.12, hoof='#2a2a2a', kind='plain')
        for (x, y, z, r) in ((0, 0.7, 0, 0.5), (0.4, 0.75, 0.1, 0.4), (-0.4, 0.7, -0.1, 0.4), (0.0, 0.85, 0.2, 0.35), (-0.1, 0.75, -0.25, 0.4)): ball(S, (x, S.by + y - 0.7, z), r, C('#f2efe4'), 0.0, seg=8, rings=5)
    return S
def render(S, v):
    if v == 'faceted':
        pass
    return crop(Image.fromarray(r3d.render(S, ppm=70, ss=2, W=7.5, H=6.5, ox=3.75, oy=1.6, yaw=0.9 - math.pi / 2)))
if __name__ == '__main__':
    KINDS = ['deer', 'boar', 'wolf', 'bear', 'moose', 'sheep']
    C0 = P.C
    def tint(f, sat):
        def C2(h):
            c = np.array(C0(h), float); g = c.mean(); c = g + (c - g) * sat; return np.clip(c * f, 0, 1)
        return C2
    for v in ('natural', 'chunky', 'faceted', 'detailed'):
        P.C = BP.C = C = globals()['C'] = tint(*{'natural': (1.0, 1.0), 'chunky': (1.12, 1.25), 'faceted': (1.0, 1.4), 'detailed': (0.82, 0.7)}[v])
        if v == 'faceted':
            ob, ot = P.ball, P.tube
            P.ball = lambda S, c, r, col, spec=0.0, sc=(1, 1, 1), seg=12, rings=8, R=None: r3d.ball(S, c, r, col, spec, sc, min(seg, 6), min(rings, 3), R)
            BP.ball = P.ball
        ims = [render(build(k, v), v) for k in KINDS]
        cw, ch = 300, 280; sh = Image.new('RGB', (cw * 6, ch + 30), (104, 138, 78)); d = ImageDraw.Draw(sh); d.text((8, 6), 'Animal style option: ' + v, fill=(255, 240, 180))
        for i, im in enumerate(ims):
            s = min((cw - 20) / im.width, (ch - 20) / im.height, 1.5); im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s)))); sh.paste(im, (i * cw + (cw - im.width) // 2, 30 + ch - im.height - 10), im); d.text((i * cw + 8, 24), KINDS[i], fill=(255, 255, 255))
        sh.save('/tmp/anim_%s.png' % v); print('saved', v)
