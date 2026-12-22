// ======================================================================
// v15.0 — Batch 4: 18 more civs (40 in total)
// Italians, Portuguese, Ethiopians, Malians, Berbers, Khmer, Malay, Burmese, Vietnamese,
// Cumans, Lithuanians, Tatars, Burgundians, Sicilians, Poles, Bohemians, Dravidians, Bengalis
// ======================================================================

// ---------------------------------------------------------------- unique units
const UU15 = {
    genoese_crossbowman: { name: 'Genoese Crossbowman', icon: '🏹', cost: { food: 50, gold: 45 }, trainTime: 10, hp: 65, atk: 14, armor: 1, range: 215, speed: 108, sight: 260, isRanged: true, bonusVs: [{ vs: 'cavalry', add: 6 }] },
    organ_gun:           { name: 'Organ Gun', icon: '🔫', cost: { wood: 60, gold: 60 }, trainTime: 14, hp: 70, atk: 16, armor: 0, range: 190, speed: 82, sight: 250, isRanged: true, bonusVs: [{ vs: 'building', add: 6 }] },
    shotelai:            { name: 'Shotelai Warrior', icon: '🗡️', cost: { food: 50, gold: 25 }, trainTime: 8, hp: 60, atk: 19, armor: 0, range: 28, speed: 130, sight: 240 },
    gbeto:               { name: 'Gbeto', icon: '🎯', cost: { food: 50, gold: 30 }, trainTime: 9, hp: 65, atk: 15, armor: 1, range: 140, speed: 118, sight: 250, isRanged: true },
    camel_archer:        { name: 'Camel Archer', icon: '🐪', cost: { wood: 50, gold: 50 }, trainTime: 12, hp: 85, atk: 12, armor: 1, range: 175, speed: 150, sight: 300, isRanged: true, isCavalry: true, isCamel: true },
    ballista_elephant:   { name: 'Ballista Elephant', icon: '🐘', cost: { wood: 75, gold: 80 }, trainTime: 17, hp: 250, atk: 15, armor: 2, range: 135, speed: 88, sight: 300, isRanged: true, isCavalry: true, radius: 19 },
    karambit_warrior:    { name: 'Karambit Warrior', icon: '🔪', cost: { food: 30, gold: 12 }, trainTime: 6, hp: 50, atk: 11, armor: 0, range: 26, speed: 125, sight: 230 },
    arambai:             { name: 'Arambai', icon: '🏹', cost: { wood: 55, gold: 45 }, trainTime: 12, hp: 80, atk: 17, armor: 0, range: 120, speed: 150, sight: 280, isRanged: true, isCavalry: true },
    rattan_archer:       { name: 'Rattan Archer', icon: '🎋', cost: { wood: 45, gold: 45 }, trainTime: 10, hp: 55, atk: 12, armor: 2, range: 215, speed: 112, sight: 280, isRanged: true },
    kipchak:             { name: 'Kipchak', icon: '🏹', cost: { wood: 55, gold: 45 }, trainTime: 11, hp: 75, atk: 12, armor: 0, range: 180, speed: 158, sight: 300, isRanged: true, isCavalry: true },
    leitis:              { name: 'Leitis', icon: '🐎', cost: { food: 75, gold: 50 }, trainTime: 12, hp: 145, atk: 19, armor: 4, range: 30, speed: 138, sight: 280, isCavalry: true },
    keshik:              { name: 'Keshik', icon: '🐎', cost: { food: 60, gold: 40 }, trainTime: 10, hp: 120, atk: 15, armor: 2, range: 30, speed: 142, sight: 290, isCavalry: true },
    coustillier:         { name: 'Coustillier', icon: '🐴', cost: { food: 75, gold: 50 }, trainTime: 12, hp: 135, atk: 17, armor: 3, range: 30, speed: 142, sight: 280, isCavalry: true, bonusVs: [{ vs: 'infantry', add: 4 }] },
    serjeant:            { name: 'Serjeant', icon: '🛡️', cost: { food: 60, gold: 30 }, trainTime: 10, hp: 105, atk: 12, armor: 4, range: 28, speed: 102, sight: 240 },
    winged_hussar:       { name: 'Winged Hussar', icon: '🪽', cost: { food: 70, gold: 70 }, trainTime: 12, hp: 150, atk: 18, armor: 3, range: 32, speed: 152, sight: 290, isCavalry: true },
    hussite_wagon:       { name: 'Hussite Wagon', icon: '🛒', cost: { wood: 70, gold: 60 }, trainTime: 14, hp: 190, atk: 12, armor: 4, range: 120, speed: 105, sight: 270, isRanged: true, isCavalry: true, radius: 17 },
    urumi_swordsman:     { name: 'Urumi Swordsman', icon: '⚔️', cost: { food: 55, gold: 25 }, trainTime: 9, hp: 90, atk: 15, armor: 1, range: 28, speed: 112, sight: 240 },
    ratha:               { name: 'Ratha', icon: '🏺', cost: { wood: 55, gold: 55 }, trainTime: 13, hp: 120, atk: 14, armor: 1, range: 115, speed: 148, sight: 280, isRanged: true, isCavalry: true, radius: 16 }
};
Object.assign(UNIT_DEFS, UU15);

