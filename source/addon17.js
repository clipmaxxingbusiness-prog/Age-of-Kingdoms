// ======================================================================
// v17.0 — Imperial Age, full upgrade lines, blacksmith chains, economy techs
// ======================================================================
AGES[3] = { name: 'CASTLE AGE', nextName: 'Imperial Age', cost: { food: 1000, gold: 800 }, time: 40 };
AGES[4] = { name: 'IMPERIAL AGE', nextName: null, cost: null, time: 0 };
AGE_NAMES[4] = 'Imperial Age';
const AGE_SHORT17 = { 1: 'Dark Age', 2: 'Feudal Age', 3: 'Castle Age', 4: 'Imperial Age' };

// ------------------------------------------------------------ new base units
Object.assign(UNIT_DEFS, {
    spearman: { name: 'Spearman', icon: '🔱', cost: { food: 35, wood: 25 }, trainTime: 7, hp: 60, atk: 7, armor: 0, range: 34, speed: 108, sight: 250, bonusVs: [{ vs: 'cavalry', add: 12 }], ageReq: 2 },
    camel_rider: { name: 'Camel Rider', icon: '🐪', cost: { food: 55, gold: 60 }, trainTime: 12, hp: 100, atk: 10, armor: 0, range: 30, speed: 150, sight: 280, isCavalry: true, isCamel: true, bonusVs: [{ vs: 'cavalry', add: 9 }], ageReq: 3 },
    cavalry_archer: { name: 'Cavalry Archer', icon: '🏹', cost: { wood: 40, gold: 70 }, trainTime: 13, hp: 70, atk: 7, armor: 0, range: 170, speed: 150, sight: 300, isRanged: true, isCavalry: true, ageReq: 3 }
});
Object.assign(SOLDIER, { spearman: { body: '#7a6a44', cloth: 'half', helm: 'cap', shield: 'round', wpn: 'spear' } });
Object.assign(HORSE, {
    camel_rider: { coat: '#cdb07a', mane: '#6b5330', barding: 'cloth', size: 1.0, rider: 'light', camel: true },
    cavalry_archer: { coat: '#8d6a42', mane: '#3b2614', barding: null, size: 0.94, rider: 'archer' }
});
UNIT_DEFS.knight.ageReq = 3; UNIT_DEFS.scout.ageReq = 2; UNIT_DEFS.archer.ageReq = 2; UNIT_DEFS.skirmisher.ageReq = 2; UNIT_DEFS.priest.ageReq = 2;
UNIT_DEFS.militia.name = 'Militia'; UNIT_DEFS.archer.name = 'Archer'; UNIT_DEFS.knight.name = 'Knight';
BUILDING_DEFS.barracks.trains.splice(1, 0, 'spearman');
BUILDING_DEFS.stable.trains.splice(2, 0, 'camel_rider', 'cavalry_archer');   // (cavalry archers moved here until the Archery Range gets a second page)

// which civs have which of the new units (the others can't train them)
const CAMEL_CIVS = ['byzantines', 'persians', 'saracens', 'turks', 'berbers', 'indians', 'bengalis', 'dravidians', 'ethiopians', 'malians', 'tatars'];
const HORSEARCHER_CIVS = ['mongols', 'huns', 'tatars', 'cumans', 'magyars', 'turks', 'persians', 'saracens', 'byzantines', 'chinese', 'koreans', 'japanese', 'indians', 'berbers', 'slavs'];
const NOHORSE_CIVS = ['aztecs', 'mayans', 'incas'];
Object.keys(CIV_DEFS).forEach(ck => {
    const c = CIV_DEFS[ck]; c.noUnits = c.noUnits || []; c.noTechs = c.noTechs || [];
    if (!CAMEL_CIVS.includes(ck)) { c.noUnits.push('camel_rider'); c.noTechs.push('heavy_camel'); }
    if (!HORSEARCHER_CIVS.includes(ck)) { c.noUnits.push('cavalry_archer'); c.noTechs.push('parthian_tactics', 'heavy_cavalry_archer'); }
    if (NOHORSE_CIVS.includes(ck) || (c.lacks || []).includes('knight')) c.noTechs.push('cavalier', 'paladin_upgrade');
    if (NOHORSE_CIVS.includes(ck)) c.noTechs.push('bloodlines', 'husbandry', 'scale_barding', 'chain_barding', 'plate_barding', 'light_cavalry', 'hussar');
});

