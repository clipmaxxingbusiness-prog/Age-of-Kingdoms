"""0.6.0 Victorian units: 23 nations x (pikeman, musketeer, rifleman, grenadier, hussar, dragoon, cuirassier) + shared artillery.
All builders return a Scene; the team colour sentinel is #2c5ca6 (collar/cuffs, cross-belts, cockades, saddle cloth)."""
import sys, math; sys.path.insert(0, '/home/claude/work/prev3d')
import numpy as np
import rig, anim, r3d, goth, goth2, goth_t as T, gen
from r3d import *
from goth import pal, hp, kit_gun
from goth2 import horse_unit, rider, wheel, WOOD, WOOD2, IRON, IRON2
from goth_t import kit_blade, GOLD, STEEL
H = hexc
TEAM = '#2c5ca6'

# ------------------------------------------------------------------ hats (rig 'custom' helmet hook)
def h_tricorne(S, hc, p):
    c = p.get('hc1', H('#1c1c20')); lace = p.get('hc2', H('#d6b04a'))
    V, F = dome(0.14, 14, 5, 0.09); S.add(V, F, c, 0.1, True, t=hc + [0, 0.06, -0.005])
    V, F = cyl(0.25, 0.25, 0.012, 18); S.add(V, F, c, 0.1, True, S=(1, 1, 1), t=hc + [0, 0.055, 0.0])
    cube(S, hc + [0, 0.09, 0.225], (0.2, 0.09, 0.02), c, 0.1, R=rx(-0.35))                          # front flap
    for sx in (1, -1): cube(S, hc + [sx * 0.215, 0.09, -0.04], (0.02, 0.09, 0.2), c, 0.1, R=rz(-sx * 0.35))
    V, F = cyl(0.255, 0.255, 0.014, 18, False); S.add(V, F, lace, 0.5, True, t=hc + [0, 0.062, 0.0])
    ball(S, hc + [0.0, 0.125, 0.24], 0.032, H(TEAM), 0.0, sc=(1, 1, 0.5))                           # cockade
def h_bicorne(S, hc, p):
    c = p.get('hc1', H('#1c1c20')); lace = p.get('hc2', H('#d6b04a'))
    ball(S, hc + [0, 0.1, -0.005], 1.0, c, 0.1, sc=(0.285, 0.085, 0.14), seg=16, rings=8)
    V, F = cyl(0.14, 0.14, 0.05, 14); S.add(V, F, c, 0.1, True, t=hc + [0, 0.05, -0.005])
    for sx in (1, -1): ball(S, hc + [sx * 0.255, 0.135, -0.005], 1.0, c, 0.1, sc=(0.05, 0.075, 0.12), seg=8, rings=6)
    cube(S, hc + [0, 0.103, 0.13], (0.5, 0.02, 0.012), lace, 0.5)
    ball(S, hc + [0.0, 0.13, 0.145], 0.03, H(TEAM), 0.0, sc=(1, 1, 0.5))
    if p.get('plume') is None and p.get('bplume') is not None:
        tube(S, hc + [-0.2, 0.17, 0.0], hc + [-0.24, 0.34, -0.02], 0.022, 0.012, p['bplume'], 0.0, 6)
def h_shako(S, hc, p):
    c = p.get('hc1', H('#1c1c20')); pl = p.get('hc2', H('#e8e4d8')); br = p.get('hc3', H('#d6b04a'))
    V, F = cyl(0.13, 0.155, 0.27, 16); S.add(V, F, c, 0.15, True, t=hc + [0, 0.17, -0.005])
    V, F = cyl(0.158, 0.158, 0.03, 16, False); S.add(V, F, br, 0.5, True, t=hc + [0, 0.30, -0.005])
    cube(S, hc + [0, 0.05, 0.13], (0.2, 0.014, 0.1), c, 0.2, R=rx(-0.15))                           # peak
    ball(S, hc + [0, 0.19, 0.145], 1.0, br, 0.6, sc=(0.06, 0.07, 0.015), seg=8, rings=6)            # plate
    tube(S, hc + [0, 0.3, 0.0], hc + [0, 0.42, 0.0], 0.026, 0.03, pl, 0.0, 7); ball(S, hc + [0, 0.43, 0.0], 0.04, H(TEAM), 0.0)
def h_bearskin(S, hc, p):
    c = p.get('hc1', H('#25201d')); pl = p.get('hc2', H('#b3262d')); br = p.get('hc3', H('#d6b04a'))
    V, F = cyl(0.15, 0.17, 0.36, 16); S.add(V, F, c, 0.0, True, S=(1, 1, 1), t=hc + [0, 0.22, -0.015])
    ball(S, hc + [0, 0.4, -0.015], 1.0, c, 0.0, sc=(0.17, 0.05, 0.16), seg=12, rings=6)
    for k in range(5): ball(S, hc + [0, 0.1 + 0.06 * k, 0.12], 1.0, c * 1.1, 0.0, sc=(0.12, 0.05, 0.05), seg=6, rings=4)
    ball(S, hc + [0, 0.12, 0.16], 1.0, br, 0.6, sc=(0.05, 0.05, 0.012), seg=8, rings=6)
    tube(S, hc + [0.1, 0.38, 0.0], hc + [0.11, 0.55, -0.02], 0.022, 0.014, pl, 0.0, 6); ball(S, hc + [0.11, 0.56, -0.02], 0.035, H(TEAM), 0.0)