// ---------------------------------------------------------------- unique techs
const effs15 = (list, stat, who, extra) => list.map(s => Object.assign({ stat: s, who }, extra));
Object.assign(RESEARCH_DEFS, {
    pavise: { name: 'Pavise (Italians)', icon: '🛡️', cost: { food: 120, gold: 90 }, time: 15, desc: 'Foot archers gain +1 armor and +10 HP',
        effects: [{ stat: 'armor', who: 'footarcher', add: 1 }, { stat: 'hp', who: 'footarcher', add: 10 }] },
    arquebus: { name: 'Arquebus (Portuguese)', icon: '🔫', cost: { food: 150, gold: 110 }, time: 16, desc: 'Gunpowder units gain +30 range and +2 attack',
        effects: [{ stat: 'range', who: 'gunpowder', add: 30 }, { stat: 'atk', who: 'gunpowder', add: 2 }] },
    royal_heirs: { name: 'Royal Heirs (Ethiopians)', icon: '👑', cost: { food: 120, gold: 80 }, time: 14, desc: 'Shotelai Warriors are trained twice as fast',
        effects: [{ stat: 'trainTime', who: 'shotelai', mult: 0.5 }] },
    farimba: { name: 'Farimba (Malians)', icon: '🐎', cost: { food: 140, gold: 90 }, time: 15, desc: 'Cavalry gain +5 attack',
        effects: [{ stat: 'atk', who: 'cavalry', add: 5 }] },
    maghrebi_camels: { name: 'Maghrebi Camels (Berbers)', icon: '🐪', cost: { food: 140, gold: 100 }, time: 15, desc: 'Camel units slowly regenerate health',
        effects: [{ stat: 'regen', who: 'camel', add: 0.5 }] },
    tusk_swords: { name: 'Tusk Swords (Khmer)', icon: '🐘', cost: { food: 120, gold: 100 }, time: 15, desc: 'Ballista Elephants gain +3 attack',
        effects: [{ stat: 'atk', who: 'ballista_elephant', add: 3 }] },
    forced_levy: { name: 'Forced Levy (Malay)', icon: '📜', cost: { food: 120, gold: 90 }, time: 14, desc: 'Militia and Karambit Warriors cost no gold',
        effects: [{ stat: 'cost', who: ['militia', 'karambit_warrior'], res: 'gold', mult: 0 }] },
    manipur_cavalry: { name: 'Manipur Cavalry (Burmese)', icon: '🏇', cost: { food: 130, gold: 90 }, time: 15, desc: 'Arambai gain +4 attack and +1 armor',
        effects: [{ stat: 'atk', who: 'arambai', add: 4 }, { stat: 'armor', who: 'arambai', add: 1 }] },
    chatras: { name: 'Chatras (Vietnamese)', icon: '☂️', cost: { wood: 120, gold: 100 }, time: 15, desc: 'Rattan Archers gain +20 HP and +1 armor',
        effects: [{ stat: 'hp', who: 'rattan_archer', add: 20 }, { stat: 'armor', who: 'rattan_archer', add: 1 }] },
    steppe_husbandry: { name: 'Steppe Husbandry (Cumans)', icon: '🐴', cost: { food: 140, wood: 90 }, time: 14, desc: 'Scouts and Kipchaks are trained twice as fast',
        effects: [{ stat: 'trainTime', who: ['scout', 'kipchak'], mult: 0.5 }] },
    hill_forts: { name: 'Hill Forts (Lithuanians)', icon: '⛰️', cost: { stone: 130, food: 110 }, time: 16, desc: 'Town Centers gain +30% HP and Watch Towers +30 range',
        effects: [{ stat: 'hp', who: 'town_center', mult: 1.30 }, { stat: 'range', who: 'tower', add: 30 }] },
    silk_armor: { name: 'Silk Armor (Tatars)', icon: '🧵', cost: { food: 130, gold: 80 }, time: 14, desc: 'Scouts and Keshiks gain +2 armor',
        effects: [{ stat: 'armor', who: ['scout', 'keshik'], add: 2 }] },
    vineyards: { name: 'Burgundian Vineyards (Burgundians)', icon: '🍇', cost: { food: 120, wood: 100 }, time: 15, desc: 'Farmers work 20% faster',
        effects: [{ stat: 'gatherFarm', who: 'villager', mult: 1.20 }] },
    first_crusade: { name: 'First Crusade (Sicilians)', icon: '✝️', cost: { food: 150, gold: 100 }, time: 16, desc: 'Infantry gain +1 armor and +15 HP',
        effects: [{ stat: 'armor', who: 'infantry', add: 1 }, { stat: 'hp', who: 'infantry', add: 15 }] },
    szlachta: { name: 'Szlachta Privileges (Poles)', icon: '👑', cost: { food: 130, gold: 60 }, time: 15, desc: 'Knights cost 60% less gold',
        effects: [{ stat: 'cost', who: 'knight', res: 'gold', mult: 0.4 }] },
    wagenburg: { name: 'Wagenburg Tactics (Bohemians)', icon: '🛡️', cost: { wood: 140, gold: 90 }, time: 15, desc: 'Hussite Wagons gain +2 armor and +15% speed',
        effects: [{ stat: 'armor', who: 'hussite_wagon', add: 2 }, { stat: 'speed', who: 'hussite_wagon', mult: 1.15 }] },
    medical_corps: { name: 'Medical Corps (Dravidians)', icon: '⚕️', cost: { food: 130, gold: 60 }, time: 14, desc: 'Infantry regenerate health',
        effects: [{ stat: 'regen', who: 'infantry', add: 0.5 }] },
    paiks: { name: 'Paiks (Bengalis)', icon: '🏺', cost: { food: 120, gold: 90 }, time: 14, desc: 'Rathas attack 30% faster',
        effects: [{ stat: 'rof', who: 'ratha', mult: 1.30 }] }
});

