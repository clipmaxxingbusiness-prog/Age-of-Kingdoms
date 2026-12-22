import sys,re
SRC='/mnt/user-data/outputs/age_of_kingdoms_v27.html'
OUT=sys.argv[1] if len(sys.argv)>1 else '/mnt/user-data/outputs/age_of_kingdoms_v29.html'
ADD=(sys.argv[2] if len(sys.argv)>2 else 'addon28a.js,addon28b.js,addon28c.js,addon28d.js,addon28e.js,addon28f.js,addon28g.js,addon29a.js,addon29w.js,addon29c.js,addon29i.js,addon29f.js,addon29m.js,addon29t.js,addon47d.js,addon29u.js,addon30a.js,addon30b.js,addon30c.js,addon31a.js,addon31b.js,addon31c.js,addon32a.js,addon32b.js,addon33a.js,addon33b.js,addon34a.js,addon48f.js,addon34b.js,addon34c.js,addon34d.js,addon34e.js,addon35a.js,addon35b.js,addon35c.js,addon35d.js,addon36a.js,addon36b.js,addon36c.js,addon37a.js,addon37b.js,addon37c.js,addon37d.js,addon37e.js,addon37f.js,addon37g.js,addon37h.js,addon37i.js,addon37j.js,addon37k.js,addon37l.js,addon38a.js,addon47a.js,addon47b.js,addon47c.js,addon47e.js,addon47f.js,addon47g.js,addon47h.js,addon48a.js,addon48m.js,addon48u.js,addon48t.js,addon48c.js,addon48i.js,addon49a.js').split(',')
h=open(SRC,encoding='utf8').read()
def rep(a,b,cnt=1):
    global h
    assert h.count(a)>=1,('missing',a[:90])
    h=h.replace(a,b,cnt)
import os
exec(open('/home/claude/work/patch28.py').read())
exec(open('/home/claude/work/patch29.py').read())
exec(open('/home/claude/work/patch47.py').read())
exec(open('/home/claude/work/patch48.py').read())
js=''
for f in ADD:
    pth='/home/claude/work/'+f
    if os.path.exists(pth): js+='<script>\n'+open(pth,encoding='utf8').read()+'\n</script>\n'
i=h.rfind('</script>')+len('</script>')
h=h[:i]+'\n'+js+h[i:]
h=h.replace('v27.0','v49.0')
open(OUT,'w',encoding='utf8').write(h); print('ok',len(h))
