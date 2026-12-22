// v47d — four new civilizations from the age of the Greeks and Punic wars:
//        Athenians, Spartans, Syracusans, Carthaginians
(function () {
    'use strict';
    const clone = (b, o) => Object.assign({}, b, o);
    const noJunk = d => { delete d.isUnique; delete d.bonusVs; return d; };

    // ------------------------------------------------------------------ unique units
    UNIT_DEFS.scythian_archer = clone(UNIT_DEFS.archer, { name: 'Scythian Archer', icon: '🏹', cost: { wood: 40, gold: 45 }, trainTime: 10, hp: 62, atk: 13, armor: 1, range: 235, speed: 118, sight: 320, rof: 1.25, ageReq: 2 }); noJunk(UNIT_DEFS.scythian_archer);
    UNIT_DEFS.spartiate = clone(UNIT_DEFS.militia, { name: 'Spartiate', icon: '🛡️', cost: { food: 60, gold: 45 }, trainTime: 14, hp: 140, atk: 14, armor: 5, range: 30, speed: 102, sight: 250, ageReq: 2, bonusVs: [{ vs: 'infantry', add: 4 }] });
    UNIT_DEFS.polybolos = clone(UNIT_DEFS.scorpion, { name: 'Polybolos', icon: '🏹', cost: { wood: 85, gold: 70 }, trainTime: 17, hp: 60, atk: 9, range: 245, speed: 82, sight: 290, rof: 1.5, projSpeed: 520, ageReq: 3, bonusVs: [{ vs: 'infantry', add: 5 }] });
    UNIT_DEFS.carthaginian_elephant = clone(UNIT_DEFS.war_elephant, { name: 'Forest Elephant', icon: '🐘', cost: { food: 150, gold: 80 }, trainTime: 17, hp: 380, atk: 22, armor: 3, speed: 104, ageReq: 3 }); noJunk(UNIT_DEFS.carthaginian_elephant);
    UNIT_DEFS.numidian_rider = clone(UNIT_DEFS.cavalry_archer, { name: 'Numidian Rider', icon: '🏇', cost: { food: 55, wood: 30, gold: 25 }, trainTime: 11, hp: 85, atk: 9, armor: 0, range: 125, speed: 168, sight: 330, isRanged: true, isCavalry: true, projKind: 'javelin', ageReq: 2 }); noJunk(UNIT_DEFS.numidian_rider);
    UNIT_DEFS.massylian_rider = clone(UNIT_DEFS.cavalry_archer, { name: 'Massylian Horseman', icon: '🏇', cost: { food: 60, wood: 25, gold: 35 }, trainTime: 11, hp: 105, atk: 11, armor: 1, range: 120, speed: 176, sight: 340, isRanged: true, isCavalry: true, projKind: 'javelin', ageReq: 2 }); noJunk(UNIT_DEFS.massylian_rider);
    UNIT_DEFS.gaetulian_javelineer = clone(UNIT_DEFS.skirmisher, { name: 'Gaetulian Javelineer', icon: '🗡️', cost: { food: 35, wood: 30 }, trainTime: 8, hp: 62, atk: 10, armor: 1, range: 170, speed: 128, sight: 290, ageReq: 2 }); noJunk(UNIT_DEFS.gaetulian_javelineer);
    HORSE.massylian_rider = { coat: '#b08050', mane: '#1a1008', barding: null, size: 0.94, rider: 'light' };
    HORSE.numidian_rider = { coat: '#9a6a3a', mane: '#2a1a10', barding: null, size: 0.92, rider: 'light' };
    HORSE.carthaginian_elephant = clone(HORSE.war_elephant || { mount: 'elephant', size: 1 }, {});

    // ------------------------------------------------------------------ unique techs
    const tech = (k, o) => { RESEARCH_DEFS[k] = Object.assign({ icon: '⚙️', time: 35, age: 3 }, o); };
    tech('long_walls', { name: 'Long Walls (Athenians)', icon: '🧱', cost: { wood: 250, stone: 150 }, time: 40, desc: 'Watch Towers fire +1 arrow and have +25% HP', effects: [{ stat: 'arrows', who: 'tower', add: 1 }, { stat: 'hp', who: 'watch_tower', mult: 1.25 }] });
    tech('delian_league', { name: 'Delian League (Athenians)', icon: '⚓', cost: { food: 300, gold: 220 }, time: 45, age: 4, desc: 'Ships have +20% HP and Docks work 20% faster', effects: [{ stat: 'hp', who: 'ship', mult: 1.2 }, { stat: 'trainSpeed', who: 'dock', mult: 1.2 }] });
    tech('agoge', { name: 'Agoge (Spartans)', icon: '⚔️', cost: { food: 250, gold: 150 }, time: 35, desc: 'Infantry have +1 attack and +1 armor', effects: [{ stat: 'atk', who: 'infantry', add: 1 }, { stat: 'armor', who: 'infantry', add: 1 }] });
    tech('phalanx_line', { name: 'Phalanx (Spartans)', icon: '🔱', cost: { food: 300, gold: 200 }, time: 40, age: 4, desc: 'Spearmen and Spartiates have +20% HP and +1 armor', effects: [{ stat: 'hp', who: 'spearman', mult: 1.2 }, { stat: 'armor', who: 'spearman', add: 1 }, { stat: 'hp', who: 'spartiate', mult: 1.2 }] });
    tech('archimedes_claw', { name: "Archimedes' Claw (Syracusans)", icon: '🪝', cost: { wood: 300, gold: 200 }, time: 45, desc: 'Towers fire +2 arrows; Scorpions and Polyboloi fire 20% faster', effects: [{ stat: 'arrows', who: 'tower', add: 2 }, { stat: 'rof', who: 'scorpion', mult: 1.2 }, { stat: 'rof', who: 'polybolos', mult: 1.2 }] });
    tech('sicilian_grain', { name: 'Grain Fleets (Syracusans)', icon: '🌾', cost: { food: 250, wood: 150 }, time: 35, age: 2, desc: 'Farmers work 20% faster', effects: [{ stat: 'gatherFarm', who: 'villager', mult: 1.2 }] });
    tech('barcid_army', { name: 'Barcid Army (Carthaginians)', icon: '🐘', cost: { food: 300, gold: 250 }, time: 45, desc: 'Cavalry have +1 armor; Forest Elephants have +15% HP', effects: [{ stat: 'armor', who: 'cavalry', add: 1 }, { stat: 'hp', who: 'carthaginian_elephant', mult: 1.15 }] });
    tech('merchant_empire', { name: 'Merchant Empire (Carthaginians)', icon: '💰', cost: { food: 250, gold: 200 }, time: 35, age: 2, desc: 'Gold miners work 15% faster and Warships have +15% HP', effects: [{ stat: 'gatherGold', who: 'villager', mult: 1.15 }, { stat: 'hp', who: 'ship', mult: 1.15 }] });

    tech('massinissa_rule', { name: "Massinissa's Kingdom (Numidians)", icon: '👑', cost: { food: 250, gold: 150 }, time: 38, age: 2, desc: 'Farmers work 15% faster and Cavalry have +10% HP', effects: [{ stat: 'gatherFarm', who: 'villager', mult: 1.15 }, { stat: 'hp', who: 'cavalry', mult: 1.1 }] });
    tech('desert_horsemanship', { name: 'Desert Horsemanship (Numidians)', icon: '🐎', cost: { food: 300, gold: 200 }, time: 40, age: 3, desc: 'Cavalry move 8% faster and Javelineers have +1 range tile', effects: [{ stat: 'speed', who: 'cavalry', mult: 1.08 }, { stat: 'range', who: 'gaetulian_javelineer', mult: 1.12 }] });

    // ------------------------------------------------------------------ the civs
    CIV_DEFS.athenians = { name: 'Athenians', archStyle: 'athenian', units: ['scythian_archer'], techs: ['long_walls', 'delian_league'],
        bonuses: [{ stat: 'cost', who: 'ship', mult: 0.85, text: 'Ships cost 15% less' }, { stat: 'range', who: 'footarcher', mult: 1.08, text: 'Foot archers have +8% range' }, { stat: 'hp', who: 'watch_tower', mult: 1.15, text: 'Watch Towers have +15% HP' }],
        team: [{ stat: 'trainSpeed', who: 'dock', mult: 1.15, text: 'Docks work 15% faster' }],
        noUnits: ['camel_rider'], noTechs: ['heavy_camel'], lacks: ['paladin', 'eagle_scout'] };
    CIV_DEFS.spartans = { name: 'Spartans', archStyle: 'spartan', units: ['spartiate'], techs: ['agoge', 'phalanx_line'],
        bonuses: [{ stat: 'trainSpeed', who: 'barracks', mult: 1.2, text: 'Barracks work 20% faster' }, { stat: 'hp', who: 'infantry', mult: 1.1, minAge: 2, text: 'Infantry have +10% HP from the Feudal Age' }, { stat: 'cost', who: 'infantry', mult: 0.9, text: 'Infantry cost 10% less' }],
        team: [{ stat: 'speed', who: 'spearman', mult: 1.05, text: 'Spearmen move 5% faster' }],
        noUnits: ['camel_rider', 'cavalry_archer'], noTechs: ['heavy_camel', 'parthian_tactics', 'heavy_cavalry_archer'], lacks: ['knight', 'paladin', 'eagle_scout'] };
    CIV_DEFS.syracusans = { name: 'Syracusans', archStyle: 'syracusan', units: ['polybolos'], techs: ['archimedes_claw', 'sicilian_grain'],
        bonuses: [{ stat: 'cost', who: 'scorpion', mult: 0.8, text: 'Scorpions cost 20% less' }, { stat: 'hp', who: 'watch_tower', mult: 1.3, text: 'Watch Towers have +30% HP' }, { stat: 'cost', who: 'dock', mult: 0.8, text: 'Docks cost 20% less' }],
        team: [{ stat: 'arrows', who: 'tower', add: 1, text: 'Watch Towers fire +1 arrow' }],
        noUnits: ['camel_rider'], noTechs: ['heavy_camel'], lacks: ['eagle_scout'] };
    CIV_DEFS.carthaginians = { name: 'Carthaginians', archStyle: 'punic', units: ['carthaginian_elephant', 'numidian_rider'], techs: ['barcid_army', 'merchant_empire'],
        bonuses: [{ stat: 'gatherGold', who: 'villager', mult: 1.15, text: 'Gold miners work 15% faster' }, { stat: 'hp', who: 'ship', mult: 1.2, text: 'Ships have +20% HP' }, { stat: 'hp', who: 'cavalry', mult: 1.1, text: 'Cavalry have +10% HP' }],
        team: [{ stat: 'cost', who: 'mining_camp', mult: 0.75, text: 'Mining Camps cost 25% less' }],
        noUnits: ['camel_rider'], noTechs: ['heavy_camel'], lacks: ['eagle_scout'] };
    CIV_DEFS.numidians = { name: 'Numidians', archStyle: 'numidian', units: ['massylian_rider', 'gaetulian_javelineer'], techs: ['massinissa_rule', 'desert_horsemanship'],
        bonuses: [{ stat: 'trainSpeed', who: 'stable', mult: 1.25, text: 'Stables work 25% faster' }, { stat: 'hp', who: 'scout', mult: 1.2, text: 'Scout Cavalry have +20% HP' }, { stat: 'cost', who: 'skirmisher', mult: 0.8, text: 'Skirmishers cost 20% less' }],
        team: [{ stat: 'sight', who: 'cavalry', add: 80, text: 'Cavalry see 2 tiles farther' }],
        noUnits: ['camel_rider'], noTechs: ['heavy_camel'], lacks: ['paladin', 'eagle_scout'] };
    const NEW = ['athenians', 'spartans', 'syracusans', 'carthaginians', 'numidians'];
    NEW.forEach(ck => { const c = CIV_DEFS[ck]; c.units.forEach(u => { UNIT_DEFS[u].isUnique = ck; }); c.techs.forEach(t => { RESEARCH_DEFS[t].civReq = ck; }); c.ships24 = c.ships24 || []; });

    // elite upgrades + castle
    ['scythian_archer', 'spartiate', 'polybolos', 'carthaginian_elephant', 'numidian_rider', 'massylian_rider', 'gaetulian_javelineer'].forEach(u => {
        const d = UNIT_DEFS[u]; if (RESEARCH_DEFS['elite_' + u]) return;
        RESEARCH_DEFS['elite_' + u] = { name: 'Elite ' + d.name, icon: d.icon, cost: { food: 600, gold: 450 }, time: 40, age: 4, req: null, std: true, civReq: d.isUnique,
            desc: `Upgrades ${d.name}: +20% HP, +20% attack, +1 armor`, effects: [{ stat: 'hp', who: u, mult: 1.2 }, { stat: 'atk', who: u, mult: 1.2 }, { stat: 'armor', who: u, add: 1 }] };
        const base = d.name;
        Object.defineProperty(d, 'name', { enumerable: true, configurable: true, get() { try { if (factions.player.upgrades['elite_' + u]) return 'Elite ' + base; } catch (e) { } return base; }, set(v) { } });
        BUILDING_DEFS.castle.trains.push(u); BUILDING_DEFS.castle.researches.push('elite_' + u);
    });
    ['long_walls', 'delian_league', 'agoge', 'phalanx_line', 'archimedes_claw', 'sicilian_grain', 'barcid_army', 'merchant_empire', 'massinissa_rule', 'desert_horsemanship'].forEach(t => { if (!BUILDING_DEFS.castle.researches.includes(t)) BUILDING_DEFS.castle.researches.push(t); });
    try { if (window.__hook28) { ['scythian_archer', 'spartiate', 'polybolos', 'carthaginian_elephant', 'numidian_rider', 'massylian_rider', 'gaetulian_javelineer'].forEach(k => window.__hook28(UNIT_DEFS[k], 'unit', k)); Object.keys(RESEARCH_DEFS).filter(k => /^(long_walls|delian_league|agoge|phalanx_line|archimedes_claw|sicilian_grain|barcid_army|merchant_empire|massinissa_rule|desert_horsemanship|elite_(scythian_archer|spartiate|polybolos|carthaginian_elephant|numidian_rider|massylian_rider|gaetulian_javelineer))$/.test(k)).forEach(k => window.__hook28(RESEARCH_DEFS[k], k.startsWith('elite_') ? 'tech' : 'tech', k)); } } catch (e) { console.warn('hook47', e); }

    // ------------------------------------------------------------------ looks
    ARCH_LABELS.athenian = 'Athenian Marble'; ARCH_LABELS.spartan = 'Spartan Austerity'; ARCH_LABELS.syracusan = 'Sicilian Greek Stone'; ARCH_LABELS.punic = 'Punic Whitewash'; ARCH_LABELS.numidian = 'Berber Mudbrick';
    ARCH_STYLES.athenian = { top: '#c46a3c', trim: '#2a5a9a', wall: '#efe9d8' }; ARCH_STYLES.spartan = { top: '#8a4a2a', trim: '#8a1c1c', wall: '#b9a98a' };
    ARCH_STYLES.syracusan = { top: '#cf7a3a', trim: '#c9a02a', wall: '#e4cc9a' }; ARCH_STYLES.punic = { top: '#6a3a8a', trim: '#c9a02a', wall: '#ece4d0' }; ARCH_STYLES.numidian = { top: '#a8723a', trim: '#2f7a4a', wall: '#d9b98a' };
    const c19 = (src, o) => Object.assign({}, CIV19[src], o);
    CIV19.athenians = c19('romans', { wall: '#efe9d8', roof: '#c46a3c', trim: '#2a5a9a', acc: '#d9b84a', sym: 'none', campanile: false, win: 'arch', door: 'rect' });
    CIV19.spartans = c19('romans', { wall: '#b9a98a', roof: '#8a4a2a', trim: '#8a1c1c', acc: '#c9a02a', sym: 'none', campanile: false, win: 'slit', door: 'rect' });
    CIV19.syracusans = c19('romans', { wall: '#e4cc9a', roof: '#cf7a3a', trim: '#c9a02a', acc: '#d9b84a', sym: 'none', campanile: false, win: 'arch', door: 'arch' });
    CIV19.carthaginians = c19('persians', { wall: '#ece4d0', roof: '#6a3a8a', trim: '#c9a02a', acc: '#e0c050', sym: 'none', iwan: false, door: 'arch', win: 'arch' });
    CIV19.numidians = c19('berbers', { wall: '#d9b98a', roof: '#a8723a', trim: '#2f7a4a', acc: '#e0c050' });
    SKIN9.numidians = '#b9824f'; SKIN9.athenians = '#e8b78e'; SKIN9.spartans = '#dfa77a'; SKIN9.syracusans = '#dfa779'; SKIN9.carthaginians = '#c98f60';
    if (typeof HAIR24 !== 'undefined') { HAIR24.athenians = '#3a2616'; HAIR24.spartans = '#2a1a10'; HAIR24.syracusans = '#3a2616'; HAIR24.carthaginians = '#1a1210'; HAIR24.numidians = '#15100c'; }
    if (typeof BEARD24 !== 'undefined') NEW.forEach(k => BEARD24.add(k));
    SOLDIER.gaetulian_javelineer = { body: '#c8a070', cloth: 'loin', helm: 'headwrap', shield: 'buckler', wpn: 'javelin' };
    SOLDIER.scythian_archer = { body: '#4a6a8a', cloth: 'half', helm: 'phrygian', shield: null, wpn: 'recurve' };
    SOLDIER.spartiate = { body: '#a0302a', cloth: 'cloak', helm: 'corinthian', shield: 'hoplon', wpn: 'dory' };
    window.WONDER29.numidians = 'Royal Mausoleum of Medracen'; window.AI_ARCH29.numidians = ['cav', 'rush', 1.7];
    window.WONDER29.athenians = 'The Parthenon'; window.WONDER29.spartans = 'Temple of Artemis Orthia'; window.WONDER29.syracusans = 'Temple of Athena, Ortygia'; window.WONDER29.carthaginians = 'Tophet of Tanit';
    window.AI_ARCH29.athenians = ['arch', 'norm', 1.5]; window.AI_ARCH29.spartans = ['inf', 'rush', 1.7]; window.AI_ARCH29.syracusans = ['inf', 'boom', 1.5]; window.AI_ARCH29.carthaginians = ['cav', 'norm', 1.6];

    // emblems (flags, civ picker): drawn in the same gold style as the other civs
    if (window.NEWCREST28) {
        const GD = 'fill="url(#g28)" stroke="#4a2e08" stroke-width=".55" stroke-linejoin="round" stroke-linecap="round"';
        NEWCREST28.E.athenians = c => `<path ${GD} d="M18 6 C10 6 7 12 7.5 19 C8 26 12 31 18 31 C24 31 28 26 28.5 19 C29 12 26 6 18 6Z"/><path ${GD} d="M9.5 9 L7.5 3.5 L13.5 7Z M26.5 9 L28.5 3.5 L22.5 7Z"/><circle cx="13.4" cy="16.5" r="4.2" fill="#4a2e08"/><circle cx="22.6" cy="16.5" r="4.2" fill="#4a2e08"/><circle cx="13.4" cy="16.5" r="2.4" fill="#fff6c8"/><circle cx="22.6" cy="16.5" r="2.4" fill="#fff6c8"/><path d="M16.2 20.5 L18 25 L19.8 20.5Z" fill="#4a2e08"/><path d="M11 26 Q18 31 25 26" fill="none" stroke="#4a2e08" stroke-width=".9"/>`;
        NEWCREST28.E.spartans = c => `<circle ${GD} cx="18" cy="18" r="13.5"/><circle cx="18" cy="18" r="10.6" fill="none" stroke="#4a2e08" stroke-width=".9"/><path d="M11 27 L18 8.5 L25 27 M14.4 20.6 L21.6 20.6" fill="none" stroke="#4a2e08" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
        NEWCREST28.E.syracusans = c => { let legs = ''; for (let i = 0; i < 3; i++) { const a = i * 2.0944 - 1.5708; legs += `<g transform="rotate(${a * 57.2958 + 90} 18 18)"><path ${GD} d="M18 18 C18 11 21 7 26.5 6.5 C24.5 9 24.5 11.5 26 13.6 C23.5 12.6 21.6 13.8 21 17 Z"/><path ${GD} d="M26.5 6.5 L31 8.6 L27 10.4Z"/></g>`; } return legs + `<circle ${GD} cx="18" cy="18" r="5"/><circle cx="16.3" cy="17" r=".9" fill="#4a2e08"/><circle cx="19.7" cy="17" r=".9" fill="#4a2e08"/><path d="M16 20 Q18 21.6 20 20" fill="none" stroke="#4a2e08" stroke-width=".7"/>`; };
        NEWCREST28.E.numidians = c => `<circle ${GD} cx="18" cy="18" r="13"/><circle cx="18" cy="18" r="4.6" fill="#4a2e08"/><path d="M7 29 L29 7 M7 7 L29 29" fill="none" stroke="#4a2e08" stroke-width="2.4" stroke-linecap="round"/><path ${GD} d="M29 7 l-4.6 .6 l4 4Z M7 7 l4.6 .6 l-4 4Z"/>`;
        NEWCREST28.E.carthaginians = c => `<path ${GD} d="M18 5 L28.5 27 L7.5 27Z"/><rect ${GD} x="5.5" y="17.6" width="25" height="3.4" rx="1.2"/><circle ${GD} cx="18" cy="5.6" r="4"/><path d="M18 11 L24.6 25 L11.4 25Z" fill="none" stroke="#4a2e08" stroke-width=".7"/>`;
    }
    NEW.forEach(ck => { CIV_DEFS[ck].bonusText = civBonusText(ck); });

    // ------------------------------------------------------------------ new helmets, shields and weapons
    const _h = helm9;
    helm9 = function (kind, hy, col, civ, bob) {
        const y = hy + bob, bronze = '#c08a3e', bronzeD = '#8a5a22';
        if (kind === 'corinthian') {
            ctx.fillStyle = bronze; ctx.beginPath(); ctx.arc(0, y - 0.4, 5.3, Math.PI, 0); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
            ctx.fillStyle = bronze; ctx.fillRect(-5.3, y - 0.8, 10.6, 3.2); ctx.strokeRect(-5.3, y - 0.8, 10.6, 3.2);
            ctx.fillStyle = bronzeD; ctx.fillRect(-0.8, y + 1.2, 1.6, 4.4); ctx.fillRect(1.6, y + 0.2, 1.6, 1.2);
            ctx.fillStyle = '#16100c'; ctx.fillRect(1.4, y + 0.4, 2.6, 1.1);
            const crest = civ === 'spartans' ? '#b3231c' : civ === 'athenians' ? '#1d4e9a' : civ === 'syracusans' ? '#c9a02a' : col;
            ctx.fillStyle = crest; ctx.beginPath(); ctx.moveTo(-5.2, y - 3.4); ctx.quadraticCurveTo(0, y - 12.6, 5.2, y - 3.6); ctx.lineTo(3.2, y - 4.4); ctx.quadraticCurveTo(0, y - 9, -3.2, y - 4.4); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = 'rgba(255,240,190,.5)'; ctx.fillRect(-3, y - 4.2, 2, 1); return;
        }
        if (kind === 'attic') {
            ctx.fillStyle = bronze; ctx.beginPath(); ctx.arc(0, y - 0.4, 5.1, Math.PI, 0); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
            ctx.fillStyle = bronze; ctx.fillRect(-5.1, y - 1, 2.2, 5); ctx.strokeRect(-5.1, y - 1, 2.2, 5); ctx.fillRect(2.9, y - 1, 2.2, 5); ctx.strokeRect(2.9, y - 1, 2.2, 5);
            line9(0, y - 5, 0, y - 8.4, civ === 'athenians' ? '#1d4e9a' : col, 2.4); ctx.fillStyle = 'rgba(255,240,190,.5)'; ctx.fillRect(-3, y - 4.2, 2, 1); return;
        }
        if (kind === 'petasos') {
            ctx.fillStyle = '#c9b27a'; ctx.beginPath(); ctx.ellipse(0, y - 1.4, 7.6, 2.5, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
            ctx.fillStyle = '#d8c48c'; ctx.beginPath(); ctx.arc(0, y - 1.8, 4.2, Math.PI, 0); ctx.fill(); ctx.stroke(); return;
        }
        if (kind === 'phrygian') {
            poly9([[-5.2, y - 0.2], [-4.6, y - 5.6], [1, y - 9.4], [6.4, y - 7.4], [3.4, y - 6], [4.8, y - 0.2]], '#3a6a9a', OUT9);
            ctx.fillStyle = '#e6c04a'; ctx.fillRect(-5, y - 1.8, 9.8, 1.2); return;
        }
        if (kind === 'punic') {
            poly9([[-5.2, y], [-4.2, y - 5], [0, y - 10], [4.2, y - 5], [5.2, y]], '#b08a4a', OUT9);
            ctx.fillStyle = '#b08a4a'; ctx.fillRect(-5.2, y - 0.6, 2, 5); ctx.strokeRect(-5.2, y - 0.6, 2, 5); ctx.fillRect(3.2, y - 0.6, 2, 5); ctx.strokeRect(3.2, y - 0.6, 2, 5); ctx.fillRect(-0.7, y - 0.4, 1.4, 4.4);
            line9(0, y - 9.4, 3.4, y - 13, '#7a3a8a', 1.8); ctx.fillStyle = '#d6b24a'; ctx.fillRect(-4.6, y - 1.8, 9.2, 1.2); return;
        }
        return _h(kind, hy, col, civ, bob);
    };
    const _s = drawShield9;
    drawShield9 = function (kind, col, civ) {
        if (kind !== 'hoplon') return _s(kind, col, civ);
        ctx.save(); ctx.translate(-7.4, 0.4);
        circ9(0, 0, 7, '#c08a3e', OUT9);
        const f = civ === 'spartans' ? '#9a1c18' : civ === 'athenians' ? '#2a56a0' : civ === 'syracusans' ? '#d6a62a' : col;
        circ9(0, 0, 5.6, f, '#6a4818');
        ctx.fillStyle = 'rgba(255,240,200,.9)';
        if (civ === 'spartans') { ctx.strokeStyle = '#f3e7bf'; ctx.lineWidth = 1.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-2.6, 3.3); ctx.lineTo(0, -3.2); ctx.lineTo(2.6, 3.3); ctx.moveTo(1.6, -1.2); ctx.lineTo(3.6, -2.4); ctx.stroke(); }
        else if (civ === 'athenians') { circ9(-1.5, -0.6, 1.4, '#f3e7bf'); circ9(1.5, -0.6, 1.4, '#f3e7bf'); poly9([[-0.7, 0.6], [0, 2.6], [0.7, 0.6]], '#f3e7bf'); }
        else { circ9(0, 0, 1.7, '#8a1c18'); ctx.fillStyle = '#8a1c18'; for (let i = 0; i < 3; i++) { const a = i * 2.094 - 1.57; ctx.beginPath(); ctx.arc(Math.cos(a) * 3.2, Math.sin(a) * 3.2, 1, 0, 6.3); ctx.fill(); } }
        ctx.restore();
    };
    const _w = drawWeapon9;
    drawWeapon9 = function (kind, u, col, t, attacking, swing) {
        if (kind === 'dory') { ctx.rotate(-1.3 + (attacking ? swing * 0.25 : 0)); line9(-8, 0, 20, 0, '#8a6a3a', 1.9); poly9([[19, -1.7], [26, 0], [19, 1.7]], '#c9d0d6', OUT9); line9(-9, 0, -7, 0, '#9aa4ae', 2.6); return; }
        if (kind === 'xiphos') { ctx.rotate(-1.15); ctx.fillStyle = '#e8edf2'; ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(7, -1.9); ctx.lineTo(12, 0); ctx.lineTo(7, 1.9); ctx.lineTo(0, 1); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.7; ctx.stroke(); ctx.fillStyle = '#b08a4a'; ctx.fillRect(-1.2, -2.6, 1.8, 5.2); line9(-4.5, 0, -1, 0, '#4a2e12', 2.2); return; }
        return _w(kind, u, col, t, attacking, swing);
    };

    // Polybolos looks like a (smaller) scorpion with a magazine on top; the elephant uses the Persian art
    const _f = drawFoot9;
    drawFoot9 = function (u, def, fac, col, civ, ...rest) {
        if (u.type !== 'polybolos') return _f(u, def, fac, col, civ, ...rest);
        const t0 = u.type; u.type = 'scorpion';
        try { _f(u, def, fac, col, civ, ...rest); } finally { u.type = t0; }
        ctx.fillStyle = '#6a4a28'; ctx.fillRect(-4, -9, 9, 4); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.8; ctx.strokeRect(-4, -9, 9, 4); ctx.fillStyle = col; ctx.fillRect(-4, -9, 9, 1.4);
    };

    // civ-flavoured lobby text must exist for the AI/civ picker; make sure the AI knows how to use the unit lists
    try { Object.keys(CIV_DEFS).forEach(ck => { if (!CIV_DEFS[ck].bonusText) CIV_DEFS[ck].bonusText = civBonusText(ck); }); } catch (e) { }
    console.log('v47d civs ok');
})();
