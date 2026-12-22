// ======================================================================
// v24.0 — SHIPS: the Dock, every Age of Empires 2 ship, fishing, transport, trade,
//         naval techs, civ ship bonuses, a Lake Country map and a navy for the AI.
// ======================================================================
let curAtt24 = null;                       // the unit that is looking for a target right now (so land melee never targets ships)
let w24 = null, wc24 = null, wsize24 = [0];   // water tiles, water-body ids, water-body sizes

// ------------------------------------------------------------ unit definitions (numbers before the x2 military rule)
const SHIPS24 = {
    fishing_ship:   { name: 'Fishing Ship', icon: '🎣', cost: { wood: 75 }, trainTime: 10, hp: 90, atk: 0, armor: 0, range: 0, speed: 135, sight: 300, radius: 16, naval: true, civilian24: true, kind24: 'fishing', carry: 15, ageReq: 1 },
    transport_ship: { name: 'Transport Ship', icon: '⛵', cost: { wood: 125 }, trainTime: 14, hp: 170, atk: 0, armor: 2, range: 0, speed: 150, sight: 300, radius: 19, naval: true, civilian24: true, kind24: 'transport', cap: 10, ageReq: 2 },
    trade_cog:      { name: 'Trade Cog', icon: '🚢', cost: { wood: 100, gold: 50 }, trainTime: 16, hp: 130, atk: 0, armor: 0, range: 0, speed: 140, sight: 280, radius: 19, naval: true, civilian24: true, kind24: 'trade', ageReq: 2 },
    galley:         { name: 'Galley', icon: '🛶', cost: { wood: 90, gold: 30 }, trainTime: 12, hp: 120, atk: 6, armor: 1, range: 175, speed: 150, sight: 330, radius: 18, naval: true, isRanged: true, projSpeed: 380, kind24: 'war', ageReq: 2 },
    fire_galley:    { name: 'Fire Galley', icon: '🔥', cost: { wood: 75, gold: 45 }, trainTime: 12, hp: 100, atk: 6, armor: 0, range: 62, speed: 158, sight: 280, radius: 17, naval: true, kind24: 'fire', ageReq: 2, bonusVs: [{ vs: 'ship', add: 8 }] },
    demo_raft:      { name: 'Demolition Raft', icon: '💣', cost: { wood: 70, gold: 50 }, trainTime: 12, hp: 45, atk: 40, armor: 0, range: 36, speed: 162, sight: 260, radius: 15, naval: true, kind24: 'demo', ageReq: 2, splash: 80, bonusVs: [{ vs: 'ship', add: 32 }, { vs: 'building', add: 26 }] },
    cannon_galleon: { name: 'Cannon Galleon', icon: '💥', cost: { wood: 200, gold: 150 }, trainTime: 22, hp: 120, atk: 28, armor: 1, range: 300, speed: 105, sight: 340, radius: 23, naval: true, isRanged: true, projKind: 'cannon', projSpeed: 320, splash: 40, rof: 0.38, kind24: 'cannon', ageReq: 4, reqTech24: 'chemistry', bonusVs: [{ vs: 'building', add: 22 }, { vs: 'siege', add: 10 }] },
    // --- unique ships (Castle Age, one civ each)
    longboat:       { name: 'Longboat', icon: '🐉', cost: { wood: 100, gold: 55 }, trainTime: 14, hp: 130, atk: 7, armor: 1, range: 185, speed: 158, sight: 330, radius: 18, naval: true, isRanged: true, projSpeed: 400, rof: 1.5, kind24: 'war', ageReq: 3, isUnique: 'vikings', bonusVs: [{ vs: 'ship', add: 2 }] },
    turtle_ship:    { name: 'Turtle Ship', icon: '🐢', cost: { wood: 190, gold: 180 }, trainTime: 24, hp: 210, atk: 24, armor: 6, range: 190, speed: 88, sight: 300, radius: 22, naval: true, isRanged: true, projKind: 'cannon', projSpeed: 320, splash: 25, rof: 0.55, kind24: 'war', ageReq: 3, isUnique: 'koreans', bonusVs: [{ vs: 'building', add: 10 }] },
    caravel:        { name: 'Caravel', icon: '⛵', cost: { wood: 120, gold: 70 }, trainTime: 16, hp: 140, atk: 8, armor: 1, range: 215, speed: 162, sight: 360, radius: 19, naval: true, isRanged: true, projSpeed: 400, rof: 1.5, kind24: 'war', ageReq: 3, isUnique: 'portuguese', bonusVs: [{ vs: 'ship', add: 3 }] },
    thirisadai:     { name: 'Thirisadai', icon: '🛥️', cost: { wood: 150, gold: 100 }, trainTime: 18, hp: 165, atk: 11, armor: 2, range: 180, speed: 128, sight: 320, radius: 21, naval: true, isRanged: true, projSpeed: 360, rof: 1.2, kind24: 'war', ageReq: 3, isUnique: 'dravidians', bonusVs: [{ vs: 'building', add: 6 }] },
    dromon:         { name: 'Dromon', icon: '🔱', cost: { wood: 110, gold: 90 }, trainTime: 16, hp: 150, atk: 13, armor: 1, range: 105, speed: 140, sight: 300, radius: 20, naval: true, kind24: 'fire', ageReq: 3, isUnique: 'byzantines', splash: 45, bonusVs: [{ vs: 'ship', add: 8 }, { vs: 'building', add: 8 }] }
};
Object.assign(UNIT_DEFS, SHIPS24);
const SHIP_KEYS24 = Object.keys(SHIPS24);
const UU_SHIP24 = { vikings: 'longboat', koreans: 'turtle_ship', portuguese: 'caravel', dravidians: 'thirisadai', byzantines: 'dromon' };

