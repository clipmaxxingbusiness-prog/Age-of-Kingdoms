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
# ---- keep only the cards the AoE III wiki lists for each nation (the raw data also holds revolution-only cards under the mother civs)
WK = json.load(open('/home/claude/work/wiki_hcc_hash.json'))
def hh(s):
    x = 5381
    for ch in s: x = ((x * 33) ^ ord(ch)) & 0xFFFFFFFF
    b = '0123456789abcdefghijklmnopqrstuvwxyz'; o = ''
    while x: o = b[x % 36] + o; x //= 36
    return o or '0'
def nz2(s):
    s = unicodedata.normalize('NFKD', s.lower()); s = ''.join(c for c in s if not unicodedata.combining(c)); return re.sub(r'[^a-z0-9]', '', s).replace('s', '')
WIKI = {c: {e[:-1]: int(e[-1]) for e in v.split(',')} for c, v in WK.items()}
revids = {i for v in REVDECK.values() for i in v}
seen = set(); kept = []; dropped = 0
for o in out:
    if o[4] == 0:
        h = hh(nz2(o[1])); nd = {}
        for c, (age, mx) in o[3].items():
            w = WIKI.get(c)
            if not w or h not in w or (c, h) in seen: continue
            seen.add((c, h)); nd[c] = [max(0, min(3, w[h] - 1)), mx]
        if nd: o[3] = nd
        elif o[0] in revids: o[4] = 2
        else: dropped += 1; continue
    kept.append(o)
print('wiki filter: kept', len(kept), 'dropped', dropped, 'of', len(out)); out = kept
t = open('/home/claude/work/addon67a.tpl.js').read()
js = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
assert '/*HCDATA*/null' in t
open('/home/claude/work/addon67a.js', 'w').write(t.replace('/*HCDATA*/null', js).replace('/*REVDECK*/null', json.dumps(REVDECK, separators=(',', ':'))))
print(len(out), 'cards', len(js) // 1024, 'KB')
