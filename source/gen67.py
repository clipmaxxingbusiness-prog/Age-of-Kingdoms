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
    if not dk or re.match(r'(DEHCREV|HCREV|DEREV)', r['id'].replace(' ','')): continue
    name = re.sub(r'\s+', ' ', fix(r['name'])).strip()
    eff = [re.sub(r'\s+', ' ', fix(e)).strip() for e in r['effects']]
    out.append([re.sub(r'\s+', '', r['id']), name, eff, dk])
t = open('/home/claude/work/addon67a.tpl.js').read()
js = json.dumps(out, ensure_ascii=False, separators=(',', ':'))
assert '/*HCDATA*/null' in t
open('/home/claude/work/addon67a.js', 'w').write(t.replace('/*HCDATA*/null', js))
print(len(out), 'cards', len(js) // 1024, 'KB')