// ---------------------------------------------------------------- civs
Object.assign(CIV_DEFS, {
    italians: {
        name: 'Italians', archStyle: 'italian', units: ['genoese_crossbowman'], techs: ['pavise'],
        bonuses: [
            { stat: 'rof', who: 'footarcher', mult: 1.10, text: 'Foot archers attack 10% faster' },
            { stat: 'gatherGold', who: 'villager', mult: 1.10, text: 'Gold miners work 10% faster' }
        ],
        team: [], teamPending: 'Docks and fishing ships cost less (needs ships)'
    },
    portuguese: {
        name: 'Portuguese', archStyle: 'portuguese', units: ['organ_gun'], techs: ['arquebus'],
        bonuses: [
            { stat: 'cost', who: 'military', res: 'gold', mult: 0.85, text: 'Military units cost 15% less gold' },
            { stat: 'sight', who: 'military', add: 40, text: 'Military units see 1 tile farther' }
        ],
        team: [], teamPending: 'Ships have more HP and see farther (needs ships)'
    },
    ethiopians: {
        name: 'Ethiopians', archStyle: 'ethiopian', units: ['shotelai'], techs: ['royal_heirs'],
        start: { food: 100, gold: 100 }, lacks: ['knight'],
        bonuses: [
            { stat: 'rof', who: 'archerline', mult: 1.18, text: 'Archers attack 18% faster' },
            { stat: 'trainSpeed', who: 'barracks', mult: 1.15, text: 'Barracks work 15% faster' }
        ],
        team: [ { stat: 'trainSpeed', who: 'archery_range', mult: 1.15, text: 'Archery Ranges work 15% faster' } ]
    },
    malians: {
        name: 'Malians', archStyle: 'malian', units: ['gbeto'], techs: ['farimba'],
        bonuses: [
            { stat: 'cost', who: 'building', res: 'wood', mult: 0.85, text: 'Buildings cost 15% less wood' },
            { stat: 'gatherGold', who: 'villager', mult: 1.15, text: 'Gold miners work 15% faster' }
        ],
        team: [], teamPending: 'Universities research faster (needs universities)'
    },
    berbers: {
        name: 'Berbers', archStyle: 'berber', units: ['camel_archer'], techs: ['maghrebi_camels'],
        bonuses: [
            { stat: 'speed', who: 'villager', mult: 1.10, text: 'Villagers move 10% faster' },
            { stat: 'cost', who: 'cavalry', mult: 0.85, minAge: 2, text: 'Cavalry cost 15% less from the Feudal Age' }
        ],
        team: [ { stat: 'speed', who: 'cavalry', mult: 1.05, text: 'Cavalry move 5% faster' } ]
    },
    khmer: {
        name: 'Khmer', archStyle: 'khmer', units: ['ballista_elephant'], techs: ['tusk_swords'],
        bonuses: [
            { stat: 'gatherForage', who: 'villager', mult: 1.15, text: 'Foragers work 15% faster' },
            { stat: 'speed', who: 'ballista_elephant', mult: 1.10, text: 'Ballista Elephants move 10% faster' }
        ],
        team: [], teamPending: 'Scorpions have more range (needs siege)'
    },
    malay: {
        name: 'Malay', archStyle: 'malay', units: ['karambit_warrior'], techs: ['forced_levy'],
        bonuses: [
            { stat: 'trainSpeed', who: 'town_center', mult: 1.20, text: 'Town Centers train villagers 20% faster' },
            { stat: 'hp', who: 'infantry', add: 10, text: 'Infantry have +10 HP' }
        ],
        team: [], teamPending: 'Docks work faster (needs ships)'
    },
    burmese: {
        name: 'Burmese', archStyle: 'burmese', units: ['arambai'], techs: ['manipur_cavalry'],
        bonuses: [
            { stat: 'gatherWood', who: 'villager', mult: 1.10, text: 'Lumberjacks work 10% faster' },
            { stat: 'atk', who: 'infantry', add: 1, minAge: 2, maxAge: 2, text: 'Infantry have +1 attack in the Feudal Age and +2 in the Castle Age' },
            { stat: 'atk', who: 'infantry', add: 2, minAge: 3, hide: true }
        ],
        team: [], teamPending: 'Relics are visible on the map (needs relics)'
    },
    vietnamese: {
        name: 'Vietnamese', archStyle: 'vietnamese', units: ['rattan_archer'], techs: ['chatras'],
        bonuses: [
            { stat: 'hp', who: 'archerline', mult: 1.10, minAge: 2, maxAge: 2, text: 'Archers have +10% HP in the Feudal Age and +20% in the Castle Age' },
            { stat: 'hp', who: 'archerline', mult: 1.20, minAge: 3, hide: true },
            { stat: 'trainSpeed', who: 'archery_range', mult: 1.20, text: 'Archery Ranges work 20% faster' }
        ],
        team: [ { stat: 'sight', who: 'villager', add: 40, text: 'Villagers see 1 tile farther' } ]
    },
    cumans: {
        name: 'Cumans', archStyle: 'cuman', units: ['kipchak'], techs: ['steppe_husbandry'],
        bonuses: [
            { stat: 'cost', who: 'town_center', mult: 0.80, text: 'Town Centers cost 20% less' },
            { stat: 'speed', who: 'cavalry', mult: 1.05, minAge: 2, text: 'Cavalry move 5% faster from the Feudal Age' }
        ],
        team: [ { stat: 'hp', who: 'wall', mult: 1.25, text: 'Walls & Gates have +25% HP' } ]
    },
    lithuanians: {
        name: 'Lithuanians', archStyle: 'lithuanian', units: ['leitis'], techs: ['hill_forts'],
        bonuses: [
            { stat: 'atk', who: 'knightline', add: 1, minAge: 2, maxAge: 2, text: 'Knights have +1 attack in the Feudal Age and +2 in the Castle Age' },
            { stat: 'atk', who: 'knightline', add: 2, minAge: 3, hide: true },
            { stat: 'gatherHunt', who: 'villager', mult: 1.20, text: 'Hunters work 20% faster' }
        ],
        team: [], teamPending: 'Monasteries and relics (needs relics)'
    },
    tatars: {
        name: 'Tatars', archStyle: 'tatar', units: ['keshik'], techs: ['silk_armor'],
        bonuses: [
            { stat: 'atk', who: 'cavalry', mult: 1.08, minAge: 3, text: 'Cavalry deal 8% more damage from the Castle Age' },
            { stat: 'hp', who: 'cavarcher', mult: 1.15, text: 'Cavalry archers have +15% HP' }
        ],
        team: [ { stat: 'sight', who: 'cavalry', add: 80, text: 'Cavalry see 2 tiles farther' } ]
    },
    burgundians: {
        name: 'Burgundians', archStyle: 'burgundian', units: ['coustillier'], techs: ['vineyards'],
        bonuses: [
            { stat: 'cost', who: 'knightline', mult: 0.85, minAge: 2, text: 'Knights cost 15% less from the Feudal Age' },
            { stat: 'hp', who: 'knightline', mult: 1.10, minAge: 3, text: 'Knights have +10% HP in the Castle Age' }
        ],
        team: [ { stat: 'gatherFarm', who: 'villager', mult: 1.05, text: 'Farmers work 5% faster' } ]
    },
    sicilians: {
        name: 'Sicilians', archStyle: 'sicilian', units: ['serjeant'], techs: ['first_crusade'],
        bonuses: [
            { stat: 'armor', who: 'military', add: 1, minAge: 3, text: 'Military units have +1 armor from the Castle Age' },
            { stat: 'gatherForage', who: 'villager', mult: 1.10, text: 'Foragers work 10% faster' }
        ],
        team: [], teamPending: 'Donjons and castles (needs castles)'
    },
    poles: {
        name: 'Poles', archStyle: 'polish', units: ['winged_hussar'], techs: ['szlachta'],
        bonuses: [
            { stat: 'regen', who: 'villager', add: 0.4, text: 'Villagers regenerate health' },
            { stat: 'cost', who: 'stable', mult: 0.80, text: 'Stables cost 20% less' }
        ],
        team: [ { stat: 'sight', who: 'scout', add: 80, text: 'Scout Cavalry see 2 tiles farther' } ]
    },
    bohemians: {
        name: 'Bohemians', archStyle: 'bohemian', units: ['hussite_wagon'], techs: ['wagenburg'],
        bonuses: [
            { stat: 'cost', who: 'blacksmith', mult: 0.50, text: 'Blacksmiths cost 50% less' },
            { stat: 'cost', who: ['barracks', 'archery_range', 'stable'], mult: 0.85, text: 'Military buildings cost 15% less' }
        ],
        team: [], teamPending: 'Gunpowder research is cheaper (needs gunpowder techs)'
    },
    dravidians: {
        name: 'Dravidians', archStyle: 'dravidian', units: ['urumi_swordsman'], techs: ['medical_corps'], lacks: ['knight'],
        bonuses: [
            { stat: 'armor', who: 'infantry', add: 1, minAge: 2, text: 'Infantry have +1 armor from the Feudal Age' },
            { stat: 'gatherWood', who: 'villager', mult: 1.05, text: 'Lumberjacks work 5% faster' }
        ],
        team: [ { stat: 'trainSpeed', who: 'barracks', mult: 1.10, text: 'Barracks work 10% faster' } ]
    },
    bengalis: {
        name: 'Bengalis', archStyle: 'bengali', units: ['ratha'], techs: ['paiks'], lacks: ['knight'],
        bonuses: [
            { stat: 'armor', who: 'cavalry', add: 1, minAge: 3, text: 'Cavalry have +1 armor in the Castle Age' },
            { stat: 'popBonus', who: 'house', add: 3, text: 'Houses support 3 more population' }
        ],
        team: [], teamPending: 'Ships and docks (needs ships)'
    }
});
UNIT_GROUPS.gunpowder = (k, d) => k === 'janissary' || k === 'conquistador' || k === 'organ_gun';