def h_pickel(S, hc, p):
    c = p.get('hc1', H('#1b1b1e')); br = p.get('hc3', H('#d6b04a'))
    V, F = dome(0.15, 16, 7, 0.17); S.add(V, F, c, 0.3, True, t=hc + [0, 0.045, -0.005])
    cube(S, hc + [0, 0.05, 0.14], (0.2, 0.014, 0.1), c, 0.3, R=rx(-0.15)); cube(S, hc + [0, 0.05, -0.17], (0.2, 0.014, 0.08), c, 0.3, R=rx(0.2))
    V, F = cone_ = lathe([(0.025, 0), (1e-7, 0.12)], 8); S.add(V, F, br, 0.8, True, t=hc + [0, 0.2, 0])
    ball(S, hc + [0, 0.14, 0.145], 1.0, br, 0.6, sc=(0.05, 0.06, 0.012), seg=8, rings=6)
    ball(S, hc + [0.125, 0.07, 0.07], 0.022, H(TEAM), 0.0, sc=(0.6, 1, 1))
def h_kepi(S, hc, p):
    c = p.get('hc1', H('#2a4a8c')); band = p.get('hc2', H('#b3262d'))
    V, F = cyl(0.145, 0.15, 0.12, 16); S.add(V, F, c, 0.05, True, S=(1, 1, 1), t=hc + [0, 0.09, -0.005])
    V, F = cyl(0.152, 0.152, 0.03, 16, False); S.add(V, F, band, 0.0, True, t=hc + [0, 0.045, -0.005])
    cube(S, hc + [0, 0.05, 0.14], (0.2, 0.012, 0.09), H('#1c1c20'), 0.3, R=rx(-0.15)); ball(S, hc + [0, 0.12, 0.15], 0.025, H(TEAM), 0.0, sc=(1, 1, 0.5))
def h_slouch(S, hc, p):
    c = p.get('hc1', H('#2a2420')); pl = p.get('hc2', H('#2a6a3a'))
    V, F = cyl(0.27, 0.26, 0.012, 20); S.add(V, F, c, 0.0, True, R=rx(-0.05), t=hc + [0, 0.07, 0])
    V, F = dome(0.14, 14, 5, 0.12); S.add(V, F, c, 0.0, True, R=rx(-0.05), t=hc + [0, 0.075, 0])
    V, F = cyl(0.142, 0.14, 0.03, 14, False); S.add(V, F, H(TEAM), 0.0, True, t=hc + [0, 0.095, 0])
    cube(S, hc + [-0.22, 0.12, 0.0], (0.012, 0.09, 0.2), c, 0.0, R=rz(0.5))
    for k in range(3): tube(S, hc + [-0.1, 0.14, -0.05], hc + [-0.2 - 0.03 * k, 0.28 - 0.02 * k, -0.1], 0.012, 0.006, pl, 0.0, 5)
def h_mitre(S, hc, p):
    c = p.get('hc1', H('#25201d')); br = p.get('hc3', H('#d6b04a')); pl = p.get('hc2', H('#e8e4d8'))
    V, F = cyl(0.14, 0.15, 0.2, 16); S.add(V, F, c, 0.1, True, t=hc + [0, 0.12, -0.005])
    cube(S, hc + [0, 0.22, 0.12], (0.2, 0.3, 0.02), br, 0.7, R=rx(-0.12)); ball(S, hc + [0, 0.24, 0.14], 0.034, H(TEAM), 0.0, sc=(1, 1, 0.5))
    tube(S, hc + [0, 0.3, -0.05], hc + [0.04, 0.45, -0.12], 0.02, 0.01, pl, 0.0, 6)
def h_turban2(S, hc, p):
    c1 = p.get('hc1', H('#efe8d4')); c2 = p.get('hc2', H('#c9a24a'))
    ball(S, hc + [0, 0.09, -0.005], 1.0, c1, 0.0, sc=(0.17, 0.12, 0.17), seg=16, rings=9)
    for q, yy in enumerate((0.03, 0.07, 0.11)): V, F = cyl(0.168 - 0.006 * q, 0.168 - 0.006 * q, 0.03, 16, False); S.add(V, F, c1 * (0.9 + 0.05 * q), 0.0, True, R=rx(-0.15 + 0.1 * q), t=hc + [0, yy, -0.005])
    ball(S, hc + [0.02, 0.07, 0.15], 0.032, H(TEAM), 0.0, sc=(1, 1, 0.5))
    tube(S, hc + [0.0, 0.2, 0.0], hc + [0.04, 0.3, 0.0], 0.012, 0.006, c2, 0.4, 5)
