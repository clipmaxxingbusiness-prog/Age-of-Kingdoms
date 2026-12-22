// ======================================================================
// v48t — the rest of the AoE2 tech tree: Market (Caravan, Coinage, Banking, Guilds), Castle (Hoardings, Sappers, Conscription),
//        Barracks (Supplies, Gambesons), Monastery (Atonement, Redemption, Faith, Heresy, Herbal Medicine, Theocracy),
//        extra Town Center villager techs, and real priest-conversion rules.
// ======================================================================
(function () {
    'use strict';
    const mk = (id, name, icon, cost, time, age, req, desc, effects) => { RESEARCH_DEFS[id] = { name, icon, cost, time, age, req: req || null, desc, effects: effects || [], std: true }; };
    const addR = (b, k) => { const B = BUILDING_DEFS[b]; if (!B) return; if (!B.researches) B.researches = []; if (!B.researches.includes(k)) B.researches.push(k); };
    const MIL = ['barracks', 'archery_range', 'stable', 'siege_workshop'];

    // ---------------------------------------------------------------- Market
    mk('caravan', 'Caravan', '🐫', { food: 200, wood: 120 }, 24, 2, null, 'Market prices swing only half as much with every trade', []);
    mk('coinage', 'Coinage', '🪙', { food: 150, gold: 150 }, 26, 3, null, 'Market fee −7% (buy cheaper, sell dearer)', []);
    mk('banking', 'Banking', '🏦', { food: 250, gold: 200 }, 30, 4, 'coinage', 'Market fee −6% more; Villagers carry +2 more', []);
    RESEARCH_DEFS.banking.effects = [{ stat: 'carry', who: 'villager', add: 1 }];
    mk('guilds', 'Guilds', '📜', { food: 300, gold: 250 }, 34, 4, 'banking', 'Market fee −7% more, and all infantry and cavalry cost 5% less', [{ stat: 'cost', who: ['infantry', 'cavalry'], mult: 0.95 }]);
    ['caravan', 'coinage', 'banking', 'guilds'].forEach(k => addR('market', k));

    // ---------------------------------------------------------------- Castle
    mk('hoardings', 'Hoardings', '🛡️', { food: 200, wood: 150 }, 26, 3, null, 'Castles have +20% HP and fire +1 arrow', [{ stat: 'hp', who: 'castle', mult: 1.2 }, { stat: 'arrows', who: 'castle', add: 1 }]);
    mk('sappers', 'Sappers', '⛏️', { food: 300, gold: 150 }, 28, 3, null, 'Infantry and Villagers deal +6 attack against buildings', [{ stat: 'bonusVs', who: ['infantry', 'villager'], vs: 'building', add: 3 }]);
    mk('conscription', 'Conscription', '📯', { food: 300, gold: 250 }, 32, 4, null, 'Barracks, Archery Ranges, Stables and Siege Workshops train 33% faster', [{ stat: 'trainSpeed', who: MIL.concat('castle'), mult: 1.33 }]);
    ['hoardings', 'sappers', 'conscription'].forEach(k => addR('castle', k));

    // ---------------------------------------------------------------- Barracks
    mk('supplies', 'Supplies', '🍖', { food: 150, gold: 80 }, 22, 2, null, 'Infantry cost 15% less food', [{ stat: 'cost', who: 'infantry', res: 'food', mult: 0.85 }]);
    mk('gambesons', 'Gambesons', '🧥', { food: 250, gold: 120 }, 26, 3, 'supplies', 'Infantry have +1 armor', [{ stat: 'armor', who: 'infantry', add: 1 }]);
    ['supplies', 'gambesons'].forEach(k => addR('barracks', k));

    // ---------------------------------------------------------------- Monastery
    mk('redemption', 'Redemption', '🙏', { gold: 475 }, 30, 3, null, 'Priests can convert siege weapons', []);
    mk('atonement', 'Atonement', '✝️', { gold: 325 }, 28, 3, null, 'Priests can convert enemy priests', []);
    mk('herbal_medicine', 'Herbal Medicine', '🌿', { gold: 250 }, 26, 3, null, 'Priests have +20 HP and your units regain health slowly (+0.4/s)', [{ stat: 'hp', who: 'priest', add: 10 }, { stat: 'regen', who: ['infantry', 'cavalry', 'ranged'], add: 0.2 }]);
    mk('faith', 'Faith', '🕊️', { food: 750, gold: 1000 }, 34, 4, null, 'Your units take 50% longer to convert and priests have +1 armor', [{ stat: 'armor', who: 'priest', add: 1 }]);
    mk('heresy', 'Heresy', '🔥', { gold: 1000 }, 34, 4, null, 'Units that are converted away from you are destroyed instead', []);
    mk('theocracy', 'Theocracy', '👑', { gold: 500 }, 32, 4, null, 'Priests convert 30% faster and cost 20% less', [{ stat: 'rof', who: 'priest', mult: 1.3 }, { stat: 'cost', who: 'priest', mult: 0.8 }]);
    ['redemption', 'atonement', 'herbal_medicine', 'faith', 'heresy', 'theocracy'].forEach(k => addR('monastery', k));

    // ---------------------------------------------------------------- Town Center: extra villager techs (beyond Loom, Wheelbarrow, Hand Cart)
    mk('hunting_dogs', 'Hunting Dogs', '🐕', { food: 120, wood: 60 }, 20, 2, null, 'Hunters work 20% faster', [{ stat: 'gatherHunt', who: 'villager', mult: 1.2 }]);
    mk('foraging_baskets', 'Foraging Baskets', '🧺', { food: 100, wood: 80 }, 20, 2, null, 'Berry pickers work 20% faster', [{ stat: 'gatherForage', who: 'villager', mult: 1.2 }]);
    mk('pack_mules', 'Pack Mules', '🫏', { food: 220, gold: 100 }, 24, 3, 'wheelbarrow', 'Villagers carry +4 more and walk 5% faster', [{ stat: 'carry', who: 'villager', add: 1 }, { stat: 'speed', who: 'villager', mult: 1.05 }]);
    mk('sturdy_tools', 'Sturdy Tools', '🔨', { food: 250, gold: 150 }, 26, 3, 'loom', 'Villagers build 20% faster and have +10 HP', [{ stat: 'buildSpeed', who: 'villager', mult: 1.2 }, { stat: 'hp', who: 'villager', add: 5 }]);
    mk('town_militia', 'Town Militia', '🛡️', { food: 300, gold: 200 }, 28, 4, 'sturdy_tools', 'Villagers have +1 armor and +10 HP, and fight better', [{ stat: 'armor', who: 'villager', add: 1 }, { stat: 'hp', who: 'villager', add: 5 }, { stat: 'atk', who: 'villager', add: 1 }]);
    ['hunting_dogs', 'foraging_baskets', 'pack_mules', 'sturdy_tools', 'town_militia'].forEach(k => addR('town_center', k));

    // ---------------------------------------------------------------- the same techs for the computer players
    try { if (window.__hook28) ['caravan', 'coinage', 'banking', 'guilds', 'hoardings', 'sappers', 'conscription', 'supplies', 'gambesons', 'redemption', 'atonement', 'herbal_medicine', 'faith', 'heresy', 'theocracy', 'hunting_dogs', 'foraging_baskets', 'pack_mules', 'sturdy_tools', 'town_militia'].forEach(k => window.__hook28(RESEARCH_DEFS[k], 'tech', k)); } catch (e) { }

    // ---------------------------------------------------------------- priest conversion rules
    const upg = o => (factions[o] && factions[o].upgrades) || {};
    const _hp = handlePriestConversion;
    handlePriestConversion = function (u, dt) {
        const target = units.find(t => t.id === u.targetEntityId && !isAllied(t.owner, u.owner));
        if (target) {
            const td = UNIT_DEFS[target.type] || {}, mine = upg(u.owner);
            if (td.isSiege && !mine.redemption) { u.state = 'idle'; u.targetEntityId = null; if (u.owner === 'player') showToast('Priests need Redemption to convert siege weapons.', 'amber'); return; }
            if (td.isPriest && !mine.atonement) { u.state = 'idle'; u.targetEntityId = null; if (u.owner === 'player') showToast('Priests need Atonement to convert enemy priests.', 'amber'); return; }
            if (td.naval) { u.state = 'idle'; u.targetEntityId = null; return; }
            const prev = target.owner, faith = upg(prev).faith, timer0 = u.actionTimer;
            if (faith) u.actionTimer = Math.max(0, u.actionTimer - dt * 0.33);   // converting is 50% slower
            _hp(u, dt);
            if (target.owner !== prev && upg(prev).heresy) { target.owner = prev; target.hp = 0; try { applyDamage(target, 999999, null); } catch (e) { } try { showToast('Heresy! The converted unit was destroyed.', 'amber'); } catch (e) { } }
            return;
        }
        return _hp(u, dt);
    };

    // ---------------------------------------------------------------- market rates follow the techs
    window.mktRates18 = function (fac) { const u = (fac && fac.upgrades) || {}; return { buy: 1.25 - (u.coinage ? 0.07 : 0) - (u.banking ? 0.06 : 0) - (u.guilds ? 0.07 : 0), sell: 0.75 + (u.coinage ? 0.05 : 0) + (u.banking ? 0.05 : 0) + (u.guilds ? 0.05 : 0), swing: u.caravan ? 2 : 4 }; };
    mktTrade18 = function (res, buy) {
        const fac = factions.player, m = mktState18(fac), p = m[res], MR = window.mktRates18(fac);
        if (buy) {
            const cost = Math.round(p * MR.buy);
            if (fac.resources.gold < cost) { showToast("You don't have enough gold to buy that.", 'red'); return; }
            fac.resources.gold -= cost; fac.resources[res] += 100; m[res] = Math.min(300, p + MR.swing); fac.traded48 = (fac.traded48 || 0) + 100;
        } else {
            if (fac.resources[res] < 100) { showToast(`You don't have 100 ${MKT18[res][1].toLowerCase()} to sell.`, 'red'); return; }
            fac.resources[res] -= 100; fac.resources.gold += Math.round(p * MR.sell); m[res] = Math.max(30, p - MR.swing); fac.traded48 = (fac.traded48 || 0) + 100;
        }
        try { SoundEngine.playSFX('ui'); } catch (e) { }
        refreshCommandPanel();
    };
    const _rcp = refreshCommandPanel;
    refreshCommandPanel = function () {
        _rcp();
        try {
            const b = selectedEntities[0];
            if (!b || selectedEntities.length !== 1 || b.entityType !== 'building' || b.type !== 'market' || !b.built || b.owner !== 'player') return;
            const grid = document.getElementById('command-grid'), hc = document.getElementById('hover-cost'), m = mktState18(factions.player), MR = window.mktRates18(factions.player);
            [...grid.children].forEach(c => { const t = (c.textContent || '').trim(); if (/^.{0,3}\s*(Buy|Sell) /.test(t) || /(Buy|Sell) (Food|Wood|Stone)/.test(t)) c.remove(); });
            const first = grid.firstChild;
            const add = btn => grid.insertBefore(btn, first);
            const btns = [];
            Object.keys(MKT18).forEach(r => { const [ic, nm] = MKT18[r]; btns.push(createCommandButton(ic, `Buy ${nm}`, `100 for ${Math.round(m[r] * MR.buy)} 🪙`, false, () => mktTrade18(r, true), () => { hc.textContent = `Buy 100 ${nm} for ${Math.round(m[r] * MR.buy)} gold`; })); });
            Object.keys(MKT18).forEach(r => { const [ic, nm] = MKT18[r]; btns.push(createCommandButton(ic, `Sell ${nm}`, `100 for ${Math.round(m[r] * MR.sell)} 🪙`, false, () => mktTrade18(r, false), () => { hc.textContent = `Sell 100 ${nm} for ${Math.round(m[r] * MR.sell)} gold`; })); });
            btns.forEach(add);
        } catch (e) { console.warn('market ui', e); }
    };

    // ---------------------------------------------------------------- villagers carry more (Pack Mules, Banking)
    const _usC = updateSimulation; let cT = 0;
    updateSimulation = function (dt) {
        _usC(dt);
        cT += dt; if (cT < 1) return; cT = 0;
        try { for (const u of units) { if (u.type !== 'villager') continue; const up = upg(u.owner); const want = 10 + (up.pack_mules ? 4 : 0) + (up.banking ? 2 : 0); if (u.maxCarry !== want && u.maxCarry < want + 1) u.maxCarry = want; } } catch (e) { }
    };
    console.log('v48t tech tree ok');
})();
