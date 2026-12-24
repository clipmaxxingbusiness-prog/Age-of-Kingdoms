# yurt houses, culture-specific monasteries, per-civ castle dressing and palettes
import math, numpy as np
from civ_tc import *
from bld_b import monastery as monastery_christian
WH = hexc('#f0ece0')
# ------------------------------------------------------------------ houses
def house_yurt():
    return _yurt()
def _yurt():
    S = Scene(); S.k = 1.25; pad(S, 0, 0, 3.6, 3.4)
    V, F = cyl(1.35, 1.35, 1.1, 22); S.add(V, F, hexc('#efe9d8'), 0.0, True, t=[0, 0, 0])
    V, F = lathe([(1.5, 0), (1.42, 0.1), (0.5, 1.0), (0.12, 1.25)], 22); S.add(V, F, hexc('#f4efe2'), 0.0, True, t=[0, 1.1, 0])
    V, F = cyl(1.38, 1.38, 0.09, 22, False); S.add(V, F, hexc('#a83a2e'), 0.0, True, t=[0, 1.0, 0])
    V, F = cyl(1.52, 1.52, 0.05, 22, False); S.add(V, F, hexc('#8a2a22'), 0.0, True, t=[0, 1.12, 0])
    for k in range(8): a = k * math.pi / 4 + 0.2; tube(S, [math.sin(a) * 0.55, 2.0, math.cos(a) * 0.55], [math.sin(a) * 1.35, 1.2, math.cos(a) * 1.35], 0.02, 0.02, hexc('#c8bfa8'), 0.0, 5)
    bx(S, -0.3, 0.0, 1.32, 0.6, 0.95, 0.07, hexc('#a83a2e')); cube(S, [0, 0.45, 1.37], (0.04, 0.9, 0.03), hexc('#d6b04a'))
    ball(S, [0, 2.32, 0], 0.11, GOLD, 0.8); tube(S, [0, 2.25, 0], [0, 2.8, 0], 0.025, 0.02, WOODD, 0.0, 5)
    cube(S, [0, 2.7, 0.0], (0.4, 0.16, 0.02), hexc('#2f5a8a'))
    barrel(S, 1.7, 0, 0.9); return S
def house_hut():
    S = Scene(); pad(S, 0, 0, 3.6, 3.4)
    V, F = cyl(1.15, 1.15, 0.9, 18); S.add(V, F, hexc('#a8895a'), 0.0, True)
    V, F = lathe([(1.5, 0), (1.35, 0.05), (0.05, 1.6)], 18); S.add(V, F, hexc('#c8b060'), 0.0, True, t=[0, 0.85, 0])
    bx(S, -0.25, 0, 1.1, 0.5, 0.85, 0.06, hexc('#3a2a1c')); return S
# ------------------------------------------------------------------ monasteries / temples (each ~ same footprint as the original)
def _court(S): pad(S, 0.0, 0.2, 10.0, 6.4)
def mosque(var='arab'):
    S = Scene(); _court(S); wc = hexc('#f0e8d0') if var != 'turk' else hexc('#e8e4da'); dc = {'arab': hexc('#2a8a7a'), 'turk': hexc('#7a8896'), 'sahel': hexc('#b0613f'), 'persian': hexc('#2a9aaa')}[var]
    if var == 'sahel':
        bx(S, -2.5, 0, -1.8, 5.0, 3.0, 3.6, hexc('#b88a5a'))
        for k in range(9): cube(S, [-2.4 + 0.6 * k, 2.0 + 0.3 * (k % 2) + 1.0, 1.82], (0.12, 0.8, 0.1), hexc('#6a4a2a'))
        for sx in (-1, 1):
            V, F = lathe([(0.9, 0), (0.55, 4.0)], 8); S.add(V, F, hexc('#b88a5a'), 0.0, False, t=[sx * 3.0, 0, 0]); ball(S, [sx * 3.0, 4.2, 0], 0.22, hexc('#f0e8d0'), 0.2)
            for k in range(5): cube(S, [sx * 3.0 + 0.5, 1 + 0.7 * k, 0], (0.5, 0.06, 0.06), hexc('#6a4a2a'))
        for x in (-1.5, 0, 1.5): arch(S, x, 0.0, 1.82, 0.6, 1.6, hexc('#2a1a10'), 'z', None, 0.05)
        return S
    stone(S, -3.0, 0, -2.0, 6.0, 2.8, 4.0, wc, 0.6, 0.35)
    for x in (-2.0, -0.7, 0.7, 2.0): arch(S, x, 0.2, 2.02, 0.55, 1.6, hexc('#1b2430'), 'z', STONED, 0.06)
    dome_(S, 0, 2.8, 0, 2.2, 1.9, dc, 0.35, 20); ball(S, [0, 2.8 + 1.9 + 0.1, 0], 0.1, GOLD, 0.8)
    for (sx, sz) in ((-1, 1), (1, 1)): minaret(S, sx * 3.5, sz * 2.2, 6.5 if var != 'turk' else 8.0, 0.32, dc if var != 'turk' else hexc('#8a9aa8'), 0.0, wc)
    for (sx, sz) in ((-1, -1), (1, -1)):
        if var == 'turk': minaret(S, sx * 3.5, sz * 2.2, 8.0, 0.32, hexc('#8a9aa8'), 0.0, wc)
    if var == 'turk':
        for sx in (-1, 1): dome_(S, sx * 1.9, 2.8, 0, 1.1, 0.8, dc, 0.3, 14)
    return S
