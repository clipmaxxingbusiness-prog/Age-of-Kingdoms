"""Bake the 3D sprite sets for one civ of the 62-civ roster -> /home/claude/work/spr_<civ>/ (same file layout as sprites_franks)."""
import sys, os, json, time, math
sys.path.insert(0, '/home/claude/work/prev3d')
cid = sys.argv[1]; only = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] != 'all' else None
SSV = int(os.environ.get('BAKE_SS', '3'))
import civs, skin, skin2, looks; looks.attach()
C = civs.CIVS[cid]; sk = C['sk']
import bake, bake_c, bake_s
bake.SS = SSV
OUTD = os.environ.get('BAKE_OUT') or f'/home/claude/work/spr_{cid}'; os.makedirs(OUTD, exist_ok=True)
for m in (bake, bake_c, bake_s): m.OUT = OUTD
try: bake_c.SS = SSV; bake_s.SS = SSV
except Exception: pass
skin.install_g(sk)
import gen, goth_t as T, tiers, rig
def lv(fn, m):
    def g(i): skin2.CTX['lvl'] = m[min(i, len(m) - 1)]; return fn(i)
    return g
LV = dict(militia_t=[0, 0, 1, 1, 2], spear_t=[0, 1, 2], archer_t=[0, 1, 2], skirm_t=[0, 2], scout_t=[0, 1, 2], knight_t=[0, 1, 2])
W = {n: lv(getattr(T, n), m) for n, m in LV.items()}
def uu(fn, e):
    def g(): skin2.CTX['lvl'] = 2 if e else 0; return fn(e)
    return g
def lvl0(fn):
    def g(): skin2.CTX['lvl'] = 0; return fn()
    return g
INFS = {'villager': (lvl0(gen.villager), 'work', {}), 'priest': (lvl0(gen.priest), 'priest', {})}
if cid not in civs.NO_GUN: INFS['cannon'] = (lvl0(gen.gun), 'gun', dict(W=3.6, ox=1.8))
for i in range(5): INFS[f'militia_{i}'] = ((lambda i=i: W['militia_t'](i)), 'great' if i >= 3 else 'sword', {})
INFS['spear_0'] = ((lambda: W['spear_t'](0)), 'spear', dict(W=3.4, H=3.9, ox=1.7, oy=0.4))
INFS['spear_1'] = ((lambda: W['spear_t'](1)), 'pike', dict(W=7.6, H=5.6, ox=3.8, oy=0.4))
if cid not in civs.NO_HALB: INFS['spear_2'] = ((lambda: W['spear_t'](2)), 'polearm', dict(W=5.4, H=4.4, ox=2.7, oy=0.4))
for i, st in enumerate(['bow', 'xbow', 'xbow']): INFS[f'archer_{i}'] = ((lambda i=i: W['archer_t'](i)), st, {})
for i in range(2): INFS[f'skirm_{i}'] = ((lambda i=i: W['skirm_t'](i)), 'jav', dict(W=4.2, H=3.6, ox=2.1))
# unique infantry (two variants: base / elite); style guessed from the unit id
JAV = ('jav', 'throw', 'skirm'); BOW = ('bow', 'archer', 'plumed', 'chukonu', 'longbow', 'crossbow', 'sling', 'kipchak', 'gunner', 'musket', 'handgon')
def ustyle(uid):
    u = uid.lower()
    if any(k in u for k in ('axe', 'throwing')): return 'jav'
    if any(k in u for k in ('bow', 'archer', 'chukonu', 'sling')): return 'bow'
    if any(k in u for k in ('spear', 'pike', 'kamayuk', 'halberd', 'lancer', 'pikes')): return 'spear'
    if any(k in u for k in ('gun', 'janissary', 'conquistador', 'musket')): return 'gun'
    return 'sword'
UNI = []
for uid, nm, kind, fn, note in C['uu']:
    if kind == 'i':
        st = ustyle(uid); cv = {} if st in ('sword', 'bow', 'gun') else (dict(W=3.4, H=3.9, ox=1.7, oy=0.4) if st == 'spear' else dict(W=4.2, H=3.6, ox=2.1))
        for e in (0, 1): INFS[f'u_{uid}_{e}'] = (uu(fn, e), st, cv); UNI.append((uid, nm, kind, e))
if cid == 'teutons':
    import tt_units
    INFS['u_teutonic_knight_0'] = (tt_units.tk0, 'great', {}); INFS['u_teutonic_knight_1'] = (tt_units.tk1, 'great', {}); UNI.append(('teutonic_knight', 'Teutonic Knight', 'i', 0)); UNI.append(('teutonic_knight', 'Teutonic Knight', 'i', 1))
CAVS = {}
for i in range(3): CAVS[f'scout_{i}'] = ((lambda i=i: W['scout_t'](i)), 'sword')
if cid not in civs.LACK_KNIGHT and cid not in civs.LACK_CAV:
    for i in range(3): CAVS[f'knight_{i}'] = ((lambda i=i: W['knight_t'](i)), 'lance')
if cid in civs.LACK_CAV: CAVS = {}
for uid, nm, kind, fn, note in C['uu']:
    if kind == 'c':
        for e in (0, 1): CAVS[f'u_{uid}_{e}'] = (uu(fn, e), 'lance'); UNI.append((uid, nm, kind, e))
STAT = {}
for uid, nm, kind, fn, note in C['uu']:
    if kind in ('e', 'w'):
        for e in (0, 1): STAT[f'u_{uid}_{e}'] = (uu(fn, e), dict(W=9.0, H=6.0, ox=4.5, oy=1.0), 0.5); UNI.append((uid, nm, kind, e))
bake_c.CAV.update({k: v for k, v in CAVS.items()}); bake_s.ST.update(STAT)
import vill_tools; vill_tools.install(); ONLYA = {}
for _n, (_b, _st, _cv) in vill_tools.tabs().items(): INFS[_n] = (lvl0(_b), _st, _cv); ONLYA[_n] = ('walk', 'fight') if _n in vill_tools.FIGHT else ('walk',)
if __name__ == '__main__':
    t0 = time.time()
    jobs = [(k, 'inf') for k in INFS] + [(k, 'cav') for k in CAVS] + [(k, 'st') for k in STAT]
    for k, t in jobs:
        if only and k not in only: continue
        try:
            if t == 'inf': bake.bake_unit(k, tabs=INFS, only_anims=ONLYA.get(k))
            elif t == 'cav': bake_c.bake_cav(k)
            else: bake_s.bake_static(k)
        except Exception as ex:
            import traceback; traceback.print_exc(); print('FAIL', k, ex, flush=True)
    json.dump(dict(unique=[list(u) for u in UNI]), open(f'{OUTD}/_unique.json', 'w'))
    print('DONE', cid, round(time.time() - t0), 's', flush=True)
