// ======================================================================
// 0.6.0 — VICTORIAN ERA (AoE III style peoples). Off by default.
//   · toggle in Settings > "Game mode" (and a chip on the main menu); the page reloads
//   · 23 peoples (they ride on carrier ids so flags, AI, sprites and building looks keep working)
//   · NO STONE: only wood, food, gold, coal, iron. Stone nodes become iron ore, stone costs become iron.
//   · musketeers, pikemen, riflemen, grenadiers, hussars, dragoons, cuirassiers, falconets, field cannons, mortars, heavy cannons + 2 unique units per people
// ======================================================================
(function () {
    'use strict';
    const KEY = 'eaw_victorian';
    const ROSTER = /*ROSTER*/null;
    let on = false; try { on = localStorage.getItem(KEY) === '1'; } catch (e) { }
    const V = window.G66 = { on, ROSTER };
    if (on) { try { if (window.G64) { G64.ancient = false; G64.setEra(false); } } catch (e) { } }
    V.set = function (v) {
        try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { }
        if (v) { try { G64.setEra(false); } catch (e) { } }
        try { location.reload(); } catch (e) { }
    };
    // turning Ancient on turns Victorian off
    try { if (window.G64 && G64.setEra) { const se = G64.setEra; G64.setEra = function (a) { if (a) { try { localStorage.setItem(KEY, '0'); } catch (e) { } } return se.apply(this, arguments); }; } } catch (e) { }

    // ------------------------------------------------------------------ UI: settings tab + main-menu chip
    function settingsTab() {
        const modal = document.getElementById('settings-modal'); if (!modal) return;
        const tabs = modal.querySelector('.s22-tabs'), body = modal.querySelector('.s22-body');
        if (!tabs || !body || document.getElementById('s66tab')) return;
        const t = document.createElement('button'); t.type = 'button'; t.className = 's22-tab'; t.id = 's66tab'; t.textContent = '🎩 Game mode';
        const page = document.createElement('div'); page.className = 's22-page'; page.id = 's66page';
        const row = (title, desc, checked, fn) => {
            const r = document.createElement('div'); r.className = 's22-row';
            r.innerHTML = '<div class="s22-lab"><b>' + title + '</b><small>' + desc + '</small></div><div class="s22-ctl"><input type="checkbox" style="width:19px;height:19px"' + (checked ? ' checked' : '') + '></div>';
            const i = r.querySelector('input'); i.onchange = () => { if (!fn(i.checked)) i.checked = !i.checked; }; page.appendChild(r);
        };
        row('Use Victorian civs', 'Off by default. Plays an Age of Empires III style game: 23 peoples (British, French, Russians, Ottomans, Aztecs, Lakota …), musketeers, cavalry and cannons. Stone is removed: only wood, food, gold, coal and iron. The page reloads.', V.on, v => {
            if (!confirm(v ? 'Turn on Victorian civs?\n\n23 new peoples, black-powder armies, and NO stone (wood, food, gold, coal, iron only).\n\nThe page reloads.' : 'Go back to the medieval game?\n\nThe page reloads.')) return false;
            V.set(v); return true;
        });
        row('Ancient Era mode', 'Switches off Victorian. See the chip on the main menu for details.', !!(window.G64 && G64.ancient), v => {
            if (!confirm(v ? 'Turn on Ancient Era mode? (Victorian turns off.) The page reloads.' : 'Turn Ancient Era mode off? The page reloads.')) return false;
            try { G64.setEra(v); } catch (e) { } try { location.reload(); } catch (e) { } return true;
        });
        body.appendChild(page); tabs.appendChild(t);
        t.onclick = () => { body.querySelectorAll('.s22-page').forEach(p => p.classList.remove('on')); tabs.querySelectorAll('.s22-tab').forEach(x => x.classList.remove('on')); page.classList.add('on'); t.classList.add('on'); };
        tabs.querySelectorAll('.s22-tab').forEach(x => { if (x !== t) x.addEventListener('click', () => { page.classList.remove('on'); t.classList.remove('on'); }); });
    }
    function chip() {
        const c = document.createElement('div'); c.id = 'victorian-chip66';
        c.style.cssText = 'position:fixed;left:14px;bottom:84px;z-index:60;background:rgba(26,21,16,.92);border:1px solid #8a6d2f;color:#e9d9a8;border-radius:8px;padding:8px 12px;font:600 13px system-ui,sans-serif;cursor:pointer;max-width:290px;box-shadow:0 2px 10px rgba(0,0,0,.5);user-select:none';
        c.innerHTML = (V.on ? '🎩 Victorian civs: <span style="color:#7be07b">ON</span>' : '🎩 Victorian civs: <span style="color:#d98a8a">OFF</span>') + '<div style="font-weight:400;font-size:11px;opacity:.8;margin-top:3px">' + (V.on ? '23 AoE III peoples, no stone. Click to go back to medieval.' : 'Click to play the 23 Age of Empires III style peoples with muskets & cannons — no stone.') + '</div>';
        c.addEventListener('click', () => { if (!confirm(V.on ? 'Go back to the medieval game?\n\nThe page reloads.' : 'Turn on Victorian civs?\n\n23 peoples, black-powder armies, NO stone (wood, food, gold, coal, iron only).\n\nThe page reloads.')) return; V.set(!V.on); });
        document.body.appendChild(c);
        setInterval(() => {
            const a = document.getElementById('ancient-chip64'); c.style.display = a ? a.style.display : 'none';
            if (window.MOBILE65) { c.style.left = 'auto'; c.style.right = '10px'; c.style.bottom = '48px'; c.style.maxWidth = '210px'; c.style.padding = '5px 8px'; c.style.fontSize = '11px'; const d = c.querySelector('div'); if (d) d.style.display = 'none'; }
        }, 400);
    }
    const bootUI = () => { chip(); setInterval(settingsTab, 700); };
    if (document.body) bootUI(); else document.addEventListener('DOMContentLoaded', bootUI);
    if (!on) return;

    // ================================================================== VICTORIAN MODE
    const NAT = ROSTER.nations, SLOT = ROSTER.slot, CARR = Object.keys(NAT);
    window.SPR56_VP = {}; CARR.forEach(c => { SPR56_VP[c] = 1; });
    const setProp = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: true, configurable: true, writable: true });
    const lockName = (o, v) => Object.defineProperty(o, 'name', { enumerable: true, configurable: true, get() { return v; }, set(x) { } });

    // ---- 0. Victorian buildings (brick, slate, chimneys): one shared set, every people shows it
    (function () {
        const D = window.SPR55_DATA = window.SPR55_DATA || {};
        const KS = ['house', 'town_center', 'barracks', 'archery', 'stable', 'siege_ws', 'blacksmith', 'market', 'tower', 'monastery', 'university', 'castle', 'tavern'];
        CARR.forEach(c => KS.forEach(k => { try { Object.defineProperty(D, c + '/b_' + k + '_s', { configurable: true, enumerable: true, get() { return D['vicb/b_' + k + '_s']; }, set(v) { } }); } catch (e) { } }));
        const sc = document.createElement('script'); sc.async = true; sc.src = 'packs/vic_b.js?v=' + (window.SPR56_V || 1); document.head.appendChild(sc);
    })();

    // ---- 1. peoples: only the 23 carriers are listed
    Object.keys(CIV_DEFS).forEach(k => { const v = CIV_DEFS[k]; Object.defineProperty(CIV_DEFS, k, { value: v, enumerable: CARR.includes(k), configurable: true, writable: true }); });

    // ---- 2. no stone
    const noStone = cost => { if (cost && cost.stone) { cost.iron = (cost.iron || 0) + Math.round(cost.stone * 0.8); delete cost.stone; } };
    [BUILDING_DEFS, UNIT_DEFS, RESEARCH_DEFS].forEach(T => Object.keys(T).forEach(k => { const d = T[k]; if (d && d.cost) { try { noStone(d.cost); } catch (e) { } } }));
    try { Object.keys(AGES).forEach(k => { if (AGES[k] && AGES[k].cost) noStone(AGES[k].cost); }); } catch (e) { }
    Object.keys(CIV_DEFS).forEach(k => { const c = CIV_DEFS[k]; (c.bonuses || []).forEach(e => { if (e.res === 'stone') e.res = 'iron'; }); });
    try { delete MKT18.stone; } catch (e) { }
    ['mining_camp'].forEach(b => { const B = BUILDING_DEFS[b]; if (B && B.researches) B.researches = B.researches.filter(t => !/stone/.test(t)); });
    try { if (BUILDING_DEFS.town_center.researches) BUILDING_DEFS.town_center.researches = BUILDING_DEFS.town_center.researches.filter(t => t !== 'stone_wall'); } catch (e) { }
    const _cf = createFactionObj;
    createFactionObj = function () {
        const f = _cf.apply(this, arguments);
        try { if (f && f.resources) { f.resources.stone = 0; f.resources.iron = (f.resources.iron || 0) + 80; f.resources.coal = (f.resources.coal || 0) + 40; } } catch (e) { }
        return f;
    };
    // stone veins that the map generators still place become iron ore
    function sweep() {
        try { resourcesList.forEach(r => { if (r.type === 'stone') { r.type = 'iron'; } }); } catch (e) { }
        try { Object.values(factions).forEach(f => { if (f && f.resources && f.resources.stone) { f.resources.iron = (f.resources.iron || 0) + f.resources.stone; f.resources.stone = 0; } }); } catch (e) { }
        const p = document.getElementById('res-stone'); if (p) { const pill = p.parentElement; if (pill && pill.style.display !== 'none') pill.style.display = 'none'; }
    }
    setInterval(sweep, 400);
    // the AI's worker split asked for stone: nothing is left to ask for
    try { const _fnr = findNearestResource; findNearestResource = function (x, y, t) { return _fnr.call(this, x, y, t === 'stone' ? 'iron' : t); }; } catch (e) { }

    // ---- 3. ages
    const AN = { 1: ['DISCOVERY AGE', 'Discovery Age', 'Colonial Age'], 2: ['COLONIAL AGE', 'Colonial Age', 'Industrial Age'], 3: ['INDUSTRIAL AGE', 'Industrial Age', 'Imperial Age'], 4: ['IMPERIAL AGE', 'Imperial Age', null] };
    Object.keys(AN).forEach(k => { if (AGES[k]) { AGES[k].name = AN[k][0]; AGES[k].nextName = AN[k][2]; } });
    try { Object.assign(AGE_SHORT17, { 1: 'Discovery Age', 2: 'Colonial Age', 3: 'Industrial Age', 4: 'Imperial Age' }); } catch (e) { }
    try { Object.assign(AGE_NAMES, { 1: 'Discovery Age', 2: 'Colonial Age', 3: 'Industrial Age' }); } catch (e) { }

    // ---- 4. groups: gunpowder foot soldiers count as infantry; artillery is "siege"
    try {
        UNIT_GROUPS.infantry = (k, d) => !d.canGather && !d.isCavalry && !d.isPriest && !d.isSiege && !d.naval;
        UNIT_GROUPS.siege = (k, d) => !!d.isSiege;
    } catch (e) { }

    // ---- 5. the unit slots (musketeer, pikeman, …)
    const S = {
        militia: dict => Object.assign(dict, { name: 'Musketeer', icon: '🔫', cost: { food: 50, wood: 30 }, trainTime: 9, hp: 72, atk: 12, armor: 1, range: 150, speed: 100, rof: 0.7, isRanged: true, projKind: 'shot', projSpeed: 520, ageReq: 1, bonusVs: [] }),
        spearman: dict => Object.assign(dict, { name: 'Pikeman', icon: '🔱', cost: { food: 40, wood: 25 }, trainTime: 8, hp: 85, atk: 8, armor: 2, range: 44, speed: 100, ageReq: 1, bonusVs: [{ vs: 'cavalry', add: 14 }] }),
        archer: dict => Object.assign(dict, { name: 'Rifleman', icon: '🎯', cost: { food: 35, wood: 25, coal: 15 }, trainTime: 9, hp: 58, atk: 15, armor: 0, range: 205, speed: 106, rof: 0.55, isRanged: true, projKind: 'shot', projSpeed: 600, ageReq: 2, bonusVs: [] }),
        hand_cannoneer: dict => Object.assign(dict, { name: 'Grenadier', icon: '💣', cost: { food: 50, gold: 25, iron: 20, coal: 25 }, trainTime: 11, hp: 85, atk: 22, armor: 1, range: 115, speed: 100, rof: 0.55, isRanged: true, splash: 34, radius: 14, projKind: 'shot', projSpeed: 420, ageReq: 3, bonusVs: [] }),
        scout: dict => Object.assign(dict, { name: 'Hussar', icon: '🐎', cost: { food: 70, gold: 20 }, trainTime: 10, hp: 115, atk: 12, armor: 2, speed: 165, ageReq: 1 }),
        knight: dict => Object.assign(dict, { name: 'Cuirassier', icon: '🐴', cost: { food: 75, gold: 50, iron: 35 }, trainTime: 14, hp: 205, atk: 21, armor: 5, speed: 135, ageReq: 3 }),
        camel_rider: dict => Object.assign(dict, { name: 'Dragoon', icon: '🏇', cost: { food: 65, wood: 10, gold: 25, coal: 15 }, trainTime: 12, hp: 112, atk: 13, armor: 1, range: 125, speed: 150, rof: 0.6, isRanged: true, isCavalry: true, isCamel: false, projKind: 'shot', projSpeed: 520, ageReq: 2, bonusVs: [] }),
        scorpion: dict => Object.assign(dict, { name: 'Falconet', icon: '💥', cost: { wood: 80, iron: 40, coal: 30 }, trainTime: 16, hp: 70, atk: 13, range: 235, speed: 84, rof: 0.6, isSiege: true, isRanged: true, splash: 30, radius: 14, projKind: 'cannon', projSpeed: 480, ageReq: 2, bonusVs: [{ vs: 'building', add: 6 }] }),
        mangonel: dict => Object.assign(dict, { name: 'Field Cannon', icon: '💥', cost: { wood: 120, iron: 60, coal: 55 }, trainTime: 20, hp: 95, atk: 24, range: 275, speed: 72, rof: 0.4, isSiege: true, isRanged: true, splash: 50, radius: 18, projKind: 'cannon', projSpeed: 440, ageReq: 3, bonusVs: [{ vs: 'building', add: 16 }] }),
        trebuchet: dict => Object.assign(dict, { name: 'Mortar', icon: '💣', cost: { wood: 140, iron: 90, coal: 90 }, trainTime: 24, hp: 90, atk: 30, range: 345, speed: 62, rof: 0.3, isSiege: true, isRanged: true, splash: 72, radius: 20, projKind: 'cannon', projSpeed: 330, ageReq: 3, bonusVs: [{ vs: 'building', add: 25 }] }),
        bombard_cannon: dict => Object.assign(dict, { name: 'Heavy Cannon', icon: '💣', cost: { wood: 200, iron: 130, coal: 150 }, trainTime: 28, hp: 145, atk: 40, range: 305, speed: 58, rof: 0.3, isSiege: true, isRanged: true, splash: 70, radius: 22, projKind: 'cannon', projSpeed: 380, ageReq: 4, bonusVs: [{ vs: 'building', add: 60 }] })
    };
    const NAME = {};
    Object.keys(S).forEach(k => { const d = UNIT_DEFS[k]; if (!d) return; const t = S[k]({}); Object.keys(t).forEach(kk => { if (kk === 'name') lockName(d, t.name); else setProp(d, kk, t[kk]); }); NAME[k] = t.name; setProp(d, '__base48', t.name); });
    lockName(UNIT_DEFS.villager, 'Settler'); NAME.villager = 'Settler';
    try { const un = window.UNITNAME30; window.UNITNAME30 = function (owner, key) { if (NAME[key]) return NAME[key]; return un ? un(owner, key) : (UNIT_DEFS[key] || {}).name; }; } catch (e) { }

    // ---- 6. unique units (2 per people), trained in the Fort
    CARR.forEach(c => {
        const n = NAT[c]; const ids = [];
        n.un.forEach(u => {
            const base = UNIT_DEFS[u.slot]; if (!base) return;
            const d = JSON.parse(JSON.stringify(base)); delete d.name; lockName(d, u.name); d.icon = u.icon; d.isUnique = c; d.ageReq = Math.max(base.ageReq || 1, 3); d.__unique66 = u.slot;
            if (u.hp) d.hp = Math.round(d.hp * u.hp); if (u.atk) d.atk = Math.round(d.atk * u.atk); if (u.spd) d.speed = Math.round(d.speed * u.spd); if (u.rng && d.range > 60) d.range = Math.round(d.range * u.rng);
            d.cost = Object.assign({}, d.cost); if (u.gold) d.cost.gold = (d.cost.gold || 0) + u.gold; d.trainTime = Math.round(d.trainTime * 1.15);
            d.cnt64 = base.cnt64; UNIT_DEFS[u.id] = d; ids.push(u.id);
            try { if (typeof SOLDIER !== 'undefined' && SOLDIER[u.slot]) SOLDIER[u.id] = SOLDIER[u.slot]; } catch (e) { }
            if (BUILDING_DEFS.castle.trains && !BUILDING_DEFS.castle.trains.includes(u.id)) BUILDING_DEFS.castle.trains.push(u.id);
            NAME[u.id] = u.name;
        });
        const cd = CIV_DEFS[c];
        cd.name = n.name; cd.units = ids; cd.techs = []; cd.team = []; cd.bonuses = n.fx.slice(); cd.noUnits = ['cavalry_archer', 'battering_ram', 'skirmisher', 'longbowman'].filter(x => UNIT_DEFS[x]); cd.noTechs = []; cd.lacks = ['eagle_scout', 'cavalry_archer', 'battering_ram', 'skirmisher', 'crossbowman', 'arquebusier'];
        cd.bonusText = '• ' + n.txt.join('\n• ') + '\n• Unique Units: ' + n.un.map(u => u.name).join(', ') + '\n• No stone: wood, food, gold, coal & iron';
        cd.startVillagers = 0;
    });
    // the Fort only lists each people's own uniques (that filter already exists); drop every medieval unique from the build list
    BUILDING_DEFS.castle.trains = BUILDING_DEFS.castle.trains.filter(k => UNIT_DEFS[k] && UNIT_DEFS[k].__unique66);
    try { BUILDING_DEFS.castle.name = 'Fort'; } catch (e) { }

    // ---- 7. buildings
    const B = BUILDING_DEFS, setB = (k, o) => { if (B[k]) Object.assign(B[k], o); };
    setB('barracks', { name: 'Barracks', trains: ['militia', 'spearman'] });
    setB('archery_range', { name: 'Rifle Range', icon: '🎯', trains: ['archer', 'hand_cannoneer'], ageReq: 2 });
    setB('stable', { name: 'Cavalry Stable', trains: ['scout', 'camel_rider', 'knight'], ageReq: 1 });
    setB('siege_workshop', { name: 'Artillery Foundry', icon: '💥', trains: ['scorpion', 'mangonel', 'trebuchet', 'bombard_cannon'], ageReq: 2 });
    setB('castle', { name: 'Fort', icon: '🏯', cost: { wood: 200, iron: 360, gold: 100 }, ageReq: 3 });
    setB('university', { name: 'Academy' }); setB('blacksmith', { name: 'Armory' }); setB('monastery', { name: 'Church' }); setB('watch_tower', { name: 'Blockhouse' });
    setB('farm', { name: 'Plantation' }); setB('tavern', { name: 'Saloon' }); setB('market', { name: 'Market' }); setB('lumber_camp', { name: 'Lumber Camp' }); setB('town_center', { name: 'Town Center' });
    try { B.town_center.trains = ['villager']; } catch (e) { }
    // bots keep their personality tables but never ask for the medieval-only units
    const UN66 = {};
    CARR.forEach(c => { UN66[c] = {}; NAT[c].un.forEach(u => { UN66[c][u.id] = [u.slot, u.name]; }); });
    V.UN = UN66;

    // ---- 8. cosmetics on common upgrades
    const REN = { man_at_arms: 'Veteran Musketeers', long_swordsman: 'Guard Musketeers', two_handed_swordsman: 'Elite Line Infantry', champion: 'Imperial Guard', pikeman: 'Fixed Bayonets', halberdier: 'Square Formation',
        forging: 'Drill Manual (+2 Melee)', fletching: 'Rifled Barrels (+2 Ranged)', armor: 'Padded Coats (+2 Armor)', light_cavalry: 'Veteran Hussars', hussar: 'Guard Hussars', cavalier: 'Heavy Cuirass', paladin_upgrade: 'Imperial Cuirassiers' };
    Object.keys(REN).forEach(k => { const t = RESEARCH_DEFS[k]; if (t) { const old = t.name; try { setProp(t, 'name', REN[k]); } catch (e) { } } });
    document.title = 'Empires at War: Victorian';
    setInterval(() => { try { document.querySelectorAll('h1,h2,div,span').forEach(e => { if (e.children.length === 0 && /^\s*MEDIEVAL\s*$/.test(e.textContent)) e.textContent = 'VICTORIAN'; }); } catch (e) { } }, 1500);
    console.log('[0.6.0] Victorian mode on: ' + CARR.length + ' peoples, no stone');
})();