// groups for the stat engine
UNIT_GROUPS.ship = (k, d) => !!d.naval;
UNIT_GROUPS.warship = (k, d) => !!(d.naval && d.atk > 0);
UNIT_GROUPS.fishing = (k, d) => d.kind24 === 'fishing';
UNIT_GROUPS.transport = (k, d) => d.kind24 === 'transport';
UNIT_GROUPS.trade = (k, d) => d.kind24 === 'trade';
UNIT_GROUPS.galleyline = (k, d) => k === 'galley';
UNIT_GROUPS.fireline = (k, d) => k === 'fire_galley';
UNIT_GROUPS.demoline = (k, d) => k === 'demo_raft';
UNIT_GROUPS.cannongalleon = (k, d) => k === 'cannon_galleon';
UNIT_GROUPS.military = (k, d) => !d.canGather && !d.isPriest && !d.civilian24;
UNIT_GROUPS.melee = (k, d) => !d.canGather && !d.isRanged && !d.isPriest && !d.isSiege && !d.naval;
UNIT_GROUPS.infantry = (k, d) => !d.canGather && !d.isRanged && !d.isCavalry && !d.isPriest && !d.isSiege && !d.naval;
UNIT_GROUPS.ranged = (k, d) => !!(d.isRanged && !d.isSiege && !d.naval);
UNIT_GROUPS.footarcher = (k, d) => !!(d.isRanged && !d.isCavalry && !d.isSiege && !d.naval);
UNIT_GROUPS.archerline = (k, d) => !!(d.isRanged && !d.isCavalry && !d.isSiege && !d.naval && k !== 'skirmisher');
BUILDING_GROUPS.dock = (k, d) => k === 'dock';
Object.assign(WHO_LABELS, { ship: 'ship', warship: 'warship', fishing: 'Fishing Ship', transport: 'Transport Ship', trade: 'Trade Cog', galleyline: 'Galley line', fireline: 'Fire Ship line', demoline: 'Demolition Ship line', cannongalleon: 'Cannon Galleon', dock: 'Dock' });
STAT_BASE.gatherFish = 1; FLOAT_STATS.add('gatherFish');
try { STAT_LABELS.gatherFish = 'fishing rate'; STAT_LABELS.carry = 'carry capacity'; } catch (e) { }