def temple_east(var='china'):
    S = Scene(); _court(S); red = hexc('#b5372a'); gc = {'china': SLATE, 'japan': hexc('#3a3a42'), 'korea': hexc('#3a5a8a'), 'sea': hexc('#c8a030')}[var]
    bx(S, -3.0, 0.0, -2.0, 6.0, 0.4, 4.0, hexc('#b9b4a8')); eastern_hall(S, 0.0, 0.0, 5.4, 3.4, 0.4, 2.2, 2, gc, hexc('#efe4c8') if var != 'china' else hexc('#c0392b'))
    pagoda_tower(S, 4.0, -0.5, 1.8, 0.0, 4 if var != 'sea' else 3, 1.1, gc)
    if var == 'sea': prang(S, -4.0, -0.5, 1.4, 0.0, 4, GOLD)
    for x in (-1.2, 1.2): V, F = cyl(0.15, 0.15, 0.8, 8); S.add(V, F, hexc('#9a9a96'), 0.0, True, t=[x, 0, 3.0]); ball(S, [x, 0.9, 3.0], 0.15, hexc('#9a9a96'))
    return S
def shrine_meso(var='aztec'):
    S = Scene(); _court(S); step_pyr(S, 0, 0, 5.0, 4, 0.8, hexc('#b8b0a0') if var == 'aztec' else hexc('#c0c0ac'), 1.6)
    bx(S, -1.1, 3.2, -1.1, 2.2, 1.5, 2.2, hexc('#d8c8a0')); pyramid(S, 0, 4.7, 0, 2.6, 2.6, 1.0, hexc('#a83a2e') if var == 'aztec' else hexc('#6a8a5a'), 0.2)
    for sx in (-1, 1): cube(S, [sx * 1.4, 3.6, 0.0], (0.3, 2.4, 0.3), hexc('#a83a2e'))
    for x in (-3.8, 3.8): tube(S, [x, 0, 2.5], [x, 2.5, 2.5], 0.1, 0.08, hexc('#7a5230'), 0.0, 6); ball(S, [x, 2.6, 2.5], 0.18, hexc('#e8dcc0'))
    return S
def temple_inca():
    S = Scene(); _court(S); bx(S, -3.2, 0, -2.0, 6.4, 0.5, 4.0, hexc('#9a9488'))
    for k in range(3): stone(S, -3.0 + 0.2 * k, 0.5 + 1.1 * k, -1.8 + 0.2 * k, 6.0 - 0.4 * k, 1.1, 3.6 - 0.4 * k, hexc('#b0a898'), 0.9, 0.5)
    roof(S, 0, 3.8, 0, 3.0, 4.4, 1.2, hexc('#c8a860'), 0.3, ridge='x', gable=hexc('#b0a898'), rows=6); cube(S, [0, 2.3, 2.0], (0.5, 0.9, 0.05), hexc('#e8c44a'), 0.8); return S
