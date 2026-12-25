"""0.6.1 Victorian units, part 2: AoE3-style rosters.  Every unit is built from a spec: dict(role, hat, coat, pants, hc, ex).
Roles: inf gren rifle pike | spear club macua mace sword katana axe bow xbow jav sling thrower polearm flame | hussar dragoon cuir lancer cbow caxe cjav cgun camelgun ele |
shared artillery (gatling rocket organ quaker leather bigbombard) are baked once for everyone."""
import sys, math; sys.path.insert(0, '/home/claude/work/prev3d')
import numpy as np
import rig, anim, r3d, goth, goth2, goth_t as T, gen, vic
from r3d import *
from goth import pal, hp, kit_bow, kit_jav, kit_axe
from goth2 import horse_unit, rider, wheel, WOOD, WOOD2, IRON, IRON2
from goth_t import kit_blade, kit_halberd, kit_xbow, GOLD, STEEL, FEETN
from vic import NAT, H, TEAM, base_pal, helm_args, kit_musket, kit_sabre_v, crossbelts, _horse, BRONZE, BLACK, CARR, _gun, HELMS
import vic as V

# ------------------------------------------------------------------ extra kits
def kit_club(S, WR, p, P):
    h = hp(WR, -1); d = norm(P.get('sword_d', (-0.2, 0.9, 0.4))); ck = P.get('club', 'macua'); L = P.get('swl', 1.0)
    wood = H(P.get('clubcol', '#7a5230')); side = norm(np.cross(d, [0, 0, 1])); base = h - d * 0.1
    if ck == 'macua':                                              # wooden paddle with obsidian teeth
        V_, F = box(0.13, 0.8 * L, 0.035); S.add(V_, F, wood, 0.0, False, R=align_y(d), t=base + d * (0.46 * L))
        for q in range(7):
            for sg in (1, -1):
                tt = base + d * (0.18 + 0.095 * q) * L + side * sg * 0.075
                ball(S, tt, 0.032, H('#16161a'), 0.6, sc=(0.8, 1.4, 0.6))
        tube(S, base - d * 0.02, base + d * 0.14, 0.024, 0.022, H('#5a3d24'), 0.0, 7)
    elif ck == 'mace':                                             # stone / iron ball mace (chimu, maceman)
        tube(S, base - d * 0.05, base + d * 0.8 * L, 0.026, 0.022, wood, 0.0, 8)
        top = base + d * 0.86 * L; ball(S, top, 0.1, H(P.get('headcol', '#8a8d92')), 0.5)
        for q in range(8):
            a = q * math.pi / 4; v = norm(np.array([math.cos(a), 0.0, math.sin(a)]) + [0, 0.3, 0])
            tube(S, top + v * 0.08, top + v * 0.16, 0.022, 0.003, H(P.get('headcol', '#8a8d92')), 0.6, 5)
        tube(S, top - d * 0.0, top + d * 0.17, 0.02, 0.004, H(P.get('headcol', '#8a8d92')), 0.6, 5)
    elif ck == 'flail':                                            # Indian / Chinese: long haft with chained ball
        tube(S, base - d * 0.05, base + d * 0.9, 0.024, 0.022, wood, 0.0, 8)
        top = base + d * 0.92
        for q in range(4): ball(S, top + [0.03 * q, -0.03 * q, 0.04 * q], 0.014, IRON2, 0.6)
        ball(S, top + [0.15, -0.14, 0.2], 0.1, H('#4a4d52'), 0.6)
    else:                                                          # plain war club with a knob
        tube(S, base - d * 0.05, base + d * 0.75 * L, 0.03, 0.045, wood, 0.0, 8); ball(S, base + d * 0.78 * L, 0.065, wood, 0.0)
    if P.get('quiv'): pass
def kit_sling(S, WR, p, P):
    hr = hp(WR, -1); hl = hp(WR, 1)
    cord = H('#cdb98c'); top = hr + np.array([0.0, 0.28, 0.1]); end = hr + np.array([0.1, 0.5, 0.42])
    tube(S, hr, top, 0.006, 0.006, cord, 0.0, 4); tube(S, hr, end, 0.006, 0.006, cord, 0.0, 4)
    ball(S, end, 0.045, H('#8a8d92'), 0.2); ball(S, [-0.02, 1.0, -0.19], 1.0, p['leather'], 0.0, sc=(0.14, 0.14, 0.08))
    for k in range(3): ball(S, hl + [0.03 * k, -0.05, 0.02], 0.03, H('#8a8d92'), 0.2)