// ------------------------------------------------------------ the Dock
BUILDING_DEFS.dock = { name: 'Dock', icon: '⚓', cost: { wood: 150 }, buildTime: 22, hp: 620, size: 96, sight: 300, popBonus: 0, ageReq: 1, trains: [], researches: [], dropoff: ['fish'] };
BH.dock = 14;
BUILDING_DEFS.dock.trains = ['fishing_ship', 'transport_ship', 'trade_cog', 'galley', 'fire_galley', 'demo_raft', 'cannon_galleon', 'longboat', 'turtle_ship', 'caravel', 'thirisadai', 'dromon'];

// ------------------------------------------------------------ naval techs (all researched at the Dock)
const NAVTECH24 = [];
function nt24(id, name, icon, cost, time, age, req, desc, effects, extra) { mk17(id, name, icon, cost, time, age, req, desc, effects, extra); RESEARCH_DEFS[id] = T17[id]; NAVTECH24.push(id); }
nt24('gillnets', 'Gillnets', '🕸️', { food: 150, wood: 100 }, 22, 2, null, 'Fishing Ships work 25% faster', [{ stat: 'gatherFish', who: 'fishing', mult: 1.25 }]);
nt24('careening', 'Careening', '🛠️', { food: 220, gold: 120 }, 26, 3, null, 'Ships gain +1 armor', [{ stat: 'armor', who: 'ship', add: 1 }]);
nt24('dry_dock', 'Dry Dock', '⚙️', { food: 350, gold: 250 }, 32, 4, 'careening', 'Ships move 15% faster', [{ stat: 'speed', who: 'ship', mult: 1.15 }]);
nt24('shipwright', 'Shipwright', '🔨', { food: 400, gold: 250 }, 34, 4, null, 'Ships cost 20% less wood and Docks work 35% faster', [{ stat: 'cost', who: 'ship', res: 'wood', mult: 0.8 }, { stat: 'trainSpeed', who: 'dock', mult: 1.35 }]);
nt24('war_galley', 'War Galley', '🛶', { food: 230, gold: 100 }, 24, 3, null, 'Galleys become War Galleys: +30 HP, +2 attack', [{ stat: 'hp', who: 'galley', add: 15 }, { stat: 'atk', who: 'galley', add: 1 }]);
nt24('galleon', 'Galleon', '⛵', { food: 400, gold: 200 }, 30, 4, 'war_galley', 'War Galleys become Galleons: +40 HP, +4 attack, +1 armor, +15 range', [{ stat: 'hp', who: 'galley', add: 20 }, { stat: 'atk', who: 'galley', add: 2 }, { stat: 'armor', who: 'galley', add: 1 }, { stat: 'range', who: 'galley', add: 12 }]);
nt24('fire_ship', 'Fire Ship', '🔥', { food: 230, gold: 100 }, 24, 3, null, 'Fire Galleys become Fire Ships: +30 HP, +2 attack', [{ stat: 'hp', who: 'fire_galley', add: 15 }, { stat: 'atk', who: 'fire_galley', add: 1 }]);
nt24('fast_fire_ship', 'Fast Fire Ship', '🔥', { food: 300, gold: 200 }, 30, 4, 'fire_ship', 'Fire Ships become Fast Fire Ships: +30 HP, +4 attack, 5% faster', [{ stat: 'hp', who: 'fire_galley', add: 15 }, { stat: 'atk', who: 'fire_galley', add: 2 }, { stat: 'speed', who: 'fire_galley', mult: 1.05 }]);
nt24('demolition_ship', 'Demolition Ship', '💣', { food: 250, gold: 150 }, 24, 3, null, 'Demolition Rafts become Demolition Ships: +40 HP, +12 attack', [{ stat: 'hp', who: 'demo_raft', add: 20 }, { stat: 'atk', who: 'demo_raft', add: 6 }]);
nt24('heavy_demolition_ship', 'Heavy Demolition Ship', '💣', { food: 400, gold: 250 }, 30, 4, 'demolition_ship', 'Demolition Ships become Heavy Demolition Ships: +50 HP, +20 attack', [{ stat: 'hp', who: 'demo_raft', add: 25 }, { stat: 'atk', who: 'demo_raft', add: 10 }]);
nt24('elite_cannon_galleon', 'Elite Cannon Galleon', '💥', { food: 800, gold: 500 }, 36, 4, 'chemistry', 'Cannon Galleons become Elite: +50 HP, +16 attack, +24 range', [{ stat: 'hp', who: 'cannon_galleon', add: 25 }, { stat: 'atk', who: 'cannon_galleon', add: 8 }, { stat: 'range', who: 'cannon_galleon', add: 20 }]);
// unique ship upgrades
[['elite_longboat', 'Elite Longboat', 'longboat', 'vikings'], ['elite_turtle_ship', 'Elite Turtle Ship', 'turtle_ship', 'koreans'], ['elite_caravel', 'Elite Caravel', 'caravel', 'portuguese'],
 ['elite_thirisadai', 'Elite Thirisadai', 'thirisadai', 'dravidians'], ['elite_dromon', 'Elite Dromon', 'dromon', 'byzantines']].forEach(([id, nm, u, civ]) => {
    nt24(id, nm, UNIT_DEFS[u].icon, { food: 650, gold: 450 }, 34, 4, null, `${UNIT_DEFS[u].name} becomes Elite: +50 HP, +8 attack, +1 armor`, [{ stat: 'hp', who: u, add: 25 }, { stat: 'atk', who: u, add: 4 }, { stat: 'armor', who: u, add: 1 }], { civReq: civ, age: 4 });
});
BUILDING_DEFS.dock.researches = NAVTECH24.slice();
// ships change their name when upgraded (like the land units do)
const UNIT_LINES24 = {
    galley: [['war_galley', 'War Galley'], ['galleon', 'Galleon']], fire_galley: [['fire_ship', 'Fire Ship'], ['fast_fire_ship', 'Fast Fire Ship']],
    demo_raft: [['demolition_ship', 'Demolition Ship'], ['heavy_demolition_ship', 'Heavy Demolition Ship']], cannon_galleon: [['elite_cannon_galleon', 'Elite Cannon Galleon']],
    longboat: [['elite_longboat', 'Elite Longboat']], turtle_ship: [['elite_turtle_ship', 'Elite Turtle Ship']], caravel: [['elite_caravel', 'Elite Caravel']],
    thirisadai: [['elite_thirisadai', 'Elite Thirisadai']], dromon: [['elite_dromon', 'Elite Dromon']]
};
Object.entries(UNIT_LINES24).forEach(([u, tiers]) => {
    const base = UNIT_DEFS[u].name;
    Object.defineProperty(UNIT_DEFS[u], 'name', {
        enumerable: true, configurable: true,
        get() { let n = base; try { const up = factions.player.upgrades || {}; tiers.forEach(([t, nm]) => { if (up[t]) n = nm; }); } catch (e) { } return n; }, set(v) { }
    });
});
// Cannon Galleons also need Chemistry
const _ult24 = unitLockText17;
unitLockText17 = function (k, fac) {
    const r = _ult24(k, fac); if (r) return r;
    const d = UNIT_DEFS[k]; if (d && d.reqTech24 && !(fac.upgrades && fac.upgrades[d.reqTech24])) return RESEARCH_DEFS[d.reqTech24].name;
    return '';
};
// "Civ cannot ..." (no Galleon for Aztecs / Malians, no Cannon Galleon for Huns)
['aztecs', 'malians'].forEach(c => { if (CIV_DEFS[c]) { CIV_DEFS[c].noTechs = (CIV_DEFS[c].noTechs || []).concat(['galleon']); } });
if (CIV_DEFS.huns) CIV_DEFS.huns.noUnits = (CIV_DEFS.huns.noUnits || []).concat(['cannon_galleon']);
// the unique ship of a civ is hidden for everybody else (castle units use isUnique the same way)
Object.keys(CIV_DEFS).forEach(ck => { const c = CIV_DEFS[ck]; c.noUnits = c.noUnits || []; c.noTechs = c.noTechs || []; c.ships24 = UU_SHIP24[ck] ? [UU_SHIP24[ck]] : []; });