def church_orth(var='byz'):
    S = Scene(); _court(S); wc = hexc('#f0ece0') if var == 'byz' else hexc('#e8e0d0')
    stone(S, -2.6, 0, -2.6, 5.2, 3.0, 5.2, wc, 0.6, 0.35)
    for (x, z) in ((-1.7, 0), (1.7, 0), (0, 1.7), (0, -1.7)): bx(S, x - 0.8, 3.0, z - 0.8, 1.6, 1.3, 1.6, wc)
    if var == 'byz': dome_cross(S, 0, 0, 4.2, 1.6, SLATE if False else hexc('#a8442e'), 'byz'); [dome_(S, x, 4.3, z, 0.7, 0.7, hexc('#a8442e'), 0.3, 10) for (x, z) in ((-1.7, 0), (1.7, 0))]
    else:
        for (x, z, r, c) in ((0, 0, 1.15, hexc('#2a8a6a')), (-1.7, 0, 0.7, hexc('#c8a030')), (1.7, 0, 0.7, hexc('#c8a030')), (0, 1.7, 0.7, hexc('#c8a030'))): onion_rus(S, x, 4.3, z, r, c)
    for x in (-1.5, 0, 1.5): arch(S, x, 0.2, 2.62, 0.5, 1.6, hexc('#1b2430'), 'z', STONED, 0.06)
    return S
def temple_hindu(var='gopuram'):
    S = Scene(); _court(S); bx(S, -3.0, 0, -2.5, 6.0, 0.5, 5.0, hexc('#c8a888'))
    for k in range(6):
        w = 3.2 - 0.38 * k; stone(S, -w / 2, 0.5 + 0.7 * k, -w / 2 * 0.8, w, 0.7, w * 0.8, hexc('#d8a878') if k % 2 else hexc('#c8603a'), 0.6, 0.35)
    ball(S, [0, 5.0, 0], 0.2, GOLD, 0.8); V, F = lathe([(0.3, 0), (1e-7, 0.5)], 8); S.add(V, F, GOLD, 0.8, True, t=[0, 4.8, 0])
    for sx in (-1, 1): V, F = lathe([(0.6, 0), (0.4, 1.8), (1e-7, 2.6)], 10); S.add(V, F, hexc('#e8d8b0'), 0.0, True, t=[sx * 3.8, 0, 0])
    return S
def stupa():
    S = Scene(); _court(S); bx(S, -3.0, 0, -2.5, 6.0, 0.4, 5.0, hexc('#b9b4a8'))
    V, F = lathe([(2.0, 0), (1.8, 0.4), (1.2, 2.2), (0.8, 3.4), (0.35, 5.0), (1e-7, 7.0)], 20); S.add(V, F, GOLD, 0.7, False, t=[0, 0.4, 0])
    for k in range(5): cube(S, [0, 0.9 + 1.1 * k, 0], (0.3 + 0.1 * (4 - k), 0.05, 0.3 + 0.1 * (4 - k)), hexc('#c8a030'))
    for sx in (-1, 1): V, F = lathe([(0.7, 0), (0.3, 2.4), (1e-7, 3.2)], 10); S.add(V, F, hexc('#f0e8d0'), 0.3, False, t=[sx * 3.8, 0.4, 0])
    return S
def temple_classic(var='greek'):
    S = Scene(); _court(S); wc = hexc('#f4f0e8') if var == 'greek' else hexc('#e8dcc4')
    stone(S, -3.2, 0, -2.2, 6.4, 0.5, 4.4, wc, 0.9, 0.5); bx(S, -2.2, 0.5, -1.4, 4.4, 2.6, 2.8, wc)
    for x in np.linspace(-3.0, 3.0, 7):
        column(S, x, 0.5, 2.0, 2.9, 0.2, wc); column(S, x, 0.5, -2.0, 2.9, 0.2, wc)
    bx(S, -3.3, 3.4, -2.3, 6.6, 0.3, 4.6, wc); V, F = prism([(-3.4, 0), (3.4, 0), (0, 1.3)], 4.7); S.add(V, F, hexc('#d8c8a8') if var == 'greek' else hexc('#b8452e'), 0.0, False, R=ry(math.pi / 2) if False else None, t=[0, 3.7, 2.3]) if False else None
    roof(S, 0, 3.7, 0, 4.8, 6.8, 1.3, hexc('#c06a40') if var == 'roman' else hexc('#d8c8a8'), 0.3, ridge='x', gable=wc, rows=5); return S
