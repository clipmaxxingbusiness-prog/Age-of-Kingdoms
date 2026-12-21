// v35.0 — NEW CIVILIZATION: Catalans (Crown of Aragon / Catalan Company)
(function () {
    // ---- unique unit: Almogàver (fast, cheap raider infantry; javelin-and-short-sword shock troops)
    UNIT_DEFS.almogavar = { name: 'Almogàver', icon: '🗡️', cost: { food: 50, gold: 25 }, trainTime: 9, ageReq: 2, hp: 88, atk: 15, armor: 1, range: 28, speed: 126, sight: 250, bonusVs: [{ vs: 'cavalry', add: 4 }] };
    RESEARCH_DEFS.desperta_ferro = { name: 'Desperta Ferro! (Catalans)', icon: '⚔️', cost: { food: 140, gold: 90 }, time: 15, desc: 'Almogàvers gain +3 attack and +15 HP',
        effects: [{ stat: 'atk', who: 'almogavar', add: 3 }, { stat: 'hp', who: 'almogavar', add: 15 }] };
    CIV_DEFS.catalans = {
        name: 'Catalans', archStyle: 'catalan', units: ['almogavar'], techs: ['desperta_ferro'],
        bonuses: [
            { stat: 'speed', who: 'infantry', mult: 1.08, minAge: 2, text: 'Infantry move 8% faster from the Feudal Age' },
            { stat: 'cost', who: 'barracks', mult: 0.75, text: 'Barracks cost 25% less' },
            { stat: 'sight', who: 'almogavar', add: 0, text: 'Almogàvers train at the Barracks from the Feudal Age' }
        ],
        team: [{ stat: 'sight', who: 'infantry', add: 40, text: 'Infantry see 1 tile farther' }]
    };
    // unique units live in the castle (same wiring addon29a gives every other civ)
    UNIT_DEFS.almogavar.isUnique = 'catalans'; RESEARCH_DEFS.desperta_ferro.civReq = 'catalans';
    { const u = 'almogavar', d = UNIT_DEFS[u];
      RESEARCH_DEFS['elite_' + u] = { name: 'Elite ' + d.name, icon: d.icon, cost: { food: 600, gold: 450 }, time: 40, age: 4, req: null, std: true, civReq: 'catalans',
          desc: `Upgrades ${d.name}: +20% HP, +20% attack, +1 armor`,
          effects: [{ stat: 'hp', who: u, mult: 1.2 }, { stat: 'atk', who: u, mult: 1.2 }, { stat: 'armor', who: u, add: 1 }] };
      const base = d.name;
      Object.defineProperty(d, 'name', { enumerable: true, configurable: true, get() { try { if (factions.player.upgrades['elite_' + u]) return 'Elite ' + base; } catch (e) { } return base; }, set(v) { } }); }
    BUILDING_DEFS.castle.trains.push('almogavar'); BUILDING_DEFS.barracks.trains.push('almogavar');
    BUILDING_DEFS.castle.researches.push('desperta_ferro', 'elite_almogavar');
    try { if (window.__hook28) { window.__hook28(UNIT_DEFS.almogavar, 'unit', 'almogavar'); window.__hook28(RESEARCH_DEFS.desperta_ferro, 'tech', 'desperta_ferro'); window.__hook28(RESEARCH_DEFS.elite_almogavar, 'tech', 'elite_almogavar'); } } catch (e) { }
    // ---- looks
    ARCH_LABELS.catalan = 'Catalan Romanesque';
    ARCH_STYLES.catalan = { top: '#b8502c', trim: '#8a2a1a', wall: '#d9c9a0' };
    CIV19.catalans = { fam: 'gothic', mat: 'stone', wall: '#d6c8a2', roof: '#b4502d', trim: '#6a3a22', acc: '#e0b83a', door: 'arch', win: 'arch', sym: 'cross', bellgable: true };
    SOLDIER.almogavar = { body: '#8a4a2a', cloth: 'half', helm: 'cap', shield: 'buckler', wpn: 'javelin' };
    // what every other civ got from the global passes at load (addon17/24a/29a): no camels, no horse archers, no Eagle Scouts
    (function () { const c = CIV_DEFS.catalans; c.noUnits = ['camel_rider', 'cavalry_archer']; c.noTechs = ['heavy_camel', 'parthian_tactics', 'heavy_cavalry_archer']; c.ships24 = []; c.lacks = ['eagle_scout']; })();
    CIV_DEFS.catalans.bonusText = civBonusText('catalans');
    SKIN9.catalans = '#dcae7c';
    window.WONDER29.catalans = 'Santa Maria del Mar';
    window.AI_ARCH29.catalans = ['inf', 'rush', 1.8];
    // ---- crest (gold charges on the red field: the four pales of Aragon, under a crown)
    if (window.NEWCREST28) NEWCREST28.E.catalans = c => {
        const GD = 'fill="url(#g28)" stroke="#4a2e08" stroke-width=".55" stroke-linejoin="round" stroke-linecap="round"';
        return [8.4, 14.2, 20, 25.8].map(x => `<rect ${GD} x="${x}" y="11" width="3.4" height="19" rx=".5"/>`).join('') +
            `<path ${GD} d="M10 9.6 L9 3.4 L13 6.2 L18 2.6 L23 6.2 L27 3.4 L26 9.6Z"/><rect ${GD} x="10" y="9.6" width="16" height="2" rx=".5"/>`;
    };
})();