// ------------------------------------------------------------ civ ship bonuses (these used to say "needs ships")
const NONE24 = 'none24';   // text-only entries
function setNaval24(civ, bonuses, team) {
    const c = CIV_DEFS[civ]; if (!c) return;
    c.bonuses = (c.bonuses || []).concat(bonuses || []);
    if (team) { c.team = (c.team || []).concat(team); delete c.teamPending; }
}
setNaval24('berbers', [{ stat: 'speed', who: 'ship', mult: 1.10, text: 'Ships move 10% faster' }]);
setNaval24('bengalis', [{ stat: 'regen', who: 'ship', add: 0.25, text: 'Ships regenerate 15 HP per minute' }], [{ stat: 'speed', who: 'ship', mult: 1.05, text: 'Ships move 5% faster' }]);
setNaval24('byzantines', [{ stat: 'rof', who: ['fireline', 'dromon'], mult: 1.25, text: 'Fire Ships and Dromons attack 25% faster' }]);
setNaval24('chinese', [{ stat: 'speed', who: 'fireline', mult: 1.2, text: 'Fire Ship line moves 20% faster' }]);
setNaval24('dravidians', [{ stat: 'carry', who: 'fishing', add: 15, text: 'Fishing Ships carry +15 food' }]);
setNaval24('italians', [{ stat: 'cost', who: 'fishing', mult: 0.85, text: 'Fishing Ships cost 15% less' }, { stat: 'cost', who: 'cannongalleon', mult: 0.8, text: 'Cannon Galleons cost 20% less' },
    { stat: 'hp', who: NONE24, add: 0, text: 'Dock & University technologies cost 25% less' }], [{ stat: 'sight', who: 'dock', add: 240, text: 'Docks see 6 tiles farther' }]);