// who builds / researches what
['genoese_crossbowman', 'organ_gun', 'rattan_archer'].forEach(u => BUILDING_DEFS.archery_range.trains.push(u));
['shotelai', 'gbeto', 'karambit_warrior', 'serjeant', 'urumi_swordsman'].forEach(u => BUILDING_DEFS.barracks.trains.push(u));
['camel_archer', 'ballista_elephant', 'arambai', 'kipchak', 'leitis', 'keshik', 'coustillier', 'winged_hussar', 'hussite_wagon', 'ratha'].forEach(u => BUILDING_DEFS.stable.trains.push(u));
Object.keys(RESEARCH_DEFS).filter(t => ['pavise', 'arquebus', 'royal_heirs', 'farimba', 'maghrebi_camels', 'tusk_swords', 'forced_levy', 'manipur_cavalry', 'chatras', 'steppe_husbandry', 'hill_forts', 'silk_armor', 'vineyards', 'first_crusade', 'szlachta', 'wagenburg', 'medical_corps', 'paiks'].includes(t))
    .forEach(t => BUILDING_DEFS.monastery.researches.push(t));

// ---------------------------------------------------------------- building styles
Object.assign(ARCH_LABELS, {
    italian: 'Italian Terracotta', portuguese: 'Azulejo Whitewash', ethiopian: 'Ethiopian Stone', malian: 'Sahel Mud-Brick', berber: 'Berber Kasbah',
    khmer: 'Khmer Laterite', malay: 'Malay Stilt-House', burmese: 'Burmese Teak', vietnamese: 'Vietnamese Timber', cuman: 'Cuman Camp',
    lithuanian: 'Lithuanian Log', tatar: 'Tatar Khanate', burgundian: 'Burgundian Brick', sicilian: 'Sicilian Norman', polish: 'Polish Brick Gothic',
    bohemian: 'Bohemian Gothic', dravidian: 'Dravidian Temple Stone', bengali: 'Bengali Terracotta'
});
Object.assign(ARCH_STYLES, {
    italian:    { top: '#d9a47c', trim: '#9a3412', wall: '#e8d9bd' },
    portuguese: { top: '#f4efe2', trim: '#1d4ed8', wall: '#ece5d2' },
    ethiopian:  { top: '#a3a57f', trim: '#7c2d12', wall: '#97997a' },
    malian:     { top: '#c49a6c', trim: '#5b3a1a', wall: '#b88b5c' },
    berber:     { top: '#d9c19a', trim: '#1e6a6a', wall: '#cfb78e' },
    khmer:      { top: '#8f8a78', trim: '#b8860b', wall: '#85806e' },
    malay:      { top: '#8a6a3c', trim: '#166534', wall: '#7d5f35', planks: true },
    burmese:    { top: '#b8863b', trim: '#7f1d1d', wall: '#a97b33', planks: true },
    vietnamese: { top: '#a5713a', trim: '#b91c1c', wall: '#98662f', planks: true },
    cuman:      { top: '#b6a47a', trim: '#92400e', wall: '#a99770' },
    lithuanian: { top: '#8c6a4a', trim: '#14532d', wall: '#7f5f40', planks: true },
    tatar:      { top: '#c2a878', trim: '#1e3a8a', wall: '#b79d6b' },
    burgundian: { top: '#c9b8a2', trim: '#6d28d9', wall: '#bfae98' },
    sicilian:   { top: '#e9d3a8', trim: '#047857', wall: '#decb9d' },
    polish:     { top: '#c8a98d', trim: '#b91c1c', wall: '#bda083' },
    bohemian:   { top: '#b9a58a', trim: '#be123c', wall: '#ae9a7f' },
    dravidian:  { top: '#c9a27a', trim: '#92400e', wall: '#bf9770' },
    bengali:    { top: '#c7b28a', trim: '#0f766e', wall: '#bca680' }
});

// link the new civs to their units/techs and rebuild the menu text
Object.keys(CIV_DEFS).forEach(ck => {
    const c = CIV_DEFS[ck];
    c.units.forEach(u => { UNIT_DEFS[u].isUnique = ck; });
    c.techs.forEach(t => { RESEARCH_DEFS[t].civReq = ck; });
    c.bonusText = civBonusText(ck);
});