def shrine_norse(var='norse'):
    S = Scene(); _court(S)
    if var == 'celt':
        for k in range(10):
            a = k * math.pi / 5; bx(S, math.sin(a) * 3.0 - 0.3, 0, math.cos(a) * 2.4 - 0.3, 0.6, 2.4 + 0.3 * (k % 3), 0.5, hexc('#8d8a84'))
        for k in range(5): bx(S, math.sin(k * 1.26) * 3.0 - 0.6, 2.6, math.cos(k * 1.26) * 2.4 - 0.3, 1.6, 0.4, 0.6, hexc('#8d8a84')) if False else None
        bx(S, -1.0, 0, -0.5, 2.0, 0.6, 1.0, hexc('#9a968e')); return S
    # stave church / temple with dragon heads
    bx(S, -2.4, 0, -1.6, 4.8, 2.4, 3.2, hexc('#4a2e1a'))
    for k, (w, y) in enumerate(((5.2, 2.4), (4.0, 3.3), (2.8, 4.1))): roof(S, 0, y, 0, w * 0.7, w, 1.0, hexc('#2a1c10'), 0.3, ridge='x', gable=hexc('#3a2a1c'), rows=4)
    bx(S, -0.3, 4.9, -0.3, 0.6, 1.6, 0.6, hexc('#4a2e1a')); pyramid(S, 0, 6.5, 0, 0.9, 0.9, 1.0, hexc('#2a1c10'), 0.2)
    for sx in (-1, 1): dragon(S, sx * 2.5, 3.4, 0, 0.7, sx)
    return S
def shrine_hut():
    S = Scene(); _court(S); V, F = cyl(2.0, 2.0, 1.4, 16); S.add(V, F, hexc('#a8895a'), 0.0, True); V, F = lathe([(2.6, 0), (2.3, 0.1), (0.1, 2.4)], 16); S.add(V, F, hexc('#c8b060'), 0.0, True, t=[0, 1.4, 0])
    for sx in (-1, 1): tube(S, [sx * 3.2, 0, 1.2], [sx * 3.2, 3.0, 1.2], 0.12, 0.1, hexc('#7a5230'), 0.0, 6); ball(S, [sx * 3.2, 3.1, 1.2], 0.25, hexc('#c8302a'))
    return S
MONA = {}
for c in ('saracens', 'berbers', 'numidians'): MONA[c] = lambda: mosque('arab')
MONA['persians'] = lambda: mosque('persian'); MONA['turks'] = lambda: mosque('turk'); MONA['malians'] = lambda: mosque('sahel'); MONA['ethiopians'] = lambda: church_orth('slav')
for c in ('chinese', 'shu', 'wei', 'wu', 'jurchens', 'khitans', 'vietnamese'): MONA[c] = lambda: temple_east('china')
MONA['japanese'] = lambda: temple_east('japan'); MONA['koreans'] = lambda: temple_east('korea'); MONA['mongols'] = lambda: temple_east('china'); MONA['tatars'] = lambda: mosque('arab')
MONA['huns'] = lambda: shrine_hut(); MONA['cumans'] = lambda: shrine_hut()
for c in ('khmer', 'burmese', 'malay'): MONA[c] = (lambda: temple_east('sea')) if c == 'khmer' else (stupa if c == 'burmese' else (lambda: mosque('arab')))
for c in ('indians', 'dravidians', 'gurjaras'): MONA[c] = lambda: temple_hindu('gopuram')
MONA['bengalis'] = lambda: temple_hindu('gopuram')
MONA['aztecs'] = lambda: shrine_meso('aztec'); MONA['mayans'] = lambda: shrine_meso('maya'); MONA['incas'] = temple_inca
for c in ('mapuche', 'muisca', 'tupi', 'taino'): MONA[c] = shrine_hut
MONA['byzantines'] = lambda: church_orth('byz'); MONA['armenians'] = lambda: church_orth('byz'); MONA['georgians'] = lambda: church_orth('byz'); MONA['bulgarians'] = lambda: church_orth('slav'); MONA['slavs'] = lambda: church_orth('slav')
for c in ('vikings', 'danes', 'varangians'): MONA[c] = lambda: shrine_norse('norse')
MONA['saxons'] = lambda: shrine_norse('norse'); MONA['celts'] = lambda: shrine_norse('celt')
for c in ('romans', 'carthaginians', 'syracusans'): MONA[c] = (lambda c=c: temple_classic('roman' if c == 'romans' else 'greek'))
for c in ('athenians', 'spartans'): MONA[c] = lambda: temple_classic('greek')
HOUSE = {c: house_yurt for c in ('mongols', 'huns', 'cumans', 'tatars', 'khitans', 'jurchens')}
for c in ('mapuche', 'muisca', 'tupi', 'taino'): HOUSE[c] = house_hut
# ------------------------------------------------------------------ castle dressing (gate/front-yard features)
def _pl(S, x, z, w=0.9, h=0.5): bx(S, x - w / 2, 0, z - w / 2, w, h, w, STONED)
def d_lions(S, c=hexc('#c8b890')):
    for sx in (-1, 1):
        x = sx * 3.0; _pl(S, x, 7.0, 1.0, 0.7); ball(S, [x, 1.2, 7.0], 1.0, c, 0.1, sc=(0.32, 0.3, 0.55)); ball(S, [x, 1.5, 7.45], 0.27, c, 0.1); ball(S, [x, 1.5, 7.45], 1.0, c * 0.8, 0.1, sc=(0.36, 0.36, 0.2))