def h_cuir(S, hc, p):
    c = p.get('hc1', H('#8d949c')); br = p.get('hc3', H('#d6b04a')); mane = p.get('hc2', H('#25201d'))
    V, F = dome(0.15, 16, 7, 0.18); S.add(V, F, c, 0.85, True, t=hc + [0, 0.045, -0.005])
    V, F = cyl(0.152, 0.152, 0.03, 16, False); S.add(V, F, br, 0.7, True, t=hc + [0, 0.045, -0.005])
    cube(S, hc + [0, 0.0, 0.145], (0.02, 0.1, 0.012), c, 0.8)
    tube(S, hc + [0, 0.2, 0.1], hc + [0, 0.26, -0.1], 0.03, 0.03, br, 0.7, 7)                         # comb
    for q in range(8): a = q / 7; tube(S, hc + [0, 0.26 - 0.02 * math.sin(a * 3), -0.1 + 0.0], hc + [0, 0.12 - 0.02 * a, -0.28 - 0.04 * a], 0.032, 0.02, mane, 0.0, 5) if q == 3 else None
    for q in range(6): a = q / 5; ball(S, hc + [0, 0.25 - 0.07 * a, -0.1 - 0.16 * a], 1.0, mane, 0.0, sc=(0.03, 0.07, 0.05), seg=6, rings=4)
    ball(S, hc + [0.125, 0.07, 0.0], 0.022, H(TEAM), 0.0, sc=(0.6, 1, 1))
HELMS = dict(tricorne=h_tricorne, bicorne=h_bicorne, shako=h_shako, bearskin=h_bearskin, pickel=h_pickel, kepi=h_kepi, slouch=h_slouch, mitre=h_mitre, turban2=h_turban2, cuir=h_cuir)

# ------------------------------------------------------------------ kits
def crossbelts(S, col, hip=0.93):
    by = hip
    for zz, sg in ((0.162, 1), (-0.15, -1)):
        for sa in (0.55, -0.55):
            cube(S, [0, by + 0.32, zz + sg * 0.012], (0.045, 0.52, 0.012), col, 0.0, R=rz(sa))
    ball(S, [0, by + 0.32, 0.178], 0.026, H('#d6b04a'), 0.7, sc=(1, 1, 0.5))
def kit_musket(S, WR, p, P):
    hr, hl = hp(WR, -1), hp(WR, 1); d = norm(hl - hr + [0, 0.02, 0.0]); rear = hr - d * 0.26
    tube(S, rear, hr + d * 0.30, 0.046, 0.05, H('#6a4a2a'), 0.0, 8)                                    # stock
    tube(S, hr + d * 0.27, rear + d * 1.45, 0.028, 0.03, H('#4b4f55'), 0.75, 10)                        # long barrel
    for k in range(3): tube(S, rear + d * (0.7 + 0.25 * k), rear + d * (0.74 + 0.25 * k), 0.036, 0.036, H('#9a9fa6'), 0.8, 8)
    if p.get('bayonet', True) is not False:
        tube(S, rear + d * 1.45, rear + d * 1.9, 0.011, 0.005, STEEL, 0.95, 5)
    if P.get('flash'):
        m = rear + d * 1.5; ball(S, m + d * 0.12, 0.17, H('#ffe9a0'), 0.0, sc=(1, 1, 1.5), seg=10, rings=7); ball(S, m + d * 0.04, 0.09, H('#ff9a2a'), 0.0, sc=(1, 1, 1.2), seg=8, rings=6)
        ball(S, m + d * 0.55 + [0, 0.12, 0], 0.2, H('#e8e6e0'), 0.0, sc=(1, 1, 1.2), seg=8, rings=6)
    ball(S, [0.17, 0.98, 0.06], 0.05, H('#8a6a3a'), 0.1, sc=(1, 1.5, 0.8)); ball(S, [-0.16, 0.98, -0.12], 0.05, H('#2a2420'), 0.1, sc=(1, 1.3, 0.8))   # cartridge box
    if p.get('belts') is not None: crossbelts(S, p['belts'])
def kit_pike_v(S, WR, p, P):
    if p.get('belts') is not None: crossbelts(S, p['belts'])
def kit_grenade(S, WR, p, P):
    kit_musket(S, WR, p, P)
    for k in range(3): ball(S, [-0.2 + 0.08 * k, 1.0, 0.16], 0.04, H('#2a2a2e'), 0.3); ball(S, [-0.2 + 0.08 * k, 1.04, 0.16], 0.012, H('#d6b04a'), 0.6)   # grenade pouch row
def kit_sabre_v(S, WR, p, P):
    kit_blade(S, WR, p, P)
    if p.get('belts') is not None: crossbelts(S, p['belts'])

# ------------------------------------------------------------------ the nations
def N(coat, pants, hat, gren, rifle, cav, skin=None, beard='mus', hair='#5a3b24', rcoat=None, trim2=None, boots='#1f1b18', belts='#e8e4d8', hc=None, bare=False, extra=None, wrap=None, ccoat=None, cpants=None, sash=None, horse='#6a4426'):
    return dict(coat=coat, pants=pants, hat=hat, gren=gren, rifle=rifle, cav=cav, skin=skin, beard=beard, hair=hair, rcoat=rcoat or '#34503a', boots=boots, belts=belts, hc=hc or {}, bare=bare, extra=extra or {}, wrap=wrap, ccoat=ccoat, cpants=cpants, sash=sash, horse=horse)