def kit_throwaxe(S, WR, p, P):
    hr = hp(WR, -1); d = norm(P.get('jd', [0.0, 0.45, 1])); shaft = H('#7a5230')
    tube(S, hr - d * 0.05, hr + d * 0.5, 0.02, 0.02, shaft, 0.0, 6); side = norm(np.cross(d, [1, 0, 0])) if abs(d[0]) < 0.9 else np.array([0, 0, 1.0]); tp = hr + d * 0.5
    V_, F = prism([(0, -0.07), (0, 0.09), (0.15, 0.11), (0.17, 0.0), (0.15, -0.1)], 0.02); S.add(V_, F, H('#8a8d92'), 0.7, False, R=np.column_stack([side, d, np.cross(side, d)]), t=tp - d * 0.03)
    hl = hp(WR, 1)
    for k in range(2): tube(S, hl + [0.03 * k, 0.0, 0.0], hl + [0.03 * k, 0.4, 0.04], 0.016, 0.016, shaft, 0.0, 5); ball(S, hl + [0.03 * k + 0.05, 0.4, 0.04], 0.045, H('#8a8d92'), 0.6, sc=(1.6, 0.6, 0.5))
def kit_flame(S, WR, p, P):
    hr, hl = hp(WR, -1), hp(WR, 1); d = norm(hl - hr + [0, 0.02, 0.0]); rear = hr - d * 0.2
    tube(S, rear, hr + d * 0.9, 0.034, 0.03, H('#4b4f55'), 0.7, 9); tube(S, hr + d * 0.85, hr + d * 1.0, 0.05, 0.04, H('#b08a3e'), 0.7, 9)
    tube(S, [0, 1.2, -0.28], [0, 0.78, -0.28], 0.1, 0.1, H('#b08a3e'), 0.6, 10); tube(S, [0.0, 1.0, -0.2], hr, 0.012, 0.012, H('#2a2420'), 0.0, 4)
    if P.get('flash'): ball(S, hr + d * 1.15, 0.14, H('#ff9a2a'), 0.0, sc=(1, 1, 1.8), seg=9, rings=6); ball(S, hr + d * 1.05, 0.07, H('#ffe9a0'), 0.0, sc=(1, 1, 1.4), seg=8, rings=5)
def kit_katana(S, WR, p, P):
    h = hp(WR, -1); d = norm(P.get('sword_d', (0.12, 0.95, 0.3))); side = norm(np.cross(d, [0, 0, 1]))
    tube(S, h - d * 0.2, h + d * 0.05, 0.02, 0.02, H('#2a2420'), 0.0, 7)
    V_, F = cyl(0.06, 0.06, 0.012, 10); S.add(V_, F, H('#d6b04a'), 0.7, True, R=align_y(d), t=h + d * 0.07)
    dd = d.copy(); pos = h + d * 0.08; seg = 0.12
    for q in range(8):
        dd = norm(dd + side * 0.03); V_, F = box(0.034, seg * 1.05, 0.01); S.add(V_, F, STEEL, 0.95, False, R=align_y(dd), t=pos + dd * seg / 2); pos = pos + dd * seg
def kit_shotel(S, WR, p, P):                                      # curved sickle-sword
    h = hp(WR, -1); d = norm(P.get('sword_d', (-0.3, 0.85, 0.3))); side = norm(np.cross(d, [0, 0, 1]))
    tube(S, h - d * 0.1, h + d * 0.06, 0.022, 0.022, H('#5a3d24'), 0.0, 7); pos = h + d * 0.08; dd = d.copy()
    for q in range(8):
        dd = norm(dd - side * 0.2 + [0, -0.03, 0]); V_, F = box(0.05, 0.1, 0.012); S.add(V_, F, STEEL, 0.95, False, R=align_y(dd), t=pos + dd * 0.05); pos = pos + dd * 0.1
def kit_cutlass(S, WR, p, P): kit_blade(S, WR, p, dict(P, swstyle='sabre', swl=0.8))


# ------------------------------------------------------------------ extra hats
def _feathers(S, hc, cols, n, r, up, tilt):
    for q in range(n):
        a = math.pi * (q / max(n - 1, 1)) - math.pi / 2; dx = math.sin(a); dz = -abs(math.cos(a)) * 0.2
        base = hc + [dx * r, 0.12, -0.03 + dz * 0.3]; tip = base + [dx * tilt, up * (1 - 0.3 * abs(dx)), -0.05]
        tube(S, base, tip, 0.018, 0.004, cols[q % len(cols)], 0.0, 5)
def h_headdress(S, hc, p):
    c1 = p.get('hc1', H('#c0392b')); c2 = p.get('hc2', H('#d6b04a')); c3 = p.get('hc3', H('#2a8a6a'))
    V_, F = cyl(0.135, 0.135, 0.045, 14, False); S.add(V_, F, c1, 0.0, True, t=hc + [0, 0.075, 0.0]); V_, F = cyl(0.137, 0.137, 0.012, 14, False); S.add(V_, F, c2, 0.5, True, t=hc + [0, 0.1, 0.0])
    _feathers(S, hc, [c3, c2, H('#efe8d4'), c1], 9, 0.12, 0.30, 0.16)
