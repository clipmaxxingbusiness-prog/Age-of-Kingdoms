a=open('/home/claude/work/m48_a.js').read(); b=open('/home/claude/work/m48_b.js').read(); c=open('/home/claude/work/m48_c.js').read(); d=open('/home/claude/work/m48_d.js').read()
core=open('/home/claude/work/engine_core.js').read()
open('/home/claude/work/addon48m.js','w').write(a.replace('/*CORE*/',core)+b+c.replace('/*D*/',d))
