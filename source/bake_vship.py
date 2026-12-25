"""usage: bake_vship.py [names]  — 0.6.2 Victorian ships -> /home/claude/work/vic/ships/ship_v_<name>.*"""
import sys, os, time
sys.path.insert(0, '/home/claude/work/prev3d')
import bake_s, bake, vship
OUTD = '/home/claude/work/vic/ships'; os.makedirs(OUTD, exist_ok=True)
bake_s.OUT = OUTD; bake.OUT = OUTD
SSV = int(os.environ.get('BAKE_SS', '2')); bake_s.SS = SSV
for n, (fn, cv) in vship.BUILD.items(): bake_s.ST['ship_v_' + n] = (fn, cv, 0.38)
for n in (sys.argv[1:] or list(vship.BUILD)):
    try: bake_s.bake_static('ship_v_' + n)
    except Exception as e:
        import traceback; print('FAIL', n, repr(e)); traceback.print_exc(limit=-4)
