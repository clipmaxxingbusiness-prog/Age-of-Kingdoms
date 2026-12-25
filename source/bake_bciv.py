"""Bake the building sprite sets for one civ -> /home/claude/work/spr_<civ>/b_*.webp (same layout as the unit sets)."""
import sys, os, json, time, math
sys.path.insert(0, '/home/claude/work/prev3d')
cid = sys.argv[1]; only = sys.argv[2].split(',') if len(sys.argv) > 2 and sys.argv[2] != 'all' else None
import civs, looks, bpal, bskin, civ_misc, civ_tc, civ_mil, civ_milp
looks.attach()
import civ_afr; civ_afr.install()
import bake, bake_b, bake_w, bld, bld_a, bld_b, bld_c
OUTD = os.environ.get('BAKE_OUT') or f'/home/claude/work/spr_{cid}'; os.makedirs(OUTD, exist_ok=True)
for m in (bake, bake_b, bake_w): m.OUT = OUTD
isnew = cid in bpal.FAM
fam = bpal.FAM.get(cid, 'west')
if isnew: bpal.style_patch(cid)
pov = civ_misc.pal_over(cid) if isnew else {}
b0 = civ_milp.G[cid][0]
ident = {'#eadfc6': '#eadfc6'} if b0.get('shape') in ('tent', 'hut') else {}
if cid == 'franks': bskin.install(bskin.FRANK_B)
else: bskin.install({**bpal.PRE[fam], **pov, **ident})
if isnew and cid in looks.GR: civ_misc.patch_banners(looks.LOOK[cid].get('dev') or 'disc')
b, a, s = civ_milp.G[cid]
B = dict(bake_b.B)
B['barracks'] = (lambda: civ_mil.barracks(b), 'barracks', 88); B['archery'] = (lambda: civ_mil.archery(a), 'archery_range', 88)
if s: B['stable'] = (lambda: civ_mil.stable(s), 'stable', 92)
else: B.pop('stable', None)
if isnew:
    civ_tc.CP.clear(); civ_tc.CP.update(dict(chinese=dict(tw=2, keep=3), shu=dict(tw=3, keep=4), wei=dict(tw=2, keep=5), wu=dict(tw=3, keep=3), jurchens=dict(tw=1, keep=2), khitans=dict(tw=2, keep=4), koreans=dict(tw=1, keep=3), vietnamese=dict(tw=2, keep=2)).get(cid, {}))
    tc, ca = civ_tc.get(cid)
    if tc: B['town_center'] = ((lambda tc=tc: __import__('civ_sig').apply(tc(), cid)) if not os.environ.get('NOSIG') else tc, 'town_center', 116)
    if ca:
        def ca2(ca=ca):
            S = ca()
            if cid in civ_misc.DEC: S.k = getattr(S, 'k', 1.0) * 0.88; civ_misc.DEC[cid](S)
            return S
        B['castle'] = (ca2, 'castle', 124)
    if cid in civ_misc.HOUSE: B['house'] = (civ_misc.HOUSE[cid], 'house', 62)
    if cid in civ_misc.MONA: B['monastery'] = (civ_misc.MONA[cid], 'monastery', 88)
else:
    import bld_f
    if cid == 'franks': B['town_center'] = (bld_f.town_center_f, 'town_center', 116); B['castle'] = (bld_f.castle_f, 'castle', 124)
if os.environ.get('TCAGES') and 'town_center' in B:
    import tc_ages, civ_sig
    _tc = B['town_center']; _base = _tc[0]
    B['town_center_a1'] = (lambda: tc_ages.a1(), 'town_center', _tc[2]); B['town_center_a2'] = (lambda: tc_ages.a2(), 'town_center', _tc[2])
    B['town_center_a4'] = (tc_ages.a4(_base), 'town_center', _tc[2])
bake_b.B.clear(); bake_b.B.update(B)
if __name__ == '__main__':
    t0 = time.time()
    keys = list(B) if not only else only
    if cid in ('goths', 'franks') and not only: keys = ['barracks', 'archery', 'stable']
    for k in keys:
        if k in B:
            try: bake_b.bake_building(k)
            except Exception as ex:
                import traceback; traceback.print_exc(); print('FAIL', k, ex, flush=True)
    if not (cid in ('goths', 'franks') and not only) and not os.environ.get('NOWALLS'):
        for k, (fn, size, step) in bake_w.SETS.items():
            try: bake_w.bake_set(k, fn, size, step)
            except Exception as ex: print('FAIL wall', k, ex, flush=True)
    print('BDONE', cid, round(time.time() - t0), 's', flush=True)