// ---------------------------------------------------------------- crests
const crestShield = (id, inner, fill, stroke) => `<svg width="34" height="36" viewBox="0 0 36 38"><path d="M4 3 H32 V19 C32 29 18 35 18 35 C18 35 4 29 4 19 Z" fill="${fill || '#f8fafc'}" stroke="${stroke || '#d4af37'}" stroke-width="2.4"/>${inner}</svg>`;
const crestRound = (c, inner, rim) => `<svg width="34" height="36" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.5" fill="${c}" stroke="${rim || '#f3cf7a'}" stroke-width="2.5"/>${inner}</svg>`;
const GOLD15 = '#facc15', BR15 = '#78350f';
Object.assign(NEW_CRESTS, {
    italians: c => crestRound(c, `<path d="M18 8 C13 9 8 12 6 18 C10 15 14 14 17 15 L17 28 H19 V15 C22 14 26 15 30 18 C28 12 23 9 18 8 Z" fill="${GOLD15}" stroke="${BR15}" stroke-width="0.9"/><circle cx="18" cy="8" r="1.8" fill="#fde68a"/>`),
    portuguese: c => crestShield('p', `<g fill="#1d4ed8" stroke="${c}" stroke-width="1.2"><rect x="14.5" y="6" width="7" height="8" rx="1.5"/><rect x="14.5" y="22" width="7" height="8" rx="1.5"/><rect x="6.5" y="14" width="7" height="8" rx="1.5"/><rect x="22.5" y="14" width="7" height="8" rx="1.5"/><rect x="14.5" y="14" width="7" height="8" rx="1.5"/></g>`),
    ethiopians: c => crestRound(c, `<path d="M18 5 L21 13 L30 13 L23 18.5 L26 27.5 L18 22 L10 27.5 L13 18.5 L6 13 L15 13 Z" fill="${GOLD15}" stroke="${BR15}" stroke-width="0.9"/><circle cx="18" cy="17.5" r="2.4" fill="${c}"/>`),
    malians: c => crestRound(c, `<path d="M8 28 V16 H11 V11 H14 V8 H15.5 V11 H16.5 V6 H17.5 V11 H18.5 V6 H19.5 V11 H20.5 V8 H22 V11 H25 V16 H28 V28 Z" fill="${GOLD15}" stroke="${BR15}" stroke-width="0.9"/><path d="M16 28 V21 A2 2 0 0 1 20 21 V28 Z" fill="${c}"/>`),
    berbers: c => crestRound(c, `<g stroke="${GOLD15}" stroke-width="3" stroke-linecap="round"><line x1="18" y1="7" x2="18" y2="29"/><line x1="11" y1="9" x2="25" y2="9"/><line x1="11" y1="27" x2="25" y2="27"/><line x1="9" y1="18" x2="15" y2="18"/><line x1="21" y1="18" x2="27" y2="18"/></g><circle cx="18" cy="18" r="2" fill="${c}"/>`),
    khmer: c => crestRound(c, `<g fill="${GOLD15}" stroke="${BR15}" stroke-width="0.9"><path d="M15 28 V15 L18 5 L21 15 V28 Z"/><path d="M6 28 V19 L9 12 L12 19 V28 Z"/><path d="M24 28 V19 L27 12 L30 19 V28 Z"/></g><rect x="5" y="27.5" width="26" height="2" fill="${BR15}"/>`),
    malay: c => crestRound(c, `<path d="M22 6 A12 12 0 1 0 22 30 A9.5 9.5 0 1 1 22 6 Z" fill="${GOLD15}" stroke="${BR15}" stroke-width="0.9"/><path d="M25 12 L26.4 15.6 L30 15.8 L27.2 18 L28.2 21.6 L25 19.6 L21.8 21.6 L22.8 18 L20 15.8 L23.6 15.6 Z" fill="#fde68a" stroke="${BR15}" stroke-width="0.6"/>`),
    burmese: c => crestRound(c, `<g fill="${GOLD15}" stroke="${BR15}" stroke-width="0.9"><path d="M18 4 L20 9 H16 Z"/><path d="M14 9 H22 L24 15 H12 Z"/><path d="M11 15 H25 L28 22 H8 Z"/><rect x="7" y="22" width="22" height="6"/></g><circle cx="18" cy="25" r="2" fill="${c}"/>`),
    vietnamese: c => crestRound(c, `<path d="M18 5 L21.3 13.6 L30.5 14 L23.3 19.8 L25.8 28.6 L18 23.6 L10.2 28.6 L12.7 19.8 L5.5 14 L14.7 13.6 Z" fill="${GOLD15}" stroke="${BR15}" stroke-width="0.9"/>`),
    cumans: c => crestRound(c, `<g stroke="${GOLD15}" stroke-width="3" stroke-linecap="round" fill="none"><path d="M18 7 V29"/><path d="M10 11 C10 17 14 19 18 19 C22 19 26 17 26 11"/><path d="M12 27 H24"/></g>`),
    lithuanians: c => crestShield('l', `<g stroke="${c}" stroke-width="3.2" stroke-linecap="round"><line x1="18" y1="6" x2="18" y2="30"/><line x1="11" y1="12" x2="25" y2="12"/><line x1="13" y1="19" x2="23" y2="19"/></g>`, '#f8fafc', '#d4af37'),
    tatars: c => crestRound(c, `<g stroke="${GOLD15}" stroke-width="2.2" stroke-linecap="round"><line x1="18" y1="5" x2="18" y2="31"/></g><circle cx="18" cy="9" r="4.4" fill="${GOLD15}" stroke="${BR15}" stroke-width="0.9"/><g stroke="${GOLD15}" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M18 13 C10 15 8 21 10 28"/><path d="M18 13 C26 15 28 21 26 28"/><path d="M18 13 C15 18 15 23 16 28"/><path d="M18 13 C21 18 21 23 20 28"/></g>`),
    burgundians: c => crestShield('b', `<g stroke="${c}" stroke-width="3.6" stroke-linecap="round"><line x1="8" y1="8" x2="28" y2="28"/><line x1="28" y1="8" x2="8" y2="28"/></g><g fill="#facc15" stroke="${BR15}" stroke-width="0.6"><circle cx="18" cy="18" r="2.6"/><circle cx="8" cy="8" r="1.6"/><circle cx="28" cy="8" r="1.6"/></g>`),
    sicilians: c => crestRound(c, `<g stroke="${GOLD15}" stroke-width="3" stroke-linecap="round" fill="none"><path d="M18 18 C18 12 20 8 24 7"/><path d="M18 18 C22 22 22 26 20 30"/><path d="M18 18 C13 20 9 20 6 17"/></g><circle cx="18" cy="18" r="3.2" fill="#fde68a" stroke="${BR15}" stroke-width="0.8"/>`),
    poles: c => crestShield('po', `<path d="M18 7 L22 12 L30 10 L26 17 L28 24 L22 22 L18 30 L14 22 L8 24 L10 17 L6 10 L14 12 Z" fill="${c}" stroke="#0f172a" stroke-width="1"/><path d="M14 5 L16 8 L18 4.5 L20 8 L22 5 L22 9 H14 Z" fill="${GOLD15}" stroke="${BR15}" stroke-width="0.6"/>`),
    bohemians: c => crestShield('bo', `<path d="M10 7 H26 C26 14 22 17 19.6 18 L19.6 25 L25 29 H11 L16.4 25 L16.4 18 C14 17 10 14 10 7 Z" fill="${c}" stroke="#0f172a" stroke-width="1.2"/><path d="M12 9 H24" stroke="#fde68a" stroke-width="1.6"/>`),
    dravidians: c => crestRound(c, `<g fill="${GOLD15}" stroke="${BR15}" stroke-width="0.9"><ellipse cx="14" cy="14" rx="7" ry="3.4" transform="rotate(25 14 14)"/><path d="M19.5 17 L25 21 L23 14 Z" transform="translate(-1 -1)"/><ellipse cx="22" cy="24" rx="7" ry="3.4" transform="rotate(-25 22 24)"/><path d="M16.5 21 L11 17 L12.5 25 Z" transform="translate(0 1)"/></g><circle cx="11" cy="12.6" r="0.9" fill="${c}"/><circle cx="25" cy="22.4" r="0.9" fill="${c}"/>`),
    bengalis: c => crestRound(c, `<circle cx="18" cy="19" r="9.5" fill="${GOLD15}" stroke="${BR15}" stroke-width="1"/><path d="M10 12 L9 6 L15 10 Z M26 12 L27 6 L21 10 Z" fill="${GOLD15}" stroke="${BR15}" stroke-width="0.9"/><g stroke="#1f2937" stroke-width="1.6" stroke-linecap="round"><line x1="13" y1="13.4" x2="15" y2="16"/><line x1="23" y1="13.4" x2="21" y2="16"/><line x1="18" y1="11" x2="18" y2="15"/><line x1="10.6" y1="19" x2="13" y2="19.4"/><line x1="25.4" y1="19" x2="23" y2="19.4"/></g><circle cx="14.6" cy="18.6" r="1.1" fill="#1f2937"/><circle cx="21.4" cy="18.6" r="1.1" fill="#1f2937"/><path d="M16.4 22 H19.6 L18 24 Z" fill="#1f2937"/>`)
});