def h_headband(S, hc, p):
    c1 = p.get('hc1', H('#c0392b')); c2 = p.get('hc2', H('#d6b04a'))
    V_, F = cyl(0.133, 0.133, 0.03, 14, False); S.add(V_, F, c1, 0.0, True, t=hc + [0, 0.07, 0.0]); tube(S, hc + [0.11, 0.1, -0.02], hc + [0.14, 0.27, -0.06], 0.014, 0.004, c2, 0.0, 5); tube(S, hc + [0.11, 0.1, -0.02], hc + [0.18, 0.2, -0.08], 0.012, 0.004, H('#efe8d4'), 0.0, 5)
def h_jaguar(S, hc, p):
    sp = H('#d79a2a'); dk = H('#2a1a10')
    V_, F = dome(0.15, 14, 6, 0.14); S.add(V_, F, sp, 0.0, True, t=hc + [0, 0.05, 0.02]); ball(S, hc + [0, 0.05, 0.19], 1.0, sp, 0.0, sc=(0.1, 0.07, 0.1))
    for sx in (1, -1): ball(S, hc + [sx * 0.09, 0.2, -0.02], 1.0, sp, 0.0, sc=(0.04, 0.045, 0.02)); ball(S, hc + [sx * 0.06, 0.07, 0.17], 0.03, H('#efe8d4'), 0.0)
    for q in range(8): ball(S, hc + [-0.1 + 0.03 * q, 0.15 + 0.01 * (q % 2), 0.05], 0.018, dk, 0.0, sc=(1, 1, 0.5))
    _feathers(S, hc, [H('#2a8a6a'), H('#d6b04a')], 5, 0.1, 0.2, 0.1)
def h_eagle(S, hc, p):
    wh = H('#efe8d4'); br = H('#6a4a2a'); yl = H('#d6b04a')
    V_, F = dome(0.15, 14, 6, 0.15); S.add(V_, F, wh, 0.0, True, t=hc + [0, 0.05, 0.02])
    V_, F = lathe([(0.05, 0.0), (0.04, 0.09), (1e-7, 0.16)], 8); S.add(V_, F, yl, 0.3, True, R=align_y([0, -0.3, 1.0]), t=hc + [0, 0.1, 0.17])
    for sx in (1, -1): ball(S, hc + [sx * 0.07, 0.12, 0.14], 0.025, H('#101010'), 0.0)
    _feathers(S, hc, [wh, br, wh], 11, 0.15, 0.26, 0.2)
def h_hood(S, hc, p):
    c = p.get('hc1', H('#8a6a3a')); ball(S, hc + [0, 0.04, -0.02], 1.0, c, 0.0, sc=(0.16, 0.16, 0.17), seg=14, rings=8)
def h_jingasa(S, hc, p):
    c = p.get('hc1', H('#2a5a8a')); V_, F = cyl(0.03, 0.30, 0.1, 18); S.add(V_, F, H('#3a2a1c'), 0.1, True, t=hc + [0, 0.1, 0.0]); V_, F = cyl(0.03, 0.30, 0.03, 18, False); S.add(V_, F, c, 0.0, True, t=hc + [0, 0.07, 0.0]); ball(S, hc + [0, 0.19, 0], 0.03, H('#d6b04a'), 0.6)
def h_kabuto(S, hc, p):
    c = p.get('hc1', H('#2f3f6a')); V_, F = dome(0.15, 14, 6, 0.14); S.add(V_, F, H('#3a3a44'), 0.7, True, t=hc + [0, 0.05, 0.0]); V_, F = cyl(0.2, 0.2, 0.025, 14, False); S.add(V_, F, c, 0.2, True, R=rx(-0.18), t=hc + [0, 0.03, -0.03])
    for sx in (1, -1): tube(S, hc + [sx * 0.04, 0.16, 0.12], hc + [sx * 0.14, 0.3, 0.14], 0.012, 0.005, H('#d6b04a'), 0.7, 5)
def h_kalpak(S, hc, p):
    c = p.get('hc1', H('#2a2420')); V_, F = cyl(0.14, 0.13, 0.2, 14); S.add(V_, F, c, 0.0, True, t=hc + [0, 0.12, 0.0]); ball(S, hc + [0, 0.22, 0], 1.0, p.get('hc2', H('#b3262d')), 0.0, sc=(0.13, 0.04, 0.13))
def h_fez(S, hc, p):
    c = p.get('hc1', H('#b3262d')); V_, F = cyl(0.12, 0.14, 0.15, 14); S.add(V_, F, c, 0.0, True, t=hc + [0, 0.12, 0.0]); tube(S, hc + [0, 0.2, 0], hc + [0.1, 0.12, -0.05], 0.008, 0.008, H('#d6b04a'), 0.6, 5)
HELMS.update(headdress=h_headdress, headband=h_headband, jaguar=h_jaguar, eagle=h_eagle, hood=h_hood, jingasa=h_jingasa, kabuto=h_kabuto, kalpak=h_kalpak, fez=h_fez)

