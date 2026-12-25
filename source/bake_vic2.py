"""usage: bake_vic2.py <civ|vicsh2> [ids]  — 0.6.1 nation units (specs from vic_roster.json)"""
import sys, os, time, json
sys.path.insert(0, '/home/claude/work/prev3d')
cid = sys.argv[1]; only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
import vic, vic2, bake, bake_c, bake_s, r3d
OUTD = os.environ.get('BAKE_OUT') or f'/home/claude/work/vic/{cid}'; os.makedirs(OUTD, exist_ok=True)
for m in (bake, bake_c, bake_s): m.OUT = OUTD
SSV = int(os.environ.get('BAKE_SS', '2')); bake.SS = SSV; bake_c.SS = SSV; bake_s.SS = SSV
R = json.load(open('/home/claude/work/vic_roster.json'))
INF = {}; CAV = {}; ST = {}
if cid == 'vicsh2':
    for t, fn in (('gatling', vic2.gatling), ('rocket', vic2.rocket), ('organ', vic2.organ), ('quaker', vic2.quaker), ('leather', vic2.leather), ('bigbombard', vic2.bigbombard)):
        ST[f'u_s_{t}_0'] = (fn, dict(W=8.5, H=6.0, ox=4.25, oy=0.8), 0.5)
else:
    for u in R['nations'][cid]['un']:
        if u['old'] or u.get('shared'): continue
        sp = u['spec']; role = sp['role']; st, kd = vic2.ROLE_STYLE[role]; k = f"u_{u['id']}_0"
        b = (lambda u=u, sp=sp: vic2.build_spec(cid, u['id'], sp, 0))
        if kd == 'inf': INF[k] = (b, st, vic2.canvas_of(role) or {})
        else:
            cv = vic2.canvas_of(role)
            CAV[k] = (b, st, cv) if cv else (b, st)
bake_c.CAV.update(CAV); bake_s.ST.update(ST)
t0 = time.time()
for k in list(INF) + list(CAV) + list(ST):
    if only and not any(k == f'u_{o}_0' for o in only): continue
    try:
        if k in INF: bake.bake_unit(k, tabs=INF)
        elif k in CAV: bake_c.bake_cav(k)
        else: bake_s.bake_static(k)
    except Exception as e:
        import traceback; print('FAIL', k, repr(e)); traceback.print_exc(limit=-3)
print('done', cid, round(time.time() - t0), 's')