// ---------------------------------------------------------------- unit art
Object.assign(SKIN9, {
    ethiopians: '#6b4226', malians: '#5a3a22', berbers: '#b9814f', khmer: '#b98456', malay: '#b5835a', burmese: '#c4915e', vietnamese: '#d2a476',
    tatars: '#d9a46a', cumans: '#d2a476', dravidians: '#8a5a3a', bengalis: '#9a6a40', portuguese: '#e0ae80', sicilians: '#e0ae80', italians: '#e6b88a'
});
Object.assign(CIV_HELM, {
    ethiopians: 'cap', malians: 'turban', berbers: 'turban', khmer: 'cap', malay: 'turban', burmese: 'cap', vietnamese: 'conehat',
    tatars: 'fur', cumans: 'fur', dravidians: 'turban', bengalis: 'turban'
});
Object.assign(SOLDIER, {
    genoese_crossbowman: { body: '#2f5a8a', cloth: 'tabard', helm: 'sallet',   shield: 'pavise',  wpn: 'crossbow' },
    organ_gun:           { body: '#5a3a2a', cloth: 'half',   helm: 'morion',   shield: null,      wpn: 'musket' },
    shotelai:            { body: null,      cloth: 'loin',   helm: 'cap',     shield: 'buckler', wpn: 'katana' },
    gbeto:               { body: null,      cloth: 'loin',   helm: 'turban',     shield: 'buckler', wpn: 'javelin' },
    karambit_warrior:    { body: null,      cloth: 'loin',   helm: 'turban',   shield: null,      wpn: 'katana' },
    rattan_archer:       { body: '#a08a3a', cloth: 'half',   helm: 'conehat',  shield: null,      wpn: 'longbow' },
    serjeant:            { body: '#9aa4ae', cloth: 'tabard', helm: 'kettle',   shield: 'kite',    wpn: 'axe' },
    urumi_swordsman:     { body: null,      cloth: 'loin',   helm: 'turban',   shield: 'buckler', wpn: 'katana' }
});
Object.assign(HORSE, {
    camel_archer:      { coat: '#d2b27a', mane: '#6b5330', barding: 'cloth', size: 1.02, rider: 'archer', camel: true },
    ballista_elephant: { mount: 'elephant', size: 1.0 },
    arambai:           { coat: '#7a5a3a', mane: '#2a1a0e', barding: null,    size: 0.95, rider: 'light' },
    kipchak:           { coat: '#8a6a40', mane: '#2a1a0e', barding: null,    size: 0.92, rider: 'archer' },
    leitis:            { coat: '#3b3b44', mane: '#101014', barding: 'steel', size: 1.06, rider: 'cata' },
    keshik:            { coat: '#33241a', mane: '#120c08', barding: 'cloth', size: 1.0,  rider: 'sipahi' },
    coustillier:       { coat: '#e4ddcc', mane: '#8a8479', barding: 'cloth', size: 1.04, rider: 'knight' },
    winged_hussar:     { coat: '#ddd8cd', mane: '#8a8479', barding: 'cloth', size: 1.06, rider: 'paladin', wings: true },
    hussite_wagon:     { mount: 'hwagon', size: 1.0 },
    ratha:             { mount: 'chariot', size: 1.0 }
});
KNIGHT_LINE.push('leitis', 'coustillier');

// a tall shield for the Genoese crossbowmen
const _ds15 = drawShield9;
drawShield9 = function (kind, col, civ) {
    if (kind !== 'pavise') return _ds15(kind, col, civ);
    ctx.save(); ctx.translate(-8.2, 0);
    ctx.fillStyle = '#e9e4d6'; ctx.fillRect(-3.4, -8, 6.8, 17); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.9; ctx.strokeRect(-3.4, -8, 6.8, 17);
    ctx.fillStyle = col; ctx.fillRect(-3.4, -8, 6.8, 5); ctx.fillRect(-0.9, -3, 1.8, 12);
    ctx.restore();
};