# ------------------------------------------------------------------ palettes: clothed vs bare (natives)
def _skin(n): return H((n['skin'] or V.FAIR)[0])
def make_pal(key, which='hat', **ex):
    n = NAT[key]; hk = helm_args(n, which)
    p = base_pal(key, 'inf', 0, **hk)
    if n['bare']:
        sk = _skin(n); loin = H(n['coat'])
        p.update(tunic=sk, tunic2=sk * 0.92, skirtc=loin, pants=sk * 0.97, wrap=H(n['extra'].get('legs', n['pants'])) if n['extra'].get('legs') else sk * 0.94, boots=H('#6a4a2a'), vest=False, SL=0.2, trim=H(TEAM), trim2=loin * 0.8)
        if n['extra'].get('paint'): p['paint'] = H(n['extra']['paint'])
    p.update({k: (H(v) if isinstance(v, str) and v.startswith('#') else v) for k, v in n['extra'].items() if k not in ('legs', 'paint', 'plate', 'club', 'clubcol', 'headcol', 'shield', 'shcol', 'swl', 'sww', 'bow')})
    if n['extra'].get('plate') is not None: p['plate'] = n['extra']['plate']
    return p

SHD = lambda r=0.30: dict(c=(0.31, 1.18, 0.24), r=r, R=ry(-0.45) @ rx(0.08))
def _shield(p, ex, n):
    cols = ex.get('shcol') or ['#c9302c', '#e8e4d8']; p['shield_cols'] = [H(c) for c in cols] * 4
def melee(key, e, kind):
    n = NAT[key]; ex = n['extra']; p = make_pal(key)
    sh = ex.get('shield'); sw = dict(swl=ex.get('swl', 0.9), sww=ex.get('sww', 1.0))
    if kind in ('club', 'macua', 'mace', 'flail'):
        p['kit'] = kit_club; p['club'] = {'club': 'club', 'macua': 'macua', 'mace': 'mace', 'flail': 'flail'}[kind]
    elif kind == 'axe': p['kit'] = kit_axe
    elif kind == 'katana': p['kit'] = kit_katana
    elif kind == 'shotel': p['kit'] = kit_shotel
    elif kind == 'cutlass': p['kit'] = kit_cutlass
    else: p['kit'] = kit_blade
    pose = dict(feet=FEETN, lean=0.05); pose.update(sw)
    if sh:
        _shield(p, ex, n); pose.update(hands={1: (0, 0, 0), -1: (-0.25, 1.28, 0.26)}, spear=None, shield=SHD(0.34 if sh == 'big' else 0.28), sword_d=(-0.50, 0.85, 0.12))
    else:
        d = norm((0.12, 0.95, 0.30)); hr = np.array([-0.07, 1.26, 0.40])
        if kind in ('katana',) or ex.get('two'): pose.update(hands={-1: tuple(hr), 1: tuple(hr - d * 0.2 + [0.05, 0, -0.02])}, spear=None, shield=None, swstyle='great' if kind == 'sword' else 'sword', sword_d=tuple(d))
        else: pose.update(hands={1: (0.22, 1.05, 0.12), -1: (-0.26, 1.30, 0.30)}, spear=None, shield=None, sword_d=(-0.3, 0.9, 0.3))
    if kind == 'sword' and ex.get('great'): p['kit'] = kit_blade; pose['swstyle'] = 'great'
    return rig.build('spear', pose, p)
def spearman(key, e):
    n = NAT[key]; ex = n['extra']; p = make_pal(key); p.update(shaft=H(ex.get('shaftcol', '#a8793f')), pen=H(TEAM), iron=H(ex.get('tipcol', '#9aa0a8')))
    pose = anim.sp_stand(0, 6) | dict(hyaw=0.0)
    if ex.get('shield'): _shield(p, ex, n); pose['shield'] = SHD(0.3); pose['hands'] = dict(pose['hands']); pose['hands'][1] = (0, 0, 0)
    return rig.build('spear', pose, p)
def polearm(key, e):
    n = NAT[key]; p = make_pal(key); p.update(kit=kit_halberd, iron=H('#9aa0a8'), iron2=H('#59616b')); d = norm((0.03, 1.0, 0.10)); hR = np.array([-0.06, 1.10, 0.32]); hL = hR + d * 0.42 + [0.025, 0, 0.0]
    return rig.build('spear', dict(feet=FEETN, lean=0.04, hands={-1: tuple(hR), 1: tuple(hL)}, shield=None, spear=dict(d=tuple(d), g=0.95, hand=-1), slen=2.6), p)
