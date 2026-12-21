// v41.0 — NEW CIVILIZATION: Taíno (the island peoples of the Caribbean: Taíno of Hispaniola with the Island Carib / Kalinago archers)
(function () {
    // ---- units
    UNIT_DEFS.kalinago_archer = Object.assign({}, UNIT_DEFS.archer, { name: 'Kalinago Poison Archer', icon: '☠️', cost: { wood: 40, gold: 40 }, trainTime: 10, ageReq: 2, hp: 48, atk: 5, armor: 0, range: 190, speed: 118, sight: 250, isRanged: true, poison: { dps: 3, secs: 8 } });
    delete UNIT_DEFS.kalinago_archer.bonusVs; delete UNIT_DEFS.kalinago_archer.isUnique;
    UNIT_DEFS.macana_warrior = Object.assign({}, UNIT_DEFS.militia, { name: 'Macana Warrior', icon: '🏏', cost: { food: 45, gold: 15 }, hp: 70, atk: 11, armor: 0, speed: 124, trainTime: 8 });
    delete UNIT_DEFS.macana_warrior.isUnique; delete UNIT_DEFS.macana_warrior.bonusVs;
    // campaign-only units for Columbus's men (not buildable)
    UNIT_DEFS.crossbowman = Object.assign({}, UNIT_DEFS.archer, { name: 'Crossbowman', icon: '🏹', cost: { wood: 45, gold: 35 }, hp: 55, atk: 9, armor: 0, range: 200, speed: 108, isRanged: true });
    UNIT_DEFS.arquebusier = Object.assign({}, UNIT_DEFS.hand_cannoneer, { name: 'Arquebusier', icon: '🔫', cost: { food: 40, gold: 50 }, hp: 52, atk: 22, armor: 0, range: 150, speed: 100, isRanged: true });
    ['crossbowman', 'arquebusier'].forEach(k => { delete UNIT_DEFS[k].isUnique; delete UNIT_DEFS[k].bonusVs; });
    RESEARCH_DEFS.guanin_poison = { name: 'Guanín & Curare (Taíno)', icon: '🐍', cost: { food: 220, gold: 160 }, time: 30, desc: 'Poison Archers: poison is 2 damage per second stronger and archers gain +2 attack',
        effects: [{ stat: 'atk', who: 'kalinago_archer', add: 2 }] };
    RESEARCH_DEFS.zemi_blessing = { name: "Zemí's Blessing (Taíno)", icon: '🗿', cost: { food: 250, gold: 150 }, time: 35, age: 3, desc: 'Infantry gain +1 armor and +10% HP',
        effects: [{ stat: 'armor', who: 'infantry', add: 1 }, { stat: 'hp', who: 'infantry', mult: 1.1 }] };
    CIV_DEFS.taino = {
        name: 'Taíno', archStyle: 'taino', units: ['kalinago_archer'], techs: ['guanin_poison', 'zemi_blessing'], noStable: true,
        bonuses: [
            { stat: 'speed', who: 'infantry', mult: 1.10, text: 'Infantry move 10% faster' },
            { stat: 'cost', who: 'house', mult: 0.7, text: 'Bohío houses cost 30% less' },
            { stat: 'sight', who: 'footarcher', add: 40, text: 'Archers see 1 tile farther' }
        ],
        team: [{ stat: 'sight', who: 'footarcher', add: 40, text: 'Archers see 1 tile farther' }]
    };
    UNIT_DEFS.kalinago_archer.isUnique = 'taino'; RESEARCH_DEFS.guanin_poison.civReq = 'taino'; RESEARCH_DEFS.zemi_blessing.civReq = 'taino';
    { const u = 'kalinago_archer', d = UNIT_DEFS[u];
      RESEARCH_DEFS['elite_' + u] = { name: 'Elite ' + d.name, icon: d.icon, cost: { food: 600, gold: 450 }, time: 40, age: 4, req: null, std: true, civReq: 'taino',
          desc: `Upgrades ${d.name}: +20% HP, +20% attack, +1 armor`, effects: [{ stat: 'hp', who: u, mult: 1.2 }, { stat: 'atk', who: u, mult: 1.2 }, { stat: 'armor', who: u, add: 1 }] };
      const base = d.name;
      Object.defineProperty(d, 'name', { enumerable: true, configurable: true, get() { try { if (factions.player.upgrades['elite_' + u]) return 'Elite ' + base; } catch (e) { } return base; }, set(v) { } }); }
    BUILDING_DEFS.castle.trains.push('kalinago_archer'); BUILDING_DEFS.archery_range.trains.push('kalinago_archer');
    BUILDING_DEFS.castle.researches.push('guanin_poison', 'zemi_blessing', 'elite_kalinago_archer');
    try { if (window.__hook28) { ['kalinago_archer', 'macana_warrior', 'crossbowman', 'arquebusier'].forEach(k => window.__hook28(UNIT_DEFS[k], 'unit', k)); ['guanin_poison', 'zemi_blessing', 'elite_kalinago_archer'].forEach(k => window.__hook28(RESEARCH_DEFS[k], 'tech', k)); } } catch (e) { }
    // like every other civ without horses
    (function () {
        const c = CIV_DEFS.taino; c.noUnits = ['camel_rider', 'cavalry_archer']; c.noTechs = ['heavy_camel', 'parthian_tactics', 'heavy_cavalry_archer']; c.ships24 = [];
        c.noBuildings = ['stable', 'siege_workshop', 'university']; c.lacks = ['eagle_scout', 'scout', 'cavalry_archer', 'camel_rider', 'knight', 'paladin', 'cataphract', 'battering_ram', 'mangonel', 'scorpion', 'trebuchet', 'bombard_cannon', 'hand_cannoneer'];
        Object.keys(UNIT_DEFS).forEach(u => { const d = UNIT_DEFS[u]; if (d.isCavalry && !d.naval && !d.isSiege && !d.isUnique && !c.lacks.includes(u)) c.lacks.push(u); });
    })();
    // ---- looks
    ARCH_LABELS.taino = 'Taíno Bohío'; ARCH_STYLES.taino = { top: '#b99a4c', trim: '#6a4a22', wall: '#a98a54' };
    CIV19.taino = Object.assign({}, CIV19.tupi, { wall: '#a98a54', roof: '#b99a4c', trim: '#6a4a22', acc: '#d9b24a', sym: 'none', win: 'slit' });
    SKIN9.taino = '#b57a4a';
    CIV_DEFS.taino.bonusText = civBonusText('taino');
    SOLDIER.kalinago_archer = { body: null, cloth: 'loin', helm: 'plume', shield: null, wpn: 'longbow' };
    SOLDIER.macana_warrior = { body: null, cloth: 'loin', helm: 'band', shield: null, wpn: 'macuahuitl' };
    SOLDIER.crossbowman = { body: '#7a5a3a', cloth: 'tabard', helm: 'kettle', shield: null, wpn: 'crossbow' };
    SOLDIER.arquebusier = { body: '#6a3a2a', cloth: 'tabard', helm: 'kettle', shield: null, wpn: 'musket' };
    window.WONDER29.taino = 'Batey Ceremonial Plaza';
    window.AI_ARCH29.taino = ['arch', 'rush', 1.7];
    if (window.NEWCREST28) NEWCREST28.E.taino = c => {
        const GD = 'fill="url(#g28)" stroke="#4a2e08" stroke-width=".55" stroke-linejoin="round" stroke-linecap="round"';
        let rays = ''; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; rays += `<path ${GD} d="M${18 + Math.cos(a - .13) * 9.6} ${18 + Math.sin(a - .13) * 9.6} L${18 + Math.cos(a) * 15.5} ${18 + Math.sin(a) * 15.5} L${18 + Math.cos(a + .13) * 9.6} ${18 + Math.sin(a + .13) * 9.6}Z"/>`; }
        return rays + `<circle ${GD} cx="18" cy="18" r="9"/><circle cx="14.6" cy="16" r="1.5" fill="#4a2e08"/><circle cx="21.4" cy="16" r="1.5" fill="#4a2e08"/><path d="M13.5 21.4 Q18 25 22.5 21.4" fill="none" stroke="#4a2e08" stroke-width="1.3" stroke-linecap="round"/>`;
    };

    // ---- POISON: a poisoned unit loses health every second for a few seconds; a new hit refreshes it
    const _ad = applyDamage;
    applyDamage = function (target, dmg, attacker) {
        const r = _ad.apply(this, arguments);
        try {
            if (attacker && attacker.entityType === 'unit' && target && target.entityType === 'unit' && target.hp > 0 && !target.naval) {
                const pd = (UNIT_DEFS[attacker.type] || {}).poison;
                if (pd) { const up = factions[attacker.owner] && factions[attacker.owner].upgrades && factions[attacker.owner].upgrades.guanin_poison; target.poison35 = { left: pd.secs, dps: pd.dps + (up ? 2 : 0), acc: (target.poison35 && target.poison35.acc) || 0 }; }
            }
        } catch (e) { }
        return r;
    };
    let lastGT = null;
    const _us = updateSimulation;
    updateSimulation = function (dt) {
        _us.apply(this, arguments);
        try {
            const gt = typeof gameTime === 'number' ? gameTime : 0, d = lastGT === null ? 0 : gt - lastGT; lastGT = gt;
            if (d <= 0 || d > 1) return;
            for (const u of units.slice()) {
                const p = u.poison35; if (!p) continue;
                p.left -= d; p.acc += d;
                while (p.acc >= 1 && u.hp > 0) { p.acc -= 1; applyDamage(u, p.dps + (u.armor || 0), null); }
                if (p.left <= 0 || u.hp <= 0) u.poison35 = null;
            }
        } catch (e) { }
    };
    const _rg = renderGame;
    renderGame = function () {
        _rg.apply(this, arguments);
        try {
            const sick = units.filter(u => u.poison35 && u.hp > 0 && (!fogGrid || fogGrid[Math.floor(u.y / TILE_SIZE)] && fogGrid[Math.floor(u.y / TILE_SIZE)][Math.floor(u.x / TILE_SIZE)] === 2)); if (!sick.length) return;
            const t = nowS(); ctx.save(); ctx.scale(cameraZoom, cameraZoom); ctx.translate(-camera.x, -camera.y);
            sick.forEach(u => {
                ctx.fillStyle = 'rgba(90,200,70,.16)'; ctx.beginPath(); ctx.ellipse(u.x, u.y + 2, (u.radius || 9) + 3, (u.radius || 9) * 0.55 + 2, 0, 0, 6.3); ctx.fill();
                for (let i = 0; i < 3; i++) { const ph = (t * 0.9 + i / 3 + u.id * 0.13) % 1; ctx.fillStyle = `rgba(130,230,90,${(0.85 * (1 - ph)).toFixed(2)})`; ctx.beginPath(); ctx.arc(u.x + Math.sin(ph * 6 + i * 2) * 5, u.y - 6 - ph * 18, 1.8 + (1 - ph), 0, 6.3); ctx.fill(); }
            });
            ctx.restore();
        } catch (e) { }
    };
    console.log('v41 taino ok');
})();