// ballista on top of the elephant (Khmer)
const _de15 = drawElephant9;
drawElephant9 = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
    _de15(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t);
    if (u.type !== 'ballista_elephant') return;
    const sk = skin9(civ), hb = moving ? -Math.abs(Math.sin(ph * 0.55)) * 1.3 : 0;
    ctx.save(); ctx.translate(0, hb - 4);
    ctx.fillStyle = '#6b4423'; ctx.fillRect(-12, -26, 24, 6); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.9; ctx.strokeRect(-12, -26, 24, 6);
    ctx.fillStyle = '#7a5530'; ctx.fillRect(-12, -22, 24, 3);
    // crew
    ctx.fillStyle = '#8a6b44'; ctx.fillRect(-8, -31, 4.8, 5.6); circ9(-5.6, -34, 2.8, sk, OUT9); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(-5.6, -34.4, 2.9, Math.PI, 0); ctx.fill();
    // ballista frame + bow arms + bolt
    const rec = attacking ? Math.max(0, Math.sin(t * 10 + u.id)) * 3 : 0;
    line9(-2, -28, 14, -28, '#5b3d20', 2.2);
    line9(8, -35, 8, -22, '#4a3320', 2.4);
    ctx.strokeStyle = '#4a3320'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(8, -36); ctx.quadraticCurveTo(13, -28, 8, -21); ctx.stroke();
    ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(8, -36); ctx.lineTo(1 - rec, -28); ctx.lineTo(8, -21); ctx.stroke();
    line9(1 - rec, -28, 22, -28, '#cbd5e1', 1.4); poly9([[22, -29.6], [26, -28], [22, -26.4]], '#cfd6dd', OUT9);
    line9(0, -26, 0, -40, '#6b4423', 1.5); poly9([[0, -40], [7 + Math.sin(t * 6 + u.id) * 1.2, -38], [0, -35.5]], col, OUT9);
    ctx.restore();
};

// Winged Hussar wings, Hussite wagon, Ratha chariot
const _dr15 = drawRider9;
drawRider9 = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
    const H = HORSE[u.type];
    if (H && H.mount === 'hwagon') { drawHussite15(u, col, civ, moving, ph, attacking, t); return; }
    if (H && H.mount === 'chariot') { drawRatha15(u, col, civ, moving, ph, attacking, t); return; }
    if (H && H.wings) {
        ctx.save();
        const fl = moving ? Math.sin(ph * 0.9) * 2.5 : Math.sin(t * 2 + u.id) * 0.8;
        [-1, 1].forEach(side => {
            for (let i = 0; i < 6; i++) {
                const a = -1.15 + i * 0.22;
                ctx.save(); ctx.translate(-6, -13); ctx.rotate(a + side * 0.12 + fl * 0.03);
                ctx.fillStyle = i % 2 ? '#f1f1ea' : '#e2e2d8'; ctx.beginPath(); ctx.ellipse(-12 - i * 0.5, 0, 12.5 - i * 0.7, 1.9, 0, 0, 6.3); ctx.fill();
                ctx.strokeStyle = OUT9; ctx.lineWidth = 0.6; ctx.stroke(); ctx.restore();
            }
        });
        ctx.restore();
    }
    _dr15(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t);
};
function drawHussite15(u, col, civ, moving, ph, attacking, t) {
    const sk = skin9(civ), W = '#6b4a2a', WD = '#4a3320';
    ctx.save(); ctx.translate(0, -3 + (moving ? -Math.abs(Math.sin(ph * 0.7)) * 0.5 : 0)); ctx.lineCap = 'round';
    [[34, 3]].forEach(([ox, oy]) => {
        [[-5, 0], [4, 1.5]].forEach(([lx, off]) => line9(ox + lx, oy + 4, ox + lx + Math.sin((moving ? Math.sin(ph * 0.7) : 0) + off) * 2, oy + 11, '#2b1d12', 2.2));
        ctx.fillStyle = '#5b4c3a'; ctx.beginPath(); ctx.ellipse(ox, oy + 1, 10, 5.4, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
        circ9(ox + 10, oy - 1, 3.3, '#5b4c3a', OUT9);
    });
    line9(10, 0, 28, 0, WD, 2);
    [[-10, 8], [8, 8]].forEach(([wx, wy]) => { circ9(wx, wy, 6, WD, OUT9); circ9(wx, wy, 5, '#7c5a34'); circ9(wx, wy, 1.4, '#9aa4ae');
        for (let k = 0; k < 4; k++) { const a = (moving ? ph * 0.9 : 0) + k * Math.PI / 4; line9(wx - Math.cos(a) * 5, wy - Math.sin(a) * 5, wx + Math.cos(a) * 5, wy + Math.sin(a) * 5, WD, 1); } });
    // iron-clad box with hussite banner
    ctx.fillStyle = '#6a7480'; ctx.fillRect(-19, -13, 38, 18); ctx.strokeStyle = OUT9; ctx.lineWidth = 1.2; ctx.strokeRect(-19, -13, 38, 18);
    ctx.fillStyle = '#7d8793'; ctx.fillRect(-19, -13, 38, 4);
    for (let k = 0; k < 6; k++) circ9(-15 + k * 6, -7, 1, '#3f4752');
    ctx.fillStyle = col; ctx.fillRect(-19, -1, 38, 3);
    // firing slits and a gunner
    for (let k = 0; k < 3; k++) { ctx.fillStyle = '#1c1410'; ctx.fillRect(-12 + k * 11, -9.5, 5, 2); }
    const flash = attacking && Math.sin(t * 12 + u.id) > 0.6;
    line9(14, -9, 28, -10, '#3f4752', 2.6); if (flash) circ9(30, -10, 3.2, '#fde68a');
    ctx.fillStyle = '#8a6b44'; ctx.fillRect(-4, -19, 5, 6); circ9(-1.5, -22, 2.8, sk, OUT9); ctx.fillStyle = '#9aa4ae'; ctx.beginPath(); ctx.arc(-1.5, -22.4, 2.9, Math.PI, 0); ctx.fill();
    line9(-14, -13, -14, -26, '#6b4423', 1.5); poly9([[-14, -26], [-6 + Math.sin(t * 6 + u.id) * 1.2, -24], [-14, -21.5]], col, OUT9);
    // the chalice on the side
    poly9([[-2, -3], [6, -3], [3.6, 0], [3.6, 3], [5, 4], [-1, 4], [0.4, 3], [0.4, 0]], '#facc15', OUT9);
    ctx.restore();
}
function drawRatha15(u, col, civ, moving, ph, attacking, t) {
    const sk = skin9(civ), gal = moving ? Math.sin(ph * 0.9) : 0;
    ctx.save(); ctx.translate(0, -3 + (moving ? -Math.abs(gal) * 0.8 : 0)); ctx.lineCap = 'round';
    // two horses
    [[2, 3], [-2, -3]].forEach(([dy, ox], i) => {
        const hx = 26 + ox;
        [[-8, 0], [-4, 0.6], [6, 0.3], [9, 0.9]].forEach(([lx, off]) => { const a = moving ? Math.sin(ph * 0.9 + off * 3.14) * 0.7 : 0; line9(hx + lx, 5 + dy, hx + lx + Math.sin(a) * 5, 12 + dy, '#3b2a1b', 2); });
        ctx.fillStyle = i ? '#7a5a3a' : '#9a7448'; ctx.beginPath(); ctx.ellipse(hx, 1 + dy, 11, 5.4, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
        poly9([[hx + 8, -2 + dy], [hx + 14, -7 + dy], [hx + 17, -4 + dy], [hx + 12, 3 + dy]], i ? '#7a5a3a' : '#9a7448', OUT9);
        poly9([[hx + 8.5, -3 + dy], [hx + 11, -9 + dy], [hx + 12.4, -7.4 + dy]], col, OUT9);
    });
    line9(8, 0, 30, 0, '#4a3320', 2);
    // wheel + platform
    circ9(-2, 8, 7.5, '#4a3320', OUT9); circ9(-2, 8, 6.2, '#8a6238');
    for (let k = 0; k < 6; k++) { const a = (moving ? ph * 0.9 : 0) + k * Math.PI / 3; line9(-2 - Math.cos(a) * 6, 8 - Math.sin(a) * 6, -2 + Math.cos(a) * 6, 8 + Math.sin(a) * 6, '#4a3320', 1); }
    circ9(-2, 8, 1.5, '#d4af37');
    ctx.fillStyle = '#c0902f'; ctx.fillRect(-14, -8, 24, 9); ctx.strokeStyle = OUT9; ctx.lineWidth = 1.1; ctx.strokeRect(-14, -8, 24, 9);
    ctx.fillStyle = col; ctx.fillRect(-14, -8, 24, 2.6); ctx.fillStyle = shadeHexColor(col, 25); ctx.fillRect(-14, -8, 24, 0.9);
    for (let k = 0; k < 4; k++) circ9(-11 + k * 6, -3, 1, '#7a5a1a');
    // parasol / canopy
    line9(-2, -8, -2, -24, '#5b3d20', 1.4); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-14, -24); ctx.quadraticCurveTo(-2, -34, 10, -24); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 0.9; ctx.stroke();
    ctx.fillStyle = '#e9d9a8'; ctx.fillRect(-14, -24.6, 24, 1.4);
    // archer + driver
    const pull = attacking ? 2 + Math.sin(t * 14 + u.id) * 1.5 : 0.5;
    [[-8, -8], [3, -8]].forEach(([ax, ay], i) => {
        ctx.fillStyle = i ? '#8a6b44' : '#2f6b4a'; ctx.fillRect(ax - 2.4, ay - 8, 4.8, 8); circ9(ax, ay - 11, 2.9, sk, OUT9);
        ctx.fillStyle = '#e9d9a8'; ctx.beginPath(); ctx.arc(ax, ay - 11.4, 3, Math.PI, 0); ctx.fill();
        if (!i) { ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ax + 5, ay - 6, 6, -1.1, 1.1); ctx.stroke(); line9(ax + 5, ay - 6, ax + 14, ay - 6, '#e0d3a8', 0.9);
            ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 0.6; ctx.beginPath(); ctx.moveTo(ax + 7.5, ay - 11); ctx.lineTo(ax + 5.5 - pull, ay - 6); ctx.lineTo(ax + 7.5, ay - 1); ctx.stroke(); }
    });
    ctx.restore();
}

