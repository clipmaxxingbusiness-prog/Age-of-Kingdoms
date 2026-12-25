import sys, os, time
sys.path.insert(0, '/home/claude/work/prev3d')
os.environ.setdefault('BAKE_YAW', '0'); os.environ.setdefault('BAKE_STRAIGHT', '1'); os.environ.setdefault('BAKE_SK', '1.35'); os.environ.setdefault('BAKE_SUF', '_s'); os.environ.setdefault('BAKE_Q', '4'); os.environ.setdefault('BAKE_SSB', '2')
os.environ['BAKE_OUT'] = '/home/claude/work/vic/vicb'; os.makedirs('/home/claude/work/vic/vicb', exist_ok=True)
import bake, bake_b, bld_vic
bake_b.B.clear(); bake_b.B.update(bld_vic.BLD)
for k in (sys.argv[1:] or list(bld_vic.BLD)):
    bake_b.bake_building(k)