def archer_foot(key, e, kind):
    n = NAT[key]; ex = n['extra']; p = make_pal(key)
    if kind == 'bow':
        p['kit'] = kit_bow
        return rig.build('spear', dict(feet={1: (0.17, 0.05, 0.12), -1: (-0.17, 0.05, -0.12)}, hands={1: (0.23, 1.38, 0.56), -1: (-0.10, 1.38, 0.24)}, spear=None, shield=None, twist=0.25, hyaw=-0.2, lean=0.02, hip=0.9), p)
    if kind == 'xbow':
        p['kit'] = kit_xbow; p.update(iron=H('#9aa0a8'), iron2=H('#59616b'))
        return rig.build('spear', dict(feet={1: (0.15, 0.05, 0.08), -1: (-0.15, 0.05, -0.08)}, hands={-1: (-0.06, 1.33, 0.34), 1: (0.12, 1.30, 0.55)}, spear=None, shield=None, twist=0.10, hyaw=-0.1, lean=0.03, xb=ex.get('xb', 1.0)), p)
    p['kit'] = {'jav': kit_jav, 'sling': kit_sling, 'thrower': kit_throwaxe}[kind]
    return rig.build('spear', dict(feet={1: (0.17, 0.05, 0.16), -1: (-0.17, 0.05, -0.14)}, hands={1: (0.28, 1.05, 0.14), -1: (-0.17, 1.55, 0.04)}, spear=None, shield=None, twist=-0.3, hyaw=0.2, lean=-0.04, hip=0.9), p)
def flame(key, e):
    n = NAT[key]; p = base_pal(key, 'inf', e, kit=kit_flame, **helm_args(n, 'hat'))
    return rig.build('spear', dict(feet=V.FEET_G, hands={1: (0.20, 1.30, 0.55), -1: (-0.12, 1.31, 0.18)}, spear=None, shield=None, twist=0.15, hyaw=-0.05, hpitch=0.05, lean=0.04), p)

# ------------------------------------------------------------------ mounted
def _ride_pal(key, kit=None, **ex):
    n = NAT[key]; p = make_pal(key); p['kit'] = kit; return p
def lancer(key, e):
    S = _horse(key, e); p = _ride_pal(key)
    rider(S, p, dict(hands={1: (0.28, 1.1, 0.25), -1: (-0.25, 1.25, 0.3)}, spear=dict(d=(0.0, 0.25, 1), g=0.55, hand=-1), slen=3.2, shield=None, lean=0.08, hip=0.93), kit=None); return S
def cbow(key, e):
    S = _horse(key, e); p = _ride_pal(key, kit_bow)
    rider(S, p, dict(feet={1: (0.34, 0.40, 0.10), -1: (-0.34, 0.40, 0.10)}, hands={1: (0.23, 1.38, 0.56), -1: (-0.10, 1.38, 0.24)}, spear=None, shield=None, twist=0.25, hyaw=-0.2, lean=0.02, hip=0.93), kit=kit_bow); return S
def caxe(key, e, kit=kit_axe, **kw):
    S = _horse(key, e); p = _ride_pal(key, kit); p.update(kw)
    rider(S, p, dict(hands={1: (0.28, 1.1, 0.25), -1: (-0.22, 1.30, 0.28)}, spear=None, shield=None, lean=0.08, hip=0.93, sword_d=(0.15, 0.95, 0.30), swl=1.0), kit=kit); return S
def cjav(key, e):
    S = _horse(key, e); p = _ride_pal(key, kit_jav)
    rider(S, p, dict(hands={1: (0.28, 1.05, 0.14), -1: (-0.17, 1.55, 0.04)}, spear=None, shield=None, twist=-0.3, hyaw=0.2, lean=0.05, hip=0.93), kit=kit_jav); return S
def cgun(key, e):
    n = NAT[key]; S = _horse(key, e); p = base_pal(key, 'inf', e, kit=kit_musket, **helm_args(n, 'hat'))
    if n['bare']: p.update(make_pal(key)); p['kit'] = kit_musket
    rider(S, p, dict(hands={1: (0.25, 1.28, 0.5), -1: (-0.12, 1.30, 0.22)}, spear=None, shield=None, lean=0.04, twist=0.12, hip=0.93), kit=kit_musket); return S
def _camel_body(S, coat, cloth):
    c = H(coat); dk = c * 0.7
    ball(S, [0, 1.38, 0.0], 1.0, c, 0.1, sc=(0.30, 0.34, 0.66), seg=16, rings=10); ball(S, [0, 1.30, 0.55], 1.0, c, 0.1, sc=(0.26, 0.31, 0.3)); ball(S, [0, 1.32, -0.55], 1.0, c, 0.1, sc=(0.28, 0.32, 0.3))
    ball(S, [0, 1.93, -0.28], 1.0, c, 0.1, sc=(0.2, 0.26, 0.27), seg=12, rings=8)
    tube(S, [0, 1.45, 0.62], [0, 1.95, 0.92], 0.15, 0.1, c, 0.1, 10); tube(S, [0, 1.95, 0.92], [0, 2.38, 1.05], 0.1, 0.085, c, 0.1, 10)
    ball(S, [0, 2.46, 1.14], 1.0, c, 0.1, sc=(0.09, 0.1, 0.17)); ball(S, [0, 2.4, 1.28], 1.0, dk, 0.0, sc=(0.07, 0.07, 0.07))
    for sx in (1, -1):
        for z in (0.5, -0.5):
            tube(S, [sx * 0.2, 1.3, z], [sx * 0.2, 0.62, z + 0.03], 0.11, 0.07, c, 0.1, 8); tube(S, [sx * 0.2, 0.62, z + 0.03], [sx * 0.2, 0.06, z], 0.07, 0.055, c, 0.1, 8); ball(S, [sx * 0.2, 0.05, z + 0.03], 1.0, dk, 0.0, sc=(0.08, 0.05, 0.11))
    cube(S, [0, 1.74, 0.18], (0.5, 0.05, 0.62), H(cloth), 0.0); cube(S, [0, 1.76, 0.18], (0.52, 0.015, 0.64), H('#d6b04a'), 0.4)
