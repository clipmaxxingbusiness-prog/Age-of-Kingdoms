import json
t=open('/home/claude/work/addon66a.tpl.js').read(); r=json.load(open('/home/claude/work/vic_roster.json'))
open('/home/claude/work/addon66a.js','w').write(t.replace('/*ROSTER*/null',json.dumps(r,separators=(',',':'))))
