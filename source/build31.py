import sys,re
SRC='/mnt/user-data/outputs/age_of_kingdoms_v27.html'
OUT=sys.argv[1] if len(sys.argv)>1 else '/mnt/user-data/outputs/empires_56.html'
ADD=(sys.argv[2] if len(sys.argv)>2 else 'addon28a.js,addon28b.js,addon28c.js,addon28d.js,addon28e.js,addon28f.js,addon28g.js,addon29a.js,addon29w.js,addon29c.js,addon29i.js,addon29f.js,addon29m.js,addon29t.js,addon47d.js,addon29u.js,addon30a.js,addon30b.js,addon30c.js,addon31a.js,addon31b.js,addon31c.js,addon32a.js,addon32b.js,addon33a.js,addon33b.js,addon34a.js,addon48f.js,addon34b.js,addon34c.js,addon34d.js,addon34e.js,addon35a.js,addon35b.js,addon35c.js,addon35d.js,addon36a.js,addon36b.js,addon36c.js,addon37a.js,addon37b.js,addon37c.js,addon37d.js,addon37e.js,addon37f.js,addon37g.js,addon37h.js,addon37i.js,addon37j.js,addon37k.js,addon37l.js,addon38a.js,addon62b.js,addon63a.js,addon63b.js,addon64a.js,addon64c.js,addon64e.js,addon64f.js,walls64.js,addon47a.js,addon47b.js,addon47c.js,addon47e.js,addon47f.js,addon47g.js,addon47h.js,addon48a.js,addon48m.js,addon48u.js,addon48t.js,addon48c.js,addon48i.js,addon49a.js,addon50a.js,addon50b.js,addon51a.js,addon51b.js,addon51c.js,addon51d.js,addon52a.js,addon52b.js,addon52c.js,addon53a.js,addon61b.js,addon53b.js,addon53c.js,addon53d.js,addon54b.js,addon54c.js,addon54d.js,addon54a.js,addon54e.js,addon54f.js,addon54g.js,sprites55s.js,sprites56m.js,sprites57.js,addon56a.js,addon57a.js,addon58a.js,addon59a.js,addon60a.js,addon61a.js,addon64d.js,addon64g.js,addon65a.js,addon65b.js,addon66a.js,addon67a.js,addon68a.js,addon69a.js,addon70a.js,addon71a.js,addon72a.js,addon74a.js,addon75a.js,addon80a.js,addon81a.js,addon81b.js,addon81c.js').split(',')
h=open(SRC,encoding='utf8').read()
def rep(a,b,cnt=1):
    global h
    assert h.count(a)>=1,('missing',a[:90])
    h=h.replace(a,b,cnt)
import os
rep("    return cv;\n}\ndrawTerrainLayer = function (r0, r1, c0, c1) {\n    const key = mapGrid;","    return (window.GROUND57 && window.GROUND57.on) ? window.GROUND57.bake(cv, cx, cy) : cv;\n}\ndrawTerrainLayer = function (r0, r1, c0, c1) {\n    const key = mapGrid;")
rep("try { reliefChunk(cv, cx, cy); decalChunk(cv, cx, cy); }","try { reliefChunk(cv, cx, cy); if (!(window.GROUND57 && window.GROUND57.on)) decalChunk(cv, cx, cy); }")
exec(open('/home/claude/work/patch28.py').read())
exec(open('/home/claude/work/patch29.py').read())
exec(open('/home/claude/work/patch47.py').read())
exec(open('/home/claude/work/patch48.py').read())
exec(open('/home/claude/work/patch51.py').read())
exec(open('/home/claude/work/patch55.py').read())
js=''
for f in ADD:
    pth='/home/claude/work/'+f
    if os.path.exists(pth): js+='<script>\n'+open(pth,encoding='utf8').read()+'\n</script>\n'