FAIR = ('#e8bd98', '#d6a67e', '#c99570'); OLIVE = ('#c8946a', '#b5805a', '#a5714e'); TAN = ('#b07a50', '#9d6a42', '#8a5a36'); BROWN = ('#8a5a3a', '#774a2e', '#664025')
DARK = ('#6e4630', '#5f3b28', '#4f3121'); EAST = ('#e0b484', '#cf9f70', '#bd8d5f'); COPPER = ('#b9794f', '#a66842', '#935a37')
NAT = {
    'britons':   N('#b3262d', '#e6e1d3', 'tricorne', 'bearskin', 'shako', 'shako', FAIR, 'mus', '#8a5a2a', rcoat='#3d5a3a', ccoat='#2a3f7a'),
    'franks':    N('#2a4a8c', '#b3262d', 'bicorne', 'bearskin', 'kepi', 'shako', FAIR, 'mus', '#4a3220', rcoat='#2a4a8c', ccoat='#3a78b8'),
    'spanish':   N('#e4dcc4', '#e4dcc4', 'bicorne', 'bearskin', 'bicorne', 'shako', OLIVE, 'mus', '#2a1d16', rcoat='#6a4a2a', ccoat='#2a3f7a', hc=dict(hc2='#b3262d')),
    'portuguese': N('#2a3f7a', '#e6e1d3', 'tricorne', 'bearskin', 'shako', 'shako', OLIVE, 'mus', '#2a1d16', rcoat='#4a6a3a', ccoat='#b3262d'),
    'burgundians': N('#1f3a66', '#e6e1d3', 'tricorne', 'bearskin', 'kepi', 'shako', FAIR, 'full', '#b8893e', rcoat='#3a5a3a', ccoat='#d77a1c', hc=dict(hc2='#d77a1c')),
    'teutons':   N('#26326a', '#e6e1d3', 'pickel', 'pickel', 'pickel', 'pickel', FAIR, 'mus', '#8a5a2a', rcoat='#2f4a36', ccoat='#26326a'),
    'slavs':     N('#3c5a38', '#e6e1d3', 'shako', 'mitre', 'kepi', 'shako', FAIR, 'full', '#8a5a2a', rcoat='#3c4a38', ccoat='#2f6a4a', hc=dict(hc2='#e8e4d8')),
    'turks':     N('#2a3f7a', '#b3262d', 'turban2', 'turban2', 'turban2', 'turban2', OLIVE, 'full', '#1c1c20', rcoat='#6a2a2a', ccoat='#b3262d', hc=dict(hc1='#b3262d')),
    'danes':     N('#1f4f9a', '#e8d058', 'tricorne', 'bearskin', 'kepi', 'shako', FAIR, 'mus', '#d8b868', rcoat='#4a5a3a', ccoat='#1f4f9a', hc=dict(hc2='#e8d058')),
    'italians':  N('#2d6a3a', '#e6e1d3', 'slouch', 'slouch', 'slouch', 'shako', OLIVE, 'mus', '#2a1d16', rcoat='#2d4a6a', ccoat='#2d6a3a', hc=dict(hc1='#25201d', hc2='#1c3f24')),
    'papal':     N('#a8262c', '#e6e1d3', 'bicorne', 'bearskin', 'bicorne', 'shako', OLIVE, 'mus', '#2a1d16', rcoat='#8a2a2a', ccoat='#a8262c', belts='#f2eee2'),
    'poles':     N('#1e3f7a', '#e6e1d3', 'bicorne', 'mitre', 'kepi', 'shako', FAIR, 'mus', '#8a5a2a', rcoat='#3a4a58', ccoat='#a82a2e', hc=dict(hc2='#b3262d')),
    'lithuanians': N('#a8262c', '#6a5a46', 'slouch', 'slouch', 'slouch', 'slouch', FAIR, 'full', '#6a4426', rcoat='#6a4a2a', ccoat='#a8262c', hc=dict(hc2='#a8262c')),
    'catalans':  N('#2f6a42', '#e6e1d3', 'shako', 'shako', 'shako', 'shako', OLIVE, 'mus', '#2a1d16', rcoat='#2f6a42', ccoat='#2f6a42', hc=dict(hc2='#b3262d')),
    'japanese':  N('#2f3f6a', '#3a3a44', 'kepi', 'kepi', 'kepi', 'kepi', EAST, False, '#1c1c20', rcoat='#2f3f6a', ccoat='#2f3f6a', hc=dict(hc1='#2f3f6a', hc2='#d6b04a')),
    'chinese':   N('#2a5a8a', '#3a3a44', 'jingasa', 'jingasa', 'jingasa', 'jingasa', EAST, 'goatee', '#1c1c20', rcoat='#8a2a2a', ccoat='#b3262d', hc=dict(hc1='#2a5a8a')),
    'indians':   N('#b3262d', '#e6e1d3', 'turban2', 'turban2', 'turban2', 'turban2', TAN, 'full', '#1c1c20', rcoat='#6a2a2a', ccoat='#b3262d', hc=dict(hc1='#efe8d4')),
    'aztecs':    N('#c98a3a', '#c98a3a', 'headdress', 'jaguar', 'headband', 'headdress', COPPER, False, '#1c1c20', rcoat='#a86a2a', bare=True, ccoat='#c98a3a', hc=dict(hc1='#2a8a6a', hc2='#d6b04a', hc3='#c0392b')),
    'incas':     N('#a83a2a', '#8a6a3a', 'headdress', 'headdress', 'headband', 'headdress', COPPER, False, '#1c1c20', rcoat='#8a4a2a', bare=True, ccoat='#a83a2a', hc=dict(hc1='#c0392b', hc2='#d6b04a', hc3='#2a8a6a')),
    'ethiopians': N('#e8e4d8', '#e8e4d8', 'headband', 'kepi', 'headband', 'headband', DARK, 'mus', '#1c1c20', rcoat='#7a4a2a', ccoat='#e8e4d8', hc=dict(hc1='#2f6a42', hc2='#d6b04a')),
    'malians':   N('#2a3a7a', '#2a3a7a', 'turban2', 'turban2', 'turban2', 'turban2', DARK, 'mus', '#1c1c20', rcoat='#3a3a5a', ccoat='#2a3a7a', hc=dict(hc1='#2a3a7a')),
    'cumans':    N('#b8935a', '#9a7a4a', 'headdress', 'headdress', 'headband', 'headdress', COPPER, False, '#1c1c20', rcoat='#9a7a4a', bare=True, ccoat='#b8935a', hc=dict(hc1='#efe8d4', hc2='#d6b04a', hc3='#c0392b')),
    'mapuche':   N('#8a6a3a', '#7a5a2a', 'headband', 'headdress', 'headband', 'headband', COPPER, False, '#1c1c20', rcoat='#6a4a2a', bare=True, ccoat='#8a6a3a', hc=dict(hc1='#2a6a4a', hc2='#d6b04a', hc3='#c0392b')),
}
CARRIERS = list(NAT)

