"""Victorian settler (villager) with every tool / carry variant. output /home/claude/work/vic/vvill"""
import sys, os
sys.path.insert(0, '/home/claude/work/prev3d')
OUTD = '/home/claude/work/vic/vvill'; os.makedirs(OUTD, exist_ok=True); os.environ['BAKE_OUT'] = OUTD
import rig, r3d, vic, vic2, bake, vill_tools, goth
from goth import hexc
bake.OUT = OUTD; bake.SS = int(os.environ.get('BAKE_SS', '2'))
H = vic.H
_orig = rig.build
def wrap(kind, pose, pal, scene=None):
    p = dict(pal); p.update(tunic=H('#e8e2d0'), tunic2=H('#d8d2c0'), trim=H('#c9b078'), trim2=H('#8a6a3a'), pants=H('#4b4036'), wrap=H('#4b4036'), boots=H('#2a2018'),
                          vest=True, leather=H('#4a3f5a'), leather2=H('#2a2438'), helm='custom', helmfn=vic.HELMS['slouch'], hc1=H('#5a4630'), hc2=H('#9c3a2c'), hair=H('#6a4426'), beard='mus', SL=0.24, shaft=p.get('shaft'))
    return _orig(kind, pose, p, scene)
rig.build = wrap; bake._rb = wrap
vic.tone('britons')
bake.bake_unit('villager', tabs={'villager': (goth.villager, 'work', {})})
vill_tools.bake_all()
print('done vvill')
