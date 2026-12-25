"""usage: bake_vic.py <civ|vicsh> [keys]   env BAKE_PPM BAKE_SS BAKE_OUT"""
import sys, os, time
sys.path.insert(0, '/home/claude/work/prev3d')
cid = sys.argv[1]; only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
import vic, bake, bake_c, bake_s, r3d
OUTD = os.environ.get('BAKE_OUT') or f'/home/claude/work/vic/{cid}'; os.makedirs(OUTD, exist_ok=True)
for m in (bake, bake_c, bake_s): m.OUT = OUTD
SSV = int(os.environ.get('BAKE_SS', '2')); bake.SS = SSV; bake_c.SS = SSV; bake_s.SS = SSV
INF = {}; CAV = {}; ST = {}
if cid == 'vicsh':
    SI = bake_s.SI
    for t, fn in (('v_falconet', vic.falconet), ('v_cannon', vic.field_gun), ('v_mortar', vic.mortar), ('v_heavy_cannon', vic.heavy_cannon)):
        for e in (0, 1): ST[f'u_{t}_{e}'] = (fn, dict(W=8.5, H=6.0, ox=4.25, oy=0.8), 0.5)
else:
    vic.tone(cid)
    GUNCV = dict(W=4.4, H=3.6, ox=2.2, oy=0.4)
    for e in (0, 1):
        INF[f'u_v_pikeman_{e}'] = ((lambda e=e: vic.pikeman(cid, e)), 'pike', dict(W=7.6, H=5.6, ox=3.8, oy=0.4))
        INF[f'u_v_musketeer_{e}'] = ((lambda e=e: vic.musketeer(cid, e, 'inf')), 'gun', GUNCV)
        INF[f'u_v_rifleman_{e}'] = ((lambda e=e: vic.musketeer(cid, e, 'rifle')), 'gun', GUNCV)
        INF[f'u_v_grenadier_{e}'] = ((lambda e=e: vic.musketeer(cid, e, 'gren')), 'gun', GUNCV)
        CAV[f'u_v_hussar_{e}'] = ((lambda e=e: vic.hussar(cid, e)), 'sword')
        CAV[f'u_v_dragoon_{e}'] = ((lambda e=e: vic.dragoon(cid, e)), 'lance')
        CAV[f'u_v_cuirassier_{e}'] = ((lambda e=e: vic.cuirassier(cid, e)), 'lance')
if cid != 'vicsh':
    R = __import__('json').load(open('/home/claude/work/vic_roster.json'))
    for u in R['nations'][cid]['un']:
        st, kd = vic.STYLE[vic.UNIQUE[u['id']]['role']]
        if kd == 'inf': INF[f"u_{u['id']}_0"] = ((lambda uid=u['id']: vic.unique(cid, uid, 0)), st, dict(W=7.6, H=5.6, ox=3.8, oy=0.4) if st == 'pike' else GUNCV)
        else: CAV[f"u_{u['id']}_0"] = ((lambda uid=u['id']: vic.unique(cid, uid, 0)), st)
bake_c.CAV.update(CAV); bake_s.ST.update(ST)
t0 = time.time()
for k in list(INF) + list(CAV) + list(ST):
    if only and not any(k.startswith('u_' + o) for o in only): continue
    if k in INF: bake.bake_unit(k, tabs=INF)
    elif k in CAV: bake_c.bake_cav(k)
    else: bake_s.bake_static(k)
print('done', cid, round(time.time() - t0), 's')
