// ======================================================================
// v48u — every unit has an upgrade line; gunpowder civs end the archer line with their own musketeer
//        (Redcoat, Mousquetaire, Arcabucero …); the Korean Hwacha (Castle only, rocket volleys with big splash);
//        new tiers: trebuchet, bombard, hand cannoneer, priest, macana warrior, eagle scout.
// ======================================================================
(function () {
    'use strict';
    // ---------------------------------------------------------------- 1. civ-specific final archer step
    const GUN = {
        britons: 'Redcoat', franks: 'Mousquetaire', teutons: 'Arkebusier', spanish: 'Arcabucero', portuguese: 'Arcabuzeiro',
        italians: 'Arquebusier', burgundians: 'Couleuvrinier', sicilians: 'Arquebusier', catalans: 'Escopeter', poles: 'Muszkieter',
        bohemians: 'Píšťalník', danes: 'Musketeer', slavs: 'Strelets', varangians: 'Musketeer'
    };
    window.GUN48 = GUN;
    const myCiv = () => { try { return factions.player.civ; } catch (e) { return null; } };
    try {
        const ar = RESEARCH_DEFS.arbalester;
        if (ar) {
            const baseName = ar.name, baseDesc = ar.desc;
            Object.defineProperty(ar, 'name', { enumerable: true, configurable: true, get() { const g = GUN[myCiv()]; return g || baseName; }, set(v) { } });
            Object.defineProperty(ar, 'desc', { enumerable: true, configurable: true, get() { const g = GUN[myCiv()]; return g ? 'Upgrades Archers to ' + g + 's: black powder replaces the crossbow. +20 HP, +6 attack' : baseDesc; }, set(v) { } });
            const ic = ar.icon; Object.defineProperty(ar, 'icon', { enumerable: true, configurable: true, get() { return GUN[myCiv()] ? '🔫' : ic; }, set(v) { } });
        }
        // Spanish (and anyone else who could not research the archer line) now follow the same path to their musketeer
        ['spanish', 'teutons'].forEach(ck => { const c = CIV_DEFS[ck]; if (c && c.noTechs) c.noTechs = c.noTechs.filter(t => t !== 'crossbowman' && t !== 'arbalester'); });
    } catch (e) { console.warn('gun line', e); }

    // ---------------------------------------------------------------- 2. extra upgrade lines
    const mk = (id, name, icon, cost, time, age, req, desc, effects) => { RESEARCH_DEFS[id] = { name, icon, cost, time, age, req: req || null, desc, effects, std: true }; };
    mk('counterweight_trebuchet', 'Counterweight Trebuchet', '🏰', { food: 500, gold: 450 }, 36, 4, null, 'Trebuchets: +60 HP, +10 attack, +30 range', [{ stat: 'hp', who: 'trebuchet', add: 30 }, { stat: 'atk', who: 'trebuchet', add: 5 }, { stat: 'range', who: 'trebuchet', add: 30 }]);
    mk('siege_bombard', 'Siege Bombard', '💣', { food: 450, gold: 400 }, 34, 4, null, 'Bombard Cannons: +50 HP, +12 attack, bigger blast', [{ stat: 'hp', who: 'bombard_cannon', add: 25 }, { stat: 'atk', who: 'bombard_cannon', add: 6 }]);
    mk('veteran_gunner', 'Veteran Gunners', '🔫', { food: 400, gold: 350 }, 30, 4, null, 'Hand Cannoneers: +30 HP, +8 attack', [{ stat: 'hp', who: 'hand_cannoneer', add: 15 }, { stat: 'atk', who: 'hand_cannoneer', add: 4 }]);
    mk('cleric', 'Cleric', '✝️', { food: 150, gold: 100 }, 26, 3, null, 'Priests: +20 HP, +1 armor', [{ stat: 'hp', who: 'priest', add: 10 }, { stat: 'armor', who: 'priest', add: 1 }]);
    mk('bishop', 'Bishop', '✝️', { food: 300, gold: 250 }, 32, 4, 'cleric', 'Priests: +30 HP, +1 armor, move faster', [{ stat: 'hp', who: 'priest', add: 15 }, { stat: 'armor', who: 'priest', add: 1 }, { stat: 'speed', who: 'priest', mult: 1.08 }]);
    mk('macana_veteran', 'Macana Veteran', '🏏', { food: 150, gold: 90 }, 24, 3, null, 'Macana Warriors: +30 HP, +6 attack', [{ stat: 'hp', who: 'macana_warrior', add: 15 }, { stat: 'atk', who: 'macana_warrior', add: 3 }]);
    mk('macana_champion', 'Macana Champion', '🏏', { food: 300, gold: 220 }, 30, 4, 'macana_veteran', 'Macana Warriors: +40 HP, +8 attack, +1 armor', [{ stat: 'hp', who: 'macana_warrior', add: 20 }, { stat: 'atk', who: 'macana_warrior', add: 4 }, { stat: 'armor', who: 'macana_warrior', add: 1 }]);
    mk('seasoned_scout', 'Seasoned Eagle Scout', '🦅', { food: 120, gold: 60 }, 22, 3, null, 'Eagle Scouts: +30 HP, +1 armor, see farther', [{ stat: 'hp', who: 'eagle_scout', add: 15 }, { stat: 'armor', who: 'eagle_scout', add: 1 }, { stat: 'sight', who: 'eagle_scout', add: 40 }]);
    const addR = (b, k) => { const B = BUILDING_DEFS[b]; if (B && B.researches && !B.researches.includes(k)) B.researches.push(k); };
    addR('siege_workshop', 'counterweight_trebuchet'); addR('castle', 'counterweight_trebuchet'); addR('siege_workshop', 'siege_bombard');
    addR('archery_range', 'veteran_gunner'); addR('castle', 'veteran_gunner');
    addR('monastery', 'cleric'); addR('monastery', 'bishop');
    addR('barracks', 'macana_veteran'); addR('barracks', 'macana_champion'); addR('barracks', 'seasoned_scout');
    // v78: a unit-line tech only shows for civs that can actually train that unit (Spartans were being offered Aztec Macana / Eagle Scout upgrades)
    try {
        const TU = { macana_veteran: 'macana_warrior', macana_champion: 'macana_warrior', seasoned_scout: 'eagle_scout', counterweight_trebuchet: 'trebuchet', siege_bombard: 'bombard_cannon', veteran_gunner: 'hand_cannoneer', cleric: 'priest', bishop: 'priest' };
        const canTrain = (civ, u) => {
            const c = CIV_DEFS[civ] || {}; if ((c.noUnits || []).includes(u) || (typeof civLacks === 'function' && civLacks(civ, u))) return false;
            return Object.keys(BUILDING_DEFS).some(b => (BUILDING_DEFS[b].trains || []).includes(u));
        };
        const _cn48 = civNoTech17;
        civNoTech17 = function (civ, k) { if (TU[k] && !canTrain(civ, TU[k])) return true; return _cn48(civ, k); };
    } catch (e) { console.warn('techfilter78', e); }
    // peoples of the ancient era have no gunpowder
    try {
        ['romans', 'athenians', 'spartans', 'syracusans', 'carthaginians', 'numidians', 'huns', 'goths', 'celts', 'saxons', 'vikings', 'varangians', 'shu', 'wei', 'wu', 'khitans', 'gurjaras'].forEach(k => {
            const c = CIV_DEFS[k]; if (!c) return; c.noUnits = c.noUnits || []; c.noTechs = c.noTechs || [];
            ['hand_cannoneer', 'bombard_cannon', 'organ_gun', 'arquebusier', 'hwacha'].forEach(u => { if (!c.noUnits.includes(u)) c.noUnits.push(u); });
            ['chemistry', 'veteran_gunner', 'siege_bombard'].forEach(t => { if (!c.noTechs.includes(t)) c.noTechs.push(t); });
        });
    } catch (e) { console.warn('ancient guns', e); }
    const LINES = {
        trebuchet: [['counterweight_trebuchet', 'Counterweight Trebuchet']],
        bombard_cannon: [['siege_bombard', 'Siege Bombard']],
        hand_cannoneer: [['veteran_gunner', 'Veteran Gunner']],
        priest: [['cleric', 'Cleric'], ['bishop', 'Bishop']],
        macana_warrior: [['macana_veteran', 'Macana Veteran'], ['macana_champion', 'Macana Champion']],
        eagle_scout: [['seasoned_scout', 'Seasoned Eagle Scout']]
    };
    const nameFrom = (up, tiers, base) => { let n = base; tiers.forEach(([t, nm]) => { if (up && up[t]) n = nm; }); return n; };
    const gunName = (civ, up, def) => (up && up.arbalester && GUN[civ]) ? GUN[civ] : null;
    const _un = window.UNITNAME30;
    window.UNITNAME30 = function (owner, key) {
        const f = factions[owner], up = f && f.upgrades;
        if (key === 'archer') { const g = gunName(f && f.civ, up); if (g) return g; }
        if (LINES[key] && UNIT_DEFS[key]) return nameFrom(up, LINES[key], UNIT_DEFS[key].__base48 || UNIT_DEFS[key].name);
        return _un ? _un(owner, key) : (UNIT_DEFS[key] || {}).name;
    };
    // the plain-name getters (train buttons, tooltips) follow the player's upgrades too
    Object.keys(LINES).forEach(k => {
        const d = UNIT_DEFS[k]; if (!d) return; const base = d.name; d.__base48 = base;
        Object.defineProperty(d, 'name', { enumerable: true, configurable: true, get() { try { return nameFrom(factions.player.upgrades, LINES[k], base); } catch (e) { return base; } }, set(v) { } });
    });
    (function () {   // the archer's name: crossbow / musket variants for the player
        const d = UNIT_DEFS.archer; if (!d) return;
        const desc = Object.getOwnPropertyDescriptor(d, 'name'); const prev = desc && desc.get ? desc.get : (() => 'Archer');
        Object.defineProperty(d, 'name', { enumerable: true, configurable: true, get() { try { const g = gunName(factions.player.civ, factions.player.upgrades); if (g) return g; } catch (e) { } return prev(); }, set(v) { } });
    })();

    // ---------------------------------------------------------------- 3. visuals per tier (new figure models read this)
    window.TIER48 = function (u, L, civ) {
        try {
            const f = factions[u.owner], up = (f && f.upgrades) || {}; let M = null;
            if (u.type === 'archer') {
                const cul = window.CUL29 ? CUL29(civ) : 'west';
                if (up.arbalester && GUN[civ]) M = { wpn: 'musket', helm: 'morion', cloth: 'tabard', body: L.body };
                else if (up.crossbowman && cul !== 'steppe' && cul !== 'american') M = { wpn: cul === 'han' ? 'chukonu' : 'crossbow', helm: up.arbalester ? 'sallet' : (L.helm === 'hood' ? 'kettle' : L.helm) };
            } else if (u.type === 'militia' && !u.tag33) {
                // militia fight with a club and a shield until they become two-handed swordsmen
                if (!up.two_handed_swordsman && !up.champion) M = { wpn: up.man_at_arms || up.long_swordsman ? 'mace' : 'club', shield: L.shield || (u.id % 2 ? 'round' : 'kite') };
            } else if (u.type === 'hand_cannoneer' || u.type === 'arquebusier') {
                if (up.veteran_gunner) M = { helm: 'morion' };
            } else if (u.type === 'skirmisher' && up.elite_skirmisher) M = { helm: L.helm === 'hood' ? 'kettle' : L.helm };
            else if (u.type === 'macana_warrior' && (up.macana_veteran || up.macana_champion)) M = { helm: up.macana_champion ? 'jaguar' : L.helm };
            return M ? Object.assign({}, L, M) : L;
        } catch (e) { return L; }
    };

    // ---------------------------------------------------------------- 4. the Hwacha (Korean unique unit, Castle only)
    const H = UNIT_DEFS.scorpion || {};
    UNIT_DEFS.hwacha = Object.assign({}, UNIT_DEFS.mangonel || H, {
        name: 'Hwacha', icon: '🎆', cost: { wood: 170, gold: 150 }, trainTime: 26, hp: 105, atk: 18, armor: 0, range: 275, speed: 66, sight: 300, rof: 0.34, radius: 20,
        isSiege: true, isRanged: true, splash: 92, volley: 6, projKind: 'rocket', projSpeed: 420, ageReq: 3, bonusVs: [{ vs: 'infantry', add: 4 }, { vs: 'building', add: 6 }]
    });
    UNIT_DEFS.hwacha.isUnique = 'koreans';
    if (CIV_DEFS.koreans) { CIV_DEFS.koreans.units = (CIV_DEFS.koreans.units || []).filter(k => k !== 'hwacha').concat('hwacha'); }
    if (BUILDING_DEFS.castle.trains && !BUILDING_DEFS.castle.trains.includes('hwacha')) BUILDING_DEFS.castle.trains.push('hwacha');
    RESEARCH_DEFS.elite_hwacha = { name: 'Elite Hwacha', icon: '🎆', cost: { food: 650, gold: 500 }, time: 42, age: 4, req: null, std: true, civReq: 'koreans',
        desc: 'Upgrades Hwacha: +20% HP, +25% attack, +8 blast radius, +1 armor', effects: [{ stat: 'hp', who: 'hwacha', mult: 1.2 }, { stat: 'atk', who: 'hwacha', mult: 1.25 }, { stat: 'armor', who: 'hwacha', add: 1 }] };
    addR('castle', 'elite_hwacha');
    { const base = UNIT_DEFS.hwacha.name; Object.defineProperty(UNIT_DEFS.hwacha, 'name', { enumerable: true, configurable: true, get() { try { if (factions.player.upgrades.elite_hwacha) return 'Elite ' + base; } catch (e) { } return base; }, set(v) { } }); }
    try { if (window.__hook28) { window.__hook28(UNIT_DEFS.hwacha, 'unit', 'hwacha'); ['elite_hwacha', 'counterweight_trebuchet', 'siege_bombard', 'veteran_gunner', 'cleric', 'bishop', 'macana_veteran', 'macana_champion', 'seasoned_scout'].forEach(k => window.__hook28(RESEARCH_DEFS[k], 'tech', k)); } } catch (e) { }
    try { if (window.HORSE) { /* siege: no horse */ } } catch (e) { }
    try { SOLDIER.hwacha = { body: '#8a6a44', cloth: 'half', helm: 'cap', shield: null, wpn: 'spear' }; } catch (e) { }

    // rocket rack artwork
    const _fd = drawFoot9;
    drawFoot9 = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
        if (u.type !== 'hwacha') return _fd.apply(this, arguments);
        const sk = skin9(civ), roll = moving ? ph * 0.9 : 0, hit = attacking ? Math.sin(t * 6 + u.id) : 0;
        ctx.save(); ctx.scale(1.3, 1.3); ctx.translate(0, -2); ctx.lineCap = 'round';
        const wheel = (x, y, r) => { circ9(x, y, r, '#3b2916', OUT9); circ9(x, y, r - 1.1, '#8a6238'); for (let k = 0; k < 4; k++) { const a = roll + k * Math.PI / 4; line9(x - Math.cos(a) * (r - 1), y - Math.sin(a) * (r - 1), x + Math.cos(a) * (r - 1), y + Math.sin(a) * (r - 1), '#4a3320', 0.9); } circ9(x, y, 1.2, '#2a1c10'); };
        wheel(-10, 9, 5); wheel(10, 9, 5);
        ctx.fillStyle = '#7a5834'; ctx.fillRect(-19, 2, 38, 5); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.strokeRect(-19, 2, 38, 5);
        line9(-14, 2, -9, -6, '#5b3d20', 2.4); line9(14, 2, 9, -6, '#5b3d20', 2.4);
        ctx.save(); ctx.translate(0, -7); ctx.rotate(-0.42);
        ctx.fillStyle = '#9a7442'; ctx.fillRect(-13, -9, 26, 16); ctx.strokeStyle = OUT9; ctx.lineWidth = 1.1; ctx.strokeRect(-13, -9, 26, 16);
        ctx.fillStyle = col; ctx.fillRect(-13, -9, 26, 2.4);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { circ9(-10 + c * 4, -4.5 + r * 3.6, 1.35, '#2a1c10'); if (attacking && hit > 0.6 && (r + c) % 2 === 0) circ9(-10 + c * 4 + 1, -4.5 + r * 3.6, 1.1, '#fde68a'); }
        for (let c = 0; c < 6; c++) line9(-10 + c * 4, 7, -10 + c * 4, 9.5, '#5b3d20', 1.2);
        ctx.restore();
        if (attacking && hit > 0.75) { ctx.fillStyle = 'rgba(210,210,210,.5)'; ctx.beginPath(); ctx.arc(13, -13, 5.5, 0, 6.3); ctx.arc(18, -17, 4, 0, 6.3); ctx.fill(); }
        // crewman behind
        ctx.fillStyle = '#7a5a3a'; ctx.fillRect(-21.4, -5, 4.8, 8); circ9(-19, -8, 2.8, sk, OUT9); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-19, -8.4, 2.9, Math.PI, 0); ctx.fill();
        ctx.restore();
    };

    // rocket shots
    const _dp = drawProjectile;
    drawProjectile = function (p) {
        if (p.kind !== 'rocket') return _dp(p);
        if (p.sx === undefined) { p.sx = p.x; p.sy = p.y; p.tot = Math.max(1, Math.hypot(p.tx - p.x, p.ty - p.y)); }
        const a = Math.atan2(p.ty - p.y, p.tx - p.x), prog = Math.min(1, 1 - Math.hypot(p.tx - p.x, p.ty - p.y) / p.tot), lift = Math.sin(prog * Math.PI) * Math.min(46, p.tot * 0.16);
        ctx.save(); ctx.translate(p.x, p.y - lift); ctx.rotate(a);
        ctx.fillStyle = 'rgba(255,170,60,.8)'; ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(-13 - Math.random() * 4, -1.6); ctx.lineTo(-13 - Math.random() * 4, 1.6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#7a5a34'; ctx.fillRect(-6, -1.2, 11, 2.4); ctx.fillStyle = '#b8c0c8'; ctx.beginPath(); ctx.moveTo(5, -1.6); ctx.lineTo(9, 0); ctx.lineTo(5, 1.6); ctx.closePath(); ctx.fill();
        ctx.restore();
    };
    // a Hwacha fires a whole volley: one rocket flies, but the blast is a scatter of six explosions
    const _sh = splashHit18;
    splashHit18 = function (p, target) {
        if (p.kind !== 'rocket') return _sh(p, target);
        const up = (factions[p.owner] && factions[p.owner].upgrades) || {}, R = (p.splash || 92) + (up.elite_hwacha ? 8 : 0), N = UNIT_DEFS.hwacha.volley || 6;
        for (let k = 0; k < N; k++) {
            const a = k === 0 ? 0 : Math.random() * 6.283, r = k === 0 ? 0 : 30 + Math.random() * R * 0.8, cx = p.tx + Math.cos(a) * r, cy = p.ty + Math.sin(a) * r, rr = R * (k === 0 ? 0.8 : 0.55);
            units.forEach(u => {
                if (isAllied(u.owner, p.owner) || u.hp <= 0 || (k === 0 && u.id === target.id)) return;
                const d = Math.hypot(u.x - cx, u.y - cy);
                if (d <= rr) { const dm = Math.max(1, Math.round(p.dmg * (k === 0 ? 0.8 : 0.45) * (1 - 0.5 * d / rr))); applyDamage(u, dm, null); }
            });
            for (let i = 0; i < 6; i++) spawnParticle(cx + (Math.random() - 0.5) * rr * 0.8, cy + (Math.random() - 0.5) * rr * 0.8, i % 2 ? '#f59e0b' : '#44403c', 1);
        }
        try { SoundEngine.playSFX('tree_fall', p.tx, p.ty); } catch (e) { }
    };
    console.log('v48u upgrades + hwacha ok');
})();