// ------------------------------------------------------------ techs
const T17 = {};
function mk17(id, name, icon, cost, time, age, req, desc, effects, extra) {
    T17[id] = Object.assign({ name, icon, cost, time, age, req: req || null, desc, effects, std: true }, extra || {});
}
// -- Town Center
mk17('loom', 'Loom', '🧵', { food: 50, wood: 40 }, 14, 1, null, 'Villagers have +15 HP and +1 armor', [{ stat: 'hp', who: 'villager', add: 15 }, { stat: 'armor', who: 'villager', add: 1 }]);
const GATHER_ALL17 = ['gatherWood', 'gatherForage', 'gatherFarm', 'gatherGold', 'gatherStone', 'gatherHunt'];
mk17('wheelbarrow', 'Wheelbarrow', '🛒', { food: 175, wood: 50 }, 20, 2, null, 'Villagers move 10% faster and work 5% faster', [{ stat: 'speed', who: 'villager', mult: 1.10 }].concat(GATHER_ALL17.map(s => ({ stat: s, who: 'villager', mult: 1.05, hide: true }))));
mk17('hand_cart', 'Hand Cart', '🛒', { food: 300, wood: 200 }, 28, 4, 'wheelbarrow', 'Villagers move 10% faster and work 5% faster', [{ stat: 'speed', who: 'villager', mult: 1.10 }].concat(GATHER_ALL17.map(s => ({ stat: s, who: 'villager', mult: 1.05, hide: true }))));
mk17('town_watch', 'Town Watch', '👁️', { food: 75 }, 18, 2, null, 'Buildings see 2 tiles farther', [{ stat: 'sight', who: 'building', add: 80 }]);
mk17('town_patrol', 'Town Patrol', '🔭', { food: 300, gold: 200 }, 24, 3, 'town_watch', 'Buildings see 2 more tiles', [{ stat: 'sight', who: 'building', add: 80 }]);
// -- Mill / Lumber camp / Mining camp
[['horse_collar', 'Horse Collar', 2, null, { food: 75, wood: 75 }], ['heavy_plow', 'Heavy Plow', 3, 'horse_collar', { food: 125, wood: 125 }], ['crop_rotation', 'Crop Rotation', 4, 'heavy_plow', { food: 250, wood: 250 }]]
    .forEach(([id, n, a, r, c]) => mk17(id, n, '🌾', c, 20 + a * 4, a, r, 'Farmers work 15% faster', [{ stat: 'gatherFarm', who: 'villager', mult: 1.15 }]));
[['double_bit_axe', 'Double-Bit Axe', 2, null, { food: 100, wood: 50 }], ['bow_saw', 'Bow Saw', 3, 'double_bit_axe', { food: 150, wood: 100 }], ['two_man_saw', 'Two-Man Saw', 4, 'bow_saw', { food: 300, wood: 200 }]]
    .forEach(([id, n, a, r, c]) => mk17(id, n, '🪓', c, 20 + a * 4, a, r, 'Lumberjacks work 15% faster', [{ stat: 'gatherWood', who: 'villager', mult: 1.15 }]));
[['gold_mining', 'Gold Mining', 2, null, { food: 100, wood: 75 }, 'gatherGold', 'Gold miners'], ['gold_shaft', 'Gold Shaft Mining', 3, 'gold_mining', { food: 200, wood: 150 }, 'gatherGold', 'Gold miners'],
 ['stone_mining', 'Stone Mining', 2, null, { food: 100, wood: 75 }, 'gatherStone', 'Stone miners'], ['stone_shaft', 'Stone Shaft Mining', 3, 'stone_mining', { food: 200, wood: 150 }, 'gatherStone', 'Stone miners']]
    .forEach(([id, n, a, r, c, st, who]) => mk17(id, n, '⛏️', c, 20 + a * 4, a, r, `${who} work 15% faster`, [{ stat: st, who: 'villager', mult: 1.15 }]));
