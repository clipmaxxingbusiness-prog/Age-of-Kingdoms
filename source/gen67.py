"""builds addon67a.js from addon67a.tpl.js + cards_full.json (AoE3 DE Home City cards, aoe3database.com)"""
import json, re
d = json.load(open('/home/claude/work/cards_full.json'))
def fix(s):
    try: return s.encode('cp1252').decode('utf8')
    except Exception: return s.replace('âˆ’', '-').replace('â€¦', '...')
M = {'British': 'britons', 'French': 'franks', 'Spanish': 'spanish', 'Portuguese': 'portuguese', 'Dutch': 'burgundians', 'Germans': 'teutons', 'Russians': 'slavs', 'Ottomans': 'turks',
     'DESwedish': 'danes', 'DEItalians': 'italians', 'DEMaltese': 'papal', 'DEAmericans': 'poles', 'DEDanish': 'lithuanians', 'DEMexicans': 'catalans', 'Japanese': 'japanese', 'Chinese': 'chinese',
     'Indians': 'indians', 'XPAztec': 'aztecs', 'DEInca': 'incas', 'DEEthiopians': 'ethiopians', 'DEHausa': 'malians', 'XPSioux': 'cumans', 'XPIroquois': 'mapuche'}
out = []
for r in d['records']:
    dk = {}
    for k in r['decks']:
        c = M.get(k['civ'])
        if c: dk[c] = [k['age'], k['max']]
    isrev = 1 if re.match(r'(DEHCREV|HCREV|DEREV)', r['id'].replace(' ','')) else 0
    if not dk: continue
    name = re.sub(r'\s+', ' ', fix(r['name'])).strip()
    eff = [re.sub(r'\s+', ' ', fix(e)).strip() for e in r['effects']]
    out.append([re.sub(r'\s+', '', r['id']), name, eff, dk, isrev])
import unicodedata, difflib
def norm(s):
    s = unicodedata.normalize('NFKD', s.lower()); s = ''.join(c for c in s if not unicodedata.combining(c))
    s = s.replace('+', ' ').replace('&', ' ')
    return re.sub(r'[^a-z0-9]', '', s)
RD = json.load(open('/home/claude/work/rev_decks.json'))
CARR = {'canada':['britons','franks'],'haiti':['britons','franks'],'south_africa':['britons','burgundians'],'usa':['britons','franks','burgundians','danes','italians','lithuanians'],'rev_france':['franks'],
 'argentina':['spanish','teutons','italians'],'chile':['spanish'],'gran_colombia':['spanish','portuguese','teutons'],'mexico':['spanish'],'peru':['spanish','portuguese'],'barbary':['portuguese','turks','italians','papal'],
 'brazil':['portuguese','burgundians','italians'],'indonesia':['portuguese','burgundians'],'egypt':['turks'],'finland':['slavs','danes','lithuanians'],'hungary':['teutons','slavs','turks','papal'],'romania':['slavs','turks'],
 'baja':['catalans'],'yucatan':['catalans'],'maya':['catalans'],'california':['catalans'],'texas':['catalans'],'central_america':['catalans']}
byn = {}
for o in out: byn.setdefault(norm(o[1]), []).append(o)
keys = list(byn)
REVDECK = {}; miss = []
for nat, names in RD.items():
    ids = []; seen = set()
    for nm in names:
        k = norm(nm); c = byn.get(k)
        if not c:
            m = difflib.get_close_matches(k, keys, 1, 0.88); c = byn[m[0]] if m else None
        if not c: miss.append((nat, nm)); continue
        def sc(o): return (any(x in o[3] for x in CARR[nat]) * 2 + o[4])
        best = max(c, key=sc)
        if best[0] in seen: continue
        seen.add(best[0]); ids.append(best[0])
    REVDECK[nat] = ids
print('revolution decks:', {k: len(v) for k, v in REVDECK.items()}); print('missing:', len(miss), miss[:60])
t = open('/home/claude/work/addon67a.tpl.js').read()
js = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
assert '/*HCDATA*/null' in t
open('/home/claude/work/addon67a.js', 'w').write(t.replace('/*HCDATA*/null', js).replace('/*REVDECK*/null', json.dumps(REVDECK, separators=(',', ':'))))
print(len(out), 'cards', len(js) // 1024, 'KB')
