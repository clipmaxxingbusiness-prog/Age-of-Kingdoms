// v33.0 — AI armies actually get their unit-line upgrades (Man-at-Arms, Pikeman, Crossbowman, ...) as soon as they are in the right age
(function () {
    'use strict';
    const LINE = {
        man_at_arms: 'militia', long_swordsman: 'militia', two_handed_swordsman: 'militia', champion: 'militia', pikeman: 'spearman', halberdier: 'spearman',
        crossbowman: 'archer', arbalester: 'archer', elite_skirmisher: 'skirmisher', light_cavalry: 'scout', hussar: 'scout', cavalier: 'knight', paladin_upgrade: 'knight',
        heavy_camel: 'camel_rider', heavy_cavalry_archer: 'cavalry_archer', capped_ram: 'battering_ram', siege_ram: 'battering_ram', onager: 'mangonel', siege_onager: 'mangonel', heavy_scorpion: 'scorpion'
    };
    const PRI = ['man_at_arms', 'forging', 'fletching', 'scale_mail', 'padded_archer', 'pikeman', 'crossbowman', 'elite_skirmisher', 'light_cavalry', 'long_swordsman', 'iron_casting', 'chain_mail', 'bodkin_arrow', 'leather_archer',
        'bloodlines', 'thumb_ring', 'squires', 'capped_ram', 'onager', 'cavalier', 'two_handed_swordsman', 'halberdier', 'arbalester', 'hussar', 'blast_furnace', 'plate_mail', 'bracer', 'ring_archer', 'heavy_camel',
        'siege_ram', 'siege_onager', 'champion', 'paladin_upgrade', 'heavy_cavalry_archer', 'heavy_scorpion', 'chain_barding', 'plate_barding', 'scale_barding', 'husbandry', 'arson'];
    const tick = new Map();
    const _u = updateEnemyAI;
    updateEnemyAI = function (fac, dt) {
        _u(fac, dt);
        if (!fac || fac.id === 'player' || fac.isHuman || fac.eliminated) return;
        const t = (tick.get(fac.id) || 0) + dt; if (t < 6) { tick.set(fac.id, t); return; } tick.set(fac.id, 0);
        try {
            const sk = (window.AI29 && AI29.skillOf) ? AI29.skillOf(fac) : 0.6; if (sk < 0.25 && Math.random() < 0.6) return;
            const mine = buildings.filter(b => b.owner === fac.id && b.built && b.type !== 'town_center' && b.queue && b.queue.length === 0 && BUILDING_DEFS[b.type].researches);
            if (!mine.length) return;
            const cnt = {}; units.forEach(u => { if (u.owner === fac.id) cnt[u.type] = (cnt[u.type] || 0) + 1; });
            const army = units.filter(u => u.owner === fac.id && u.type !== 'villager' && UNIT_DEFS[u.type] && UNIT_DEFS[u.type].atk > 3).length;
            if (army < 6 && gameTime < 600) return;                    // nobody upgrades an army that does not exist yet
            const reserve = r => r === 'food' ? 60 : 25;
            const tryTech = k => {
                const d = RESEARCH_DEFS[k]; if (!d || fac.upgrades[k]) return false;
                if (typeof techLockText17 === 'function' && techLockText17(k, fac)) return false;
                if (LINE[k] && (cnt[LINE[k]] || 0) < 3) return false;
                if (d.req && !fac.upgrades[d.req]) return false;
                const b = mine.find(x => BUILDING_DEFS[x.type].researches.includes(k) && x.queue.length === 0); if (!b) return false;
                const c = researchCost(k, fac.id); if (!Object.entries(c).every(([r, v]) => fac.resources[r] >= v + reserve(r))) return false;
                queueResearch(b, k); b.queue.length && null; return b.queue.length > 0;
            };
            // castle: the civ's elite unique unit
            const cas = mine.find(b => b.type === 'castle');
            if (cas) for (const k of BUILDING_DEFS.castle.researches) if (/^elite_/.test(k) && tryTech(k)) return;
            for (const k of PRI) if (tryTech(k)) return;
        } catch (e) { console.warn('ai upgrade', e.message); }
    };
    console.log('v33 ai upgrades ok');
})();