def helm_args(n, which):
    h = n[which]; hc = dict(n['hc'])
    if h in HELMS: return dict(helm='custom', helmfn=HELMS[h], **{k: H(v) for k, v in hc.items()})
    return dict(helm=h, band=H(hc.get('hc2', '#b53a2e')) if 'hc2' in hc else H('#b53a2e'), **{k: H(v) for k, v in hc.items()})

def base_pal(cid, role, elite=0, **ex):
    n = NAT[cid]; coat = n['rcoat'] if role == 'rifle' else n['coat']
    p = pal(tunic=H(coat), tunic2=H(coat) * 0.85, trim=H(TEAM), trim2=H(coat) * 0.8, pants=H(n['pants']), wrap=H('#e8e4d8') if not n['bare'] else H(n['pants']), boots=H(n['boots']),
            belt=H('#2a2420'), hair=H(n['hair']), cloak_on=False, vest=False, mailshirt=False, SL=0.24, beard=n['beard'] if n['beard'] else False, plate=0, belts=H(n['belts']))
    if n['wrap']: p['wrap'] = H(n['wrap'])
    if n['bare']: p.update(SL=0.2, trim=H(TEAM), vest=False)
    p.update({k: (H(v) if isinstance(v, str) and v.startswith('#') else v) for k, v in n['extra'].items()}); p.update(ex)
    if elite: p['gold'] = H('#f0d060'); p['trim2'] = H('#d6b04a'); p['bplume'] = H(TEAM)
    return p

def tone(cid):
    t = NAT[cid.split('#')[0]]['skin'] or FAIR; rig.SKIN, rig.SKIN2, rig.SKIN3 = (hexc(x) for x in t)

FEET_G = {1: (0.15, 0.05, 0.10), -1: (-0.15, 0.05, -0.10)}
def musketeer(cid, e=0, role='inf'):
    n = NAT[cid]; which = {'inf': 'hat', 'gren': 'gren', 'rifle': 'rifle'}[role]
    p = base_pal(cid, 'rifle' if role == 'rifle' else 'inf', e, kit=kit_grenade if role == 'gren' else kit_musket, **helm_args(n, which))
    if role == 'rifle': p['bayonet'] = False; p['belts'] = H('#2a2420')
    if role == 'gren': p['trim'] = H(TEAM)
    return rig.build('spear', dict(feet=FEET_G, hands={1: (0.20, 1.30, 0.55), -1: (-0.12, 1.31, 0.18)}, spear=None, shield=None, twist=0.15, hyaw=-0.05, hpitch=0.05, lean=0.04), p)
def pikeman(cid, e=0):
    n = NAT[cid]; p = base_pal(cid, 'inf', e, kit=kit_pike_v, **helm_args(n, 'hat')); p.update(shaft=H('#a8793f'), pen=H(TEAM), iron=H('#9aa0a8'))
    ps = anim.pk_march(0); ps['slen'] = 3.6 if not e else 3.9
    return rig.build('pike', ps, p)

# ------------------------------------------------------------------ cavalry
def _horse(cid, e, cloth=TEAM):
    n = NAT[cid]; coat = ['#6a4426', '#3a2a22', '#a08a6a', '#2a2420'][(CARRIERS.index(cid.split('#')[0])) % 4]
    return horse_unit(H(coat), H('#1c1612'), H(cloth), H('#d6b04a'))
def hussar(cid, e=0):
    n = NAT[cid]; S = _horse(cid, e); xf = rig.xf; xf(S, 0, 0.94 * np.eye(3), (0, 0, 0))
    p = base_pal(cid, 'cav', e, kit=None, tunic=H(n['ccoat'] or n['coat']), **helm_args(n, 'cav')); p['kit'] = kit_sabre_v
    rider(S, p, dict(hands={1: (0.28, 1.1, 0.25), -1: (-0.22, 1.30, 0.28)}, spear=None, shield=None, lean=0.08, hip=0.93, sword_d=(0.15, 0.95, 0.30), swl=1.0, swstyle='sabre', sww=1.2), kit=kit_sabre_v)
    # pelisse (short fur-trimmed jacket draped on one shoulder)
    return S