def camelgun(key, e):
    S = Scene(); _camel_body(S, '#b8935a', TEAM); n = NAT[key]; p = base_pal(key, 'inf', e, kit=kit_musket, **helm_args(n, 'hat'))
    pose = dict(hands={1: (0.25, 1.28, 0.5), -1: (-0.12, 1.30, 0.22)}, spear=None, shield=None, lean=0.04, twist=0.12, hip=0.93, feet={1: (0.34, 0.40, 0.10), -1: (-0.34, 0.40, 0.10)})
    pose['glob'] = dict(R=np.eye(3), pivot=np.zeros(3), t=(0, 0.93, -0.1), ground=False); q = dict(p); q['kit'] = kit_musket; rig.build('spear', pose, q, scene=S); return S
def ele(key, e, kind='mahout'):
    n = NAT[key]; S = gen.elephant(skin='#807c78', cloth=TEAM, trim='#d6b04a', weapon='spear', howdah=True, helm='turban', n=0)
    if kind == 'flail':                                           # armoured forehead and flanks + iron-tipped tusks
        for sx in (1, -1): cube(S, [sx * 0.8, 2.3, 0.2], (0.04, 0.5, 0.9), H('#59616b'), 0.7); tube(S, [sx * 0.26, 1.7, 2.35], [sx * 0.3, 1.78, 2.75], 0.032, 0.012, STEEL, 0.9, 6)
        cube(S, [0, 2.55, 1.55], (0.4, 0.16, 0.5), H('#59616b'), 0.7)
    if kind == 'siege':
        tube(S, [0, 3.35, -0.2], [0, 3.55, 1.5], 0.12, 0.09, BRONZE, 0.8, 12); ball(S, [0, 3.35, -0.2], 0.15, BRONZE, 0.8); cube(S, [0, 3.18, 0.3], (0.5, 0.08, 0.5), CARR, 0.0)
    p = base_pal(key, 'inf', e, kit=kit_musket, **helm_args(n, 'hat'))
    zz = 0.25 if kind in ('howdah', 'siege') else -0.1
    pose = dict(hands={1: (0.25, 1.28, 0.5), -1: (-0.12, 1.30, 0.22)}, spear=None, shield=None, lean=0.04, twist=0.12, hip=0.93, feet={1: (0.2, 0.4, 0.2), -1: (-0.2, 0.4, 0.2)})
    if kind in ('mahout', 'flail'): pose.update(hands={1: (0.28, 1.1, 0.25), -1: (-0.25, 1.25, 0.3)}, spear=dict(d=(0.0, 0.25, 1), g=0.55, hand=-1), slen=2.4); p['kit'] = None
    pose['glob'] = dict(R=np.eye(3), pivot=np.zeros(3), t=(0, 2.4 if kind in ('mahout', 'flail') else 3.0, zz), ground=False)
    q = dict(p); rig.build('spear', pose, q, scene=S); return S
ELE_CANVAS = dict(W=9.6, H=7.2, ox=4.8, oy=0.4)

# ------------------------------------------------------------------ extra artillery (shared)
def gatling():
    S = Scene(); base = np.array([0, 1.0, -0.1])
    for sx in (1, -1): wheel(S, [sx * 0.5, 0.42, 0.0], 0.42, 0.1, CARR)
    tube(S, [-0.5, 0.42, 0], [0.5, 0.42, 0], 0.05, 0.05, IRON2, 0.5, 8)
    V_, F = box(0.5, 0.12, 0.8); S.add(V_, F, CARR, 0.0, False, t=[0, 0.66, 0.0]); V_, F = box(0.1, 0.1, 1.5); S.add(V_, F, CARR, 0.0, False, R=rx(0.2), t=[0, 0.5, -0.95])
    cube(S, [0, 0.95, 0.0], (0.32, 0.5, 0.3), CARR, 0.0)
    for q in range(6):
        a = q * math.pi / 3; o = np.array([0.065 * math.cos(a), 0.065 * math.sin(a), 0.0]); tube(S, base + o, base + o + [0, 0, 1.15], 0.022, 0.02, BLACK, 0.8, 8)
    for z in (0.35, 0.8): V_, F = cyl(0.11, 0.11, 0.03, 12); S.add(V_, F, IRON2, 0.7, True, R=rx(math.pi / 2), t=base + [0, 0, z])
    ball(S, base + [0, 0.0, -0.05], 0.12, IRON2, 0.7); tube(S, base + [0.1, 0, -0.1], base + [0.3, 0.15, -0.1], 0.015, 0.015, IRON2, 0.5, 5); ball(S, base + [0.32, 0.16, -0.1], 0.04, H('#2a2420'), 0.2)
    cube(S, [0, 1.25, -0.2], (0.3, 0.14, 0.2), H('#7a7a30'), 0.0); cube(S, [0.28, 1.5, -0.6], (0.025, 0.9, 0.025), WOOD2, 0.0); cube(S, [0.28, 1.75, -0.78], (0.02, 0.36, 0.34), H(TEAM), 0.0)
    return S
