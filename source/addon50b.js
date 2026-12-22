// ======================================================================
// GLORY OF WAR: MEDIEVAL — Beta 0.1.0  (part B)
//   caravans · trade routes and Trade Posts · native villages with their own hired warriors
// ======================================================================
(function () {
    'use strict';
    const A = window.G50;
    const TS = TILE_SIZE;
    const rnd = (a, b) => a + Math.random() * (b - a);
    window.SITES50 = []; window.TRADE50 = null; window.SEED50 = 1;

    // ------------------------------------------------------------------ 1. NATIVE PEOPLES
    // role -> base stats of the warriors they hire out
    const ROLE = {
        spear: { hp: 82, atk: 11, armor: 1, range: 30, speed: 112, sight: 250, bonusVs: [{ vs: 'cavalry', add: 5 }], cost: { food: 50, gold: 30 }, icon: '🔱' },
        club: { hp: 92, atk: 13, armor: 1, range: 28, speed: 118, sight: 250, cost: { food: 55, gold: 30 }, icon: '🪓' },
        heavy: { hp: 125, atk: 15, armor: 3, range: 28, speed: 100, sight: 250, cost: { food: 70, gold: 45 }, icon: '🛡️' },
        archer: { hp: 56, atk: 9, armor: 0, range: 175, speed: 112, sight: 290, isRanged: true, cost: { wood: 40, gold: 30 }, icon: '🏹' },
        skirm: { hp: 60, atk: 10, armor: 0, range: 140, speed: 122, sight: 270, isRanged: true, cost: { food: 40, wood: 30 }, icon: '🪃' }
    };
    // id: [display name, region, resource it trickles, culture, skin, hut style, unit A, unit B]   unit = [name, role, look]
    const TRIBES = {
        sami: ['Sámi', 'eu', 'food', 'north', '#e0b890', 'turf', ['Sámi Hunter', 'archer', { body: '#6a4a3a', cloth: 'fur', helm: 'fur', wpn: 'longbow' }], ['Sámi Spearman', 'spear', { body: '#7a5a42', cloth: 'fur', helm: 'fur', wpn: 'spear', shield: 'round' }]],
        prussians: ['Old Prussians', 'eu', 'wood', 'north', '#e8c4a0', 'turf', ['Prussian Spearman', 'spear', { body: '#8a7a5a', cloth: 'half', helm: 'nasal', wpn: 'spear', shield: 'round' }], ['Prussian Axeman', 'club', { body: '#7a6a4a', cloth: 'half', helm: 'cap', wpn: 'axe', shield: 'round' }]],
        basques: ['Basques', 'eu', 'gold', 'iberia', '#e3b88e', 'turf', ['Basque Javelineer', 'skirm', { body: '#9a4a3a', cloth: 'half', helm: 'cap', wpn: 'javelin' }], ['Basque Whaler', 'club', { body: '#3a4a6a', cloth: 'half', helm: 'cap', wpn: 'axe', shield: 'buckler' }]],
        nubians: ['Nubians', 'af', 'gold', 'africa', '#6a4128', 'round', ['Nubian Archer', 'archer', { body: '#c8a060', cloth: 'loin', helm: 'band', wpn: 'recurve' }], ['Nubian Spearman', 'spear', { body: '#b88a50', cloth: 'loin', helm: 'band', wpn: 'spear', shield: 'almond' }]],
        kongo: ['Kongo', 'af', 'food', 'africa', '#4a2c1a', 'round', ['Kongo Warrior', 'club', { body: '#a06a3a', cloth: 'loin', helm: 'feather', wpn: 'club', shield: 'oval' }], ['Kongo Javelineer', 'skirm', { body: '#8a5a30', cloth: 'loin', helm: 'band', wpn: 'javelin', shield: 'oval' }]],
        zanj: ['Swahili Coast', 'af', 'gold', 'africa', '#5a3722', 'round', ['Swahili Swordsman', 'heavy', { body: '#e8e0c8', cloth: 'robe', helm: 'turban', wpn: 'sword', shield: 'buckler' }], ['Zanj Archer', 'archer', { body: '#d8d0b0', cloth: 'robe', helm: 'turban', wpn: 'recurve' }]],
        ainu: ['Ainu', 'as', 'food', 'han', '#e0b88c', 'turf', ['Ainu Archer', 'archer', { body: '#5a4a6a', cloth: 'fur', helm: 'band', wpn: 'longbow' }], ['Ainu Spearman', 'spear', { body: '#6a4a3a', cloth: 'fur', helm: 'band', wpn: 'spear' }]],
        tibetans: ['Tibetans', 'as', 'stone', 'han', '#c9976b', 'yurt', ['Tibetan Warrior-Monk', 'heavy', { body: '#9a2a2a', cloth: 'robe', helm: 'cone', wpn: 'mace' }], ['Tibetan Archer', 'archer', { body: '#7a4a2a', cloth: 'robe', helm: 'fur', wpn: 'recurve' }]],
        gonds: ['Gonds', 'as', 'wood', 'indic', '#8a5a38', 'round', ['Gond Archer', 'archer', { body: '#6a8a4a', cloth: 'loin', helm: 'band', wpn: 'recurve' }], ['Gond Spearman', 'spear', { body: '#8a6a3a', cloth: 'loin', helm: 'headwrap', wpn: 'spear', shield: 'dhal' }]],
        bedouin: ['Bedouin', 'as', 'gold', 'turkic', '#b8825a', 'yurt', ['Bedouin Swordsman', 'heavy', { body: '#d8c8a0', cloth: 'robe', helm: 'turban', wpn: 'sword', shield: 'buckler' }], ['Bedouin Javelineer', 'skirm', { body: '#c8b080', cloth: 'robe', helm: 'turban', wpn: 'javelin' }]],
        chachapoya: ['Chachapoya', 'sa', 'stone', 'american', '#a8744a', 'maloca', ['Chachapoya Slinger', 'skirm', { body: '#9a4a2a', cloth: 'loin', helm: 'feather', wpn: 'javelin' }], ['Cloud Warrior', 'club', { body: '#8a3a2a', cloth: 'loin', helm: 'feather', wpn: 'club', shield: 'round' }]],
        guarani: ['Guaraní', 'sa', 'food', 'american', '#a8734a', 'maloca', ['Guaraní Archer', 'archer', { body: '#4a8a4a', cloth: 'loin', helm: 'feather', wpn: 'longbow' }], ['Guaraní Clubman', 'club', { body: '#8a5a30', cloth: 'loin', helm: 'feather', wpn: 'club' }]],
        shuar: ['Shuar', 'sa', 'wood', 'american', '#a06c46', 'maloca', ['Shuar Blowgunner', 'skirm', { body: '#5a7a3a', cloth: 'loin', helm: 'wild', wpn: 'javelin' }], ['Shuar Warrior', 'spear', { body: '#7a4a2a', cloth: 'loin', helm: 'wild', wpn: 'spear' }]],
        haudenosaunee: ['Haudenosaunee', 'na', 'wood', 'american', '#a8744a', 'longhouse', ['Iroquois Warrior', 'club', { body: '#6a4a2a', cloth: 'loin', helm: 'feather', wpn: 'club', shield: 'round' }], ['Iroquois Archer', 'archer', { body: '#5a4a2a', cloth: 'loin', helm: 'feather', wpn: 'longbow' }]],
        mississippian: ['Mississippians', 'na', 'stone', 'american', '#a06c46', 'longhouse', ['Mississippian Spearman', 'spear', { body: '#8a6a3a', cloth: 'half', helm: 'feather', wpn: 'spear', shield: 'round' }], ['Mississippian Archer', 'archer', { body: '#7a5a2a', cloth: 'half', helm: 'band', wpn: 'longbow' }]],
        puebloan: ['Pueblo Peoples', 'na', 'food', 'american', '#a06a44', 'pueblo', ['Puebloan Slinger', 'skirm', { body: '#c08a50', cloth: 'half', helm: 'band', wpn: 'javelin' }], ['Puebloan Warrior', 'club', { body: '#b07a40', cloth: 'half', helm: 'band', wpn: 'club', shield: 'round' }]],
        haida: ['Haida', 'na', 'wood', 'american', '#a8764c', 'longhouse', ['Haida Warrior', 'heavy', { body: '#4a3a2a', cloth: 'cloak', helm: 'wild', wpn: 'axe', shield: 'round' }], ['Haida Spearman', 'spear', { body: '#5a4a3a', cloth: 'cloak', helm: 'wild', wpn: 'spear' }]],
        inuit: ['Inuit', 'na', 'food', 'north', '#c8946a', 'turf', ['Inuit Harpooner', 'skirm', { body: '#6a5a4a', cloth: 'fur', helm: 'fur', wpn: 'javelin' }], ['Inuit Hunter', 'spear', { body: '#7a6a5a', cloth: 'fur', helm: 'fur', wpn: 'spear' }]]
    };
    const REGIONS = { eu: [], af: [], as: [], sa: [], na: [] };
    Object.keys(TRIBES).forEach(id => {
        const [nm, reg, res, cul, skin, hut, a, b] = TRIBES[id];
        REGIONS[reg].push(id);
        const pseudo = 'nat_' + id; SKIN9[pseudo] = skin; A.CUL[pseudo] = cul; try { HAIR24[pseudo] = '#1c130c'; } catch (e) { }
        [['a', a], ['b', b]].forEach(([sfx, spec]) => {
            const key = 'nat_' + id + '_' + sfx, R = ROLE[spec[1]];
            UNIT_DEFS[key] = Object.assign({ name: spec[0], trainTime: 10, lookCiv: pseudo, isNative: id }, R, { cost: Object.assign({}, R.cost) });
            SOLDIER[key] = Object.assign({ shield: null }, spec[2]);
            try { if (window.__hook28) window.__hook28(UNIT_DEFS[key], 'unit', key); } catch (e) { }
        });
    });
    A.TRIBES = TRIBES;
    const nativeUnits = id => ['nat_' + id + '_a', 'nat_' + id + '_b'];
    A.nativeCost = type => { const c = UNIT_DEFS[type].cost, o = {}; Object.keys(c).forEach(k => { o[k] = Math.round(c[k] * 1.25 / 5) * 5; }); return o; };

    // ------------------------------------------------------------------ 2. DEFINITIONS
    BUILDING_DEFS.trade_post = { name: 'Trade Post', icon: '🏕️', cost: { wood: 100, gold: 30 }, buildTime: 14, hp: 650, size: 58, sight: 280, popBonus: 0, ageReq: 1 };
    try { BH.trade_post = 22; } catch (e) { }
    UNIT_DEFS.caravan = { name: 'Donkey Caravan', icon: '🫏', cost: { wood: 80, gold: 60 }, trainTime: 14, ageReq: 2, hp: 110, atk: 0, armor: 0, range: 20, speed: 84, sight: 230, radius: 12, isTrader: true, civilian24: true };
    Object.defineProperty(UNIT_DEFS.caravan, 'name', { enumerable: true, configurable: true, get() { let a = 2; try { a = factions.player.age; } catch (e) { } return a >= 4 ? 'Merchant Wagon Train' : a >= 3 ? 'Ox-Cart Caravan' : 'Donkey Caravan'; }, set(v) { } });
    BUILDING_DEFS.market.trains = ['caravan'];
    try { if (window.__hook28) window.__hook28(UNIT_DEFS.caravan, 'unit', 'caravan'); } catch (e) { }

    // ------------------------------------------------------------------ 3. SITES (map generation, host side)
    const regionOf = () => { const T = (window.MAP29 && MAP29.TYPES[skirmishConfig.mapType]) || {}; return T.reg || 'eu'; };
    const goodTile = (x, y) => { const c = Math.floor(x / TS), r = Math.floor(y / TS); if (c < 2 || r < 2 || c >= MAP_COLS - 2 || r >= MAP_ROWS - 2) return false; const t = mapGrid[r] && mapGrid[r][c]; return t === TERRAIN.GRASS || t === TERRAIN.DIRT || t === TERRAIN.SAND; };
    function spotNear(x0, y0, rad, avoid, minTC, minSite) {
        const tcs = buildings.filter(b => b.type === 'town_center');
        for (let ring = 0; ring <= rad; ring += 28) {
            const n = ring === 0 ? 1 : Math.max(8, Math.round(ring / 14));
            for (let k = 0; k < n; k++) {
                const a = (k / n) * 6.283 + ring, x = x0 + Math.cos(a) * ring, y = y0 + Math.sin(a) * ring;
                if (!goodTile(x, y) || !goodTile(x + 55, y) || !goodTile(x - 55, y) || !goodTile(x, y + 55) || !goodTile(x, y - 55)) continue;
                if (!isValidBuildLocation(x, y, 150)) continue;
                if (tcs.some(t => Math.hypot(t.x - x, t.y - y) < minTC)) continue;
                if (SITES50.some(s => Math.hypot(s.x - x, s.y - y) < minSite)) continue;
                if (resourcesList.some(r => Math.abs(r.x - x) < 80 && Math.abs(r.y - y) < 80)) continue;
                return { x: Math.round(x), y: Math.round(y) };
            }
        }
        return null;
    }
    function genSites() {
        SITES50 = window.SITES50 = []; window.TRADE50 = null; window.SEED50 = (Math.random() * 4294967295) >>> 0;
        if (window.__camp50) return;   // campaign missions keep their own hand-made maps
        let mode = skirmishConfig.trade50 || 'random';
        if (mode === 'random') { const r = Math.random(); mode = r < 0.4 ? 'both' : r < 0.7 ? 'route' : 'native'; }
        if (mode === 'none') return;
        const tcs = buildings.filter(b => b.type === 'town_center'); if (tcs.length < 2) return;
        const W = MAP_WIDTH, H = MAP_HEIGHT;
        let id = 1;
        if (mode === 'both' || mode === 'route') {
            const cx = tcs.reduce((s, t) => s + t.x, 0) / tcs.length, cy = tcs.reduce((s, t) => s + t.y, 0) / tcs.length;
            let vx = tcs[1].x - tcs[0].x, vy = tcs[1].y - tcs[0].y; const vl = Math.hypot(vx, vy) || 1; vx /= vl; vy /= vl;
            const nx = -vy, ny = vx, L = Math.min(W, H) * 0.44;
            const clampP = (x, y) => [Math.max(TS * 3, Math.min(W - TS * 3, x)), Math.max(TS * 3, Math.min(H - TS * 3, y))];
            const A0 = clampP(cx - nx * L, cy - ny * L), B0 = clampP(cx + nx * L, cy + ny * L);
            const N = Math.max(4, Math.min(6, Math.round(Math.min(W, H) / TS / 16))), sites = [], wob = rnd(0.12, 0.2) * L;
            for (let k = 0; k < N; k++) {
                const t = (k + 1) / (N + 1), px = A0[0] + (B0[0] - A0[0]) * t + vx * Math.sin(t * 6.283 + 0.7) * wob, py = A0[1] + (B0[1] - A0[1]) * t + vy * Math.sin(t * 6.283 + 0.7) * wob;
                const sp = spotNear(px, py, 220, null, TS * 10, TS * 9);
                if (sp) { const s = { id: id++, kind: 'route', x: sp.x, y: sp.y, t }; SITES50.push(s); sites.push(s); }
            }
            if (sites.length >= 3) window.TRADE50 = { pts: [A0].concat(sites.map(s => [s.x, s.y]), [B0]), n: sites.length };
            else { SITES50 = window.SITES50 = SITES50.filter(s => s.kind !== 'route'); }
        }
        if (mode === 'both' || mode === 'native') {
            const sz = skirmishConfig.mapSize || 'small', count = { small: 2, medium: 3, large: 4, extreme: 6 }[sz] || 2;
            const pool = REGIONS[regionOf()].slice(); const others = Object.keys(TRIBES).filter(t => !pool.includes(t));
            const tribes = []; while (tribes.length < count) { if (!pool.length) pool.push(...Object.keys(TRIBES).filter(t => !tribes.includes(t))); const i = Math.floor(Math.random() * pool.length); tribes.push(pool.splice(i, 1)[0]); }
            if (count >= 3 && Math.random() < 0.3) tribes[tribes.length - 1] = others[Math.floor(Math.random() * others.length)];
            tribes.forEach(tr => {
                for (let tries = 0; tries < 40; tries++) {
                    const sp = spotNear(rnd(TS * 8, W - TS * 8), rnd(TS * 8, H - TS * 8), 60, null, TS * 12, TS * 10);
                    if (sp) { SITES50.push({ id: id++, kind: 'native', x: sp.x, y: sp.y, tribe: tr }); break; }
                }
            });
        }
    }
    const _ssb = startSkirmishBattle;
    startSkirmishBattle = function () { window.__camp50 = /startMission/.test(String(new Error().stack || '')); return _ssb.apply(this, arguments); };
    const _ig = initGame;
    initGame = function () { _ig(); try { genSites(); } catch (e) { console.warn('sites50', e); } };

    // ------------------------------------------------------------------ 4. PLACEMENT: trade posts only go on a free site
    const postOn = s => buildings.find(b => b.type === 'trade_post' && b.siteId === s.id && b.hp > 0);
    const freeSite = (x, y, r) => { let best = null, bd = r; for (const s of SITES50) { const d = Math.hypot(s.x - x, s.y - y); if (d < bd && !postOn(s)) { bd = d; best = s; } } return best; };
    A.postOn = postOn;
    const _ivbl = isValidBuildLocation;
    isValidBuildLocation = function (wx, wy, size) {
        if (typeof buildPlacementType !== 'undefined' && buildPlacementType === 'trade_post' && size === BUILDING_DEFS.trade_post.size) { const s = freeSite(wx, wy, 120); return !!s && isVisibleAt(s.x, s.y); }
        return _ivbl(wx, wy, size);
    };
    const _cb = createBuilding;
    createBuilding = function (type, owner, x, y, built) {
        if (type === 'trade_post') { const s = freeSite(x, y, 140); if (s) { x = s.x; y = s.y; const b = _cb(type, owner, x, y, built); b.siteId = s.id; return b; } }
        return _cb(type, owner, x, y, built);
    };
    const _sbp = startBuildPlacement;
    startBuildPlacement = function (type) {
        if (type === 'trade_post' && !SITES50.length) { showToast('This map has no trade route or native village.', 'amber'); return; }
        if (type === 'trade_post') showToast('Place it on a trade-route stop (dirt road) or beside a native village.', 'amber');
        _sbp(type);
    };

    // ------------------------------------------------------------------ 5. THE TRADE ENGINE (host)
    const siteById = id => SITES50.find(s => s.id === id);
    A.routeCount = owner => buildings.filter(b => b.type === 'trade_post' && b.built && b.owner === owner && (siteById(b.siteId) || {}).kind === 'route').length;
    const PAY = { 2: 1, 3: 1.25, 4: 1.5 };
    function pay(u, from, to) {
        const fac = factions[u.owner]; if (!fac) return;
        const d = Math.hypot(from.x - to.x, from.y - to.y) / TS, gold = Math.max(1, Math.round(TS / (2.77 * 85) * Math.pow(d, 1.3) * (PAY[fac.age] || 1) * (fac.tradeMult51 || 1)));
        fac.resources.gold += gold; fac.tradeGold51 = (fac.tradeGold51 || 0) + gold;
        if (to.owner !== u.owner && factions[to.owner]) factions[to.owner].resources.gold += Math.round(gold * 0.5);
        spawnFloatingText(u.x, u.y - 26, `+${gold} 🪙`, '#facc15');
        if (u.owner === 'player') { try { SoundEngine.playSFX('ui'); } catch (e) { } }
    }
    const markets = u => buildings.filter(b => b.type === 'market' && b.built && b.hp > 0 && isAllied(b.owner, u.owner));
    A.marketsFor = markets;
    function assign(u) {
        const ms = markets(u); if (ms.length < 2) return false;
        let home = ms.reduce((a, b) => Math.hypot(a.x - u.x, a.y - u.y) <= Math.hypot(b.x - u.x, b.y - u.y) ? a : b);
        const far = ms.filter(b => b !== home && Math.hypot(b.x - home.x, b.y - home.y) > TS * 6).sort((a, b) => Math.hypot(b.x - home.x, b.y - home.y) - Math.hypot(a.x - home.x, a.y - home.y));
        if (!far.length) return false;
        u.home50 = home.id; u.dest50 = far[0].id; return true;
    }
    window.cycleCaravan50 = function (u) {
        if (!u || u.type !== 'caravan') return;
        const ms = markets(u), cur = ms.findIndex(b => b.id === u.dest50); if (ms.length < 2) return;
        let i = cur; for (let k = 0; k < ms.length; k++) { i = (i + 1) % ms.length; if (ms[i].id !== u.home50 && ms[i].id !== u.dest50) break; }
        if (ms[i] && ms[i].id !== u.home50) { u.dest50 = ms[i].id; u.state = 'idle'; u.targetPos = null; }
    };
    (window.REMOTE50 = window.REMOTE50 || []).push('cycleCaravan50', 'hireNative50');
    let acc = 0, incAcc = 0, pop = 0;
    function tradeTick(dt) {
        acc += dt; incAcc += dt;
        if (acc >= 0.35) {
            acc = 0;
            for (const u of units) {
                if (u.type !== 'caravan' || u.hp <= 0) continue;
                let home = buildings.find(b => b.id === u.home50 && b.hp > 0), dest = buildings.find(b => b.id === u.dest50 && b.hp > 0);
                if (!home || !dest || !isAllied(home.owner, u.owner) || !isAllied(dest.owner, u.owner)) { if (!assign(u)) { if (u.state === 'moving') { u.state = 'idle'; u.targetPos = null; } continue; } home = buildings.find(b => b.id === u.home50); dest = buildings.find(b => b.id === u.dest50); }
                const near = Math.hypot(dest.x - u.x, dest.y - u.y) < dest.size / 2 + 34;
                if (near) { pay(u, home, dest); u.home50 = dest.id; u.dest50 = home.id; u.state = 'moving'; u.targetPos = { x: home.x, y: home.y }; }
                else if (u.state === 'idle' || !u.targetPos) { u.state = 'moving'; u.targetPos = { x: dest.x, y: dest.y }; }
            }
        }
        if (incAcc >= 1) {
            const s = incAcc; incAcc = 0; pop += s;
            const cnt = {}, nat = [];
            for (const b of buildings) {
                if (b.type !== 'trade_post' || !b.built || b.hp <= 0) continue; const st = siteById(b.siteId); if (!st || !factions[b.owner]) continue;
                if (st.kind === 'route') cnt[b.owner] = (cnt[b.owner] || 0) + 1; else nat.push([b, st]);
            }
            Object.keys(cnt).forEach(o => { const n = cnt[o]; { const g = 0.22 * Math.pow(n, 1.3) * s * (factions[o].tradeMult51 || 1); factions[o].resources.gold += g; factions[o].tradeGold51 = (factions[o].tradeGold51 || 0) + g; } });
            nat.forEach(([b, st]) => { const T = TRIBES[st.tribe]; if (T) factions[b.owner].resources[T[2]] += 0.35 * s; });
            if (pop >= 10) { pop = 0; for (const b of buildings) { if (b.type !== 'trade_post' || !b.built || b.owner !== 'player') continue; const st = siteById(b.siteId); if (!st) continue; if (st.kind === 'route') spawnFloatingText(b.x, b.y - 34, `+${Math.round(2.2 * Math.pow(cnt.player || 1, 0.3) * 10) / 10} 🪙/s`, '#facc15'); else { const T = TRIBES[st.tribe]; if (T) spawnFloatingText(b.x, b.y - 34, `+3.5 ${({ food: '🍖', wood: '🪵', gold: '🪙', stone: '🪨' })[T[2]]}`, '#fde68a'); } } }
        }
    }
    const _us = updateSimulation;
    updateSimulation = function (dt) { _us(dt); if (!paused22 && gameStarted && !gameOver) { try { tradeTick(dt); } catch (e) { console.warn('trade50', e); } } };

    window.hireNative50 = function (bld, type) {
        if (!bld || bld.type !== 'trade_post' || !bld.built) return;
        const st = siteById(bld.siteId); if (!st || st.kind !== 'native' || bld.queue.length >= 10) return;
        const fac = factions[bld.owner]; if (!fac) return;
        if (type === 'settlers') {
            const c = { gold: 100 }; if (!canAfford(bld.owner, c)) { if (bld.owner === 'player') showToast('Hiring two settlers costs 100 gold.', 'red'); return; }
            spendResources(bld.owner, c); bld.queue.push({ kind: 'unit', type: 'villager', time: 8, merc: 1 }); bld.queue.push({ kind: 'unit', type: 'villager', time: 8, merc: 1 }); return;
        }
        if (!nativeUnits(st.tribe).includes(type)) return;
        const c = A.nativeCost(type); if (!canAfford(bld.owner, c)) { if (bld.owner === 'player') showToast(`You can't afford ${UNIT_DEFS[type].name}s yet.`, 'red'); return; }
        spendResources(bld.owner, c); bld.queue.push({ kind: 'unit', type, time: Math.max(5, Math.round(UNIT_DEFS[type].trainTime * 0.7)), merc: 1 });
        if (bld.owner === 'player') { try { SoundEngine.playSFX('ui'); } catch (e) { } }
    };

    // ------------------------------------------------------------------ 6. COMMAND PANEL
    const _rcp = refreshCommandPanel;
    refreshCommandPanel = function () {
        _rcp();
        try {
            const first = selectedEntities[0]; if (!first || first.owner !== 'player') return;
            const grid = document.getElementById('command-grid'), title = document.getElementById('command-title'), hc = document.getElementById('hover-cost');
            if (first.entityType === 'unit' && first.type === 'caravan') {
                const dst = buildings.find(b => b.id === first.dest50);
                title.textContent = 'TRADE CARAVAN';
                grid.appendChild(createCommandButton('🧭', dst ? 'Heading to' : 'No route', dst ? `${(factions[dst.owner] || {}).name || 'a'} Market` : 'need 2 markets', true, () => { }));
                grid.appendChild(createCommandButton('🔄', 'Next market', 'change route', false, () => selectedEntities.forEach(u => u.type === 'caravan' && cycleCaravan50(u)), () => { hc.textContent = 'Send the caravan to a different Market (yours or an ally\'s). Farther markets pay more.'; }));
            }
            if (first.entityType === 'building' && first.type === 'market' && first.built) {
                const n = markets(first).length; hc.textContent = n < 2 ? 'Caravans need two Markets at least 6 tiles apart — yours or an ally\'s.' : '';
            }
            if (first.entityType === 'building' && first.type === 'trade_post' && first.built && selectedEntities.length === 1) {
                const st = siteById(first.siteId);
                if (!st) { title.textContent = 'TRADE POST'; return; }
                if (st.kind === 'route') {
                    const n = A.routeCount('player'), total = (TRADE50 && TRADE50.n) || 0;
                    title.textContent = 'TRADE POST — TRADE ROUTE';
                    grid.appendChild(createCommandButton('🛤️', `${n} of ${total} stops`, `+${(0.22 * Math.pow(n, 1.3)).toFixed(1)} 🪙/s`, true, () => { }));
                    hc.textContent = 'Every stop you hold on the trade route pays gold — and more per stop the more you hold.';
                } else {
                    const T = TRIBES[st.tribe]; title.textContent = `TRADE POST — ${T[0].toUpperCase()}`;
                    grid.appendChild(createCommandButton('🤝', 'Allied', `+0.35 ${({ food: '🍖', wood: '🪵', gold: '🪙', stone: '🪨' })[T[2]]}/s`, true, () => { }));
                    nativeUnits(st.tribe).forEach(u => { const d = UNIT_DEFS[u], c = A.nativeCost(u); grid.appendChild(createCommandButton(d.icon, d.name, formatCostText(c), false, () => hireNative50(first, u), () => { hc.innerHTML = `Hire ${d.name}: ${formatCostText(c)} · HP ${d.hp} · Attack ${d.atk} · Armor ${d.armor}`; })); });
                    grid.appendChild(createCommandButton('🧑‍🌾', 'Settlers ×2', '100 🪙', false, () => hireNative50(first, 'settlers'), () => { hc.textContent = 'Two villagers join you from the village.'; }));
                }
            }
        } catch (e) { console.warn('post ui', e); }
    };

    // ------------------------------------------------------------------ 7. ART
    const OUT = () => (typeof OUT9 !== 'undefined' ? OUT9 : '#1c1410');
    function wheel(x, y, r, ph) { ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.strokeStyle = OUT(); ctx.lineWidth = 1; ctx.stroke(); ctx.strokeStyle = '#2a1a0e'; ctx.lineWidth = 1; for (let k = 0; k < 4; k++) { const a = ph + k * 0.7854; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); ctx.lineTo(x - Math.cos(a) * r, y - Math.sin(a) * r); ctx.stroke(); } ctx.fillStyle = '#c9a56b'; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 7); ctx.fill(); }
    function beast(kind, x, y, ph, mv, col) {
        const body = kind === 'ox' ? '#6b4a2e' : kind === 'horse' ? '#7a5030' : '#8a7d6e', sw = mv ? Math.sin(ph) : 0, L = kind === 'donkey' ? 0.85 : 1;
        ctx.save(); ctx.translate(x, y); ctx.scale(L, L);
        ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        [[-8, 1], [-5, -1], [6, -1], [9, 1]].forEach(([lx, s]) => { ctx.beginPath(); ctx.moveTo(lx, -8); ctx.lineTo(lx + sw * 4 * s, 0); ctx.stroke(); });
        ctx.fillStyle = body; ctx.beginPath(); ctx.ellipse(0, -10, 13, 6.2, 0, 0, 7); ctx.fill(); ctx.strokeStyle = OUT(); ctx.lineWidth = 1; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(13, -15, 5.2, 3.6, -0.5, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = kind === 'ox' ? '#e8e0c8' : body; if (kind === 'ox') { ctx.beginPath(); ctx.moveTo(14, -19); ctx.lineTo(17, -24); ctx.lineTo(15.5, -18); ctx.fill(); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(11, -18); ctx.lineTo(10, -25); ctx.lineTo(13.5, -18.5); ctx.fill(); ctx.stroke(); }
        ctx.strokeStyle = '#2a1c12'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-12, -12); ctx.quadraticCurveTo(-17, -9 + sw * 2, -15, -4); ctx.stroke();
        ctx.fillStyle = col; ctx.fillRect(-7, -17, 13, 4.5); ctx.strokeStyle = OUT(); ctx.lineWidth = 0.8; ctx.strokeRect(-7, -17, 13, 4.5);
        ctx.restore();
    }
    A.paintCaravan = function (u, fac, col, ph, moving, t, age) {
        age = age || (fac && fac.age) || 2;
        const sw = moving ? ph * 1.6 : 0;
        ctx.save(); ctx.lineJoin = 'round';
        if (age <= 2) { beast('donkey', 3, 4, sw, moving, col); ctx.fillStyle = '#c9a56b'; ctx.fillRect(-9, -22, 7, 8); ctx.strokeStyle = OUT(); ctx.lineWidth = .9; ctx.strokeRect(-9, -22, 7, 8); ctx.fillRect(-1, -21, 7, 8); ctx.strokeRect(-1, -21, 7, 8); }
        else if (age === 3) {
            ctx.fillStyle = '#7a5a34'; ctx.fillRect(-30, -17, 24, 6); ctx.strokeStyle = OUT(); ctx.lineWidth = 1; ctx.strokeRect(-30, -17, 24, 6);
            ctx.fillStyle = '#b8863a'; ctx.fillRect(-28, -27, 9, 10); ctx.strokeRect(-28, -27, 9, 10); ctx.fillStyle = '#8a5a2a'; ctx.beginPath(); ctx.ellipse(-12, -22, 5, 6, 0, 0, 7); ctx.fill(); ctx.stroke();
            ctx.fillStyle = col; ctx.fillRect(-30, -19, 24, 2.6);
            ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(8, -12); ctx.stroke();
            wheel(-18, -9, 7, moving ? t * 6 : 0); beast('ox', 14, 4, sw, moving, col);
        } else {
            ctx.fillStyle = '#6a4a2a'; ctx.fillRect(-36, -17, 30, 6); ctx.strokeStyle = OUT(); ctx.lineWidth = 1; ctx.strokeRect(-36, -17, 30, 6);
            ctx.fillStyle = '#efe6cf'; ctx.beginPath(); ctx.moveTo(-35, -17); ctx.quadraticCurveTo(-36, -38, -21, -38); ctx.quadraticCurveTo(-6, -38, -7, -17); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = col; ctx.fillRect(-35, -22, 28, 3); ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = .8; [-28, -21, -14].forEach(x => { ctx.beginPath(); ctx.moveTo(x, -17); ctx.quadraticCurveTo(x - 1, -33, x + 1, -37); ctx.stroke(); });
            ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, -14); ctx.lineTo(10, -12); ctx.stroke();
            wheel(-29, -9, 7.5, moving ? t * 7 : 0); wheel(-14, -9, 7.5, moving ? t * 7 : 0); beast('horse', 18, 4, sw, moving, col);
        }
        ctx.restore();
    };
    const _foot = drawFoot9;
    drawFoot9 = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) { if (u.type === 'caravan') { A.paintCaravan(u, fac, col, ph, moving, t); return; } return _foot.apply(this, arguments); };

    // ---- the trade post: a small stall with a striped awning, crates and a banner
    A.paintPost = function (b) {
        const fac = factions[b.owner] || factions.player, st = siteById(b.siteId), t = nowS(), h = b.size / 2;
        ctx.save(); ctx.translate(b.x, b.y); ctx.globalAlpha = b.built ? 1 : 0.55; ctx.lineJoin = 'round';
        ctx.fillStyle = 'rgba(0,0,0,.24)'; ctx.beginPath(); ctx.ellipse(0, h * 0.7, h * 1.1, h * 0.38, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#7a5a34'; ctx.fillRect(-h * 0.95, h * 0.1, h * 1.9, h * 0.55); ctx.strokeStyle = OUT(); ctx.lineWidth = 1.2; ctx.strokeRect(-h * 0.95, h * 0.1, h * 1.9, h * 0.55);
        ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 2.4; [-0.8, 0.8].forEach(k => { ctx.beginPath(); ctx.moveTo(k * h, h * 0.1); ctx.lineTo(k * h, -h * 0.75); ctx.stroke(); });
        const n = 6, w = h * 2.2 / n; for (let k = 0; k < n; k++) { ctx.fillStyle = k % 2 ? '#f1ead6' : fac.color; ctx.beginPath(); ctx.moveTo(-h * 1.1 + k * w, -h * 0.55); ctx.lineTo(-h * 1.1 + (k + 1) * w, -h * 0.55); ctx.lineTo(-h * 1.0 + (k + 1) * w, -h * 0.05); ctx.lineTo(-h * 1.0 + k * w, -h * 0.05); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT(); ctx.lineWidth = .8; ctx.stroke(); }
        ctx.fillStyle = '#b8863a'; ctx.fillRect(-h * 0.7, h * 0.18, h * 0.5, h * 0.4); ctx.strokeRect(-h * 0.7, h * 0.18, h * 0.5, h * 0.4); ctx.fillStyle = '#8a5a2a'; ctx.beginPath(); ctx.ellipse(h * 0.35, h * 0.38, h * 0.2, h * 0.26, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(0, h * 0.34, 3.4, 0, 7); ctx.fill(); ctx.strokeStyle = '#78350f'; ctx.stroke();
        const wv = Math.sin(t * 3 + b.id) * 2; ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(h * 0.95, -h * 0.75); ctx.lineTo(h * 0.95, -h * 1.35); ctx.stroke(); poly9([[h * 0.95, -h * 1.35], [h * 0.95 + 13, -h * 1.28 + wv], [h * 0.95, -h * 1.1]], fac.color, OUT());
        ctx.restore();
    };

    // ---- native villages (a ring of huts around a cooking fire) and the trade-route road
    const HUT = {
        round(x, y, s, wall, roof) { ctx.fillStyle = wall; ctx.fillRect(x - 9 * s, y - 8 * s, 18 * s, 12 * s); ctx.strokeStyle = OUT(); ctx.lineWidth = 1; ctx.strokeRect(x - 9 * s, y - 8 * s, 18 * s, 12 * s); poly9([[x - 12 * s, y - 7 * s], [x, y - 22 * s], [x + 12 * s, y - 7 * s]], roof, OUT()); ctx.fillStyle = '#2a1a0e'; ctx.fillRect(x - 2.4 * s, y - 3 * s, 4.8 * s, 7 * s); },
        tipi(x, y, s, wall, roof) { poly9([[x - 11 * s, y + 4 * s], [x, y - 26 * s], [x + 11 * s, y + 4 * s]], wall, OUT()); ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x - 2, y - 26 * s); ctx.lineTo(x - 5, y - 32 * s); ctx.moveTo(x + 2, y - 26 * s); ctx.lineTo(x + 5, y - 32 * s); ctx.stroke(); poly9([[x - 3 * s, y + 4 * s], [x, y - 7 * s], [x + 3 * s, y + 4 * s]], '#2a1a0e', OUT()); },
        longhouse(x, y, s, wall, roof) { ctx.fillStyle = wall; ctx.fillRect(x - 17 * s, y - 8 * s, 34 * s, 12 * s); ctx.strokeStyle = OUT(); ctx.lineWidth = 1; ctx.strokeRect(x - 17 * s, y - 8 * s, 34 * s, 12 * s); ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(x - 19 * s, y - 7 * s); ctx.quadraticCurveTo(x, y - 24 * s, x + 19 * s, y - 7 * s); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2a1a0e'; ctx.fillRect(x - 3 * s, y - 3 * s, 6 * s, 7 * s); },
        turf(x, y, s, wall, roof) { ctx.fillStyle = '#6a8a3a'; ctx.beginPath(); ctx.ellipse(x, y - 2 * s, 15 * s, 11 * s, 0, Math.PI, 0); ctx.lineTo(x + 15 * s, y + 3 * s); ctx.lineTo(x - 15 * s, y + 3 * s); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT(); ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#3a2a1c'; ctx.fillRect(x - 3 * s, y - 4 * s, 6 * s, 7 * s); },
        yurt(x, y, s, wall, roof) { ctx.fillStyle = '#efe6cf'; ctx.fillRect(x - 12 * s, y - 9 * s, 24 * s, 12 * s); ctx.strokeStyle = OUT(); ctx.lineWidth = 1; ctx.strokeRect(x - 12 * s, y - 9 * s, 24 * s, 12 * s); poly9([[x - 13 * s, y - 8 * s], [x, y - 20 * s], [x + 13 * s, y - 8 * s]], roof, OUT()); ctx.fillStyle = '#7a2a1a'; ctx.fillRect(x - 2.5 * s, y - 4 * s, 5 * s, 7 * s); },
        maloca(x, y, s, wall, roof) { ctx.fillStyle = '#9a7a44'; ctx.fillRect(x - 13 * s, y - 6 * s, 26 * s, 9 * s); ctx.strokeStyle = OUT(); ctx.lineWidth = 1; ctx.strokeRect(x - 13 * s, y - 6 * s, 26 * s, 9 * s); ctx.fillStyle = '#6a8a3a'; ctx.beginPath(); ctx.moveTo(x - 16 * s, y - 5 * s); ctx.quadraticCurveTo(x, y - 26 * s, x + 16 * s, y - 5 * s); ctx.closePath(); ctx.fill(); ctx.stroke(); },
        pueblo(x, y, s, wall, roof) { ctx.fillStyle = '#c8905a'; ctx.fillRect(x - 13 * s, y - 6 * s, 26 * s, 10 * s); ctx.fillRect(x - 9 * s, y - 14 * s, 18 * s, 8 * s); ctx.strokeStyle = OUT(); ctx.lineWidth = 1; ctx.strokeRect(x - 13 * s, y - 6 * s, 26 * s, 10 * s); ctx.strokeRect(x - 9 * s, y - 14 * s, 18 * s, 8 * s); ctx.fillStyle = '#2a1a0e'; ctx.fillRect(x - 2 * s, y - 1 * s, 4 * s, 5 * s); ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + 6 * s, y - 14 * s); ctx.lineTo(x + 6 * s, y - 20 * s); ctx.stroke(); }
    };
    const WALL = { eu: '#a89a78', af: '#c8a060', as: '#b89a6a', sa: '#a8884a', na: '#b89a6a' };
    function drawVillage(s) {
        const T = TRIBES[s.tribe]; if (!T) return; if (A.paintVillage) { A.paintVillage(s, T, postOn(s)); return; } const t = nowS(), kind = T[5], reg = T[1], wall = WALL[reg] || '#b89a6a', roof = reg === 'af' ? '#c8a448' : reg === 'sa' ? '#6a8a3a' : '#8a6a3a';
        const post = postOn(s), owner = post && post.built ? factions[post.owner] : null;
        ctx.save(); ctx.translate(s.x, s.y); ctx.lineJoin = 'round';
        ctx.fillStyle = 'rgba(122,92,52,.35)'; ctx.beginPath(); ctx.ellipse(0, 6, 150, 84, 0, 0, 7); ctx.fill();
        const huts = []; for (let k = 0; k < 5; k++) { const a = -Math.PI * 0.95 + k * (Math.PI * 1.9 / 4) + (s.id % 3) * 0.2; huts.push([Math.cos(a) * 118, Math.sin(a) * 66 + 8]); }
        huts.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => HUT[kind](x, y, 1.7 + (i % 2) * 0.18, wall, roof));
        const fx = -46, fy = 38; ctx.fillStyle = '#4a4038'; for (let k = 0; k < 7; k++) { const a = k * 0.9; ctx.beginPath(); ctx.arc(fx + Math.cos(a) * 7, fy + Math.sin(a) * 3.6, 2.3, 0, 7); ctx.fill(); }
        const fl = 6 + Math.sin(t * 11 + s.id) * 1.6; ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.moveTo(fx - 4, fy); ctx.quadraticCurveTo(fx, fy - fl * 2, fx + 4, fy); ctx.fill(); ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.moveTo(fx - 2, fy); ctx.quadraticCurveTo(fx, fy - fl, fx + 2, fy); ctx.fill();
        for (let k = 0; k < 3; k++) { const p = (t * 0.4 + k / 3) % 1; ctx.fillStyle = `rgba(210,210,210,${0.35 * (1 - p)})`; ctx.beginPath(); ctx.arc(fx + Math.sin(p * 4 + k) * 3, fy - 14 - p * 28, 2 + p * 4, 0, 7); ctx.fill(); }
        // a standing post with the tribe's colours (turns to the owner's colour once allied)
        ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(58, 40); ctx.lineTo(58, -30); ctx.stroke(); poly9([[58, -30], [76, -24 + Math.sin(t * 3 + s.id) * 2], [58, -14]], owner ? owner.color : '#c9a56b', OUT());
        ctx.restore();
    }
    const _dcorp = drawCorpses;
    drawCorpses = function () { _dcorp(); try { for (const s of SITES50) if (s.kind === 'native' && isVisibleAt(s.x, s.y)) drawVillage(s); if (window.TRADE50 && A.cart) A.cart(); } catch (e) { console.warn('village50', e.message); } };
    // the road is sampled once; the stretches that cross open water are left out (it only crosses rivers at fords)
    let runs = null, runsFor = null;
    function buildRuns() {
        const P = window.TRADE50.pts; runs = []; runsFor = window.TRADE50;
        for (let i = 0; i < P.length - 1; i++) {
            const a = P[i], b = P[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = [-(b[1] - a[1]), b[0] - a[0]], L = Math.hypot(n[0], n[1]) || 1, w = (i % 2 ? 1 : -1) * 26, cx = m[0] + n[0] / L * w, cy = m[1] + n[1] / L * w;
            const steps = Math.max(6, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 18)); let cur = null;
            for (let k = 0; k <= steps; k++) { const t = k / steps, u = 1 - t, x = u * u * a[0] + 2 * u * t * cx + t * t * b[0], y = u * u * a[1] + 2 * u * t * cy + t * t * b[1], wet = isWaterAt(x, y); if (wet) { cur = null; continue; } if (!cur) { cur = { i, pts: [] }; runs.push(cur); } cur.pts.push([x, y]); }
        }
    }
    const _dtl = drawTerrainLayer;
    drawTerrainLayer = function () {
        _dtl.apply(this, arguments);
        try {
            const R = window.TRADE50; if (!R || !R.pts) return; if (runsFor !== R) buildRuns();
            ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            const vis = r => { const p = r.pts[0], q = r.pts[r.pts.length - 1], m = r.pts[r.pts.length >> 1]; return isVisibleAt(p[0], p[1]) || isVisibleAt(q[0], q[1]) || isVisibleAt(m[0], m[1]); };
            if (A.paintRoad) { ctx.restore(); A.paintRoad(runs, vis); return; }
            for (let pass = 0; pass < 2; pass++) {
                ctx.strokeStyle = pass ? 'rgba(196,164,108,.78)' : 'rgba(96,70,40,.5)'; ctx.lineWidth = pass ? 15 : 21;
                for (const r of runs) { if (r.pts.length < 2 || !vis(r)) continue; ctx.beginPath(); ctx.moveTo(r.pts[0][0], r.pts[0][1]); for (let k = 1; k < r.pts.length; k++) ctx.lineTo(r.pts[k][0], r.pts[k][1]); ctx.stroke(); }
            }
            ctx.restore();
        } catch (e) { console.warn('road50', e.message); }
    };
    // the minimap shows the stops and villages you have found
    const _rm = renderMinimap;
    renderMinimap = function () {
        _rm();
        try {
            const mw = miniCanvas.width, mh = miniCanvas.height;
            for (const s of SITES50) {
                if (!isVisibleAt(s.x, s.y)) continue; const x = s.x / MAP_WIDTH * mw, y = s.y / MAP_HEIGHT * mh, post = postOn(s), r = Math.max(3.2, mw / 70);
                miniCtx.fillStyle = post && factions[post.owner] ? factions[post.owner].color : (s.kind === 'route' ? '#e8c36a' : '#f0abfc'); miniCtx.strokeStyle = '#000'; miniCtx.lineWidth = 1.2; miniCtx.beginPath();
                if (s.kind === 'route') { miniCtx.moveTo(x, y - r); miniCtx.lineTo(x + r, y); miniCtx.lineTo(x, y + r); miniCtx.lineTo(x - r, y); miniCtx.closePath(); } else miniCtx.arc(x, y, r * 0.85, 0, 7);
                miniCtx.fill(); miniCtx.stroke();
            }
        } catch (e) { }
    };
    // a trade wagon plods up and down the road (looks only)
    let seg = null;
    A.cart = function () {
        const R = window.TRADE50; if (!R || !R.pts || R.pts.length < 2) return; const P = R.pts; let tot = 0; const L = []; for (let i = 0; i < P.length - 1; i++) { const d = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); L.push(d); tot += d; }
        const t = nowS(), sp = 38, pos = (t * sp) % (tot * 2), dirn = pos < tot ? 1 : -1, s = dirn > 0 ? pos : tot * 2 - pos; let acc2 = 0, i = 0; while (i < L.length - 1 && acc2 + L[i] < s) { acc2 += L[i]; i++; }
        const k = (s - acc2) / (L[i] || 1), x = P[i][0] + (P[i + 1][0] - P[i][0]) * k, y = P[i][1] + (P[i + 1][1] - P[i][1]) * k; if (!isVisibleAt(x, y)) return;
        ctx.save(); ctx.translate(x, y); ctx.scale(dirn, 1); ctx.scale(0.9, 0.9); A.paintCaravan({}, { age: 4 }, '#c9a56b', t * 5, true, t, 4); ctx.restore();
    };
})();
// ---- lobby: choose what the map holds
(function () {
    try {
        const ms = document.getElementById('select-mount47'); if (!ms || document.getElementById('select-trade50')) return;
        const wrap = ms.parentElement, w2 = document.createElement('div'); w2.style.cssText = 'margin-top:8px';
        w2.innerHTML = '<label style="display:block;font-size:12px;opacity:.85;margin-bottom:3px">Trade routes &amp; native villages</label>';
        const s = document.createElement('select'); s.id = 'select-trade50'; s.className = ms.className; s.style.cssText = ms.style.cssText;
        s.innerHTML = '<option value="random">Random</option><option value="both">Both</option><option value="route">Trade route only</option><option value="native">Native villages only</option><option value="none">None</option>';
        s.value = skirmishConfig.trade50 || 'random'; s.addEventListener('change', () => { skirmishConfig.trade50 = s.value; }); w2.appendChild(s);
        wrap.parentElement.insertBefore(w2, wrap.nextSibling);
    } catch (e) { console.warn('lobby50', e); }
})();
