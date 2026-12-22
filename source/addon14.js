// ======================================================================
// v14.0 — combat rebalance, AI fixes (finish buildings, defend, better economy)
// ======================================================================
// Military units: double damage and HP (scouts stay as they were), ranged units reach 20% farther.
// Buildings follow along so towers and walls keep up with the stronger armies.
const _cs14 = computeStat;
computeStat = function (isBuilding, key, owner, stat) {
    let v = _cs14(isBuilding, key, owner, stat);
    if (typeof v !== 'number') return v;
    if (isBuilding) {
        if (stat === 'hp' || stat === 'atk') return Math.round(v * 2);
        if (stat === 'range' && v > 0) return Math.round(v * 1.15);
        return v;
    }
    const def = UNIT_DEFS[key];
    if (!def || def.canGather || key === 'scout' || !(def.atk > 0)) return v;
    if (stat === 'atk' || stat === 'hp') return Math.round(v * 2);
    if (stat === 'range' && def.isRanged) return Math.round(v * 1.2);
    return v;
};
const _bd14 = bonusDamage;
bonusDamage = function (att, target) { return _bd14(att, target) * 2; };

// ---------------------------------------------------------------------
// AI: finish what it starts, defend its base, keep a real economy
// ---------------------------------------------------------------------
const _uai14 = updateEnemyAI;
updateEnemyAI = function (fac, dt) {
    _uai14(fac, dt);
    fac._t14 = (fac._t14 || 0) + dt;
    if (fac._t14 < 2) return;
    fac._t14 = 0;
    const fId = fac.id;
    const mine = buildings.filter(b => b.owner === fId);
    if (!mine.length) return;
    const myVills = units.filter(u => u.owner === fId && u.type === 'villager');
    // 1. every unfinished foundation gets a builder (before, a new order cancelled the previous one)
    mine.filter(b => !b.built).forEach(b => {
        if (units.some(u => u.owner === fId && u.state === 'building' && u.targetEntityId === b.id)) return;
        let best = null, bd = Infinity;
        myVills.forEach(v => {
            if (v.state === 'building') return;
            const d = Math.hypot(v.x - b.x, v.y - b.y);
            if (d < bd) { bd = d; best = v; }
        });
        if (best) { best.state = 'building'; best.targetEntityId = b.id; best.buildQueue = []; }
    });
    // 2. defence: hostile units near any of our buildings -> all soldiers go for them
    const hostile = units.filter(u => !isAllied(u.owner, fId) && mine.some(b => Math.hypot(b.x - u.x, b.y - u.y) < 560));
    if (hostile.length) {
        const tc = mine.find(b => b.type === 'town_center') || mine[0];
        const target = hostile.sort((a, b) => Math.hypot(a.x - tc.x, a.y - tc.y) - Math.hypot(b.x - tc.x, b.y - tc.y))[0];
        units.forEach(m => {
            if (m.owner !== fId || m.type === 'villager' || UNIT_DEFS[m.type].isPriest) return;
            if (m.state === 'attacking' && units.some(t => t.id === m.targetEntityId)) return;
            m.state = 'attacking'; m.targetEntityId = target.id; m.targetPos = null;
        });
    }
};