// -- Blacksmith: melee attack, ranged attack, three armor chains
mk17('forging', 'Forging', '⚔️', { food: 150, gold: 40 }, 16, 2, null, 'Melee units deal +4 attack', [{ stat: 'atk', who: 'melee', add: 2 }]);
mk17('iron_casting', 'Iron Casting', '⚔️', { food: 220, gold: 120 }, 22, 3, 'forging', 'Melee units deal +4 more attack', [{ stat: 'atk', who: 'melee', add: 2 }]);
mk17('blast_furnace', 'Blast Furnace', '⚔️', { food: 275, gold: 225 }, 28, 4, 'iron_casting', 'Melee units deal +6 more attack', [{ stat: 'atk', who: 'melee', add: 3 }]);
mk17('fletching', 'Fletching', '🏹', { food: 100, gold: 60 }, 16, 2, null, 'Ranged units & towers deal +4 attack and reach 15 farther', [{ stat: 'atk', who: ['ranged', 'tower'], add: 2 }, { stat: 'range', who: ['ranged', 'tower'], add: 15 }]);
mk17('bodkin_arrow', 'Bodkin Arrow', '🏹', { food: 200, gold: 100 }, 22, 3, 'fletching', 'Ranged units & towers deal +4 more attack and reach 10 farther', [{ stat: 'atk', who: ['ranged', 'tower'], add: 2 }, { stat: 'range', who: ['ranged', 'tower'], add: 10 }]);
mk17('bracer', 'Bracer', '🏹', { food: 300, gold: 200 }, 28, 4, 'bodkin_arrow', 'Ranged units & towers deal +6 more attack and reach 10 farther', [{ stat: 'atk', who: ['ranged', 'tower'], add: 3 }, { stat: 'range', who: ['ranged', 'tower'], add: 10 }]);
[['scale_mail', 'Scale Mail Armor', 2, null, { food: 100 }, 2, 'infantry', 'Infantry'], ['chain_mail', 'Chain Mail Armor', 3, 'scale_mail', { food: 200, gold: 100 }, 2, 'infantry', 'Infantry'], ['plate_mail', 'Plate Mail Armor', 4, 'chain_mail', { food: 300, gold: 150 }, 3, 'infantry', 'Infantry'],
 ['scale_barding', 'Scale Barding Armor', 2, null, { food: 150 }, 2, 'cavalry', 'Cavalry'], ['chain_barding', 'Chain Barding Armor', 3, 'scale_barding', { food: 250, gold: 150 }, 2, 'cavalry', 'Cavalry'], ['plate_barding', 'Plate Barding Armor', 4, 'chain_barding', { food: 350, gold: 200 }, 3, 'cavalry', 'Cavalry'],
 ['padded_archer', 'Padded Archer Armor', 2, null, { food: 100 }, 2, 'ranged', 'Ranged units'], ['leather_archer', 'Leather Archer Armor', 3, 'padded_archer', { food: 150, gold: 150 }, 2, 'ranged', 'Ranged units'], ['ring_archer', 'Ring Archer Armor', 4, 'leather_archer', { food: 250, gold: 250 }, 3, 'ranged', 'Ranged units']]
    .forEach(([id, n, a, r, c, amt, who, w]) => mk17(id, n, '🛡️', c, 16 + a * 4, a, r, `${w} gain +${amt} armor`, [{ stat: 'armor', who, add: amt }]));
