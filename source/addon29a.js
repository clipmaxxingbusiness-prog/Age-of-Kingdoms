// v29.0 — the full AoE2 roster (56 civs): 16 new civs, renames, castle-only unique units, foot scouts, building restrictions
(function () {
    // ------------------------------------------------------------ helpers
    function U(base, over) {
        const b = UNIT_DEFS[base], o = {};
        Object.keys(b).forEach(k => { const d = Object.getOwnPropertyDescriptor(b, k); if (d && 'value' in d) o[k] = d.value; });
        delete o.isUnique; delete o.bonusVs; delete o.civilian24;
        return Object.assign(o, over);
    }
    const T = (name, icon, cost, time, age, desc, effects) => ({ name, icon, cost, time, age, desc, effects, std: false });

    // ------------------------------------------------------------ new units
    const NU = {
        composite_bowman:   U('archer',    { name: 'Composite Bowman',   icon: '🏹', cost: { wood: 40, gold: 45 }, hp: 52, atk: 11, range: 215, speed: 112, trainTime: 10 }),
        warrior_priest:     U('priest',    { name: 'Warrior Priest',     icon: '✝️', cost: { gold: 90 }, hp: 95, speed: 100 }),
        konnik:             U('knight',    { name: 'Konnik',             icon: '🐎', cost: { food: 65, gold: 55 }, hp: 125, atk: 15, armor: 2, speed: 150, trainTime: 11 }),
        hirdman:            U('militia',   { name: 'Hirdman',            icon: '🪓', cost: { food: 60, gold: 30 }, hp: 95, atk: 15, armor: 2, speed: 108, trainTime: 9 }),
        monaspa:            U('knight',    { name: 'Monaspa',            icon: '🐴', cost: { food: 70, gold: 70 }, hp: 150, atk: 16, armor: 3, speed: 142, trainTime: 12, bonusVs: [{ vs: 'infantry', add: 3 }] }),
        chakram_thrower:    U('skirmisher',{ name: 'Chakram Thrower',    icon: '🥏', cost: { food: 50, gold: 40 }, hp: 55, atk: 12, armor: 1, range: 150, speed: 116, trainTime: 9 }),
        shrivamsha_rider:   U('cavalry_archer', { name: 'Shrivamsha Rider', icon: '🏇', cost: { wood: 55, gold: 60 }, hp: 95, atk: 10, armor: 3, range: 160, speed: 150, trainTime: 12 }),
        iron_pagoda:        U('knight',    { name: 'Iron Pagoda',        icon: '🐎', cost: { food: 70, gold: 60 }, hp: 140, atk: 14, armor: 3, speed: 142, trainTime: 12 }),
        grenadier:          U('hand_cannoneer', { name: 'Grenadier',     icon: '💣', cost: { wood: 55, gold: 50 }, hp: 55, atk: 20, armor: 0, range: 120, speed: 100, trainTime: 11, bonusVs: [{ vs: 'building', add: 4 }] }),
        liao_dao:           U('militia',   { name: 'Liao Dao',           icon: '🗡️', cost: { food: 55, gold: 30 }, hp: 100, atk: 15, armor: 1, speed: 112, trainTime: 9 }),
        kona:               U('scout',     { name: 'Kona',               icon: '🐎', cost: { food: 55, gold: 35 }, hp: 90, atk: 13, armor: 1, speed: 170, trainTime: 9 }),
        guecha_warrior:     U('militia',   { name: 'Guecha Warrior',     icon: '🪓', cost: { food: 55, gold: 20 }, hp: 90, atk: 15, armor: 1, speed: 128, trainTime: 8 }),
        legionary:          U('militia',   { name: 'Legionary',          icon: '🛡️', cost: { food: 60, gold: 35 }, hp: 125, atk: 15, armor: 4, speed: 104, trainTime: 10 }),
        centurion:          U('knight',    { name: 'Centurion',          icon: '🏇', cost: { food: 75, gold: 75 }, hp: 165, atk: 18, armor: 4, speed: 138, trainTime: 13 }),
        thegn:              U('militia',   { name: 'Thegn',              icon: '⚔️', cost: { food: 50, gold: 40 }, hp: 105, atk: 14, armor: 3, speed: 106, trainTime: 9 }),
        white_feather_guard:U('spearman',  { name: 'White Feather Guard',icon: '🔱', cost: { food: 50, gold: 35 }, hp: 100, atk: 12, armor: 2, speed: 108, trainTime: 9, bonusVs: [{ vs: 'cavalry', add: 7 }] }),
        tiger_cavalry:      U('knight',    { name: 'Tiger Cavalry',      icon: '🐯', cost: { food: 70, gold: 70 }, hp: 150, atk: 18, armor: 3, speed: 150, trainTime: 12 }),
        wu_marine:          U('militia',   { name: 'Wu Marine',          icon: '⚔️', cost: { food: 55, gold: 35 }, hp: 100, atk: 14, armor: 2, speed: 112, trainTime: 9 }),
        tupinamba_warrior:  U('militia',   { name: 'Tupinamba Warrior',  icon: '🏹', cost: { food: 50, gold: 35 }, hp: 75, atk: 14, armor: 0, range: 150, speed: 124, isRanged: true, trainTime: 9, projSpeed: 420 }),
        druzhinnik:         U('knight',    { name: 'Druzhinnik',         icon: '🏇', cost: { food: 70, gold: 60 }, hp: 140, atk: 17, armor: 3, speed: 140, trainTime: 12 }),
        eagle_scout:        U('militia',   { name: 'Eagle Scout',        icon: '🦅', cost: { food: 60 }, hp: 70, atk: 5, armor: 0, speed: 175, sight: 420, trainTime: 8, ageReq: 1 })
    };
    delete NU.eagle_scout.isUnique;
    NU.tupinamba_warrior.isRanged = true;
    Object.assign(UNIT_DEFS, NU);

    // looks
    Object.assign(SOLDIER, {
        composite_bowman:   { body: '#8a2f3a', cloth: 'robe', helm: 'cone', shield: null, wpn: 'longbow' },
        warrior_priest:     { body: '#4a2a5a', cloth: 'robe', helm: 'band', shield: null, wpn: 'mace' },
        hirdman:            { body: '#8b95a0', cloth: 'cloak', helm: 'cone', shield: 'round', wpn: 'daneaxe' },
        chakram_thrower:    { body: null, cloth: 'loin', helm: 'turban', shield: null, wpn: 'chakram' },
        grenadier:          { body: '#7a2f20', cloth: 'robe', helm: 'chinhat', shield: null, wpn: 'musket' },
        liao_dao:           { body: '#6a5a8a', cloth: 'half', helm: 'fur', shield: null, wpn: 'katana' },
        guecha_warrior:     { body: null, cloth: 'loin', helm: 'plume', shield: 'buckler', wpn: 'macuahuitl' },
        legionary:          { body: '#a8402e', cloth: 'tabard', helm: 'galea', shield: 'scutum', wpn: 'sword' },
        thegn:              { body: '#9aa4ae', cloth: 'tabard', helm: 'huskhelm', shield: 'round', wpn: 'spear' },
        white_feather_guard:{ body: '#2f5a3a', cloth: 'half', helm: 'chinhat', shield: 'round', wpn: 'spear' },
        wu_marine:          { body: '#2a4f8a', cloth: 'half', helm: 'chinhat', shield: 'round', wpn: 'katana' },
        tupinamba_warrior:  { body: null, cloth: 'loin', helm: 'plume', shield: null, wpn: 'longbow' },
        eagle_scout:        { body: null, cloth: 'fur', helm: 'eagle', shield: null, wpn: 'walkstick' }
    });
    Object.assign(HORSE, {
        konnik:         { coat: '#6a4a2e', mane: '#2a1a0e', barding: 'cloth', size: 1.02, rider: 'knight' },
        monaspa:        { coat: '#2e2e36', mane: '#101014', barding: 'cloth', size: 1.05, rider: 'cata' },
        shrivamsha_rider:{ coat: '#c9a56b', mane: '#5a4020', barding: 'cloth', size: 1.0, rider: 'archer' },
        iron_pagoda:    { coat: '#3a3a42', mane: '#101014', barding: 'steel', size: 1.06, rider: 'cata' },
        kona:           { coat: '#a87a4a', mane: '#3a2410', barding: null, size: 0.94, rider: 'light' },
        centurion:      { coat: '#b9b2a2', mane: '#6b6558', barding: 'steel', size: 1.06, rider: 'paladin' },
        tiger_cavalry:  { coat: '#c58a3a', mane: '#2a1a0e', barding: 'cloth', size: 1.04, rider: 'sipahi' },
        druzhinnik:     { coat: '#7a5230', mane: '#241408', barding: 'cloth', size: 1.02, rider: 'knight' }
    });
    KNIGHT_LINE.push('konnik', 'monaspa', 'iron_pagoda', 'centurion', 'tiger_cavalry', 'druzhinnik');

    // ------------------------------------------------------------ new techs
    const NT = {
        fereters:         T('Fereters (Armenians)', '🛡️', { food: 250, gold: 150 }, 40, 3, 'Infantry gain +1 armor and +10% HP', [{ stat: 'armor', who: 'infantry', add: 1 }, { stat: 'hp', who: 'infantry', mult: 1.10 }]),
        bagratid_dynasty: T('Bagratid Dynasty (Armenians)', '👑', { food: 300, gold: 200 }, 45, 4, 'Cavalry gain +12% HP', [{ stat: 'hp', who: 'cavalry', mult: 1.12 }]),
        stirrups:         T('Stirrups (Bulgarians)', '🐎', { food: 400, gold: 200 }, 40, 3, 'Cavalry attack 33% faster', [{ stat: 'rof', who: 'cavalry', mult: 1.33 }]),
        bagains:          T('Bagains (Bulgarians)', '⚔️', { food: 300, gold: 200 }, 45, 4, 'Swordsmen gain +3 armor', [{ stat: 'armor', who: 'militia', add: 3 }]),
        ravager_raids:    T('Ravager Raids (Danes)', '🪓', { food: 250, gold: 150 }, 35, 3, 'Infantry move 10% faster', [{ stat: 'speed', who: 'infantry', mult: 1.10 }]),
        skull_banners:    T('Skull Banners (Danes)', '🏴', { food: 300, gold: 250 }, 45, 4, 'Infantry gain +3 attack', [{ stat: 'atk', who: 'infantry', add: 3 }]),
        svan_towers:      T('Svan Towers (Georgians)', '🗼', { wood: 300, stone: 200 }, 40, 3, 'Towers have +50% HP and +1 range tile', [{ stat: 'hp', who: 'watch_tower', mult: 1.5 }, { stat: 'range', who: 'watch_tower', add: 40 }]),
        aznauri_cavalry:  T('Aznauri Cavalry (Georgians)', '🐴', { food: 350, gold: 250 }, 45, 4, 'Cavalry gain +3 attack', [{ stat: 'atk', who: 'cavalry', add: 3 }]),
        kshatriyas:       T('Kshatriyas (Gurjaras)', '🏹', { food: 300, gold: 200 }, 40, 3, 'Military units cost 15% less food', [{ stat: 'cost', who: 'military', res: 'food', mult: 0.85 }]),
        frontier_guards:  T('Frontier Guards (Gurjaras)', '🛡️', { food: 300, gold: 300 }, 45, 4, 'Shrivamsha Riders gain +2 armor', [{ stat: 'armor', who: 'shrivamsha_rider', add: 2 }]),
        thunderclap_bombs:T('Thunderclap Bombs (Jurchens)', '💥', { wood: 250, gold: 250 }, 40, 3, 'Grenadiers attack +30%', [{ stat: 'atk', who: 'grenadier', mult: 1.30 }]),
        lamellar_armour:  T('Lamellar Armour (Jurchens)', '🛡️', { food: 300, gold: 200 }, 45, 4, 'Iron Pagodas gain +2 armor and +20 HP', [{ stat: 'armor', who: 'iron_pagoda', add: 2 }, { stat: 'hp', who: 'iron_pagoda', add: 20 }]),
        liao_banners:     T('Liao Banners (Khitans)', '🚩', { food: 250, gold: 200 }, 35, 3, 'Infantry gain +2 attack', [{ stat: 'atk', who: 'infantry', add: 2 }]),
        sun_moon_oath:    T('Sun and Moon Oath (Khitans)', '🌙', { food: 350, gold: 250 }, 45, 4, 'Liao Dao gain +25% HP', [{ stat: 'hp', who: 'liao_dao', mult: 1.25 }]),
        ferocious_chants: T('Ferocious Chants (Mapuche)', '📣', { food: 250, gold: 150 }, 35, 3, 'Infantry gain +10% HP', [{ stat: 'hp', who: 'infantry', mult: 1.10 }]),
        kona_riders:      T('Swift Riders (Mapuche)', '🐎', { food: 300, gold: 200 }, 45, 4, 'Kona move 15% faster and gain +2 attack', [{ stat: 'speed', who: 'kona', mult: 1.15 }, { stat: 'atk', who: 'kona', add: 2 }]),
        sacred_offering:  T('Sacred Offering (Muisca)', '🪙', { food: 250, gold: 150 }, 35, 3, 'Gold miners work 15% faster', [{ stat: 'gatherGold', who: 'villager', mult: 1.15 }]),
        guecha_oath:      T('Guecha Oath (Muisca)', '🪓', { food: 300, gold: 200 }, 45, 4, 'Guecha Warriors gain +3 attack', [{ stat: 'atk', who: 'guecha_warrior', add: 3 }]),
        ballistas:        T('Ballistas (Romans)', '🏹', { wood: 250, gold: 200 }, 40, 3, 'Scorpions fire 50% faster', [{ stat: 'rof', who: 'scorpion', mult: 1.5 }]),
        comitatenses:     T('Comitatenses (Romans)', '🏛️', { food: 300, gold: 200 }, 45, 4, 'Barracks work 25% faster', [{ stat: 'trainSpeed', who: 'barracks', mult: 1.25 }]),
        seax_tradition:   T('Seax Tradition (Saxons)', '🗡️', { food: 250, gold: 150 }, 35, 3, 'Infantry gain +1 armor', [{ stat: 'armor', who: 'infantry', add: 1 }]),
        burghal_hidage:   T('Burghal Hidage (Saxons)', '🏰', { wood: 300, stone: 200 }, 45, 4, 'Buildings have +10% HP', [{ stat: 'hp', who: 'building', mult: 1.10 }]),
        rattan_shields:   T('Rattan Shields (Shu)', '🛡️', { food: 250, gold: 150 }, 35, 3, 'Spearmen gain +2 armor', [{ stat: 'armor', who: 'spearman', add: 2 }]),
        zhuge_repeaters:  T('Zhuge Repeaters (Shu)', '🏹', { wood: 300, gold: 250 }, 45, 4, 'Archers attack 20% faster', [{ stat: 'rof', who: 'footarcher', mult: 1.2 }]),
        jungle_ambush:    T('Jungle Ambush (Tupi)', '🌴', { food: 250, gold: 150 }, 35, 3, 'Infantry see 2 tiles farther', [{ stat: 'sight', who: 'infantry', add: 80 }]),
        curare_arrows:    T('Curare Arrows (Tupi)', '☠️', { wood: 300, gold: 250 }, 45, 4, 'Archers gain +2 attack', [{ stat: 'atk', who: 'footarcher', add: 2 }]),
        rus_charter:      T('Rus Charter (Varangians)', '📜', { food: 300, gold: 200 }, 40, 3, 'Cavalry cost 10% less food', [{ stat: 'cost', who: 'cavalry', res: 'food', mult: 0.9 }]),
        druzhina_oath:    T('Druzhina Oath (Varangians)', '🪓', { food: 300, gold: 250 }, 45, 4, 'Druzhinniki gain +20% HP', [{ stat: 'hp', who: 'druzhinnik', mult: 1.2 }]),
        wei_discipline:   T('Wei Discipline (Wei)', '🐎', { food: 300, gold: 200 }, 40, 3, 'Cavalry gain +1 armor', [{ stat: 'armor', who: 'cavalry', add: 1 }]),
        tun_tian:         T('Tun Tian Farms (Wei)', '🌾', { food: 250, wood: 150 }, 35, 4, 'Lumberjacks work 10% faster', [{ stat: 'gatherWood', who: 'villager', mult: 1.10 }]),
        river_fleet:      T('River Fleet (Wu)', '⛵', { wood: 250, gold: 150 }, 40, 3, 'Ships gain +15% HP', [{ stat: 'hp', who: 'naval', mult: 1.15 }]),
        sun_quan_decree:  T('Wu Marines (Wu)', '⚓', { food: 300, gold: 250 }, 45, 4, 'Wu Marines gain +4 attack', [{ stat: 'atk', who: 'wu_marine', add: 4 }])
    };
    Object.assign(RESEARCH_DEFS, NT);

    // ------------------------------------------------------------ civs
    const NC = {
        armenians:  { name: 'Armenians', archStyle: 'armenian', units: ['composite_bowman', 'warrior_priest'], techs: ['fereters', 'bagratid_dynasty'],
            bonuses: [{ stat: 'armor', who: 'infantry', add: 1, minAge: 2, text: 'Infantry have +1 armor from the Feudal Age' }, { stat: 'cost', who: 'barracks', mult: 0.80, text: 'Barracks cost 20% less' }],
            team: [{ stat: 'sight', who: 'infantry', add: 80, text: 'Infantry see 2 tiles farther' }] },
        bulgarians: { name: 'Bulgarians', archStyle: 'bulgarian', units: ['konnik'], techs: ['stirrups', 'bagains'],
            bonuses: [{ stat: 'hp', who: 'militia', mult: 1.10, text: 'Militia-line units have +10% HP' }, { stat: 'cost', who: 'blacksmith', mult: 0.70, text: 'Blacksmiths cost 30% less' }],
            team: [{ stat: 'trainSpeed', who: 'barracks', mult: 1.10, text: 'Barracks work 10% faster' }] },
        danes:      { name: 'Danes', archStyle: 'danish', units: ['hirdman'], techs: ['ravager_raids', 'skull_banners'],
            bonuses: [{ stat: 'atk', who: 'infantry', mult: 1.10, text: 'Infantry attack 10% harder' }, { stat: 'cost', who: 'lumber_camp', mult: 0.5, text: 'Lumber Camps cost 50% less' }],
            team: [{ stat: 'hp', who: 'naval', mult: 1.10, text: 'Ships have +10% HP' }] },
        georgians:  { name: 'Georgians', archStyle: 'georgian', units: ['monaspa'], techs: ['svan_towers', 'aznauri_cavalry'],
            bonuses: [{ stat: 'hp', who: 'cavalry', mult: 1.10, text: 'Cavalry have +10% HP' }, { stat: 'hp', who: 'watch_tower', mult: 1.25, text: 'Towers have +25% HP' }],
            team: [{ stat: 'sight', who: 'cavalry', add: 80, text: 'Cavalry see 2 tiles farther' }] },
        gurjaras:   { name: 'Gurjaras', archStyle: 'gurjara', units: ['chakram_thrower', 'shrivamsha_rider'], techs: ['kshatriyas', 'frontier_guards'], lacks: ['knight'],
            bonuses: [{ stat: 'hp', who: 'camel', mult: 1.15, text: 'Camel units have +15% HP' }, { stat: 'gatherFood', who: 'villager', mult: 1.10, text: 'Farmers and herders work 10% faster' }],
            team: [{ stat: 'speed', who: 'camel', mult: 1.10, text: 'Camel units move 10% faster' }] },
        jurchens:   { name: 'Jurchens', archStyle: 'jurchen', units: ['iron_pagoda', 'grenadier'], techs: ['thunderclap_bombs', 'lamellar_armour'],
            bonuses: [{ stat: 'hp', who: 'cavalry', mult: 1.10, text: 'Cavalry have +10% HP' }, { stat: 'atk', who: 'infantry', add: 1, text: 'Infantry have +1 attack' }],
            team: [{ stat: 'sight', who: 'scout', add: 80, text: 'Scout Cavalry see 2 tiles farther' }] },
        khitans:    { name: 'Khitans', archStyle: 'khitan', units: ['liao_dao'], techs: ['liao_banners', 'sun_moon_oath'],
            bonuses: [{ stat: 'speed', who: 'cavalry', mult: 1.05, text: 'Cavalry move 5% faster' }, { stat: 'hp', who: 'infantry', mult: 1.10, text: 'Infantry have +10% HP' }],
            team: [{ stat: 'trainSpeed', who: 'stable', mult: 1.15, text: 'Stables work 15% faster' }] },
        mapuche:    { name: 'Mapuche', archStyle: 'mapuche', units: ['kona'], techs: ['ferocious_chants', 'kona_riders'], lacks: ['knight', 'paladin'],
            bonuses: [{ stat: 'hp', who: 'infantry', mult: 1.12, text: 'Infantry have +12% HP' }, { stat: 'armor', who: 'spearman', add: 1, text: 'Spearmen have +1 armor' }],
            team: [{ stat: 'speed', who: 'infantry', mult: 1.05, text: 'Infantry move 5% faster' }] },
        muisca:     { name: 'Muisca', archStyle: 'muisca', units: ['guecha_warrior'], techs: ['sacred_offering', 'guecha_oath'], noStable: true,
            bonuses: [{ stat: 'gatherGold', who: 'villager', mult: 1.15, text: 'Gold miners work 15% faster' }, { stat: 'atk', who: 'infantry', mult: 1.10, text: 'Infantry attack 10% harder' }],
            team: [{ stat: 'sight', who: 'infantry', add: 40, text: 'Infantry see 1 tile farther' }] },
        romans:     { name: 'Romans', archStyle: 'roman', units: ['legionary', 'centurion'], techs: ['ballistas', 'comitatenses'],
            bonuses: [{ stat: 'armor', who: 'infantry', add: 1, minAge: 2, text: 'Infantry have +1 armor from the Feudal Age' }, { stat: 'hp', who: 'scorpion', mult: 1.3, text: 'Scorpions have +30% HP' }],
            team: [{ stat: 'trainSpeed', who: 'siege_workshop', mult: 1.2, text: 'Siege Workshops work 20% faster' }] },
        saxons:     { name: 'Saxons', archStyle: 'saxon', units: ['thegn'], techs: ['seax_tradition', 'burghal_hidage'],
            bonuses: [{ stat: 'hp', who: 'infantry', mult: 1.10, text: 'Infantry have +10% HP' }, { stat: 'cost', who: 'farm', mult: 0.8, text: 'Farms cost 20% less' }],
            team: [{ stat: 'trainSpeed', who: 'barracks', mult: 1.10, text: 'Barracks work 10% faster' }] },
        shu:        { name: 'Shu', archStyle: 'east', units: ['white_feather_guard'], techs: ['rattan_shields', 'zhuge_repeaters'],
            bonuses: [{ stat: 'hp', who: 'spearman', mult: 1.2, text: 'Spearmen have +20% HP' }, { stat: 'rof', who: 'footarcher', mult: 1.08, text: 'Foot archers attack 8% faster' }],
            team: [{ stat: 'sight', who: 'footarcher', add: 40, text: 'Archers see 1 tile farther' }] },
        tupi:       { name: 'Tupi', archStyle: 'tupi', units: ['tupinamba_warrior'], techs: ['jungle_ambush', 'curare_arrows'], noStable: true,
            bonuses: [{ stat: 'range', who: 'footarcher', mult: 1.10, text: 'Foot archers have +10% range' }, { stat: 'speed', who: 'infantry', mult: 1.05, text: 'Infantry move 5% faster' }],
            team: [{ stat: 'sight', who: 'footarcher', add: 40, text: 'Archers see 1 tile farther' }] },
        varangians: { name: 'Varangians', archStyle: 'varangian', units: ['druzhinnik'], techs: ['rus_charter', 'druzhina_oath'],
            bonuses: [{ stat: 'hp', who: 'cavalry', mult: 1.10, text: 'Cavalry have +10% HP' }, { stat: 'armor', who: 'infantry', add: 1, minAge: 3, text: 'Infantry have +1 armor in the Castle Age' }],
            team: [{ stat: 'trainSpeed', who: 'stable', mult: 1.10, text: 'Stables work 10% faster' }] },
        wei:        { name: 'Wei', archStyle: 'east', units: ['tiger_cavalry'], techs: ['wei_discipline', 'tun_tian'],
            bonuses: [{ stat: 'hp', who: 'cavalry', mult: 1.15, text: 'Cavalry have +15% HP' }, { stat: 'cost', who: 'stable', mult: 0.75, text: 'Stables cost 25% less' }],
            team: [{ stat: 'speed', who: 'cavalry', mult: 1.05, text: 'Cavalry move 5% faster' }] },
        wu:         { name: 'Wu', archStyle: 'east', units: ['wu_marine'], techs: ['river_fleet', 'sun_quan_decree'],
            bonuses: [{ stat: 'hp', who: 'naval', mult: 1.15, text: 'Ships have +15% HP' }, { stat: 'atk', who: 'infantry', mult: 1.08, text: 'Infantry attack 8% harder' }],
            team: [{ stat: 'cost', who: 'dock', mult: 0.75, text: 'Docks cost 25% less' }] }
    };
    // civs that never had a stable (mesoamerican / andean / amazonian) also lose all cavalry
    ['aztecs', 'mayans', 'incas'].forEach(k => { CIV_DEFS[k].noStable = true; });
    Object.assign(CIV_DEFS, NC);
    // official names
    CIV_DEFS.indians.name = 'Hindustanis'; CIV_DEFS.mayans.name = 'Maya'; CIV_DEFS.incas.name = 'Inca';

    // walkers: civs with no stable cannot train any horse, camel, or elephant
    const CAVALRY_KEYS = () => Object.keys(UNIT_DEFS).filter(k => { const d = UNIT_DEFS[k]; return d.isCavalry && !d.naval && !d.isSiege; });
    Object.keys(CIV_DEFS).forEach(ck => {
        const c = CIV_DEFS[ck]; if (!c.noStable) return;
        c.noBuildings = (c.noBuildings || []).concat(['stable']);
        c.lacks = (c.lacks || []);
        CAVALRY_KEYS().forEach(u => { if (!UNIT_DEFS[u].isUnique && !c.lacks.includes(u)) c.lacks.push(u); });
        c.lacks.push('scout'); c.lacks.push('cavalry_archer'); c.lacks.push('camel_rider');
    });
    // eagle scouts: trained at the town center by civs without stables
    BUILDING_DEFS.town_center.trains = BUILDING_DEFS.town_center.trains.concat(['eagle_scout']);
    UNIT_DEFS.eagle_scout.eagle29 = true;

    // ------------------------------------------------------------ unique units live in the castle
    const allUU = Object.keys(UNIT_DEFS).filter(k => UNIT_DEFS[k].isUnique);
    Object.keys(CIV_DEFS).forEach(ck => { const c = CIV_DEFS[ck]; c.units.forEach(u => { UNIT_DEFS[u].isUnique = ck; }); c.techs.forEach(t => { RESEARCH_DEFS[t].civReq = ck; }); });
    const UUS = Object.keys(UNIT_DEFS).filter(k => UNIT_DEFS[k].isUnique && !UNIT_DEFS[k].naval);
    // elite upgrades for the new unique units
    UUS.forEach(u => {
        if (RESEARCH_DEFS['elite_' + u]) return;
        const d = UNIT_DEFS[u];
        RESEARCH_DEFS['elite_' + u] = { name: 'Elite ' + d.name, icon: d.icon, cost: { food: 600, gold: 450 }, time: 40, age: 4, req: null, std: true, civReq: d.isUnique,
            desc: `Upgrades ${d.name}: +20% HP, +20% attack, +1 armor`,
            effects: [{ stat: 'hp', who: u, mult: 1.2 }, { stat: 'atk', who: u, mult: 1.2 }, { stat: 'armor', who: u, add: 1 }] };
        const base = d.name;
        Object.defineProperty(d, 'name', { enumerable: true, configurable: true, get() { try { if (factions.player.upgrades['elite_' + u]) return 'Elite ' + base; } catch (e) { } return base; }, set(v) { } });
    });
    ['barracks', 'archery_range', 'stable', 'town_center'].forEach(bk => { BUILDING_DEFS[bk].trains = BUILDING_DEFS[bk].trains.filter(u => !UNIT_DEFS[u].isUnique); });
    BUILDING_DEFS.castle.trains = ['trebuchet'].concat(UUS);
    BUILDING_DEFS.monastery.researches = BUILDING_DEFS.monastery.researches.filter(t => !RESEARCH_DEFS[t].civReq);
    BUILDING_DEFS.castle.researches = Object.keys(RESEARCH_DEFS).filter(k => RESEARCH_DEFS[k].civReq);

    // ------------------------------------------------------------ architecture for the new civs (re-use a family, new colours)
    const AL = { armenian: 'Armenian Tufa Stone', bulgarian: 'Bulgarian Revival', danish: 'Danish Longhouse', georgian: 'Georgian Highland Stone', gurjara: 'Gurjara-Pratihara Temple',
        jurchen: 'Jurchen Palisade', khitan: 'Khitan Steppe Court', mapuche: 'Mapuche Ruka', muisca: 'Muisca Thatch', roman: 'Roman Marble', saxon: 'Saxon Timber Hall',
        tupi: 'Tupi Maloca', varangian: 'Rus Timber Kremlin' };
    Object.assign(ARCH_LABELS, AL);
    const AS = { armenian: { top: '#b98a6a', trim: '#7c2d12', wall: '#c9a07e' }, bulgarian: { top: '#b24a32', trim: '#14532d', wall: '#d8cdb4' }, danish: { top: '#5a4a3a', trim: '#b91c1c', wall: '#7a5a38' },
        georgian: { top: '#8a8f96', trim: '#7f1d1d', wall: '#9aa0a6' }, gurjara: { top: '#d9a47c', trim: '#92400e', wall: '#d7bd96' }, jurchen: { top: '#5a3a28', trim: '#1e3a8a', wall: '#6b4a32' },
        khitan: { top: '#c2a878', trim: '#7f1d1d', wall: '#d9ceb0' }, mapuche: { top: '#a68a4a', trim: '#14532d', wall: '#8a6a3c' }, muisca: { top: '#c9a24a', trim: '#7c2d12', wall: '#a07a4a' },
        roman: { top: '#c0392b', trim: '#b8860b', wall: '#ece5d2' }, saxon: { top: '#8a6a3a', trim: '#3a2514', wall: '#cdbf9a' }, tupi: { top: '#7a8a3a', trim: '#7c2d12', wall: '#8a6a3c' },
        varangian: { top: '#5a3d26', trim: '#1d5c3a', wall: '#8e6137' } };
    Object.assign(ARCH_STYLES, AS);
    const clone19 = (src, over) => Object.assign({}, CIV19[src], over);
    Object.assign(CIV19, {
        armenians:  clone19('byzantines', { mat: 'stone', wall: '#caa07a', roof: '#9a4a2a', trim: '#6a3a1a', acc: '#d9b84a', sym: 'cross' }),
        bulgarians: clone19('slavs',      { wall: '#d8cdb4', roof: '#b24a32', trim: '#14532d', acc: '#d9b84a', sym: 'cross' }),
        danes:      clone19('vikings',    { wall: '#7a5a38', roof: '#3d3a34', trim: '#b91c1c', acc: '#d9b84a' }),
        georgians:  clone19('franks',     { mat: 'stone', wall: '#9aa0a6', roof: '#6a4a3a', trim: '#7f1d1d', acc: '#e0c050', sym: 'cross' }),
        gurjaras:   clone19('indians',    { wall: '#d7bd96', roof: '#c58a4a', trim: '#92400e', acc: '#e0b83a' }),
        jurchens:   clone19('mongols',    { wall: '#7a5a3a', roof: '#4a3220', trim: '#1e3a8a', acc: '#d9b84a' }),
        khitans:    clone19('mongols',    { wall: '#d9ceb0', roof: '#b8423a', trim: '#7f1d1d', acc: '#d9b84a' }),
        mapuche:    clone19('celts',      { wall: '#8a6a3c', roof: '#a68a4a', trim: '#14532d', acc: '#c9a24a', sym: 'none' }),
        muisca:     clone19('incas',      { wall: '#a07a4a', roof: '#c9a24a', trim: '#7c2d12', acc: '#e0b83a' }),
        romans:     clone19('italians',   { mat: 'stone', wall: '#ece5d2', roof: '#c0392b', trim: '#b8860b', acc: '#d9b84a' }),
        saxons:     clone19('britons',    { wall: '#cdbf9a', roof: '#8a6a3a', trim: '#3a2514', acc: '#9aa84a' }),
        shu:        clone19('chinese',    { wall: '#2f5a3a', roof: '#3d6a58', trim: '#d9b24a', acc: '#d9b24a' }),
        wei:        clone19('chinese',    { wall: '#2a4f8a', roof: '#2f4a6a', trim: '#d9b24a', acc: '#d9b24a' }),
        wu:         clone19('chinese',    { wall: '#a63330', roof: '#6a2a28', trim: '#d9b24a', acc: '#d9b24a' }),
        tupi:       clone19('ethiopians', { wall: '#8a6a3c', roof: '#7a8a3a', trim: '#7c2d12', acc: '#a8322a', sym: 'none', win: 'slit' }),
        varangians: clone19('slavs',      { wall: '#8e6137', roof: '#5a3d26', trim: '#1d5c3a', acc: '#2a8f84' })
    });
    HAIR24.danes = '#c9a24a'; HAIR24.saxons = '#b8873a'; HAIR24.varangians = '#b8873a'; HAIR24.romans = '#2a1a10';
    SKIN9.romans = '#e4b08a'; SKIN9.armenians = '#e0b088'; SKIN9.georgians = '#e8b890'; SKIN9.gurjaras = '#b07a4a'; SKIN9.mapuche = '#b9784a'; SKIN9.muisca = '#b9784a'; SKIN9.tupi = '#b57a4a';
    SKIN9.shu = '#ecc98d'; SKIN9.wei = '#ecc98d'; SKIN9.wu = '#ecc98d'; SKIN9.jurchens = '#dcae78'; SKIN9.khitans = '#dcae78';
    BEARD24.add('danes'); BEARD24.add('saxons'); BEARD24.add('varangians'); BEARD24.add('armenians'); BEARD24.add('georgians'); BEARD24.add('bulgarians');

    // ------------------------------------------------------------ wonders (names per civ, from the wiki)
    window.WONDER29 = {
        franks: 'Notre-Dame Cathedral', britons: 'Chichester Cathedral', byzantines: 'Hagia Sophia', aztecs: 'Templo Mayor', chinese: 'Temple of Heaven', turks: 'Blue Mosque',
        mongols: "Karakorum Khan's Palace", persians: 'Taq Kasra', vikings: 'Uppsala Temple', japanese: 'Todai-ji Great Hall', saracens: 'Dome of the Rock', celts: 'Brú na Bóinne',
        goths: 'Mausoleum of Theodoric', huns: "Attila's Great Hall", teutons: 'Cologne Cathedral', spanish: 'Santiago Cathedral', mayans: 'El Castillo of Chichén Itzá', koreans: 'Bulguksa Temple',
        incas: 'Coricancha', indians: 'Taj Mahal', magyars: 'Esztergom Basilica', slavs: 'St. Sophia of Kyiv', italians: 'Florence Cathedral', portuguese: 'Jerónimos Monastery',
        ethiopians: 'Church of St. George, Lalibela', malians: 'Great Mosque of Djenné', berbers: 'Kutubiyya Mosque', khmer: 'Angkor Wat', malay: 'Malacca Palace', burmese: 'Shwedagon Pagoda',
        vietnamese: 'One Pillar Pagoda', cumans: 'Kurgan Sanctuary', lithuanians: 'Trakai Castle Hall', tatars: 'Khan Palace of Bakhchisaray', burgundians: 'Cluny Abbey',
        sicilians: 'Monreale Cathedral', poles: 'Wawel Cathedral', bohemians: "St. Vitus Cathedral", dravidians: 'Brihadisvara Temple', bengalis: 'Kantajew Temple',
        armenians: 'Etchmiadzin Cathedral', bulgarians: 'Rila Monastery', danes: 'Jelling Monument', georgians: 'Svetitskhoveli Cathedral', gurjaras: 'Modhera Sun Temple',
        jurchens: 'Jin Upper Capital Palace', khitans: 'Liao Pagoda of Fogong', mapuche: 'Great Rehue Sanctuary', muisca: 'Temple of the Sun, Sogamoso', romans: 'Pantheon',
        saxons: 'Irminsul Sanctuary', shu: 'Wuhou Shrine', tupi: 'Great Maloca', varangians: 'Varangian Guard Hall', wei: 'Tongque Terrace', wu: 'Jianye Palace'
    };
    // add archetype hints for the AI
    window.AI_ARCH29 = { armenians: ['inf', 'norm', 1.5], bulgarians: ['cav', 'rush', 1.7], danes: ['inf', 'rush', 1.6], georgians: ['cav', 'norm', 1.6], gurjaras: ['camel', 'norm', 1.6],
        jurchens: ['cav', 'norm', 1.5], khitans: ['inf', 'norm', 1.5], mapuche: ['inf', 'rush', 1.6], muisca: ['inf', 'rush', 1.7], romans: ['inf', 'boom', 1.6], saxons: ['inf', 'norm', 1.5],
        shu: ['arch', 'norm', 1.5], tupi: ['arch', 'rush', 1.7], varangians: ['cav', 'norm', 1.5], wei: ['cav', 'norm', 1.6], wu: ['inf', 'norm', 1.5] };

    Object.keys(CIV_DEFS).forEach(ck => { const c = CIV_DEFS[ck]; if (!c.noStable) { c.lacks = (c.lacks || []); if (!c.lacks.includes('eagle_scout')) c.lacks.push('eagle_scout'); } });
    const _cbt = civBonusText;
    civBonusText = function (key) {
        const c = CIV_DEFS[key]; let txt = _cbt(key);
        const line = c.noStable ? ('• No Stable: no horses, camels or elephants' + (c.name === 'Taíno' ? '' : ' (Eagle Scouts walk instead)')) : (c.lacks || []).filter(u => u !== 'eagle_scout' && UNIT_DEFS[u]).map(u => UNIT_DEFS[u].name + 's').join(', ');
        const shown = c.noStable ? line : (line ? '• No ' + line : '');
        return txt.split('\n').filter(l => !/^• No /.test(l)).concat([]).reduce((a, l, i) => { a.push(l); if (i === 0 && shown) a.push(shown); return a; }, []).join('\n');
    };
    // ------------------------------------------------------------ rebuild civ menu texts + icons for the new keys
    Object.keys(CIV_DEFS).forEach(ck => { CIV_DEFS[ck].bonusText = civBonusText(ck); });
    try { const rh = (T2, kind) => Object.keys(T2).forEach(k => { const d = Object.getOwnPropertyDescriptor(T2[k], 'icon'); if (d && 'value' in d && window.__hook28) window.__hook28(T2[k], kind, k); }); rh(UNIT_DEFS, 'unit'); rh(RESEARCH_DEFS, 'tech'); } catch (e) { console.warn('rehook29', e); }

    // ------------------------------------------------------------ building restrictions in the UI + AI
    const bName = k => BUILDING_DEFS[k] && BUILDING_DEFS[k].name;
    const noB = (civ, k) => !!(CIV_DEFS[civ] && (CIV_DEFS[civ].noBuildings || []).includes(k));
    window.civNoBuilding29 = noB;
    const _rcp = refreshCommandPanel;
    refreshCommandPanel = function () {
        _rcp();
        try {
            const title = document.getElementById('command-title'), grid = document.getElementById('command-grid');
            if (!title || !/CONSTRUCT/.test(title.textContent)) return;
            const civ = getPlayerFaction().civ;
            [...grid.children].forEach(btn => {
                const lab = (btn.querySelectorAll('span')[1] || {}).textContent || '';
                Object.keys(BUILDING_DEFS).forEach(k => { if (noB(civ, k) && bName(k) === lab.trim()) btn.style.display = 'none'; });
            });
            const wd = BUILDING_DEFS.wonder;
            if (wd && !grid.querySelector('[data-w29]')) {
                const locked = getPlayerFaction().age < wd.ageReq;
                const b = createCommandButton(wd.icon, (window.WONDER29 || {})[civ] ? 'Wonder' : wd.name, locked ? 'Age ' + wd.ageReq : formatCostText(bldCost('wonder', 'player')), locked, () => startBuildPlacement('wonder'),
                    () => { document.getElementById('hover-cost').innerHTML = `${(window.WONDER29 || {})[civ] || 'Wonder'}: ${formatCostText(bldCost('wonder', 'player'))} — hold it for 10 minutes to win`; });
                b.dataset.w29 = 1; grid.appendChild(b);
            }
        } catch (e) { }
    };
    const _acb = aiConstructBuilding;
    aiConstructBuilding = function (fId, type, ...rest) { const f = factions[fId]; if (f && noB(f.civ, type)) return; return _acb(fId, type, ...rest); };

    // eagle scouts take the place of scout cavalry in queueUnitTraining for civs that cannot train horses
    const _qut = queueUnitTraining;
    queueUnitTraining = function (bld, type) {
        const f = bld && factions[bld.owner];
        if (f && type === 'scout' && civLacks(f.civ, 'scout')) { type = 'eagle_scout'; if (bld.type !== 'town_center') { const tc = buildings.find(b => b.owner === bld.owner && b.type === 'town_center' && b.built); if (tc) bld = tc; } }
        return _qut(bld, type);
    };
    console.log('v29 civs:', Object.keys(CIV_DEFS).length);
})();