CIV_DEFS.italians.techDisc24 = { ids: NAVTECH24.concat(['ballistics', 'masonry', 'architecture', 'treadmill_crane', 'chemistry', 'heated_shot', 'murder_holes', 'guard_tower', 'keep']), mult: 0.75 };
setNaval24('japanese', [
    { stat: 'hp', who: 'fishing', mult: 2, text: 'Fishing Ships have double HP and +2 armor' }, { stat: 'armor', who: 'fishing', add: 2, hide: true },
    { stat: 'gatherFish', who: 'fishing', mult: 1.05, minAge: 1, maxAge: 1, text: 'Fishing Ships work 5% / 10% / 15% / 20% faster (Dark / Feudal / Castle / Imperial Age)' },
    { stat: 'gatherFish', who: 'fishing', mult: 1.10, minAge: 2, maxAge: 2, hide: true }, { stat: 'gatherFish', who: 'fishing', mult: 1.15, minAge: 3, maxAge: 3, hide: true }, { stat: 'gatherFish', who: 'fishing', mult: 1.20, minAge: 4, hide: true }
], [{ stat: 'sight', who: 'galleyline', mult: 1.5, text: 'Galleys see 50% farther' }]);
setNaval24('koreans', [{ stat: 'cost', who: 'warship', res: 'wood', mult: 0.8, text: 'Warships cost 20% less wood' }]);
setNaval24('malay', [{ stat: 'cost', who: 'fishing', mult: 0.67, text: 'Fishing Ships cost 33% less' }], [{ stat: 'trainSpeed', who: 'dock', mult: 1.25, text: 'Docks work 25% faster' }]);
setNaval24('portuguese', [{ stat: 'cost', who: 'ship', res: 'gold', mult: 0.8, text: 'Ships cost 20% less gold' }, { stat: 'hp', who: 'ship', mult: 1.10, text: 'Ships have 10% more HP' }], [{ stat: 'sight', who: 'ship', add: 80, text: 'Ships see 2 tiles farther' }]);
setNaval24('spanish', [{ stat: 'rof', who: 'cannongalleon', mult: 1.15, text: 'Cannon Galleons fire 15% faster' }]);
setNaval24('turks', [{ stat: 'hp', who: 'cannongalleon', mult: 1.25, text: 'Cannon Galleons have 25% more HP' }]);
setNaval24('vikings', [{ stat: 'cost', who: 'cannongalleon', mult: 0.8, text: 'Cannon Galleons cost 20% less' }, { stat: 'cost', who: 'galleyline', mult: 0.85, minAge: 3, text: 'Galleys cost 15% less from the Castle Age' }], [{ stat: 'cost', who: 'dock', mult: 0.85, text: 'Docks cost 15% less' }]);
// Persians: the Town Center bonus also covers Docks
CIV_DEFS.persians.bonuses.filter(e => e.stat === 'trainSpeed').forEach(e => { e.who = ['town_center', 'dock']; if (e.text) e.text = 'Town Centers and Docks work 10% / 15% / 20% faster (Dark / Feudal / Castle Age)'; });
// Italian tech discount
const _rc24 = researchCost;
researchCost = function (k, owner) {
    let c = _rc24(k, owner);
    const fac = factions[owner], d = fac && CIV_DEFS[fac.civ] && CIV_DEFS[fac.civ].techDisc24;
    if (d && c && d.ids.includes(k)) { const o = {}; Object.entries(c).forEach(([r, v]) => { o[r] = Math.round(v * d.mult); }); return o; }
    return c;
};
const _cbt24 = civBonusText;
civBonusText = function (key) {
    let s = _cbt24(key); const c = CIV_DEFS[key];
    if (c.ships24 && c.ships24.length) s = s.replace('• Unique Units:', '• Unique Ship: ' + c.ships24.map(u => UNIT_DEFS[u].name).join(', ') + '\n• Unique Units:');
    return s;
};
Object.keys(CIV_DEFS).forEach(ck => { CIV_DEFS[ck].bonusText = civBonusText(ck); });