// -- Barracks
mk17('man_at_arms', 'Man-at-Arms', '🗡️', { food: 100, gold: 40 }, 20, 2, null, 'Upgrades Militia: +20 HP, +4 attack', [{ stat: 'hp', who: 'militia', add: 10 }, { stat: 'atk', who: 'militia', add: 2 }]);
mk17('long_swordsman', 'Long Swordsman', '🗡️', { food: 150, gold: 65 }, 24, 3, 'man_at_arms', 'Upgrades to Long Swordsman: +30 HP, +6 attack', [{ stat: 'hp', who: 'militia', add: 15 }, { stat: 'atk', who: 'militia', add: 3 }]);
mk17('two_handed_swordsman', 'Two-Handed Swordsman', '🗡️', { food: 300, gold: 100 }, 28, 4, 'long_swordsman', 'Upgrades to Two-Handed Swordsman: +20 HP, +6 attack, +1 armor', [{ stat: 'hp', who: 'militia', add: 10 }, { stat: 'atk', who: 'militia', add: 3 }, { stat: 'armor', who: 'militia', add: 1 }]);
mk17('champion', 'Champion', '🏆', { food: 750, gold: 350 }, 36, 4, 'two_handed_swordsman', 'Upgrades to Champion: +30 HP, +6 attack, +1 armor', [{ stat: 'hp', who: 'militia', add: 15 }, { stat: 'atk', who: 'militia', add: 3 }, { stat: 'armor', who: 'militia', add: 1 }]);
mk17('pikeman', 'Pikeman', '🔱', { food: 215, gold: 90 }, 24, 3, null, 'Upgrades Spearmen to Pikemen: +20 HP, +4 attack, +8 vs cavalry', [{ stat: 'hp', who: 'spearman', add: 10 }, { stat: 'atk', who: 'spearman', add: 2 }, { stat: 'bonusVs', who: 'spearman', vs: 'cavalry', add: 4, hide: true }]);
mk17('halberdier', 'Halberdier', '🔱', { food: 300, gold: 300 }, 30, 4, 'pikeman', 'Upgrades to Halberdier: +20 HP, +6 attack, +1 armor, +8 vs cavalry', [{ stat: 'hp', who: 'spearman', add: 10 }, { stat: 'atk', who: 'spearman', add: 3 }, { stat: 'armor', who: 'spearman', add: 1 }, { stat: 'bonusVs', who: 'spearman', vs: 'cavalry', add: 4, hide: true }]);
mk17('squires', 'Squires', '🏃', { food: 200, gold: 100 }, 22, 3, null, 'Infantry move 10% faster', [{ stat: 'speed', who: 'infantry', mult: 1.10 }]);
mk17('arson', 'Arson', '🔥', { food: 250, gold: 150 }, 26, 4, null, 'Infantry deal +6 attack against buildings', [{ stat: 'bonusVs', who: 'infantry', vs: 'building', add: 3 }]);
// -- Archery range
mk17('crossbowman', 'Crossbowman', '🏹', { food: 125, gold: 75 }, 24, 3, null, 'Upgrades Archers to Crossbowmen: +20 HP, +4 attack', [{ stat: 'hp', who: 'archer', add: 10 }, { stat: 'atk', who: 'archer', add: 2 }]);
mk17('arbalester', 'Arbalester', '🏹', { food: 350, gold: 300 }, 30, 4, 'crossbowman', 'Upgrades to Arbalester: +20 HP, +6 attack', [{ stat: 'hp', who: 'archer', add: 10 }, { stat: 'atk', who: 'archer', add: 3 }]);
mk17('elite_skirmisher', 'Elite Skirmisher', '🛡️', { food: 230, wood: 130 }, 24, 3, null, 'Upgrades Skirmishers: +10 HP, +4 attack, +12 range', [{ stat: 'hp', who: 'skirmisher', add: 5 }, { stat: 'atk', who: 'skirmisher', add: 2 }, { stat: 'range', who: 'skirmisher', add: 10 }]);
mk17('thumb_ring', 'Thumb Ring', '💍', { food: 300, wood: 250 }, 24, 3, null, 'Archers & cavalry archers fire 15% faster', [{ stat: 'rof', who: ['archerline', 'cavarcher'], mult: 1.15 }]);
mk17('parthian_tactics', 'Parthian Tactics', '🏇', { food: 200, gold: 250 }, 24, 3, null, 'Cavalry archers gain +2 armor', [{ stat: 'armor', who: 'cavarcher', add: 2 }]);
mk17('heavy_cavalry_archer', 'Heavy Cavalry Archer', '🏹', { food: 900, gold: 500 }, 34, 4, null, 'Upgrades Cavalry Archers: +40 HP, +4 attack, +1 armor', [{ stat: 'hp', who: 'cavalry_archer', add: 20 }, { stat: 'atk', who: 'cavalry_archer', add: 2 }, { stat: 'armor', who: 'cavalry_archer', add: 1 }]);
// -- Stable
mk17('light_cavalry', 'Light Cavalry', '🐎', { food: 150, gold: 50 }, 22, 3, null, 'Upgrades Scouts: +20 HP, +3 attack', [{ stat: 'hp', who: 'scout', add: 20 }, { stat: 'atk', who: 'scout', add: 3 }]);
mk17('hussar', 'Hussar', '🐎', { food: 300, gold: 300 }, 28, 4, 'light_cavalry', 'Upgrades to Hussar: +20 HP, +3 attack, +5% speed', [{ stat: 'hp', who: 'scout', add: 20 }, { stat: 'atk', who: 'scout', add: 3 }, { stat: 'speed', who: 'scout', mult: 1.05, hide: true }]);
mk17('cavalier', 'Cavalier', '🐴', { food: 300, gold: 300 }, 30, 4, null, 'Upgrades Knights to Cavaliers: +40 HP, +8 attack, +1 armor', [{ stat: 'hp', who: 'knight', add: 20 }, { stat: 'atk', who: 'knight', add: 4 }, { stat: 'armor', who: 'knight', add: 1 }]);
mk17('paladin_upgrade', 'Paladin', '🏇', { food: 700, gold: 450 }, 40, 4, 'cavalier', 'Upgrades to Paladin: +60 HP, +8 attack, +1 armor', [{ stat: 'hp', who: 'knight', add: 30 }, { stat: 'atk', who: 'knight', add: 4 }, { stat: 'armor', who: 'knight', add: 1 }]);
mk17('heavy_camel', 'Heavy Camel Rider', '🐪', { food: 300, gold: 300 }, 28, 4, null, 'Upgrades Camel Riders: +60 HP, +8 attack, +1 armor', [{ stat: 'hp', who: 'camel_rider', add: 30 }, { stat: 'atk', who: 'camel_rider', add: 4 }, { stat: 'armor', who: 'camel_rider', add: 1 }]);
mk17('bloodlines', 'Bloodlines', '🧬', { food: 150, gold: 100 }, 24, 2, null, 'Cavalry have +20 HP', [{ stat: 'hp', who: 'cavalry', add: 10 }]);
mk17('husbandry', 'Husbandry', '🐴', { food: 150 }, 20, 2, null, 'Cavalry move 8% faster', [{ stat: 'speed', who: 'cavalry', mult: 1.08 }]);
Object.assign(RESEARCH_DEFS, T17);
delete RESEARCH_DEFS.armor;   // replaced by the three Blacksmith armor chains

