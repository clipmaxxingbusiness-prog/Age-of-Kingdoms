// ======================================================================
// Beta 0.3.0 — THE GRAND CAMPAIGN (Total War style).  Part A: the map's data and the whole strategic game (no drawing here).
//   a turn = two years.  You rule provinces: collect gold, build, raise squads, march armies, fight battles (in real time or auto-resolved).
// ======================================================================
(function () {
    'use strict';
    const P = a => a;
/*GEO*/

    // ------------------------------------------------------------------ provinces: id, name, city, lon, lat, owner, tier(1-3), look, battle map
    //   look: bio colour of the land ('grn' temperate, 'nth' northern forest, 'med' dry golden, 'ste' steppe, 'des' desert, 'sno' cold)
    const PR = [
        ['hibernia', 'Hibernia', 'Dublin', -8.0, 53.2, 'celts', 1, 'grn', 'woodland'],
        ['scotia', 'Scotia', 'Edinburgh', -4.2, 56.7, 'celts', 1, 'nth', 'mountain'],
        ['anglia', 'Anglia', 'York', -0.8, 53.0, 'saxons', 2, 'grn', 'river'],
        ['wessex', 'Wessex', 'London', -2.3, 51.0, 'saxons', 3, 'grn', 'plains'],
        ['cambria', 'Cambria', 'Gwynedd', -3.8, 52.3, 'britons', 1, 'nth', 'mountain'],
        ['armorica', 'Armorica', 'Rennes', -2.0, 48.1, 'britons', 1, 'grn', 'woodland'],
        ['francia', 'Francia', 'Paris', 2.4, 48.6, 'franks', 3, 'grn', 'plains'],
        ['aquitania', 'Aquitaine', 'Bordeaux', 0.2, 44.8, 'franks', 2, 'grn', 'plains'],
        ['flandria', 'Flanders', 'Bruges', 4.0, 51.0, 'franks', 2, 'grn', 'plains'],
        ['burgundia', 'Burgundy', 'Dijon', 5.0, 46.9, 'burgundians', 2, 'grn', 'river'],
        ['provincia', 'Provence', 'Arles', 5.2, 43.9, 'burgundians', 2, 'med', 'coast'],
        ['saxonia', 'Saxony', 'Magdeburg', 10.5, 52.3, 'teutons', 2, 'grn', 'plains'],
        ['franconia', 'Franconia', 'Würzburg', 9.2, 49.6, 'teutons', 2, 'grn', 'woodland'],
        ['bavaria', 'Bavaria', 'Regensburg', 12.4, 48.4, 'teutons', 3, 'grn', 'river'],
        ['austria', 'Austria', 'Vienna', 15.6, 47.9, 'teutons', 2, 'grn', 'mountain'],
        ['helvetia', 'Helvetia', 'Zürich', 8.3, 46.8, null, 1, 'nth', 'mountain'],
        ['bohemia', 'Bohemia', 'Prague', 15.0, 49.9, 'bohemians', 2, 'grn', 'woodland'],
        ['polonia', 'Poland', 'Gniezno', 19.2, 52.1, 'poles', 2, 'grn', 'plains'],
        ['pomerania', 'Pomerania', 'Szczecin', 15.8, 53.9, null, 1, 'grn', 'coast'],
        ['prussia', 'Prussia', 'Königsberg', 21.0, 54.4, null, 1, 'nth', 'woodland'],
        ['lithuania', 'Lithuania', 'Vilnius', 24.6, 55.0, 'lithuanians', 2, 'nth', 'woodland'],
        ['livonia', 'Livonia', 'Riga', 25.5, 57.6, null, 1, 'nth', 'woodland'],
        ['hungaria', 'Hungary', 'Esztergom', 19.5, 47.0, 'magyars', 3, 'ste', 'plains'],
        ['transsylvania', 'Transylvania', 'Alba Iulia', 24.3, 46.0, null, 1, 'nth', 'mountain'],
        ['croatia', 'Croatia', 'Zagreb', 16.0, 45.3, null, 1, 'grn', 'mountain'],
        ['serbia', 'Serbia', 'Ras', 20.4, 43.8, 'bulgarians', 1, 'med', 'mountain'],
        ['bulgaria', 'Bulgaria', 'Preslav', 25.6, 42.9, 'bulgarians', 2, 'med', 'plains'],
        ['wallachia', 'Wallachia', 'Argeş', 26.6, 45.0, null, 1, 'ste', 'plains'],
        ['dania', 'Denmark', 'Roskilde', 9.9, 56.0, 'danes', 2, 'grn', 'coast'],
        ['norvegia', 'Norway', 'Nidaros', 8.6, 61.6, 'vikings', 2, 'sno', 'snow'],
        ['suecia', 'Sweden', 'Uppsala', 15.6, 59.9, 'vikings', 2, 'nth', 'snow'],
        ['finlandia', 'Finland', 'Turku', 25.5, 62.6, null, 1, 'sno', 'snow'],
        ['novgorod', 'Novgorod', 'Novgorod', 31.0, 58.6, 'varangians', 2, 'nth', 'woodland'],
        ['kiev', 'Kiev', 'Kiev', 30.5, 50.4, 'slavs', 3, 'ste', 'plains'],
        ['smolensk', 'Smolensk', 'Smolensk', 32.8, 54.6, 'slavs', 1, 'nth', 'woodland'],
        ['suzdal', 'Suzdal', 'Vladimir', 40.2, 56.4, 'slavs', 2, 'nth', 'woodland'],
        ['pontus', 'Pontic Steppe', 'Sarkel', 35.0, 47.4, 'cumans', 2, 'ste', 'steppe'],
        ['volga', 'Volga', 'Itil', 47.0, 50.2, 'cumans', 1, 'ste', 'steppe'],
        ['bolghar', 'Bolghar', 'Bolghar', 50.5, 55.6, null, 1, 'nth', 'woodland'],
        ['turan', 'Turan', 'Sarai', 56.6, 46.4, 'mongols', 2, 'ste', 'steppe'],
        ['khwarezm', 'Khwarezm', 'Urgench', 58.8, 41.6, 'mongols', 1, 'des', 'oasis'],
        ['persia', 'Persia', 'Isfahan', 52.0, 33.2, 'persians', 3, 'des', 'oasis'],
        ['khorasan', 'Khorasan', 'Nishapur', 59.4, 36.4, 'persians', 2, 'des', 'oasis'],
        ['georgia', 'Georgia', 'Tbilisi', 43.6, 42.0, 'georgians', 2, 'grn', 'mountain'],
        ['armenia', 'Armenia', 'Ani', 44.0, 39.8, 'armenians', 2, 'med', 'mountain'],
        ['cilicia', 'Cilicia', 'Sis', 35.4, 37.2, 'armenians', 1, 'med', 'coast'],
        ['anatolia', 'Anatolia', 'Konya', 32.8, 38.8, 'turks', 2, 'ste', 'steppe'],
        ['rum', 'Rum', 'Sivas', 38.6, 39.4, 'turks', 2, 'med', 'mountain'],
        ['bithynia', 'Bithynia', 'Nicaea', 30.0, 40.2, 'byzantines', 2, 'med', 'woodland'],
        ['thracia', 'Thrace', 'Constantinople', 27.0, 41.4, 'byzantines', 3, 'med', 'coast'],
        ['hellas', 'Hellas', 'Thessalonica', 22.4, 38.9, 'byzantines', 2, 'med', 'coast'],
        ['macedonia', 'Macedonia', 'Ohrid', 21.8, 41.4, 'byzantines', 1, 'med', 'mountain'],
        ['syria', 'Syria', 'Aleppo', 37.8, 34.8, 'saracens', 2, 'des', 'savanna'],
        ['palestina', 'Palestine', 'Jerusalem', 35.2, 31.9, 'saracens', 2, 'des', 'oasis'],
        ['aegyptus', 'Egypt', 'Cairo', 31.3, 29.6, 'saracens', 3, 'des', 'nile'],
        ['mesopotamia', 'Mesopotamia', 'Baghdad', 44.2, 33.4, 'saracens', 3, 'des', 'oasis'],
        ['arabia', 'Arabia', 'Mecca', 45.8, 27.6, null, 1, 'des', 'oasis'],
        ['portugalia', 'Portugal', 'Coimbra', -8.1, 40.7, 'portuguese', 2, 'grn', 'coast'],
        ['leon', 'León', 'León', -5.6, 42.5, 'spanish', 2, 'grn', 'mountain'],
        ['castella', 'Castile', 'Toledo', -3.7, 39.9, 'spanish', 3, 'med', 'plains'],
        ['navarra', 'Navarre', 'Pamplona', -1.6, 42.9, null, 1, 'grn', 'mountain'],
        ['aragon', 'Aragon', 'Zaragoza', -0.9, 41.4, 'catalans', 2, 'med', 'plains'],
        ['catalonia', 'Catalonia', 'Barcelona', 2.0, 41.9, 'catalans', 2, 'med', 'coast'],
        ['andalus', 'Andalusia', 'Córdoba', -4.8, 37.5, 'berbers', 3, 'med', 'plains'],
        ['valencia', 'Valencia', 'Valencia', -0.4, 39.4, 'berbers', 2, 'med', 'coast'],
        ['mauretania', 'Mauretania', 'Fez', -5.0, 33.6, 'berbers', 2, 'des', 'mountain'],
        ['algeria', 'Algeria', 'Tlemcen', 2.4, 35.5, 'berbers', 1, 'des', 'mountain'],
        ['ifriqiya', 'Ifriqiya', 'Kairouan', 9.8, 35.4, 'berbers', 2, 'des', 'coast'],
        ['cyrenaica', 'Cyrenaica', 'Barca', 20.4, 31.6, null, 1, 'des', 'savanna'],
        ['lombardia', 'Lombardy', 'Milan', 9.6, 45.3, 'italians', 3, 'grn', 'river'],
        ['venetia', 'Venetia', 'Venice', 12.4, 45.8, 'italians', 2, 'grn', 'coast'],
        ['tuscia', 'Tuscany', 'Florence', 11.0, 43.4, 'italians', 2, 'med', 'woodland'],
        ['latium', 'Papal States', 'Rome', 12.9, 42.0, 'papal', 3, 'med', 'plains'],
        ['apulia', 'Apulia', 'Bari', 16.4, 40.9, 'sicilians', 2, 'med', 'plains'],
        ['sicilia', 'Sicily', 'Palermo', 14.0, 37.6, 'sicilians', 2, 'med', 'coast'],
        ['sardinia', 'Sardinia', 'Cagliari', 9.0, 40.0, null, 1, 'med', 'coast']
    ];
    // wars at the start (the rest start at peace)
    const WARS0 = [['byzantines', 'turks'], ['byzantines', 'saracens'], ['berbers', 'spanish'], ['berbers', 'portuguese'], ['franks', 'saxons'], ['danes', 'saxons'], ['teutons', 'bohemians'], ['poles', 'lithuanians'], ['magyars', 'bulgarians'], ['cumans', 'slavs'], ['georgians', 'turks'], ['persians', 'saracens'], ['italians', 'papal'], ['catalans', 'berbers'], ['celts', 'saxons']];
    // links across water (armies sail) — land neighbours are worked out from the picture of the map
    const SEA_LINKS = [['hibernia', 'cambria'], ['hibernia', 'scotia'], ['wessex', 'armorica'], ['wessex', 'flandria'], ['anglia', 'flandria'], ['anglia', 'dania'], ['dania', 'norvegia'], ['dania', 'suecia'], ['dania', 'saxonia'], ['suecia', 'finlandia'], ['suecia', 'livonia'], ['norvegia', 'scotia'], ['pomerania', 'dania'], ['sicilia', 'apulia'], ['sicilia', 'ifriqiya'], ['sardinia', 'latium'], ['sardinia', 'tuscia'], ['sardinia', 'catalonia'], ['sardinia', 'ifriqiya'], ['catalonia', 'provincia'], ['valencia', 'algeria'], ['andalus', 'mauretania'], ['thracia', 'bithynia'], ['hellas', 'thracia'], ['hellas', 'apulia'], ['thracia', 'bulgaria'], ['cilicia', 'syria'], ['palestina', 'aegyptus'], ['cyrenaica', 'aegyptus'], ['cyrenaica', 'ifriqiya'], ['cyrenaica', 'hellas'], ['pontus', 'thracia'], ['pontus', 'bithynia'], ['georgia', 'pontus'], ['venetia', 'croatia'], ['apulia', 'macedonia'], ['livonia', 'prussia'], ['novgorod', 'finlandia'], ['arabia', 'palestina'], ['arabia', 'mesopotamia'], ['khwarezm', 'persia'], ['turan', 'volga']];
    const COLORS = { celts: '#2f9e5a', saxons: '#c0392b', britons: '#e0e0e0', franks: '#2c5fd4', burgundians: '#8a3fc0', teutons: '#4a4a52', bohemians: '#e8a0b8', poles: '#e8e8d0', lithuanians: '#2b6a4a', magyars: '#b0302e', bulgarians: '#4e9a2a', danes: '#d6402e', vikings: '#2a8ad0', varangians: '#69b6c9', slavs: '#c8a028', cumans: '#d4a45a', mongols: '#2a3a8a', persians: '#26a7a0', georgians: '#f0e0e0', armenians: '#9c4a1a', turks: '#d4572a', byzantines: '#7a2a8a', saracens: '#2f8a3a', portuguese: '#1a7a8a', spanish: '#d8b020', catalans: '#e8c000', berbers: '#a36a2a', italians: '#3aa6d8', papal: '#f5d040', sicilians: '#d8886a' };

    // ------------------------------------------------------------------ small helpers
    const LS = 'eaw_grand52_v1';
    const clone = o => JSON.parse(JSON.stringify(o));
    const rnd = () => Math.random();
    const civName = c => { try { return CIV_DEFS[c].name; } catch (e) { return c; } };
    const BYID = {}; PR.forEach((r, i) => { BYID[r[0]] = { id: r[0], name: r[1], city: r[2], lon: r[3], lat: r[4], start: r[5], tier: r[6], look: r[7], map: r[8], i }; });
    const IDS = PR.map(r => r[0]);

    // ------------------------------------------------------------------ units: what a faction can raise
    const CAV = /^(scout|knight|paladin|cataphract|camel_rider|cavalry_archer|sipahi|mangudai|tarkan|boyar|mameluke|konnik|keshik|coustillier|leitis|winged_hussar|huszar|imperial_camel|camel_archer|ratha|tiger_cavalry|numidian_rider|massylian_rider|druzhinnik|monaspa|shrivamsha_rider|rajput_horseman|papal_crusader|war_wagon|hussite_wagon|centurion|kipchak|arambai)$/;
    const ELE = /elephant/;
    const SIEGE = /^(trebuchet|battering_ram|mangonel|scorpion|bombard_cannon|polybolos|hwacha|organ_gun)$/;
    const RANGED = /^(archer|skirmisher|crossbowman|arquebusier|hand_cannoneer|longbowman|composite_bowman|plumed_archer|chukonu|genoese_crossbowman|rattan_archer|kipchak|scythian_archer|gaetulian_javelineer|kalinago_archer|chakram_thrower|grenadier|cavalry_archer|camel_archer|mangudai|kakatiya_archer)$/;
    function sizeOf(t) { if (SIEGE.test(t)) return 2; if (ELE.test(t)) return 2; if (CAV.test(t)) return 5; return 9; }
    function perMan(t) { const d = UNIT_DEFS[t]; if (!d) return 40; const c = d.cost || {}; return Math.max(20, (c.food || 0) + (c.wood || 0) + (c.stone || 0) + (c.gold || 0) * 1.2) * 0.5; }
    function price(t) { return Math.round(sizeOf(t) * perMan(t) / 5) * 5; }
    function power(t) { const d = UNIT_DEFS[t]; if (!d) return 40; const c = d.cost || {}; let v = (c.food || 0) + (c.wood || 0) + (c.stone || 0) + (c.gold || 0) * 1.25; if (d.hp) v = v * 0.55 + d.hp * 0.45 + 15; return Math.max(30, v); }
    function ageOf(year) { return year < 1150 ? 2 : year < 1290 ? 3 : 4; }
    function roster(civ, year, bLvl) {
        const c = CIV_DEFS[civ] || {}, no = new Set(c.noUnits || []), age = ageOf(year), ok = t => UNIT_DEFS[t] && !no.has(t) && (!(UNIT_DEFS[t].ageReq) || UNIT_DEFS[t].ageReq <= age), out = [];
        const add = t => { if (ok(t) && !out.includes(t)) out.push(t); };
        ['militia', 'spearman', 'archer', 'skirmisher'].forEach(add);
        if (bLvl >= 1) { ['scout', 'crossbowman'].forEach(add); }
        if (bLvl >= 2) { ['knight', 'camel_rider', 'cavalry_archer'].forEach(add); (c.units || []).forEach(t => { if (!SIEGE.test(t) && ok(t) && (UNIT_DEFS[t].ageReq || 3) <= age) add(t); }); }
        if (bLvl >= 3) { ['trebuchet', 'battering_ram', 'mangonel'].forEach(add); if (age >= 4) ['arquebusier', 'hand_cannoneer', 'bombard_cannon'].forEach(add); }
        return out;
    }

    // ------------------------------------------------------------------ the state
    let S = null; const listeners = [];
    function emit(ev, a) { listeners.forEach(f => { try { f(ev, a); } catch (e) { console.warn('camp52', e); } }); }
    const save = () => { try { if (S) localStorage.setItem(LS, JSON.stringify(S)); } catch (e) { } };
    const load = () => { try { const t = localStorage.getItem(LS); return t ? JSON.parse(t) : null; } catch (e) { return null; } };
    const A = window.CAMP52 = { PR, BYID, IDS, COLORS, SEA_LINKS, WARS0, civName, roster, price, power, sizeOf, ageOf, sub: f => listeners.push(f), get S() { return S; }, save, load, clear: () => { try { localStorage.removeItem(LS); } catch (e) { } } };
    let ADJ = null;                         // province id -> [ids]   (set by the painter from the picture, plus the sea links)
    A.setAdj = (land) => { ADJ = {}; IDS.forEach(i => ADJ[i] = new Set()); (land || []).forEach(([a, b]) => { if (ADJ[a] && ADJ[b]) { ADJ[a].add(b); ADJ[b].add(a); } }); SEA_LINKS.forEach(([a, b]) => { if (ADJ[a] && ADJ[b]) { ADJ[a].add(b); ADJ[b].add(a); } }); IDS.forEach(i => ADJ[i] = [...ADJ[i]]); };
    A.adj = id => (ADJ && ADJ[id]) || [];
    A.hasAdj = () => !!ADJ;
    const newSq = (t, civ) => ({ id: S.nsq++, t, n: sizeOf(t), mx: sizeOf(t), xp: 0, mv: 0 });
    const sqPower = q => q.n * power(q.t) * (1 + 0.1 * (q.xp || 0));
    const armyPower = sq => sq.reduce((s, q) => s + sqPower(q), 0);
    A.armyPower = armyPower; A.sqPower = sqPower;

    // ------------------------------------------------------------------ new game
    A.newGame = function (civ, opts) {
        opts = opts || {};
        S = { v: 1, civ, diff: opts.diff || 'normal', goal: opts.goal || 24, turn: 1, year: 1066, nsq: 1, prov: {}, fac: {}, log: [], pending: null, queue: null, over: null, hist: [], mongol: 0, news: [] };
        PR.forEach(r => { const id = r[0]; S.prov[id] = { owner: r[5], lvl: r[6] >= 3 ? 2 : 1, b: { farm: 0, market: 0, barracks: r[6] >= 3 ? 1 : 0, walls: r[6] >= 2 ? 1 : 0 }, army: null }; });
        const civs = [...new Set(PR.map(r => r[5]).filter(Boolean))];
        civs.forEach(c => { S.fac[c] = { gold: c === civ ? 1500 : 1100 + Math.floor(rnd() * 500), alive: true, rel: {}, ai: c !== civ, grace: 0 }; });
        civs.forEach(a => civs.forEach(b => { if (a !== b) S.fac[a].rel[b] = 'peace'; }));
        WARS0.forEach(([a, b]) => { if (S.fac[a] && S.fac[b]) { S.fac[a].rel[b] = 'war'; S.fac[b].rel[a] = 'war'; } });
        S.fac.mongols && civs.forEach(c => { if (c !== 'mongols') { S.fac.mongols.rel[c] = 'peace'; S.fac[c].rel.mongols = 'peace'; } });
        // garrisons
        IDS.forEach(id => { const p = S.prov[id], r = BYID[id], n = r.tier === 3 ? 5 : r.tier === 2 ? 3 : 2; const c = p.owner; const sq = [];
            const types = c ? roster(c, S.year, p.b.barracks) : ['militia', 'spearman', 'archer'];
            for (let i = 0; i < n + (c ? 0 : 1); i++) { const t = types[Math.floor(rnd() * Math.min(types.length, i < 2 ? 2 : types.length))]; sq.push(newSq(t, c)); }
            if (c === 'mongols') for (let i = 0; i < 3; i++) sq.push(newSq('mangudai' in UNIT_DEFS ? 'mangudai' : 'cavalry_archer', c));
            p.army = { civ: c || 'rebels', sq }; });
        S.log.push('The year is 1066. Your realm awaits, ' + civName(civ) + '.');
        save(); emit('new'); return S;
    };
    A.loadGame = () => { const t = load(); if (t && t.v === 1 && !t.over) { S = t; emit('load'); return S; } return null; };
    A.hasSave = () => { const t = load(); return !!(t && t.v === 1 && !t.over); };

    // ------------------------------------------------------------------ rules
    const baseIncome = id => { const r = BYID[id], p = S.prov[id]; return Math.round((r.tier === 3 ? 170 : r.tier === 2 ? 115 : 70) * (1 + 0.32 * (p.lvl - 1)) * (1 + 0.22 * p.b.farm + 0.28 * p.b.market)); };
    A.income = id => baseIncome(id);
    A.facIncome = civ => IDS.reduce((s, id) => s + (S.prov[id].owner === civ ? baseIncome(id) : 0), 0);
    A.upkeep = civ => { let s = 0; IDS.forEach(id => { const a = S.prov[id].army; if (a && a.civ === civ) a.sq.forEach(q => { s += Math.round(price(q.t) * 0.03); }); }); return s; };
    A.owned = civ => IDS.filter(id => S.prov[id].owner === civ);
    A.relation = (a, b) => { if (a === b) return 'own'; if (!a || !b) return 'war'; const f = S.fac[a]; return (f && f.rel[b]) || 'war'; };
    A.canAttack = (a, id) => { const o = S.prov[id].owner; if (!o) return 'war'; return A.relation(a, o); };
    const BCOST = { farm: [260, 420, 640], market: [320, 520, 780], barracks: [300, 480, 720], walls: [240, 420, 640] };
    A.BCOST = BCOST;
    A.buildCost = (id, k) => { const p = S.prov[id], lv = p.b[k]; return lv >= 3 || lv >= p.lvl + (k === 'barracks' ? 1 : 0) + (k === 'walls' ? 1 : 0) ? null : BCOST[k][lv]; };
    A.upgradeCost = id => { const p = S.prov[id]; return p.lvl >= 3 ? null : p.lvl === 1 ? 650 : 1150; };
    A.build = (civ, id, k) => { const p = S.prov[id], f = S.fac[civ]; if (p.owner !== civ) return 'not yours'; const c = A.buildCost(id, k); if (c == null) return 'Upgrade the settlement first'; if (f.gold < c) return 'not enough gold'; f.gold -= c; p.b[k]++; save(); emit('change'); return 'ok'; };
    A.upgrade = (civ, id) => { const p = S.prov[id], f = S.fac[civ]; if (p.owner !== civ) return 'not yours'; const c = A.upgradeCost(id); if (c == null) return 'already the greatest'; if (f.gold < c) return 'not enough gold'; f.gold -= c; p.lvl++; save(); emit('change'); return 'ok'; };
    A.recruit = (civ, id, t) => { const p = S.prov[id], f = S.fac[civ]; if (p.owner !== civ) return 'not yours'; const c = price(t); if (f.gold < c) return 'not enough gold'; if (p.army && p.army.civ !== civ) return 'an enemy army holds this province'; if (!p.army) p.army = { civ, sq: [] }; if (p.army.sq.length >= 18) return 'the province cannot hold more squads'; f.gold -= c; const q = newSq(t, civ); q.mv = 1; p.army.sq.push(q); save(); emit('change'); return 'ok'; };
    A.disband = (id, qid) => { const p = S.prov[id]; if (!p.army) return; p.army.sq = p.army.sq.filter(q => q.id !== qid); if (!p.army.sq.length && p.owner) p.army = null; save(); emit('change'); };
    A.defendersOf = id => { const p = S.prov[id]; return p.army && p.army.civ !== undefined ? p.army : null; };

    // ------------------------------------------------------------------ war and peace
    A.declareWar = (a, b) => { if (!S.fac[a] || !S.fac[b]) return; S.fac[a].rel[b] = 'war'; S.fac[b].rel[a] = 'war'; S.news.push(civName(a) + ' declares war on ' + civName(b) + '!'); emit('change'); };
    A.makePeace = (a, b) => { S.fac[a].rel[b] = 'peace'; S.fac[b].rel[a] = 'peace'; S.news.push(civName(a) + ' and ' + civName(b) + ' make peace.'); emit('change'); };
    A.power = civ => IDS.reduce((s, id) => { const p = S.prov[id]; return s + (p.army && p.army.civ === civ ? armyPower(p.army.sq) : 0); }, 0);
    A.offerPeace = (civ, other) => { const f = S.fac[other]; if (!f || !f.alive) return 'gone'; if ((f.nopeace || 0) > S.turn) return other + ' will not listen yet'; const mine = A.power(civ), theirs = A.power(other); const front = IDS.filter(id => S.prov[id].owner === other).length; const want = theirs < mine * 0.9 ? 0.85 : theirs < mine * 1.3 ? 0.4 : 0.12; if (rnd() < want) { A.makePeace(civ, other); return 'ok'; } f.nopeace = S.turn + 3; return 'refused'; };

    // ------------------------------------------------------------------ battles (engagements)
    //   eng: { att:{civ,from,sq:[squad...]}, def:{civ,id,army(sq[])}, id, siege, walls }
    A.engagement = (civ, from, to, sqIds) => {
        const pf = S.prov[from], pt = S.prov[to];
        const attSq = pf.army.sq.filter(q => sqIds.includes(q.id));
        const defArmy = pt.army ? pt.army.sq : [];
        return { att: { civ, from, sq: attSq }, def: { civ: pt.owner || 'rebels', id: to, sq: defArmy }, id: to, siege: S.prov[to].lvl >= 2 || BYID[to].tier >= 2, walls: pt.b.walls || 0, lvl: pt.lvl };
    };
    const wallBonus = e => 1 + 0.14 * (e.walls || 0) + (e.siege ? 0.1 : 0);
    A.estimate = e => { const a = armyPower(e.att.sq), d = armyPower(e.def.sq) * wallBonus(e); return { att: a, def: d, odds: a / Math.max(1, a + d) }; };
    function xpUp(sq) { sq.forEach(q => { if ((q.xp || 0) < 3) q.xp = (q.xp || 0) + 1; }); }
    // result: { winner:'att'|'def', att:{[sqid]:alive}, def:{[sqid]:alive} }
    A.autoResolve = e => {
        const est = A.estimate(e), r = est.att / Math.max(1, est.def); const pw = Math.pow(r, 1.6), p = pw / (pw + 1);
        const attWins = rnd() < p * 0.88 + 0.06;
        const loserF = 0.82 + rnd() * 0.18, winRatio = attWins ? est.def / Math.max(1, est.att) : est.att / Math.max(1, est.def); const winnerLoss = Math.min(0.85, Math.max(0.06, winRatio * 0.62 + rnd() * 0.06));
        const out = { winner: attWins ? 'att' : 'def', att: {}, def: {} };
        e.att.sq.forEach(q => { const k = attWins ? 1 - winnerLoss : 1 - loserF * 0.8; out.att[q.id] = Math.max(0, Math.round(q.n * k)); });
        e.def.sq.forEach(q => { const k = attWins ? 1 - loserF * 0.8 : 1 - winnerLoss; out.def[q.id] = Math.max(0, Math.round(q.n * k)); });
        return out;
    };
    // apply a result to the map.  returns a text report
    A.finishBattle = (e, res) => {
        const pt = S.prov[e.id], pf = S.prov[e.att.from], aC = e.att.civ, dC = e.def.civ;
        const lines = []; const casA = e.att.sq.reduce((s, q) => s + q.n, 0), casD = e.def.sq.reduce((s, q) => s + q.n, 0);
        let sa = 0, sd = 0;
        e.att.sq.forEach(q => { const k = res.att[q.id] || 0; sa += k; q.n = k; });
        e.def.sq.forEach(q => { const k = res.def[q.id] || 0; sd += k; q.n = k; });
        const attLeft = e.att.sq.filter(q => q.n > 0), defLeft = e.def.sq.filter(q => q.n > 0);
        // take the attackers out of the province they left
        pf.army.sq = pf.army.sq.filter(q => !e.att.sq.some(x => x.id === q.id)); if (!pf.army.sq.length) pf.army = null;
        let report;
        if (res.winner === 'att') {
            xpUp(attLeft);
            const prevOwner = pt.owner;
            pt.owner = aC; pt.army = attLeft.length ? { civ: aC, sq: attLeft.map(q => (q.mv = 1, q)) } : null;
            if (prevOwner && pt.lvl > 1 && rnd() < 0.35) { pt.lvl--; lines.push('The settlement was damaged in the fighting.'); }
            const loot = 70 * BYID[e.id].tier + 40 * pt.lvl; S.fac[aC].gold += loot; lines.push(civName(aC) + ' takes ' + BYID[e.id].name + ' and plunders ' + loot + ' gold.');
            if (prevOwner) afterLoss(prevOwner);
            report = { win: 'att' };
        } else {
            xpUp(defLeft);
            pt.army = defLeft.length ? { civ: pt.owner || 'rebels', sq: defLeft } : null;
            // attackers fall back
            const back = attLeft.map(q => { q.n = Math.max(1, Math.round(q.n * 0.6)); q.mv = 1; return q; });
            if (back.length && pf.owner === aC) { if (!pf.army) pf.army = { civ: aC, sq: [] }; if (pf.army.civ === aC) pf.army.sq.push(...back); }
            lines.push(civName(dC) + ' holds ' + BYID[e.id].name + '.');
            report = { win: 'def' };
        }
        report.lines = lines; report.att = { civ: aC, before: casA, after: sa }; report.def = { civ: dC, before: casD, after: sd }; report.prov = e.id;
        S.news.push('Battle of ' + BYID[e.id].name + ': ' + civName(aC) + ' ' + (res.winner === 'att' ? 'defeats' : 'is repulsed by') + ' ' + civName(dC) + '.');
        checkEnd(); save(); emit('change'); return report;
    };
    function afterLoss(civ) { const f = S.fac[civ]; if (!f) return; if (!A.owned(civ).length) { f.alive = false; IDS.forEach(id => { const p = S.prov[id]; if (p.army && p.army.civ === civ) p.army = null; }); S.news.push(civName(civ) + ' has been wiped from the map.'); } }
    function checkEnd() {
        if (S.over) return; const mine = A.owned(S.civ).length;
        if (mine >= S.goal) S.over = 'win'; else if (mine === 0) S.over = 'lose';
        if (S.over) emit('over');
    }

    // ------------------------------------------------------------------ moving
    A.canMove = (civ, from, sqIds) => { const p = S.prov[from]; return !!(p.army && p.army.civ === civ && p.army.sq.some(q => sqIds.includes(q.id) && !q.mv)); };
    // move (no battle needed).  returns 'moved' | 'battle' (engagement in S.pending) | error text
    A.order = (civ, from, to, sqIds) => {
        if (!A.adj(from).includes(to)) return 'not adjacent';
        const pf = S.prov[from], pt = S.prov[to]; if (!pf.army || pf.army.civ !== civ) return 'no army';
        const ids = sqIds.filter(i => pf.army.sq.some(q => q.id === i && !q.mv)); if (!ids.length) return 'those squads have already marched';
        const rel = A.canAttack(civ, to);
        if (pt.owner === civ || (!pt.owner && false)) {
            // friendly: merge in
            const mv = pf.army.sq.filter(q => ids.includes(q.id)); pf.army.sq = pf.army.sq.filter(q => !ids.includes(q.id)); if (!pf.army.sq.length) pf.army = null;
            if (!pt.army) pt.army = { civ, sq: [] }; if (pt.army.civ !== civ) return 'blocked'; mv.forEach(q => q.mv = 1); pt.army.sq.push(...mv); save(); emit('change'); return 'moved';
        }
        if (rel === 'peace') return 'peace';
        // hostile: empty? walk in
        if (!pt.army || !pt.army.sq.length) {
            const mv = pf.army.sq.filter(q => ids.includes(q.id)); pf.army.sq = pf.army.sq.filter(q => !ids.includes(q.id)); if (!pf.army.sq.length) pf.army = null;
            const prev = pt.owner; mv.forEach(q => q.mv = 1); pt.owner = civ; pt.army = { civ, sq: mv }; S.news.push(civName(civ) + ' marches into ' + BYID[to].name + '.'); if (prev) afterLoss(prev); checkEnd(); save(); emit('change'); return 'moved';
        }
        return 'battle';
    };

    // ------------------------------------------------------------------ the AI
    function path1(from, goalFn) { // BFS over provinces; returns first step toward the nearest province with goalFn true
        const seen = new Set([from]), q = [[from, null]];
        while (q.length) { const [id, first] = q.shift(); for (const n of A.adj(id)) { if (seen.has(n)) continue; seen.add(n); const f = first || n; if (goalFn(n)) return { first: f, goal: n }; q.push([n, f]); } }
        return null;
    }
    function aiTurn(civ) {
        const f = S.fac[civ]; if (!f || !f.alive) return null;
        const owned = A.owned(civ); if (!owned.length) { f.alive = false; return null; }
        const diffK = S.diff === 'hard' ? 1.25 : S.diff === 'easy' ? 0.85 : 1;
        // --- economy
        f.gold += 0;     // income is added for everybody at the end of the turn
        const border = id => A.adj(id).some(n => { const o = S.prov[n].owner; return o !== civ && A.relation(civ, o) === 'war'; });
        const spend = () => {
            let guard = 0;
            while (f.gold > 380 && guard++ < 6) {
                const opts = owned.slice().sort(() => rnd() - 0.5);
                const id = opts[0], p = S.prov[id], r = rnd();
                if (r < 0.28) { const k = ['farm', 'market', 'barracks', 'walls'][Math.floor(rnd() * 4)]; const c = A.buildCost(id, k); if (c != null && f.gold - c > 160) { f.gold -= c; p.b[k]++; continue; } }
                if (r < 0.40) { const c = A.upgradeCost(id); if (c != null && f.gold - c > 200) { f.gold -= c; p.lvl++; continue; } }
                // recruit where it is needed (border first)
                const cand = owned.filter(border); const pid = (cand.length && rnd() < 0.75 ? cand : owned)[Math.floor(rnd() * (cand.length && rnd() < 0.75 ? cand.length : owned.length))] || id; const pp = S.prov[pid];
                if (pp.army && pp.army.civ !== civ) continue; if (pp.army && pp.army.sq.length >= 16) continue;
                const types = roster(civ, S.year, pp.b.barracks); const t = types[Math.floor(rnd() * types.length)]; const c = price(t); if (f.gold - c < 60) break; f.gold -= c;
                if (!pp.army) pp.army = { civ, sq: [] }; const q = newSq(t, civ); q.mv = 1; pp.army.sq.push(q);
            }
        };
        spend();
        // --- diplomacy
        if (S.turn > (S.diff === 'hard' ? 4 : 9) || civ === 'mongols') { for (const o of Object.keys(S.fac)) { if (o === civ || !S.fac[o].alive || f.rel[o] !== 'peace' || o === 'mongols' && !S.mongol) continue; if (civ === 'mongols' && !S.mongol) break;
            const neigh = owned.some(id => A.adj(id).some(n => S.prov[n].owner === o)); if (!neigh) continue; const my = A.power(civ), his = A.power(o); const chance = (my > his * 1.5 ? 0.10 : my > his * 1.1 ? 0.03 : 0.004) * (o === S.civ ? (S.diff === 'hard' ? 1.2 : 0.8) : 1) * (S.turn < 14 && o === S.civ ? 0.3 : 1); if (rnd() < chance) A.declareWar(civ, o); } }
        // --- armies
        const moves = [];
        for (const id of owned.slice()) {
            const p = S.prov[id]; if (!p.army || p.army.civ !== civ) continue;
            const ready = p.army.sq.filter(q => !q.mv); if (!ready.length) continue;
            const total = armyPower(p.army.sq), bord = border(id);
            const keep = bord ? Math.max(2, Math.floor(p.army.sq.length * 0.35)) : 0;
            const go = ready.slice(0, Math.max(0, p.army.sq.length - keep)); if (go.length < 3) continue;
            const goP = armyPower(go) * diffK;
            // best victim among adjacent hostile provinces
            let best = null;
            for (const n of A.adj(id)) { const o = S.prov[n].owner; if (o === civ) continue; const rel = A.canAttack(civ, n); if (rel !== 'war') continue; if (n && o === S.civ && S.turn < (S.diff === 'hard' ? 6 : 10)) continue;
                const d = S.prov[n].army ? armyPower(S.prov[n].army.sq) * (1 + 0.14 * S.prov[n].b.walls) : 0; const ratio = d > 0 ? goP / d : 99; if (ratio >= 1.3 + 0.06 * Math.max(0, owned.length - 9) && (!best || ratio / 4 + BYID[n].tier * 0.3 > best.s)) best = { n, s: ratio / 4 + BYID[n].tier * 0.3 }; }
            if (best) { moves.push({ from: id, to: best.n, ids: go.map(q => q.id), civ }); continue; }
            // no victim: march toward the nearest hostile province, or reinforce the border
            if (go.length >= 4) { const st = path1(id, n => { const o = S.prov[n].owner; return o !== civ && A.canAttack(civ, n) === 'war'; });
                if (st && S.prov[st.first].owner === civ) moves.push({ from: id, to: st.first, ids: go.map(q => q.id), civ, quiet: true });
                else if (!st) { /* peace: spread out a little toward the weakest border */ } }
        }
        return moves;
    }

    // run the AI turn.  stops (returns the pending battle) when the human is involved
    A.endTurn = function () {
        if (S.over) return { over: S.over };
        const order = Object.keys(S.fac).filter(c => c !== S.civ && S.fac[c].alive).sort(() => rnd() - 0.5);
        S.queue = { civs: order, moves: [], i: 0, news: [] };
        S.news = [];
        return A.continueTurn();
    };
    A.continueTurn = function () {
        const Q = S.queue; if (!Q) return { done: true };
        for (;;) {
            if (Q.moves.length) {
                const m = Q.moves.shift(); const pf = S.prov[m.from]; if (!pf || !pf.army || pf.army.civ !== m.civ) continue;
                const r = A.order(m.civ, m.from, m.to, m.ids);
                if (r === 'battle') {
                    const e = A.engagement(m.civ, m.from, m.to, m.ids);
                    if (e.def.civ === S.civ) { S.pending = e; save(); return { battle: e, defend: true }; }
                    const res = A.autoResolve(e); A.finishBattle(e, res); continue;
                }
                continue;
            }
            if (Q.i >= Q.civs.length) break;
            const civ = Q.civs[Q.i++]; const mv = aiTurn(civ); if (mv) Q.moves.push(...mv);
        }
        // end of the turn: income, upkeep, reset
        S.queue = null; S.pending = null;
        Object.keys(S.fac).forEach(c => { const f = S.fac[c]; if (!f.alive) return; const k = (c === S.civ ? 1 : (S.diff === 'hard' ? 1.3 : S.diff === 'easy' ? 0.85 : 1.0)) * (c !== S.civ && A.owned(c).length > 12 ? 0.8 : 1); f.gold += Math.round(A.facIncome(c) * k) - A.upkeep(c); if (f.gold < 0) { // disband the weakest squads
            let g = 0; while (f.gold < 0 && g++ < 40) { let worst = null; IDS.forEach(id => { const a = S.prov[id].army; if (a && a.civ === c) a.sq.forEach(q => { if (!worst || sqPower(q) < worst.p) worst = { id, q, p: sqPower(q) }; }); }); if (!worst) { f.gold = 0; break; } A.disband(worst.id, worst.q.id); f.gold += Math.round(price(worst.q.t) * 0.3); }
            if (c === S.civ) S.news.push('Your treasury ran dry: some squads deserted.'); } });
        IDS.forEach(id => { const a = S.prov[id].army; if (a) { a.sq.forEach(q => { q.mv = 0; if (q.n < q.mx && S.prov[id].owner === a.civ) q.n = Math.min(q.mx, q.n + Math.ceil(q.mx * 0.3)); }); } });
        S.turn++; S.year += 2;
        if (S.year >= 1206 && !S.mongol && S.fac.mongols && S.fac.mongols.alive) mongols();
        S.hist.push(A.owned(S.civ).length); if (S.hist.length > 200) S.hist.shift();
        checkEnd(); save(); emit('turn'); return { done: true, news: S.news.slice() };
    };
    function mongols() {
        S.mongol = 1; const f = S.fac.mongols; Object.keys(S.fac).forEach(c => { if (c !== 'mongols') { f.rel[c] = 'war'; S.fac[c].rel.mongols = 'war'; } });
        A.owned('mongols').forEach(id => { const p = S.prov[id]; if (!p.army) p.army = { civ: 'mongols', sq: [] }; for (let i = 0; i < 9; i++) { const t = i % 3 ? ('mangudai' in UNIT_DEFS ? 'mangudai' : 'cavalry_archer') : 'knight'; p.army.sq.push(newSq(i % 4 === 3 ? 'knight' : t, 'mongols')); } });
        f.gold += 2500; S.news.push('THE HORDE: the Mongols ride out of the steppe and declare war on the world!');
    }
    A.state = () => S;
    A.setSides = null;
})();