def d_eagles(S, c=GOLD):
    for sx in (-1, 1):
        x = sx * 3.0; V, F = cyl(0.22, 0.26, 2.2, 8); S.add(V, F, STONE, 0.0, True, t=[x, 0, 7.0]); ball(S, [x, 2.5, 7.0], 1.0, c, 0.6, sc=(0.6, 0.2, 0.12)); ball(S, [x, 2.7, 7.1], 0.15, c, 0.6)
def d_braz(S, c=hexc('#ff8a2a')):
    for sx in (-1, 1):
        x = sx * 3.0; V, F = cyl(0.12, 0.12, 1.0, 8); S.add(V, F, hexc('#3a2a1c'), 0.3, True, t=[x, 0, 7.0]); V, F = lathe([(0.1, 0), (0.45, 0.35), (0.4, 0.4), (0.1, 0.1)], 10); S.add(V, F, hexc('#4a3a2c'), 0.4, True, t=[x, 1.0, 7.0]); ball(S, [x, 1.5, 7.0], 1.0, c, 0.0, sc=(0.25, 0.4, 0.25))
def d_poles(S, c=hexc('#a82a2e')):
    for sx in (-1, 1):
        for z in (6.9, 5.2):
            x = sx * 3.3; tube(S, [x, 0, z], [x, 5.2, z], 0.07, 0.05, WOODD, 0.0, 6); cube(S, [x + 0.45, 4.6, z], (0.9, 0.7, 0.03), c); ball(S, [x, 5.3, z], 0.12, GOLD, 0.8)
def d_drums(S, c=hexc('#a82a2e')):
    for sx in (-1, 1):
        x = sx * 3.0; bx(S, x - 0.5, 0, 6.5, 1.0, 0.4, 0.9, WOODD); V, F = cyl(0.7, 0.7, 0.8, 16); S.add(V, F, c, 0.2, True, R=rx(math.pi / 2), t=[x, 1.2, 7.3]); V, F = cyl(0.72, 0.72, 0.05, 16, False); S.add(V, F, GOLD, 0.6, True, R=rx(math.pi / 2), t=[x, 1.2, 7.7])
def d_obelisk(S, c=hexc('#b0a898')):
    for sx in (-1, 1): V, F = lathe([(0.5, 0), (0.28, 4.2), (1e-7, 4.8)], 4); S.add(V, F, c, 0.0, False, R=ry(math.pi / 4), t=[sx * 3.2, 0, 7.0])