BUILDING_DEFS.town_center.researches = ['loom', 'wheelbarrow', 'hand_cart', 'town_watch', 'town_patrol'];
BUILDING_DEFS.mill.researches = ['horse_collar', 'heavy_plow', 'crop_rotation'];
BUILDING_DEFS.lumber_camp.researches = ['double_bit_axe', 'bow_saw', 'two_man_saw'];
BUILDING_DEFS.mining_camp.researches = ['gold_mining', 'gold_shaft', 'stone_mining', 'stone_shaft'];
BUILDING_DEFS.blacksmith.researches = ['forging', 'iron_casting', 'blast_furnace', 'fletching', 'bodkin_arrow', 'bracer', 'scale_mail', 'chain_mail', 'plate_mail', 'scale_barding', 'chain_barding', 'plate_barding', 'padded_archer', 'leather_archer', 'ring_archer'];
BUILDING_DEFS.barracks.researches = ['man_at_arms', 'long_swordsman', 'two_handed_swordsman', 'champion', 'pikeman', 'halberdier', 'squires', 'arson'];
BUILDING_DEFS.archery_range.researches = ['crossbowman', 'arbalester', 'elite_skirmisher', 'thumb_ring', 'parthian_tactics', 'heavy_cavalry_archer'];
BUILDING_DEFS.stable.researches = ['light_cavalry', 'hussar', 'cavalier', 'paladin_upgrade', 'heavy_camel', 'bloodlines', 'husbandry'];