def rocket(col='#6a4a2a'):
    S = Scene(); w = H(col)
    for sx in (1, -1): wheel(S, [sx * 0.45, 0.38, 0.0], 0.38, 0.08, CARR)
    tube(S, [-0.45, 0.38, 0], [0.45, 0.38, 0], 0.05, 0.05, IRON2, 0.5, 8)
    V_, F = box(0.1, 0.1, 1.3); S.add(V_, F, CARR, 0.0, False, R=rx(0.15), t=[0, 0.45, -0.9])
    for sx in (1, -1): tube(S, [sx * 0.3, 0.4, 0.0], [sx * 0.2, 1.15, 0.35], 0.04, 0.04, w, 0.0, 6)
    tube(S, [-0.25, 1.1, 0.34], [0.25, 1.1, 0.34], 0.04, 0.04, w, 0.0, 6)
    for k in range(4):
        x = -0.15 + 0.1 * k; tube(S, [x, 1.0, -0.3], [x, 1.35, 1.0], 0.04, 0.04, H('#c9b078'), 0.1, 8); V_, F = lathe([(0.04, 0), (0.035, 0.12), (1e-7, 0.28)], 8); S.add(V_, F, H('#b3262d'), 0.2, True, R=align_y([0, 0.28, 1.0]), t=[x, 1.36, 1.0])
        tube(S, [x, 1.0, -0.3], [x, 0.9, -0.55], 0.012, 0.012, H('#6a4a2a'), 0.0, 4)
    cube(S, [0.3, 1.5, -0.6], (0.025, 0.8, 0.025), WOOD2, 0.0); cube(S, [0.3, 1.72, -0.78], (0.02, 0.36, 0.34), H(TEAM), 0.0)
    return S
def organ():
    S = Scene()
    for sx in (1, -1): wheel(S, [sx * 0.5, 0.45, 0.0], 0.45, 0.1, CARR)
    tube(S, [-0.5, 0.45, 0], [0.5, 0.45, 0], 0.05, 0.05, IRON2, 0.5, 8); V_, F = box(0.12, 0.1, 1.4); S.add(V_, F, CARR, 0.0, False, R=rx(0.18), t=[0, 0.5, -0.95])
    cube(S, [0, 0.8, 0.1], (0.85, 0.12, 0.7), CARR, 0.0)
    for r_ in range(2):
        for k in range(6): x = -0.4 + 0.16 * k; tube(S, [x, 0.95 + 0.14 * r_, -0.2], [x, 0.98 + 0.14 * r_, 0.95], 0.03, 0.027, BLACK, 0.8, 8)
    cube(S, [0, 1.15, 0.1], (0.9, 0.04, 0.8), CARR, 0.0); cube(S, [0.4, 1.5, -0.5], (0.025, 0.8, 0.025), WOOD2, 0.0); cube(S, [0.4, 1.72, -0.68], (0.02, 0.34, 0.32), H(TEAM), 0.0)
    return S
def quaker():
    S = V._gun(2.0, 0.1, 0.08, False, 0.5, 0.1, 1.0)
    return S
def leather():
    S = V._gun(1.7, 0.085, 0.075, True, 0.45, 0.1, 0.9)
    for q in range(5): tube(S, [0, 0.9 * 0.9 + 0.0, -0.4 + 0.18 * q], [0, 0.9 * 0.9 + 0.001, -0.37 + 0.18 * q], 0.12, 0.12, H('#8a6a3a'), 0.0, 12)
    return S
def bigbombard():
    S = V._gun(3.0, 0.22, 0.17, True, 0.7, 0.12, 1.3); return S
EXTRA_ARTY = dict(gatling=gatling, rocket=rocket, organ=organ, quaker=quaker, leather=leather, bigbombard=bigbombard)

