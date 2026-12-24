// =====================================================================
// 0.4.12 — Grand campaign: every barracks level upgrades your infantry/cavalry lines
//   barracks lvl 1: base troops + crossbow/scouts (as before)
//   barracks lvl 2: Man-at-Arms, Long Swordsman, Pikeman, Light Cavalry, Elite Skirmisher + basic armour/weapon techs
//   barracks lvl 3: Two-Handed Swordsman, Champion, Halberdier, Hussar, Cavalier, heavy camel/cav-archer + better armour/weapons
//   (the same rule applies to the enemy, based on their best barracks)
// =====================================================================
(function () {
    'use strict';
    const T = {
        2: ['man_at_arms', 'long_swordsman', 'pikeman', 'light_cavalry', 'elite_skirmisher', 'forging', 'scale_mail', 'fletching', 'padded_archer'],
        3: ['two_handed_swordsman', 'champion', 'halberdier', 'hussar', 'cavalier', 'heavy_camel', 'heavy_cavalry_archer', 'iron_casting', 'chain_mail', 'bodkin_arrow', 'leather_archer', 'bloodlines']
    };
    window.CAMPTIER61 = function (S, owner, civ) {
        const F = factions[owner]; if (!F) return 0; F.upgrades = F.upgrades || {};
        let lv = 0; const C = window.CAMP52;
        Object.keys(S.prov).forEach(id => { const p = S.prov[id]; if (p.owner === civ) lv = Math.max(lv, p.b.barracks || 0); });
        const n = lv >= 3 ? 3 : lv >= 2 ? 2 : 0;
        for (let t = 2; t <= n; t++) T[t].forEach(k => { if (!RESEARCH_DEFS[k]) return; const d = RESEARCH_DEFS[k]; if (d.hidden || (d.civReq && d.civReq !== civ)) return; try { if (typeof civNoTech17 === 'function' && civNoTech17(civ, k)) return; } catch (e) { } if (d.req && !F.upgrades[d.req]) return; F.upgrades[k] = true; });
        F.campTier61 = lv; return lv;
    };
    const NAMES = { 2: { militia: 'Long Swordsman', spearman: 'Pikeman', scout: 'Light Cavalry', skirmisher: 'Elite Skirmisher' },
        3: { militia: 'Champion', spearman: 'Halberdier', scout: 'Hussar', skirmisher: 'Elite Skirmisher', knight: 'Cavalier', camel_rider: 'Heavy Camel Rider', cavalry_archer: 'Heavy Cavalry Archer' } };
    window.CAMPUNAME61 = function (t, civ) {
        const C = window.CAMP52, S = C && C.S; let lv = 0;
        if (S) Object.keys(S.prov).forEach(id => { const p = S.prov[id]; if (p.owner === civ) lv = Math.max(lv, p.b.barracks || 0); });
        const n = lv >= 3 ? 3 : lv >= 2 ? 2 : 0; const nm = n && NAMES[n] && NAMES[n][t];
        return nm || ((UNIT_DEFS[t] && UNIT_DEFS[t].name) || t);
    };
    // describe it in the province panel
    window.CAMPTIERTEXT61 = lv => lv >= 3 ? 'Level 3: Two-Handed Swordsmen, Champions, Halberdiers, Hussars, Cavaliers and heavy armour.' : lv >= 2 ? 'Level 2: Men-at-Arms, Long Swordsmen, Pikemen, Light Cavalry and better armour. Level 3 gives Champions.' : 'Level 1: basic troops. Level 2 upgrades them to Men-at-Arms and Pikemen.';
})();