def dragoon(cid, e=0):
    n = NAT[cid]; S = _horse(cid, e)
    p = base_pal(cid, 'inf', e, kit=kit_musket, **helm_args(n, 'hat'))
    rider(S, p, dict(hands={1: (0.25, 1.28, 0.5), -1: (-0.12, 1.30, 0.22)}, spear=None, shield=None, lean=0.04, twist=0.12, hip=0.93), kit=kit_musket)
    return S
def cuirassier(cid, e=0, hat=None):
    n = NAT[cid]; S = _horse(cid, e)
    hc = dict(hc1='#9aa0a8', hc2='#25201d' if e == 0 else '#b3262d', hc3='#d6b04a')
    hk = dict(helm='custom', helmfn=h_cuir, **{k: H(v) for k, v in hc.items()}) if not hat else helm_args(n, 'cav')
    p = base_pal(cid, 'inf', e, kit=kit_sabre_v, plate=n['extra'].get('plate', 1), **hk); p.update(iron=H('#aab0b8'), mailshirt=False)
    rider(S, p, dict(hands={1: (0.30, 1.2, 0.3), -1: (-0.25, 1.28, 0.30)}, spear=None, shield=None, lean=0.04, twist=0.0, sword_d=(0.1, 0.95, 0.35), swl=1.25, swstyle='sword', sww=1.25), kit=kit_sabre_v)
    return S

# ------------------------------------------------------------------ artillery (shared by every nation)
BRONZE = H('#b08a3e'); BLACK = H('#34363a'); CARR = H('#7a5a34')
def _gun(L, r0, r1, bronze, wheel_r, elev, scale=1.0, mortar=False, big=False):
    S = Scene(); ang = elev
    d = np.array([0, math.sin(ang), math.cos(ang)]); base = np.array([0, 0.9 * scale, -L * 0.25])
    col = BRONZE if bronze else BLACK
    # carriage cheeks
    for sx in (1, -1):
        V, F = box(0.08, 0.34, L * 0.7); S.add(V, F, CARR, 0.0, False, R=rx(-0.14), t=[sx * 0.2 * scale, 0.78 * scale, -0.05])
    cube(S, [0, 0.55 * scale, 0.2], (0.48 * scale, 0.1, 0.1), CARR, 0.0)
    # trail
    V, F = box(0.12, 0.1, 1.5 * scale); S.add(V, F, CARR, 0.0, False, R=rx(0.18), t=[0, 0.42 * scale, -1.0 * scale]); ball(S, [0, 0.2 * scale, -1.7 * scale], 0.07, IRON2, 0.5)
    # barrel
    tube(S, base, base + d * L, r0, r1, col, 0.8, 14)
    for q in (0.25, 0.5, 0.75): tube(S, base + d * L * q, base + d * (L * q + 0.07), r0 * (1.05 - 0.1 * q) + 0.012, r0 * (1.05 - 0.1 * q) + 0.012, col * 0.8, 0.7, 14)
    ball(S, base + d * (L + 0.02), r1 * 1.15, col, 0.8, sc=(1, 1, 0.6)); ball(S, base, r0 * 1.1, col, 0.8)
    ball(S, base + d * L, r1 * 0.5, H('#0a0a0a'), 0.0, sc=(1, 1, 0.3))
    # wheels + axle
    for sx in (1, -1): wheel(S, [sx * 0.42 * scale, wheel_r, 0.0], wheel_r, 0.1 * scale, CARR)
    tube(S, [-0.42 * scale, wheel_r, 0.0], [0.42 * scale, wheel_r, 0.0], 0.05, 0.05, IRON2, 0.5, 8)
    # flag on a short staff in the team colour + shot pile
    cube(S, [0.28 * scale, 1.5 * scale, -0.6 * scale], (0.025, 0.9, 0.025), WOOD2, 0.0); cube(S, [0.28 * scale, 1.75 * scale, -0.78 * scale], (0.02, 0.36, 0.34), H(TEAM), 0.0)
    for q, (x, z) in enumerate([(-0.55, -0.55), (-0.68, -0.4), (-0.55, -0.3)]): ball(S, [x * scale, 0.1, z * scale], 0.09, H('#2a2a2e'), 0.4)
    return S
def falconet(): return _gun(1.5, 0.075, 0.06, True, 0.42, 0.10, 0.85)
def field_gun(): return _gun(2.0, 0.1, 0.075, True, 0.52, 0.10, 1.0)
def heavy_cannon(): return _gun(2.5, 0.15, 0.11, False, 0.62, 0.14, 1.2)
def mortar():
    S = Scene(); ang = math.radians(62); d = np.array([0, math.sin(ang), math.cos(ang)]); base = np.array([0, 0.5, -0.2])
    V, F = box(1.0, 0.24, 1.3); S.add(V, F, CARR, 0.0, False, t=[0, 0.14, 0])
    for sx in (1, -1): V, F = box(0.12, 0.5, 0.9); S.add(V, F, CARR, 0.0, False, R=rx(-0.3), t=[sx * 0.32, 0.5, -0.15])
    V, F = lathe([(0.26, 0), (0.27, 0.15), (0.2, 0.8), (0.22, 0.88), (0.2, 0.92), (1e-7, 0.92)], 14); S.add(V, F, BLACK, 0.8, True, R=rx(math.pi / 2 - ang), t=base)
    ball(S, base, 0.3, BLACK, 0.8, sc=(1.0, 0.8, 1.0))
    for sx in (1, -1): tube(S, base + [sx * 0.28, 0, 0], [sx * 0.46, 0.5, -0.2], 0.04, 0.04, IRON2, 0.6, 7)
    for q, (x, z) in enumerate([(-0.8, 0.5), (-0.95, 0.65), (-0.8, 0.75), (0.85, 0.5)]): ball(S, [x, 0.12, z], 0.13, H('#2a2a2e'), 0.4)
    cube(S, [0.55, 1.4, -0.55], (0.025, 0.9, 0.025), WOOD2, 0.0); cube(S, [0.55, 1.65, -0.73], (0.02, 0.36, 0.34), H(TEAM), 0.0)
    return S
