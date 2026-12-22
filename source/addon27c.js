// v27 — rosters: fixes to the civ tech trees (what each civ can / cannot train or research)
(function () {
    'use strict';
    const add = (civ, key, list) => { const c = CIV_DEFS[civ]; if (!c) return; const a = c[key] || (c[key] = []); list.forEach(x => { if (!a.includes(x)) a.push(x); }); };
    const del = (civ, key, list) => { const c = CIV_DEFS[civ]; if (!c || !c[key]) return; c[key] = c[key].filter(x => !list.includes(x)); };
    // Spanish: horse archers yes, but their foot archers never get the crossbow
    del('spanish', 'noUnits', ['cavalry_archer']); del('spanish', 'noTechs', ['parthian_tactics', 'heavy_cavalry_archer']);
    add('spanish', 'noTechs', ['crossbowman', 'arbalester']);
    // Goths and Byzantines gave up the bombard cannon (Dromon ships instead), like the Huns
    add('goths', 'noUnits', ['bombard_cannon']); add('byzantines', 'noUnits', ['bombard_cannon']);
    // Britons: great archers, poor cavalry
    add('britons', 'noTechs', ['hussar', 'paladin_upgrade', 'bloodlines']);
    // steppe civs: everything with horses except the last Knight upgrade
    ['cumans', 'lithuanians', 'tatars'].forEach(c => add(c, 'noTechs', ['paladin_upgrade']));
    // Persians: no keeps, arrow slits, siege engineers or fortified walls
    add('persians', 'noTechs', ['siege_engineers', 'keep', 'arrow_slits', 'fortified_wall']);
})();