// Organ gun: a cart with a fan of barrels (Portuguese) — drawn instead of an infantry figure
const _df15 = drawFoot9;
drawFoot9 = function (u, def, fac, col, civ, moving, ph, bob, swing, attacking, t) {
    if (u.type !== 'organ_gun') return _df15(u, def, fac, col, civ, moving, ph, bob, swing, attacking, t);
    const sk = skin9(civ);
    ctx.save(); ctx.translate(0, -2); ctx.lineCap = 'round';
    line9(-12, 4, -22, 7, '#4a3320', 2.2);
    [[-4, 8], [8, 8]].forEach(([wx, wy]) => { circ9(wx, wy, 5.4, '#4a3320', OUT9); circ9(wx, wy, 4.4, '#8a6238');
        for (let k = 0; k < 4; k++) { const a = (moving ? ph * 0.9 : 0) + k * Math.PI / 4; line9(wx - Math.cos(a) * 4.4, wy - Math.sin(a) * 4.4, wx + Math.cos(a) * 4.4, wy + Math.sin(a) * 4.4, '#4a3320', 0.9); } });
    ctx.fillStyle = '#6b4a2a'; ctx.fillRect(-10, -4, 22, 9); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.strokeRect(-10, -4, 22, 9);
    ctx.fillStyle = col; ctx.fillRect(-10, -4, 22, 2.4);
    const flash = attacking && Math.sin(t * 12 + u.id) > 0.5;
    for (let k = 0; k < 5; k++) { const a = -0.5 + k * 0.25; line9(6, -2, 6 + Math.cos(a) * 15, -2 + Math.sin(a) * 15, '#3f4752', 2.4); if (flash && k % 2 === 0) circ9(6 + Math.cos(a) * 17, -2 + Math.sin(a) * 17, 2.2, '#fde68a'); }
    ctx.fillStyle = '#7d5a3a'; ctx.fillRect(-9, -11, 5, 7); circ9(-6.5, -14, 2.9, sk, OUT9); ctx.fillStyle = '#a9b2bc'; ctx.beginPath(); ctx.arc(-6.5, -14.6, 3, Math.PI, 0); ctx.fill();
    ctx.restore();
};