def d_cannons(S, c=hexc('#3a3a3e')):
    for sx in (-1, 1):
        x = sx * 3.0; tube(S, [x, 0.9, 6.6], [x, 1.0, 8.0], 0.22, 0.17, c, 0.6, 10); bx(S, x - 0.4, 0.3, 6.8, 0.8, 0.3, 1.0, WOODD)
        for dx in (-0.5, 0.5): V, F = cyl(0.42, 0.42, 0.1, 12); S.add(V, F, WOODL, 0.0, True, R=rz(math.pi / 2), t=[x + dx, 0.42, 7.2])
def d_dragon(S, c=None):
    for sx in (-1, 1): dragon(S, sx * 3.0, 0.4, 7.0, 1.0, sx)
def d_totem(S, c=None):
    for sx in (-1, 1):
        x = sx * 3.1; cols = [hexc('#a82a2e'), hexc('#e8c44a'), hexc('#2a6a8a'), hexc('#a82a2e')]
        for k in range(4): bx(S, x - 0.3, 0.1 + 0.8 * k, 6.7, 0.6, 0.8, 0.6, cols[k]); ball(S, [x, 0.5 + 0.8 * k, 7.0], 0.18, hexc('#f0e8d0'))
def d_trebuchet(S, c=None):
    for sx in (-1, 1):
        x = sx * 3.2; bx(S, x - 0.8, 0, 6.8, 1.6, 0.2, 0.3, WOODD); bx(S, x - 0.8, 0, 7.5, 1.6, 0.2, 0.3, WOODD); tube(S, [x - 0.6, 0.2, 7.0], [x, 2.2, 7.3], 0.07, 0.07, WOODL, 0.0, 6); tube(S, [x + 0.6, 0.2, 7.0], [x, 2.2, 7.3], 0.07, 0.07, WOODL, 0.0, 6)
        tube(S, [x - 1.6, 2.9, 7.3], [x + 0.9, 1.9, 7.3], 0.08, 0.06, WOODL, 0.0, 6); ball(S, [x + 1.0, 1.6, 7.3], 0.35, STONED); ball(S, [x - 1.6, 3.0, 7.3], 0.15, hexc('#9a9a96'))
def d_lantern(S, c=hexc('#9a9a96')):
    for sx in (-1, 1):
        x = sx * 3.0; V, F = cyl(0.12, 0.14, 1.3, 8); S.add(V, F, c, 0.0, True, t=[x, 0, 7.0]); bx(S, x - 0.3, 1.3, 6.7, 0.6, 0.5, 0.6, c); cube(S, [x, 1.55, 7.0], (0.3, 0.3, 0.62), hexc('#ffe9a0')); pyramid(S, x, 1.8, 7.0, 0.9, 0.9, 0.4, c, 0.1)
def d_crescent(S, c=GOLD):
    for sx in (-1, 1):
        x = sx * 3.2; tube(S, [x, 0, 7.0], [x, 4.6, 7.0], 0.07, 0.05, c, 0.6, 6)
        V, F = cyl(0.4, 0.4, 0.06, 18); S.add(V, F, c, 0.7, True, R=rx(math.pi / 2), t=[x, 5.0, 7.0]); V, F = cyl(0.32, 0.32, 0.08, 18); S.add(V, F, hexc('#1b2430') * 0 + hexc('#8a9aa8'), 0.0, True, R=rx(math.pi / 2), t=[x + 0.1, 5.05, 7.0])
def d_cross(S, c=GOLD):
    for sx in (-1, 1): x = sx * 3.2; tube(S, [x, 0, 7.0], [x, 3.6, 7.0], 0.08, 0.06, c, 0.6, 6); cube(S, [x, 3.1, 7.0], (0.8, 0.12, 0.12), c, 0.6); ball(S, [x, 3.7, 7.0], 0.12, c, 0.7)
def d_elephant(S, c=hexc('#8a8884')):
    for sx in (-1, 1):
        x = sx * 3.3; _pl(S, x, 7.0, 1.4, 0.4); ball(S, [x, 1.4, 7.0], 1.0, c, 0.1, sc=(0.55, 0.5, 0.8)); ball(S, [x, 1.7, 7.7], 0.38, c, 0.1); tube(S, [x, 1.5, 8.0], [x, 0.7, 8.25], 0.15, 0.08, c, 0.1, 8)
        for dx, dz in ((-0.3, -0.4), (0.3, -0.4), (-0.3, 0.4), (0.3, 0.4)): V, F = cyl(0.14, 0.14, 0.9, 8); S.add(V, F, c, 0.1, True, t=[x + dx, 0.4, 7.0 + dz])