ARTY = dict(falconet=falconet, field_gun=field_gun, mortar=mortar, heavy_cannon=heavy_cannon)


# ------------------------------------------------------------------ unique units (distinct look per nation)
def UV(role, hat, coat=None, pants=None, hc=None, **ex): return dict(role=role, hat=hat, coat=coat, pants=pants, hc=hc or {}, ex=ex)
UNIQUE = {
 'vu_redcoat_guard': UV('gren', 'bearskin', hc=dict(hc2='#f4f0e6')), 'vu_highland_rifle': UV('rifle', 'kepi', '#2f5a3a', '#2f5a3a', dict(hc1='#1f3d7a', hc2='#b3262d'), wrap='#b3262d'),
 'vu_voltigeur': UV('rifle', 'shako', '#2a4a8c', None, dict(hc1='#1c1c20', hc2='#8ab83a')), 'vu_old_guard': UV('gren', 'bearskin', '#1f3a7a', None, dict(hc2='#b3262d')),
 'vu_guerrilla': UV('rifle', 'slouch', '#6a4a2a', '#3a3a44', dict(hc1='#2a2420', hc2='#b3262d')), 'vu_lancero': UV('hussar', 'shako', '#2a3f7a', '#b3262d', dict(hc2='#b3262d')),
 'vu_cacador': UV('rifle', 'shako', '#3a6a3a', '#3a3a44', dict(hc1='#4a3220', hc2='#3a6a3a')), 'vu_dragao_real': UV('dragoon', 'bicorne', '#2a3f7a', '#e6e1d3', dict(hc2='#d6b04a')),
 'vu_stadholder_guard': UV('gren', 'bearskin', '#d77a1c', '#e6e1d3', dict(hc2='#d77a1c')), 'vu_ruyter': UV('dragoon', 'tricorne', '#1f3a66', '#e6e1d3', dict(hc2='#d77a1c')),
 'vu_jaeger': UV('rifle', 'pickel', '#2f4a36', '#3a3a44', dict(hc1='#1c1c20')), 'vu_uhlan': UV('hussar', 'kepi', '#26326a', '#26326a', dict(hc1='#26326a', hc2='#e8d058')),
 'vu_cossack': UV('hussar', 'kalpak', '#2a3f7a', '#2a3f7a', dict(hc1='#25201d', hc2='#b3262d')), 'vu_streltsy': UV('inf', 'kalpak', '#b3262d', '#1c1c20', dict(hc1='#3a2a20', hc2='#b3262d')),
 'vu_janissary_v': UV('inf', 'bearskin', '#2a3f7a', '#b3262d', dict(hc1='#e8e4d8', hc2='#b3262d')), 'vu_sipahi_v': UV('hussar', 'turban2', '#b3262d', '#e6e1d3', dict(hc1='#b3262d')),
 'vu_carolean': UV('inf', 'tricorne', '#1f4f9a', '#e8d058', dict(hc1='#1f4f9a', hc2='#e8d058')), 'vu_hakkapeliitta': UV('hussar', 'slouch', '#1f4f9a', '#e8d058', dict(hc1='#25201d', hc2='#e8d058')),
 'vu_bersaglieri': UV('rifle', 'slouch', '#2d4a6a', '#2d4a6a', dict(hc1='#1c1c20', hc2='#1c3f24')), 'vu_redshirt': UV('inf', 'kepi', '#c0392b', '#6a6a6a', dict(hc1='#c0392b', hc2='#e8e4d8')),
 'vu_hospitaller': UV('cuir', 'cuir', '#a8262c'), 'vu_maltese_guard': UV('gren', 'bearskin', '#a8262c', None, dict(hc2='#f4f0e6'), belts='#ffffff'),
 'vu_minuteman': UV('rifle', 'tricorne', '#6a5a3a', '#8a7a5a', dict(hc1='#2a2420')), 'vu_rough_rider': UV('hussar', 'slouch', '#8a7a4a', '#6a5a46', dict(hc1='#a89a6a', hc2='#1e3f7a')),
 'vu_voyageur': UV('rifle', 'hood', '#8a2a2a', '#4a3a2a', dict(hood='#2a5a8a')), 'vu_mountie': UV('dragoon', 'slouch', '#b3262d', '#2a2a44', dict(hc1='#8a7a5a', hc2='#b3262d')),
 'vu_soldado': UV('inf', 'shako', '#2f6a42', None, dict(hc1='#2a2420', hc2='#b3262d')), 'vu_charro': UV('hussar', 'slouch', '#3a2a20', '#3a2a20', dict(hc1='#d8c890', hc2='#b3262d')),
 'vu_ashigaru': UV('inf', 'jingasa', '#3a4a6a', '#3a3a44', dict(hc1='#2a2a2e')), 'vu_samurai_rider': UV('cuir', 'kabuto', '#8a2a2a', '#3a3a44', dict(hc1='#3a2a22', hc2='#d6b04a')),
 'vu_banner_army': UV('inf', 'jingasa', '#b02a2a', '#3a3a44', dict(hc1='#2a3a8a')), 'vu_qing_horse': UV('hussar', 'jingasa', '#2a5a8a', '#3a3a44', dict(hc1='#b02a2a')),
 'vu_sepoy': UV('inf', 'shako', '#b3262d', '#e6e1d3', dict(hc1='#a8262c', hc2='#e8e4d8')), 'vu_sowar': UV('hussar', 'turban2', '#e8e4d8', '#e8e4d8', dict(hc1='#c0392b')),
 'vu_arrow_knight': UV('rifle', 'jaguar', '#c98a3a', '#c98a3a', dict(hc1='#d89a30', hc2='#2a2018')), 'vu_eagle_runner': UV('hussar', 'eagle', '#e8e4d8', '#c98a3a', dict(hc1='#e8e4d8', hc2='#d6a030', hc3='#6a4a2a')),
 'vu_bolas_warrior': UV('rifle', 'headdress', '#a83a2a', '#8a6a3a', dict(hc1='#2a8a6a', hc2='#d6b04a', hc3='#c0392b')), 'vu_huaraca': UV('inf', 'headband', '#8a3a2a', '#8a6a3a', dict(hc2='#d6b04a')),
 'vu_neftenya': UV('inf', 'kepi', '#e8e4d8', '#e8e4d8', dict(hc1='#2f6a42', hc2='#b3262d')), 'vu_gascenya': UV('hussar', 'headband', '#e8e4d8', '#e8e4d8', dict(hc2='#2f6a42')),
 'vu_hausa_gunner': UV('rifle', 'turban2', '#2a3a7a', '#2a3a7a', dict(hc1='#2a3a7a')), 'vu_lifidi': UV('cuir', 'turban2', '#c9b078', '#e8e4d8', dict(hc1='#e8e4d8'), plate=0),
 'vu_wakina': UV('rifle', 'headdress', '#b8935a', '#9a7a4a', dict(hc1='#efe8d4', hc2='#d6b04a', hc3='#c0392b')), 'vu_axe_rider': UV('hussar', 'headdress', '#b8935a', '#9a7a4a', dict(hc1='#c0392b', hc2='#d6b04a', hc3='#efe8d4')),
 'vu_mohawk': UV('pike', 'headband', '#8a6a3a', '#7a5a2a', dict(hc2='#c0392b')), 'vu_aenna': UV('rifle', 'headband', '#6a4a2a', '#6a4a2a', dict(hc2='#2a8a6a')),
}
def unique(cid, uid, e=0):
    u = UNIQUE[uid]; base = NAT[cid]; n = dict(base)
    if u['coat']: n['coat'] = n['rcoat'] = n['ccoat'] = u['coat']
    if u['pants']: n['pants'] = u['pants']
    n['hat'] = n['gren'] = n['rifle'] = n['cav'] = u['hat']; n['hc'] = dict(u['hc']); n['extra'] = dict(base['extra']); n['extra'].update(u['ex'])
    if u['role'] in ('cuir',): n['extra']['plate'] = u['ex'].get('plate', 1)
    key = cid + '#' + uid; NAT[key] = n
    try:
        r = u['role']
        if r == 'inf': return musketeer(key, e, 'inf')
        if r == 'gren': return musketeer(key, e, 'gren')
        if r == 'rifle': return musketeer(key, e, 'rifle')
        if r == 'pike': return pikeman(key, e)
        if r == 'hussar': return hussar(key, e)
        if r == 'dragoon': return dragoon(key, e)
        return cuirassier(key, e, None if u['hat'] == 'cuir' else u['hat'])
    finally: del NAT[key]