# ------------------------------------------------------------------ spec registry
ROLE_STYLE = {   # role -> (anim style, kind, canvas or None)
    'inf': ('gun', 'inf'), 'gren': ('gun', 'inf'), 'rifle': ('gun', 'inf'), 'flame': ('gun', 'inf'), 'pike': ('pike', 'inf'), 'spear': ('spear', 'inf'), 'polearm': ('polearm', 'inf'),
    'club': ('sword', 'inf'), 'macua': ('sword', 'inf'), 'mace': ('sword', 'inf'), 'flail': ('sword', 'inf'), 'sword': ('sword', 'inf'), 'axe': ('sword', 'inf'), 'katana': ('great', 'inf'), 'shotel': ('sword', 'inf'), 'cutlass': ('sword', 'inf'),
    'bow': ('bow', 'inf'), 'xbow': ('xbow', 'inf'), 'jav': ('jav', 'inf'), 'sling': ('jav', 'inf'), 'thrower': ('jav', 'inf'),
    'hussar': ('sword', 'cav'), 'cuir': ('lance', 'cav'), 'dragoon': ('lance', 'cav'), 'lancer': ('lance', 'cav'), 'cbow': ('lance', 'cav'), 'caxe': ('sword', 'cav'), 'cclub': ('sword', 'cav'), 'cjav': ('lance', 'cav'), 'cgun': ('lance', 'cav'),
    'camelgun': ('lance', 'cav'), 'mahout': ('lance', 'cav'), 'flailele': ('lance', 'cav'), 'howdah': ('lance', 'cav'), 'siegeele': ('lance', 'cav')}
CANVAS = dict(pike=dict(W=7.6, H=5.6, ox=3.8, oy=0.4), spear=dict(W=3.4, H=3.9, ox=1.7, oy=0.4), polearm=dict(W=5.4, H=4.4, ox=2.7, oy=0.4), gun=dict(W=4.4, H=3.6, ox=2.2, oy=0.4),
              jav=dict(W=4.2, H=3.6, ox=2.1, oy=0.4), great=dict(W=4.4, H=3.6, ox=2.2, oy=0.4))
def style_of(role): return ROLE_STYLE[role]
def canvas_of(role):
    st, kd = ROLE_STYLE[role]
    if role in ('mahout', 'flailele', 'howdah', 'siegeele'): return ELE_CANVAS
    return CANVAS.get(st)

def build_spec(cid, uid, spec, e=0):
    """spec: dict(role, hat, coat, pants, hc, ex, skin)"""
    base = NAT[cid]; n = dict(base)
    if spec.get('coat'): n['coat'] = n['rcoat'] = n['ccoat'] = spec['coat']
    if spec.get('pants'): n['pants'] = spec['pants']
    if spec.get('skin'): n['skin'] = getattr(V, spec['skin'])
    if 'bare' in spec: n['bare'] = spec['bare']
    n['hat'] = n['gren'] = n['rifle'] = n['cav'] = spec['hat']; n['hc'] = dict(spec.get('hc') or {}); n['extra'] = dict(base['extra']); n['extra'].update(spec.get('ex') or {})
    if spec.get('beard') is not None: n['beard'] = spec['beard']
    key = cid + '#' + uid; NAT[key] = n; r = spec['role']
    old = (rig.SKIN, rig.SKIN2, rig.SKIN3)
    try:
        V.tone(key)
        if r == 'inf': return V.musketeer(key, e, 'inf')
        if r == 'gren': return V.musketeer(key, e, 'gren')
        if r == 'rifle': return V.musketeer(key, e, 'rifle')
        if r == 'pike': return V.pikeman(key, e)
        if r == 'flame': return flame(key, e)
        if r in ('club', 'macua', 'mace', 'flail', 'sword', 'axe', 'katana', 'shotel', 'cutlass'): return melee(key, e, r)
        if r == 'spear': return spearman(key, e)
        if r == 'polearm': return polearm(key, e)
        if r in ('bow', 'xbow', 'jav', 'sling', 'thrower'): return archer_foot(key, e, r)
        if r == 'hussar': return V.hussar(key, e)
        if r == 'dragoon': return V.dragoon(key, e)
        if r == 'cuir': return V.cuirassier(key, e, None if spec['hat'] == 'cuir' else spec['hat'])
        if r == 'lancer': return lancer(key, e)
        if r == 'cbow': return cbow(key, e)
        if r == 'caxe': return caxe(key, e)
        if r == 'cclub': return caxe(key, e, kit_club, club='mace' if n['extra'].get('club') == 'mace' else 'club')
        if r == 'cjav': return cjav(key, e)
        if r == 'cgun': return cgun(key, e)
        if r == 'camelgun': return camelgun(key, e)
        if r == 'mahout': return ele(key, e, 'mahout')
        if r == 'flailele': return ele(key, e, 'flail')
        if r == 'howdah': return ele(key, e, 'howdah')
        if r == 'siegeele': return ele(key, e, 'siege')
        raise KeyError(r)
    finally:
        del NAT[key]; rig.SKIN, rig.SKIN2, rig.SKIN3 = old