// ------------------------------------------------------------ gates (age, prerequisites, civ restrictions)
function civNoTech17(civ, k) { const c = CIV_DEFS[civ]; return !!(c && (c.noTechs || []).includes(k)); }
function unitAgeReq17(k) { const d = UNIT_DEFS[k]; return d.ageReq || (d.isUnique ? 3 : 1); }
function unitLockText17(k, fac) { const a = unitAgeReq17(k); return fac.age < a ? AGE_SHORT17[a] : ''; }
function techAgeReq17(k) { const t = RESEARCH_DEFS[k]; return t.age || (t.civReq ? 3 : 1); }
// '' = available, 'hidden' = not offered to this civ / earlier step missing, otherwise the age that is needed
function techLockText17(k, fac) {
    const t = RESEARCH_DEFS[k];
    if (!t || t.hidden) return 'hidden';
    if (t.civReq && t.civReq !== fac.civ) return 'hidden';
    if (civNoTech17(fac.civ, k)) return 'hidden';
    if (t.req && !fac.upgrades[t.req]) return 'hidden';
    const a = techAgeReq17(k);
    return fac.age < a ? AGE_SHORT17[a] : '';
}
const _qut17 = queueUnitTraining;
queueUnitTraining = function (bld, unitType) {
    const fac = factions[bld.owner], d = UNIT_DEFS[unitType];
    if (fac && d) {
        if (civLacks(fac.civ, unitType) || (CIV_DEFS[fac.civ].noUnits || []).includes(unitType)) return;
        const lock = unitLockText17(unitType, fac);
        if (lock) { if (bld.owner === 'player') showToast(`${d.name} needs the ${lock}.`, 'amber'); return; }
    }
    return _qut17(bld, unitType);
};
const _qr17 = queueResearch;
queueResearch = function (bld, techKey) {
    const fac = factions[bld.owner], t = RESEARCH_DEFS[techKey];
    if (fac && t) {
        const lock = techLockText17(techKey, fac);
        if (lock) { if (lock !== 'hidden' && bld.owner === 'player') showToast(`${t.name} needs the ${lock}.`, 'amber'); return; }
    }
    return _qr17(bld, techKey);
};

// ------------------------------------------------------------ unit upgrade lines change the unit's name
const UNIT_LINES17 = {
    militia: [['man_at_arms', 'Man-at-Arms'], ['long_swordsman', 'Long Swordsman'], ['two_handed_swordsman', 'Two-Handed Swordsman'], ['champion', 'Champion']],
    spearman: [['pikeman', 'Pikeman'], ['halberdier', 'Halberdier']],
    skirmisher: [['elite_skirmisher', 'Elite Skirmisher']],
    archer: [['crossbowman', 'Crossbowman'], ['arbalester', 'Arbalester']],
    scout: [['light_cavalry', 'Light Cavalry'], ['hussar', 'Hussar']],
    knight: [['cavalier', 'Cavalier'], ['paladin_upgrade', 'Paladin']],
    camel_rider: [['heavy_camel', 'Heavy Camel Rider']],
    cavalry_archer: [['heavy_cavalry_archer', 'Heavy Cavalry Archer']]
};
Object.entries(UNIT_LINES17).forEach(([u, tiers]) => {
    const base = UNIT_DEFS[u].name || u;
    Object.defineProperty(UNIT_DEFS[u], 'name', {
        enumerable: true, configurable: true,
        get() { let n = base; try { const up = factions.player.upgrades || {}; tiers.forEach(([t, nm]) => { if (up[t]) n = nm; }); } catch (e) {} return n; },
        set(v) { }
    });
});

// ------------------------------------------------------------ menu text: show the real (doubled) combat numbers
const fixDoubled17 = s => (s || '').replace(/\+(\d+)( attack| Attack| Atk| HP)\b/g, (m, n, w) => '+' + (n * 2) + w)
    .replace(/(\+\d+ (?:attack|Attack|Atk|HP)[^\n]*?(?:and|,) \+)(\d+)( in the)/g, (m, a, n, z) => a + (n * 2) + z);
Object.keys(RESEARCH_DEFS).forEach(k => { const t = RESEARCH_DEFS[k]; if (!t.std && t.desc) t.desc = fixDoubled17(t.desc); });
const _cbt17 = civBonusText;
civBonusText = function (key) {
    let s = fixDoubled17(_cbt17(key));
    const c = CIV_DEFS[key], no = (c.noUnits || []).map(u => UNIT_DEFS[u].name + 's');
    if (no.length) s = s.replace('• Unique Units:', '• Cannot train: ' + no.join(', ') + '\n• Unique Units:');
    return s;
};
Object.keys(CIV_DEFS).forEach(ck => { CIV_DEFS[ck].bonusText = civBonusText(ck); });