// ------------------------------------------------------------ AI: leave ships out of the land army, add the new techs to its list
AI_TECH_ORDER17.push('gillnets', 'careening', 'war_galley', 'dry_dock', 'galleon');

// ------------------------------------------------------------ water map, paths and ship movement
function buildWater24() {
    const C = MAP_COLS, R = MAP_ROWS;
    w24 = new Uint8Array(C * R); wc24 = new Int32Array(C * R); wsize24 = [0];
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (mapGrid[r][c] === TERRAIN.WATER) w24[r * C + c] = 1;
    let id = 0;
    for (let i = 0; i < C * R; i++) {
        if (!w24[i] || wc24[i]) continue;
        id++; let n = 0; const st = [i]; wc24[i] = id;
        while (st.length) {
            const k = st.pop(); n++; const x = k % C, y = (k / C) | 0;
            if (x > 0 && w24[k - 1] && !wc24[k - 1]) { wc24[k - 1] = id; st.push(k - 1); }
            if (x < C - 1 && w24[k + 1] && !wc24[k + 1]) { wc24[k + 1] = id; st.push(k + 1); }
            if (y > 0 && w24[k - C] && !wc24[k - C]) { wc24[k - C] = id; st.push(k - C); }
            if (y < R - 1 && w24[k + C] && !wc24[k + C]) { wc24[k + C] = id; st.push(k + C); }
        }
        wsize24[id] = n;
    }
}
const wt24 = (c, r) => c >= 0 && r >= 0 && c < MAP_COLS && r < MAP_ROWS && !!w24 && w24[r * MAP_COLS + c] === 1;
const shipOK24 = (x, y) => wt24(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE));
const waterComp24 = (x, y) => (w24 && wt24(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE))) ? wc24[Math.floor(y / TILE_SIZE) * MAP_COLS + Math.floor(x / TILE_SIZE)] : 0;
// nearest water tile centre to a point (optionally inside one water body)
function nearestWater24(x, y, maxR, comp) {
    const c0 = Math.floor(x / TILE_SIZE), r0 = Math.floor(y / TILE_SIZE); let best = null, bd = 1e12;
    for (let rad = 0; rad <= (maxR || 14); rad++) {
        for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== rad) continue;
            const c = c0 + dx, r = r0 + dy; if (!wt24(c, r) || (comp && wc24[r * MAP_COLS + c] !== comp)) continue;
            const px = (c + 0.5) * TILE_SIZE, py = (r + 0.5) * TILE_SIZE, d = (px - x) * (px - x) + (py - y) * (py - y);
            if (d < bd) { bd = d; best = { x: px, y: py }; }
        }
        if (best && rad >= 1 && Math.sqrt(bd) < (rad) * TILE_SIZE) break;
    }
    return best;
}
function shipLOS24(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy); if (d < 1) return true;
    const n = Math.ceil(d / 10), nx = -dy / d * 9, ny = dx / d * 9;
    for (let i = 1; i <= n; i++) {
        const px = x0 + dx * i / n, py = y0 + dy * i / n;
        if (!shipOK24(px, py) || !shipOK24(px + nx, py + ny) || !shipOK24(px - nx, py - ny)) return false;
    }
    return true;
}
let aG24 = null, aP24 = null, aS24 = null, aId24 = 0;
function shipPath24(x0, y0, x1, y1) {
    const C = MAP_COLS, R = MAP_ROWS;
    if (!aG24 || aG24.length !== C * R) { aG24 = new Float32Array(C * R); aP24 = new Int32Array(C * R); aS24 = new Int32Array(C * R); aId24 = 0; }
    const s = nearestWater24(x0, y0, 4), g = nearestWater24(x1, y1, 4); if (!s || !g) return null;
    const sc = Math.floor(s.y / TILE_SIZE) * C + Math.floor(s.x / TILE_SIZE), gc = Math.floor(g.y / TILE_SIZE) * C + Math.floor(g.x / TILE_SIZE);
    if (wc24[sc] !== wc24[gc]) return null;
    aId24++; const hi = [], hf = [];
    const push = (i, f) => { let k = hi.length; hi.push(i); hf.push(f); while (k > 0) { const p = (k - 1) >> 1; if (hf[p] <= hf[k]) break; [hf[p], hf[k]] = [hf[k], hf[p]]; [hi[p], hi[k]] = [hi[k], hi[p]]; k = p; } };
    const pop = () => { const t = hi[0], li = hi.pop(), lf = hf.pop(); if (hi.length) { hi[0] = li; hf[0] = lf; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < hi.length && hf[l] < hf[m]) m = l; if (r < hi.length && hf[r] < hf[m]) m = r; if (m === k) break; [hf[m], hf[k]] = [hf[k], hf[m]]; [hi[m], hi[k]] = [hi[k], hi[m]]; k = m; } } return t; };
    const tx = gc % C, ty = (gc / C) | 0;
    const hh = (x, y) => { const dx = Math.abs(x - tx), dy = Math.abs(y - ty); return 1.1 * (dx + dy - 0.586 * Math.min(dx, dy)); };
    aS24[sc] = aId24; aG24[sc] = 0; aP24[sc] = -1; push(sc, hh(sc % C, (sc / C) | 0));
    let found = false, exp = 0;
    while (hi.length && exp < 20000) {
        const cur = pop(); exp++; if (cur === gc) { found = true; break; }
        const cx = cur % C, cy = (cur / C) | 0, cg = aG24[cur];
        for (let k = 0; k < 8; k++) {
            const nx = cx + DIRS[k][0], ny = cy + DIRS[k][1]; if (!wt24(nx, ny)) continue;
            if (k >= 4 && (!wt24(cx, ny) || !wt24(nx, cy))) continue;
            let pen = 0; if (!wt24(nx - 1, ny) || !wt24(nx + 1, ny) || !wt24(nx, ny - 1) || !wt24(nx, ny + 1)) pen = 0.7;
            const gg = cg + DIRS[k][2] + pen, ni = ny * C + nx;
            if (aS24[ni] === aId24 && aG24[ni] <= gg) continue;
            aS24[ni] = aId24; aG24[ni] = gg; aP24[ni] = cur; push(ni, gg + hh(nx, ny));
        }
    }
    if (!found) return null;
    const cells = []; for (let c = gc; c !== -1; c = aP24[c]) cells.push(c); cells.reverse();
    const pts = cells.map(c => ({ x: (c % C + 0.5) * TILE_SIZE, y: (((c / C) | 0) + 0.5) * TILE_SIZE })); pts[0] = { x: x0, y: y0 }; pts.push({ x: x1, y: y1 });
    const out = []; let i = 0;
    while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !shipLOS24(pts[i].x, pts[i].y, pts[j].x, pts[j].y)) j--; out.push(pts[j]); i = j; }
    return out;
}
function moveShip24(e, tx, ty, speed, dt) {
    let gx = tx, gy = ty;
    if (!shipOK24(gx, gy)) { const g = nearestWater24(gx, gy, 16, waterComp24(e.x, e.y) || 0); if (!g) return true; gx = g.x; gy = g.y; }
    const d = Math.hypot(gx - e.x, gy - e.y); if (d < 8) return true;
    let wx = gx, wy = gy;
    if (!shipLOS24(e.x, e.y, gx, gy)) {
        if (!e._sp || !e._sg || Math.hypot(e._sg.x - gx, e._sg.y - gy) > 30) {
            e._pc24 = (e._pc24 || 0) - dt;
            if (e._pc24 <= 0 || !e._sp) {
                e._pc24 = 0.4; const p = shipPath24(e.x, e.y, gx, gy);
                if (!p) { e._sp = null; return true; }   // unreachable water: give up
                e._sp = p; e._si = 0; e._sg = { x: gx, y: gy };
            }
        }
        if (e._sp) {
            while (e._si < e._sp.length - 1 && Math.hypot(e._sp[e._si].x - e.x, e._sp[e._si].y - e.y) < 16) e._si++;
            wx = e._sp[e._si].x; wy = e._sp[e._si].y;
        }
    } else e._sp = null;
    const dx = wx - e.x, dy = wy - e.y, dist = Math.hypot(dx, dy) || 1, step = Math.min(dist, speed * dt);
    const want = Math.atan2(dy, dx);
    // turn a little instead of snapping (ships feel heavy)
    let da = want - (e.facing || 0); while (da > Math.PI) da -= 6.2832; while (da < -Math.PI) da += 6.2832;
    e.facing = (e.facing || 0) + Math.max(-6 * dt, Math.min(6 * dt, da));
    e.animPhase = (e.animPhase || 0) + dt * 5;
    for (const off of [0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6]) {
        const ang = want + off, ax = e.x + Math.cos(ang) * step, ay = e.y + Math.sin(ang) * step;
        if (shipOK24(ax, ay)) { e.x = ax; e.y = ay; break; }
    }
    return Math.hypot(gx - e.x, gy - e.y) <= Math.max(8, step);
}
const _met24 = moveEntityTowards;
moveEntityTowards = function (e, tx, ty, speed, dt) {
    if (e.naval) return moveShip24(e, tx, ty, speed, dt);
    return _met24(e, tx, ty, speed, dt);
};