STYLE = dict(inf=('gun', 'inf'), gren=('gun', 'inf'), rifle=('gun', 'inf'), pike=('pike', 'inf'), hussar=('sword', 'cav'), dragoon=('lance', 'cav'), cuir=('lance', 'cav'))
# ------------------------------------------------------------------ preview helper
if __name__ == '__main__':
    from PIL import Image
    import os
    tone('britons'); out = []
    for c in sys.argv[1:] or ['britons']:
        tone(c); row = []
        for fn in (pikeman, lambda c: musketeer(c), lambda c: musketeer(c, 0, 'rifle'), lambda c: musketeer(c, 0, 'gren'), hussar, dragoon, cuirassier):
            S = fn(c); img = r3d.render(S, ppm=110, ss=2, W=7.6, H=4.6, ox=3.8, oy=0.5, yaw=0.7, shadow=False, team=False); row.append(Image.fromarray(img))
        out.append(row)
    w = max(i.width for r in out for i in r); h = max(i.height for r in out for i in r)
    sheet = Image.new('RGBA', (w * 4, h * 2 * len(out)), (64, 80, 56, 255))
    for ri, row in enumerate(out):
        for ci, im in enumerate(row): sheet.paste(im, ((ci % 4) * w, (ri * 2 + ci // 4) * h), im)
    sheet.save('/tmp/vic_test.png'); print(sheet.size)