// ------------------------------------------------------------ AI: research upgrades, reach the Imperial Age, respect the new gates
const AI_TECH_ORDER17 = ['loom', 'double_bit_axe', 'horse_collar', 'gold_mining', 'wheelbarrow', 'forging', 'scale_mail', 'fletching', 'padded_archer', 'man_at_arms', 'bow_saw', 'heavy_plow', 'gold_shaft', 'bloodlines', 'scale_barding',
    'iron_casting', 'chain_mail', 'bodkin_arrow', 'leather_archer', 'long_swordsman', 'crossbowman', 'pikeman', 'light_cavalry', 'thumb_ring', 'chain_barding', 'town_watch',
    'two_man_saw', 'crop_rotation', 'blast_furnace', 'plate_mail', 'bracer', 'ring_archer', 'two_handed_swordsman', 'arbalester', 'halberdier', 'cavalier', 'plate_barding', 'hussar', 'hand_cart'];
const _ai17 = updateEnemyAI;
updateEnemyAI = function (fac, dt) {
    _ai17(fac, dt);
    fac._t17 = (fac._t17 || 0) + dt;
    if (fac._t17 < 7) return;
    fac._t17 = 0;
    const fId = fac.id, mine = buildings.filter(b => b.owner === fId && b.built);
    // age up to the Imperial Age once the game is well along
    const tc = mine.find(b => b.type === 'town_center');
    if (tc && fac.age === 3 && gameTime > 780 && tc.queue.length === 0 && canAfford(fId, AGES[3].cost)) queueAgeAdvance(tc);
    // one research per cycle: unique techs first, then the standard order; keep a small reserve so units can still be trained
    const nextAge = AGES[fac.age] && AGES[fac.age].cost && (fac.age < 3 || gameTime > 780) ? AGES[fac.age].cost : null;   // save up for the next age first
    const afford = (c, k) => Object.entries(c).every(([r, v]) => fac.resources[r] >= v + (r === 'food' ? 90 : 40) + (nextAge && k !== 'loom' ? (nextAge[r] || 0) : 0));
    const idle = mine.filter(b => b.queue.length === 0 && BUILDING_DEFS[b.type].researches);
    let pick = null;
    for (const b of idle) {
        if (b.type === 'town_center') continue;
        const uniq = BUILDING_DEFS[b.type].researches.filter(k => RESEARCH_DEFS[k].civReq === fac.civ && !fac.upgrades[k] && !techLockText17(k, fac));
        for (const k of uniq) if (afford(researchCost(k, fId), k)) { pick = [b, k]; break; }
        if (pick) break;
    }
    if (!pick) for (const k of AI_TECH_ORDER17) {
        if (fac.upgrades[k] || techLockText17(k, fac)) continue;
        const b = idle.find(x => BUILDING_DEFS[x.type].researches.includes(k));
        if (b && afford(researchCost(k, fId), k)) { pick = [b, k]; break; }
    }
    if (pick) queueResearch(pick[0], pick[1]);
};
const _apu17 = aiPickUnit;
aiPickUnit = function (fac, bld, fallback, chance) {
    let r = _apu17(fac, bld, fallback, chance);
    const noUnits = CIV_DEFS[fac.civ].noUnits || [];
    if (r === fallback) {
        if (fallback === 'militia' && fac.age >= 2 && Math.random() < 0.35) r = 'spearman';
        if (fallback === 'knight' && fac.age >= 3 && Math.random() < 0.3) { const o = ['camel_rider', 'cavalry_archer'].filter(u => !noUnits.includes(u)); if (o.length) r = o[Math.floor(Math.random() * o.length)]; }
    }
    const bad = u => !UNIT_DEFS[u] || unitLockText17(u, fac) || civLacks(fac.civ, u) || noUnits.includes(u);
    if (bad(r)) r = fallback === 'knight' ? 'scout' : fallback;
    if (bad(r)) r = 'militia';
    return r;
};