def d_sun(S, c=GOLD):
    for sx in (-1, 1):
        x = sx * 3.1; tube(S, [x, 0, 7.0], [x, 3.0, 7.0], 0.1, 0.08, hexc('#b0a898'), 0.0, 8); V, F = cyl(0.55, 0.55, 0.08, 20); S.add(V, F, c, 0.7, True, R=rx(math.pi / 2), t=[x, 3.4, 7.0])
        for a in range(8): cube(S, [x + math.sin(a * 0.785) * 0.78, 3.4 + math.cos(a * 0.785) * 0.78, 7.0], (0.1, 0.3, 0.06), c, 0.7, R=rz(-a * 0.785))
def d_stag(S, c=None):
    for sx in (-1, 1): x = sx * 3.1; tube(S, [x, 0, 7.0], [x, 2.4, 7.0], 0.1, 0.1, WOODD, 0.0, 6); ball(S, [x, 2.6, 7.0], 0.25, hexc('#e8dcc0')); cube(S, [x, 3.0, 7.0], (0.9, 0.08, 0.08), hexc('#e8dcc0'))
DEC = {}
def _d(fn, civs_): 
    for c in civs_.split(): DEC[c] = fn
_d(d_lions, 'danes britons spanish bulgarians bohemians italians burgundians armenians'); _d(d_eagles, 'poles romans georgians papal'); _d(d_braz, 'carthaginians athenians spartans syracusans byzantines persians')
_d(d_poles, 'mongols tatars huns cumans magyars slavs sicilians catalans lithuanians'); _d(d_drums, 'japanese koreans wu shu'); _d(d_obelisk, 'aztecs mayans ethiopians numidians')
_d(d_cannons, 'turks portuguese'); _d(d_dragon, 'chinese wei jurchens khitans vietnamese vikings'); _d(d_totem, 'mapuche tupi muisca taino varangians'); _d(d_trebuchet, 'teutons saxons')
_d(d_crescent, 'saracens berbers malians'); _d(d_cross, ''); _d(d_elephant, 'khmer indians dravidians bengalis gurjaras burmese malay'); _d(d_sun, 'incas'); _d(d_stag, 'celts')
# ------------------------------------------------------------------ palettes: (stone, roof) per civ -> remaps the family defaults
PAL = dict(
 saxons=('#8d8a7a', '#a88a4a'), celts=('#8a8878', '#b8a45a'), byzantines=('#f4f0e4', '#a8442e'), armenians=('#d89a6a', '#6a4a3a'), georgians=('#b0a890', '#7a3a2a'), bulgarians=('#c8b88a', '#8a4a2a'),
 papal=('#e8dcc0', '#b8863a'), spanish=('#d8bf8a', '#b5532f'), portuguese=('#f0e8d8', '#2a5a8a'), catalans=('#c8a878', '#a8442e'), sicilians=('#d8c070', '#c0602a'),
 italians=('#e0d0b0', '#b5532f'), romans=('#e8dcc4', '#b8452e'), athenians=('#f4f0e8', '#c8683a'), spartans=('#b8a888', '#8a5a3a'), syracusans=('#e8d8a8', '#b8683a'), carthaginians=('#d8c098', '#6a3a7a'), numidians=('#d8b888', '#a87a3a'),
 teutons=('#8a3a2e', '#2a2a30'), poles=('#a85a42', '#8a2a2a'), bohemians=('#b8b0a0', '#5a3a2a'), lithuanians=('#a8603a', '#3a5a3a'), burgundians=('#c0b8a8', '#7a2f2a'), magyars=('#b8a88a', '#5a6a3a'), slavs=('#8a6a44', '#3a6a4a'),
 danes=('#8a8a8a', '#7a2f2a'), varangians=('#7a7a7a', '#2f4a6a'), mongols=('#8a7a60', '#7a4a2a'), huns=('#6a5a44', '#5a3a24'), cumans=('#9a8a64', '#c8802a'), tatars=('#8a8a70', '#2a6a8a'),
 chinese=('#a8a8a0', '#2f4a4a'), shu=('#a0a898', '#2a6a4a'), wei=('#8a8c98', '#2a3a6a'), wu=('#a89a88', '#8a2a2a'), jurchens=('#8a8878', '#3a3a3a'), khitans=('#a89a80', '#a8402a'), koreans=('#b0b0a8', '#3a5a8a'), vietnamese=('#a0a090', '#8a5a2a'),
 khmer=('#8a8a7a', '#8a5a3a'), burmese=('#c8a860', '#a88a30'), malay=('#8a7a5a', '#2a5a4a'), berbers=('#c89a6a', '#2a4a8a'), persians=('#c8b88a', '#2a8a8a'), turks=('#e0d8c0', '#6a7a8a'), malians=('#c08a5a', '#6a4a2a'), ethiopians=('#8a7a6a', '#c8a030'),
 indians=('#d89a6a', '#c8602a'), dravidians=('#c8a888', '#b86a3a'), bengalis=('#c8a070', '#2a6a4a'), gurjaras=('#d8c090', '#a85a2a'),
 aztecs=('#a8a090', '#b89850'), mayans=('#b0b0a0', '#6a8a5a'), incas=('#b0a898', '#c8a860'), mapuche=('#8a7a5a', '#a88a48'), muisca=('#a89a7a', '#b89850'), tupi=('#8a7a5a', '#6a8a4a'), taino=('#9a8a6a', '#b89850'))