i=h.rfind('</script>')+len('</script>')
h=h[:i]+'\n'+js+h[i:]
rep("ang: b.ang === undefined ? null : b.ang, builders:","ang: b.ang === undefined ? null : b.ang, flip: (typeof buildPlacementType !== 'undefined' && buildPlacementType === type && window.PLACEFLIP58) ? 1 : 0, rot: (typeof buildPlacementType !== 'undefined' && buildPlacementType === type) ? ((window.PLACEFLIP58 | 0) & 3) : 0, builders:")
rep("if (c.ang !== undefined && c.ang !== null) bld.ang = c.ang; buildings.push(bld);","if (c.ang !== undefined && c.ang !== null) bld.ang = c.ang; if (c.rot !== undefined) bld.rot = c.rot & 3; else if (c.flip) bld.rot = 1; buildings.push(bld);")
rep("huts.slice().sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => HUTS[kind](x, y, 1.0 + (i % 3) * .07, wall, roof, s.id * 10 + i));","huts.slice().sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => { const sc = 1.0 + (i % 3) * .07; if (!(window.SPR55 && SPR55.natHut && SPR55.natHut(kind, reg, x, y, sc))) HUTS[kind](x, y, sc, wall, roof, s.id * 10 + i); });")
h=re.sub(r'selectedEntities(?: && selectedEntities)?\.some\(e => e\.id === (\w+)\.id\)', r'SEL51.has(\1.id)', h)
exec(open('/home/claude/work/patch64.py').read())
exec(open('/home/claude/work/patch65.py').read())
h=h.replace('v27.0','Beta 0.17.4')
h=h.replace("const OUT9 = '#1c1410';","const OUT9 = 'rgba(30,22,16,.45)';")
h=h.replace('Age of Kingdoms — Medieval Real-Time Strategy','Empires at War: Medieval — Real-Time Strategy').replace('Age of Kingdoms Menu Backdrop','Empires at War: Medieval Menu Backdrop').replace('AGE OF<br/>KINGDOMS','EMPIRES AT WAR:<br/>MEDIEVAL')

# ---- 0.3.1: a dark cover so the unstyled page / old menu never flashes while the game loads
BOOT = """<style id="boot54css">:root{--hf:'Abril Fatface','Playfair Display',Georgia,serif}html.hf-gothic{--hf:'Grenze Gotisch','Texturina',Georgia,serif}html.hf-sans{--hf:'Montserrat','Segoe UI',Arial,sans-serif}html:not(.hf-gothic) body *{font-synthesis-weight:none}
#boot54{position:fixed;inset:0;z-index:2147483000;background:radial-gradient(ellipse at 50% 45%,#2a1d0e,#0b0703 75%);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#e6c46c;font-family:'Abril Fatface','Playfair Display',Georgia,serif;transition:opacity .5s}
#boot54 b{font-weight:400;font-size:clamp(30px,6vw,64px);letter-spacing:.02em;text-align:center;line-height:1.05;text-shadow:0 3px 8px #000}#boot54 small{margin-top:14px;font:600 14px Georgia,serif;letter-spacing:.4em;color:#a98a45}
#boot54 i{margin-top:26px;width:200px;height:3px;background:linear-gradient(90deg,transparent,#c99a3b,transparent);background-size:200% 100%;animation:bt54 1.2s linear infinite}@keyframes bt54{from{background-position:200% 0}to{background-position:-200% 0}}
#boot54.off{opacity:0;pointer-events:none}</style>"""
h=h.replace('</head>',BOOT+'</head>',1)
h=h.replace('<body class="h-screen w-screen flex flex-col select-none">','<body class="h-screen w-screen flex flex-col select-none"><div id="boot54"><b>EMPIRES AT WAR<br>MEDIEVAL</b><small>LOADING</small><i></i></div><script>(function(){var f=function(){var m=document.getElementById("m29"),b=document.getElementById("boot54");if(b&&m&&m.classList.contains("on")){setTimeout(function(){b.classList.add("off");setTimeout(function(){b.remove()},600)},350);return true}return false};var n=0,iv=setInterval(function(){if(f()||++n>160){clearInterval(iv);var b=document.getElementById("boot54");if(b){b.classList.add("off");setTimeout(function(){b.remove()},600)}}},100)})()</script>',1)

h=h.replace('<span>Beta 0.4.6</span>','<span>Beta 0.17.4</span>')
h=h.replace('<span>BETA 0.3</span>','<span>BETA 0.4.12</span>')
h=h.replace('<span>BETA 0.4.12</span>','<span>BETA 0.17.4</span>')
exec(open('/home/claude/work/prune2d.py').read())
open(OUT,'w',encoding='utf8').write(h); print('ok',len(h))