def _dark(h, f=0.82): c = hexc(h); return '#%02x%02x%02x' % tuple(int(x * 255 * f) for x in c)
def pal_over(cid):
    if cid not in PAL: return {}
    st, rf = PAL[cid]; return {'#a39d90': st, '#7d786d': _dark(st), '#4a5c78': rf, '#3b4a63': _dark(rf)}

# ------------------------------------------------------------------ banners without Christian crosses for other cultures
import sys as _sys
def patch_banners(dev):
    import bld
    CR = bld.CREAM
    def emblem(S, cx, cy, cz, sc, nz):          # nz: +1 z-face, 'x' for side face
        pass
    def banner_wall(S, x, y, z, face='z', col=bld.BLUE, w=0.5, h=1.0):
        if face == 'z':
            cube(S, [x, y, z + 0.05], (w, h, 0.03), col)
            if dev == 'stripes':
                for k in (-1, 0, 1): cube(S, [x, y + 0.2 * k * h, z + 0.07], (w * 0.8, h * 0.1, 0.01), CR)
            elif dev == 'star':
                for a in (0, 1.05, -1.05): cube(S, [x, y + 0.05, z + 0.07], (0.05, h * 0.55, 0.01), CR, 0.0, R=rz(a))
            elif dev == 'fess': cube(S, [x, y, z + 0.07], (w * 0.85, h * 0.18, 0.01), CR)
            else: V, F = cyl(min(w, h) * 0.28, min(w, h) * 0.28, 0.01, 14); S.add(V, F, CR, 0.0, True, R=rx(math.pi / 2), t=[x, y + 0.05, z + 0.075])
        else:
            cube(S, [x - 0.05, y, z], (0.03, h, w), col); V, F = cyl(min(w, h) * 0.28, min(w, h) * 0.28, 0.01, 14); S.add(V, F, CR, 0.0, True, R=rz(math.pi / 2), t=[x - 0.07, y + 0.05, z])
    def flag(S, base, h, col=bld.BLUE, cross=True):
        base = np.asarray(base, float); tube(S, base, base + [0, h, 0], 0.03, 0.025, WOODD, 0.0, 6); ball(S, base + [0, h, 0], 0.05, GOLD, 0.8)
        cube(S, base + [0.3, h - 0.4, 0.0], (0.6, 0.7, 0.025), col)
        if cross: V, F = cyl(0.15, 0.15, 0.02, 14); S.add(V, F, CR, 0.0, True, R=rx(math.pi / 2), t=base + [0.3, h - 0.4, 0.02])
    for n, m in list(_sys.modules.items()):
        if m is not None and n.startswith(('bld', 'civ_tc', 'civ_misc', 'bsheet')):
            if hasattr(m, 'banner_wall'): m.banner_wall = banner_wall
            if hasattr(m, 'flag'): m.flag = flag
