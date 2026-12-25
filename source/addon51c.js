// ======================================================================
// EMPIRES AT WAR: MEDIEVAL — Beta 0.2.0 (part C)  — THE ROYAL LEVY
//   a deck of coins ("Writs") you spend as you rank up: shipments of people and goods, upgrades, team gifts, endless levies.
//   Gold coin = ordinary, green coin = the whole team gets it, purple coin = endless (can be sent again and again).
// ======================================================================
(function () {
    'use strict';
    const L = window.LEVY51 = { CARDS: {}, ORDER: [], ARRIVE: 6 };
    const AGE_N = { 1: 'Dark Age', 2: 'Feudal Age', 3: 'Castle Age', 4: 'Imperial Age' };
    L.AGE_N = AGE_N;

    // ------------------------------------------------------------------ catalogue
    // ship: [[unit, count]]  res: {food,wood,gold,stone}  up: stat effects (become a hidden upgrade)  fx: special
    const C = (id, age, kind, name, text, ico, o) => { const c = Object.assign({ id, age, kind: kind || 'gold', name, text, ico }, o || {}); c.team = c.kind === 'green'; c.endless = c.kind === 'purple'; L.CARDS[id] = c; L.ORDER.push(id); return c; };
    const gat = (s, m, t) => ({ stat: s, who: 'villager', mult: m, text: t });

    // ---- Dark Age
    C('peasants1', 1, 'gold', 'Peasant Levy', 'Three villagers walk in from the countryside.', 'villager', { ship: [['villager', 3]], n: 3 });
    C('granary1', 1, 'gold', 'Granary Wagon', 'A wagon of grain: 250 food.', 'wheat', { res: { food: 250 } });
    C('timber1', 1, 'gold', 'Timber Wagon', 'Cut logs for the builders: 250 wood.', 'log', { res: { wood: 250 } });
    C('strongbox1', 1, 'gold', 'Strongbox', 'A locked chest from the royal treasury: 200 gold.', 'coins', { res: { gold: 200 } });
    C('quarry1', 1, 'gold', 'Quarry Cart', 'Dressed stone for walls and towers: 200 stone.', 'stone', { res: { stone: 200 } });
    C('militia1', 1, 'gold', 'Town Militia', 'Four militiamen answer the call.', 'sword', { ship: [['militia', 4]], n: 4 });
    C('axes1', 1, 'gold', 'Sharpened Axes', 'Villagers chop wood 10% faster.', 'axe', { up: [gat('gatherWood', 1.10, 'Villagers chop wood 10% faster')] });
    C('baskets1', 1, 'gold', 'Wicker Baskets', 'Villagers gather berries and game 10% faster.', 'basket', { up: [gat('gatherForage', 1.10, 'Foraging 10% faster'), gat('gatherHunt', 1.10, 'Hunting 10% faster')] });
    C('plowshare1', 1, 'gold', 'Iron Plowshares', 'Farmers work 10% faster.', 'plow', { up: [gat('gatherFarm', 1.10, 'Farming 10% faster')] });
    C('shared1', 1, 'green', 'Shared Harvest', 'You and your allies: farmers and foragers 8% faster.', 'wheat', { up: [gat('gatherFarm', 1.08, 'Farming 8% faster'), gat('gatherForage', 1.08, 'Foraging 8% faster')] });
    C('endlesspeasants', 1, 'purple', 'Endless Peasantry', 'Two villagers arrive. Send it again and again (a little slower each time).', 'villager', { ship: [['villager', 2]], n: 2, cd: 22, cdAdd: 3 });

    // ---- Feudal Age
    C('pikes2', 2, 'gold', 'Pikemen Shipment', 'Five spearmen for your army.', 'spear', { ship: [['spearman', 5]], n: 5 });
    C('bows2', 2, 'gold', 'Longbow Contingent', 'Five archers.', 'bow', { ship: [['archer', 5]], n: 5 });
    C('skirm2', 2, 'gold', 'Skirmisher Band', 'Five skirmishers, a bane of archers.', 'dart', { ship: [['skirmisher', 5]], n: 5 });
    C('scouts2', 2, 'gold', 'Outriders', 'Three scouts on swift horses.', 'horse', { ship: [['scout', 3]], n: 3 });
    C('granary2', 2, 'gold', 'Harvest Convoy', 'Fill the granaries: 500 food.', 'wheat', { res: { food: 500 } });
    C('timber2', 2, 'gold', 'Timber Convoy', 'Great loads of wood: 500 wood.', 'log', { res: { wood: 500 } });
    C('strongbox2', 2, 'gold', 'Royal Strongbox', 'The crown opens its vault: 400 gold.', 'coins', { res: { gold: 400 } });
    C('saws2', 2, 'gold', 'Two-Man Saws', 'Villagers chop wood 15% faster.', 'axe', { up: [gat('gatherWood', 1.15, 'Villagers chop wood 15% faster')] });
    C('shafts2', 2, 'gold', 'Deep Shafts', 'Gold mining 15% faster.', 'pick', { up: [gat('gatherGold', 1.15, 'Gold mining 15% faster')] });
    C('cutters2', 2, 'gold', "Stonecutters' Guild", 'Stone quarrying 15% faster.', 'stone', { up: [gat('gatherStone', 1.15, 'Stone quarrying 15% faster')] });
    C('gambeson2', 2, 'gold', 'Padded Gambesons', 'Your infantry gain +1 armor.', 'shield', { up: [{ stat: 'armor', who: 'infantry', add: 1, text: 'Infantry +1 armor' }] });
    C('drill2', 2, 'gold', 'Drill Yard', 'Barracks, ranges and stables train 15% faster.', 'hammer', { up: [{ stat: 'trainSpeed', who: ['barracks', 'archery_range', 'stable'], mult: 1.15, text: 'Military buildings train 15% faster' }] });
    C('charter2', 2, 'gold', 'Merchant Charter', 'Caravans and trade posts pay 25% more.', 'scales', { fx: 'trade' });
    C('condottieri2', 2, 'gold', 'Condottieri Contract', 'Mercenaries in the tavern cost 20% less.', 'banner', { fx: 'merc' });
    C('fletch2', 2, 'green', "Fletchers' Pact", 'You and your allies: ranged units hit 10% harder.', 'arrow', { up: [{ stat: 'atk', who: 'ranged', mult: 1.10, text: 'Ranged units +10% attack' }] });
    C('masons2', 2, 'green', "Masons' Pact", 'You and your allies: buildings have 10% more hit points.', 'tower', { up: [{ stat: 'hp', who: 'building', mult: 1.10, text: 'Buildings +10% HP' }] });
    C('endlessgrain', 2, 'purple', 'Endless Grain Carts', 'A cart of 150 food. Send it again and again.', 'wheat', { res: { food: 150 }, cd: 25, cdAdd: 3 });

    // ---- Castle Age
    C('knights3', 3, 'gold', 'Household Knights', 'Three armoured knights ride in.', 'horse', { ship: [['knight', 3]], n: 3 });
    C('xbow3', 3, 'gold', 'Crossbow Companies', 'Five crossbowmen.', 'bow', { ship: [['crossbowman', 5]], n: 5 });
    C('horsearch3', 3, 'gold', 'Horse Archers', 'Three mounted archers.', 'horse', { ship: [['cavalry_archer', 3]], n: 3 });
    C('siege3', 3, 'gold', 'Siege Train', 'Two trebuchets to break any wall.', 'cannon', { ship: [['trebuchet', 2]], n: 2 });
    C('monks3', 3, 'gold', 'Pilgrim Monks', 'Three monks to heal and convert.', 'cross', { ship: [['priest', 3]], n: 3 });
    C('granary3', 3, 'gold', 'Royal Granaries', 'A full season of grain: 800 food.', 'wheat', { res: { food: 800 } });
    C('timber3', 3, 'gold', 'Forest Rights', 'The king opens his woods: 800 wood.', 'log', { res: { wood: 800 } });
    C('strongbox3', 3, 'gold', 'Treasury Draft', 'A draft on the royal treasury: 700 gold.', 'coins', { res: { gold: 700 } });
    C('cranes3', 3, 'gold', 'Treadwheel Cranes', 'Villagers build 25% faster.', 'hammer', { up: [{ stat: 'buildSpeed', who: 'villager', mult: 1.25, text: 'Villagers build 25% faster' }] });
    C('plate3', 3, 'gold', 'Plate Cuirasses', 'Infantry +1 armor and +10% hit points.', 'helm', { up: [{ stat: 'armor', who: 'infantry', add: 1, text: 'Infantry +1 armor' }, { stat: 'hp', who: 'infantry', mult: 1.10, text: 'Infantry +10% HP' }] });
    C('bloodlines3', 3, 'gold', 'Warhorse Breeding', 'Cavalry have 15% more hit points.', 'horse', { up: [{ stat: 'hp', who: 'cavalry', mult: 1.15, text: 'Cavalry +15% HP' }] });
    C('banner3', 3, 'green', 'Royal Banner', 'You and your allies: all soldiers have 10% more hit points.', 'banner', { up: [{ stat: 'hp', who: 'military', mult: 1.10, text: 'Soldiers +10% HP' }] });
    C('stirrup3', 3, 'green', 'Alliance Horse Fair', 'You and your allies: cavalry move 8% faster.', 'horse', { up: [{ stat: 'speed', who: 'cavalry', mult: 1.08, text: 'Cavalry +8% speed' }] });
    C('endlessfoot', 3, 'purple', 'Levy of Footmen', 'Three spearmen. Send it again and again.', 'spear', { ship: [['spearman', 3]], n: 3, cd: 40, cdAdd: 5 });
    C('endlesswood', 3, 'purple', 'Endless Timber Carts', 'A cart of 200 wood. Send it again and again.', 'log', { res: { wood: 200 }, cd: 30, cdAdd: 4 });

    // ---- Imperial Age
    C('arq4', 4, 'gold', "Gunners' Company", 'Five arquebusiers.', 'gun', { ship: [['arquebusier', 5]], n: 5 });
    C('hc4', 4, 'gold', 'Hand Cannoneers', 'Five hand cannoneers.', 'gun', { ship: [['hand_cannoneer', 5]], n: 5 });
    C('bombard4', 4, 'gold', 'The Great Guns', 'Two bombard cannons.', 'cannon', { ship: [['bombard_cannon', 2]], n: 2 });
    C('banner4', 4, 'gold', 'Banner Cavalry', 'Five knights in the royal colours.', 'horse', { ship: [['knight', 5]], n: 5 });
    C('tribute4', 4, 'gold', 'Royal Tribute', 'Every vassal pays: 600 of each resource.', 'crown', { res: { food: 600, wood: 600, gold: 600, stone: 600 } });
    C('vault4', 4, 'gold', 'Grand Treasury', 'The kingdom\'s savings: 1500 gold.', 'coins', { res: { gold: 1500 } });
    C('smiths4', 4, 'gold', 'Master Smiths', 'All soldiers deal +1 attack.', 'anvil', { up: [{ stat: 'atk', who: 'military', add: 1, text: 'Soldiers +1 attack' }] });
    C('standard4', 4, 'green', 'Imperial Standard', 'You and your allies: all soldiers hit 10% harder.', 'banner', { up: [{ stat: 'atk', who: 'military', mult: 1.10, text: 'Soldiers +10% attack' }] });
    C('festival4', 4, 'green', 'Harvest Festival', 'You and your allies: every kind of gathering 8% faster.', 'wheat', { up: ['gatherWood', 'gatherGold', 'gatherStone', 'gatherForage', 'gatherFarm', 'gatherHunt'].map(s => gat(s, 1.08, 'Gathering 8% faster')) });
    C('endlessgold', 4, 'purple', 'Endless Gold Caravans', 'A caravan of 150 gold. Send it again and again.', 'coins', { res: { gold: 150 }, cd: 30, cdAdd: 4 });

    // ---- one per religion (Dark/Feudal-age flavour): monks and a small gift
    const RELC = {
        catholic: ['Preaching Friars', 'Friars walk the army camps: 3 monks and 100 gold.'], orthodox: ['Hesychast Elders', 'Elders and icons: 3 monks and 100 gold.'], protestant: ['Wandering Preachers', 'Preachers bring a plain faith: 3 monks and 100 gold.'],
        pagan: ['Seers and Druids', 'Seers read the omens: 3 monks and 100 gold.'], muslim: ['Army Imams', 'Imams lead the prayers: 3 monks and 100 gold.'], hindu: ['Brahmin Counsellors', 'Counsellors bless the host: 3 monks and 100 gold.'],
        buddhist: ['Travelling Monks', 'Monks bring calm and cures: 3 monks and 100 gold.'], indigenous: ['Shamans of the People', 'Shamans heal the wounded: 3 monks and 100 gold.']
    };
    Object.keys(RELC).forEach(r => C('rel_' + r, 2, 'gold', RELC[r][0], RELC[r][1], 'cross', { rel: r, ship: [['priest', 3]], res: { gold: 100 }, n: 3 }));

    // ------------------------------------------------------------------ cards that depend on the civ (its unique people)
    function uniques(civ) { return Object.keys(UNIT_DEFS).filter(k => UNIT_DEFS[k].isUnique === civ && !UNIT_DEFS[k].naval && !/^elite_/.test(k)); }
    function worth(k) { const c = UNIT_DEFS[k].cost || {}; return Object.values(c).reduce((a, b) => a + b, 0) || 100; }
    L.civCards = function (civ) {
        if (L._cc && L._cc[civ]) return L._cc[civ]; (L._cc = L._cc || {});
        const out = [], us = uniques(civ).filter(k => !UNIT_DEFS[k].isSiege || true).slice(0, 2);
        us.forEach((k, i) => {
            const d = UNIT_DEFS[k], age = Math.max(3, d.ageReq || 3), n3 = Math.max(2, Math.min(6, Math.round(800 / worth(k))));
            out.push({ id: 'uu_' + k, age: Math.min(4, age), kind: 'gold', name: 'Guard of ' + (CIV_DEFS[civ].name || civ), text: n3 + ' ' + d.name + ' — the pride of your people.', ico: 'helm', ship: [[k, n3]], n: n3, civ, unit: k });
            if (i === 0) { const n4 = Math.max(3, Math.min(8, Math.round(1300 / worth(k)))); out.push({ id: 'uuE_' + k, age: 4, kind: 'gold', name: 'Grand Company', text: n4 + ' ' + d.name + ' arrive for the final push.', ico: 'banner', ship: [[k, n4]], n: n4, civ, unit: k }); }
            if (i === 0) out.push({ id: 'uuEndless_' + k, age: 4, kind: 'purple', name: 'Endless ' + d.name, text: 'Two ' + d.name + '. Send it again and again.', ico: 'helm', ship: [[k, 2]], n: 2, cd: 55, cdAdd: 8, civ, unit: k });
        });
        out.forEach(c => { c.team = c.kind === 'green'; c.endless = c.kind === 'purple'; });
        out.forEach(c => { L.CARDS[c.id] = c; });
        return L._cc[civ] = out;
    };
    const canShip = (civ, k) => { const d = CIV_DEFS[civ] || {}; return !!UNIT_DEFS[k] && !(d.noUnits || []).includes(k) && !((d.lacks || []).includes && (d.lacks || []).includes(k)); };
    // the cards a faction can see, in age order
    L.deckOf = function (f) {
        const civ = f.civ, rel = (window.G50 && G50.relOf) ? G50.relOf(civ) : null, out = [];
        L.ORDER.forEach(id => {
            const c = L.CARDS[id]; if (c.rel && c.rel !== rel) return;
            if (c.ship && !c.ship.every(s => canShip(civ, s[0]))) return;
            if (c.id === 'siege3' && !canShip(civ, 'trebuchet')) return;
            out.push(c);
        });
        L.civCards(civ).forEach(c => { if (c.ship.every(s => canShip(civ, s[0])) || true) out.push(c); });
        return out.sort((a, b) => a.age - b.age);
    };

    // hidden upgrades that carry the stat effects of the cards
    L.ORDER.forEach(id => { const c = L.CARDS[id]; if (c.up) RESEARCH_DEFS['lv51_' + id] = { name: c.name, cost: {}, time: 0, effects: c.up, hidden51: true }; });

    // ------------------------------------------------------------------ the levy of one faction
    const st = f => f.levy51 || (f.levy51 = { xp: 0, lvl: 0, writs: 1, used: {}, cd: {}, uses: {}, q: [], ageSeen: f.age || 1, sent: 0 });
    L.state = st;
    const need = n => Math.round(110 * n + 38 * n * n);              // xp needed for rank n (n=1: 148, n=5: 1500, n=10: 4900, n=20: 17400)
    L.need = need;
    const rankOf = xp => { let n = 0; while (xp >= need(n + 1) && n < 99) n++; return n; };
    L.rankOf = rankOf;
    const xpOf = f => (f.gathered48 || 0) * 0.1 + (f.killVal48 || 0) * 0.08 + (f.razed48 || 0) * 4 + (f.tradeGold51 || 0) * 0.3 + (window.__lvB51 ? (__lvB51[f.id] || 0) * 4 : 0);

    function allies(owner) { return Object.values(factions).filter(f => f && !f.eliminated && isAllied(owner, f.id)); }
    L.cardState = function (f, c) {   // 'ok' | 'used' | 'age' | 'cd'
        const s = st(f);
        if (!c.endless && s.used[c.id]) return 'used';
        if ((f.age || 1) < c.age) return 'age';
        if (c.endless && s.cd[c.id] && gameTime < s.cd[c.id]) return 'cd';
        return 'ok';
    };
    L.cdLeft = (f, c) => Math.max(0, Math.ceil(((st(f).cd || {})[c.id] || 0) - gameTime));

    // sending a coin
    window.pickCard51 = function (id) {
        const f = factions.player; if (!f || !gameStarted || gameOver) return false; return L.pick(f, id);
    };
    L.pick = function (f, id) {
        const c = L.CARDS[id]; if (!c) return false; const s = st(f);
        if (s.writs < 1) { if (f.id === 'player') showToast('You have no Writs left. Earn more by gathering, fighting and building.', 'red'); return false; }
        if (!L.deckOf(f).some(x => x.id === id)) return false;
        const state = L.cardState(f, c); if (state !== 'ok') { if (f.id === 'player') showToast(state === 'age' ? 'That coin needs the ' + AGE_N[c.age] + '.' : state === 'used' ? 'That coin has already been sent.' : 'That endless coin is still being minted.', 'red'); return false; }
        s.writs--; s.sent++;
        if (c.endless) { s.uses[id] = (s.uses[id] || 0) + 1; s.cd[id] = gameTime + L.ARRIVE + (c.cd || 20) + (c.cdAdd || 0) * (s.uses[id] - 1); } else s.used[id] = 1;
        s.q.push({ id, t: gameTime + L.ARRIVE });
        if (f.id === 'player') { try { SoundEngine.playSFX('ui'); } catch (e) { } showToast(c.name + ' is on its way (' + L.ARRIVE + ' seconds).', 'amber'); }
        return true;
    };
    (window.REMOTE51 = window.REMOTE51 || []).push('pickCard51');
    (window.REMOTE50 = window.REMOTE50 || []).push('pickCard51');

    // where shipments appear
    function homeOf(owner) { return buildings.find(b => b.owner === owner && b.type === 'town_center' && b.built) || buildings.find(b => b.owner === owner && b.built); }
    function applyUp(f, c) { const k = 'lv51_' + c.id; f.upgrades = f.upgrades || {}; f.upgrades[k] = true; try { refreshAllStats(f.id); } catch (e) { } }
    function giveRes(f, r) { for (const k in r) f.resources[k] = (f.resources[k] || 0) + r[k]; }
    function deliver(f, c) {
        const team = c.team ? allies(f.id) : [f];
        if (c.res) team.forEach(g => giveRes(g, c.res));
        if (c.up) team.forEach(g => applyUp(g, c));
        if (c.fx === 'trade') f.tradeMult51 = (f.tradeMult51 || 1) * 1.25;
        if (c.fx === 'merc') f.mercCost51 = (f.mercCost51 || 1) * 0.8;
        let spawned = 0;
        if (c.ship) {
            const h = homeOf(f.id);
            if (h) {
                const room = Math.max(0, (window.POPCAP51 || 200) - units.filter(u => u.owner === f.id).length);
                const r0 = h.size / 2 + 34;
                c.ship.forEach(([k, n]) => {
                    for (let i = 0; i < n && spawned < room; i++) {
                        const a = Math.PI * 0.15 + (spawned * 0.62) % (Math.PI * 1.7), rr = r0 + 14 * Math.floor(spawned / 9);
                        const u = createUnit(k, f.id, h.x + Math.cos(a) * rr, h.y + Math.sin(a) * rr + 20); u.shipped51 = 1;
                        units.push(u); spawned++;
                        try { if (window.FX27 && FX27.dust) FX27.dust(u.x, u.y + 6, 7); } catch (e) { }
                    }
                });
                try { updatePopCaps(); } catch (e) { }
            }
        }
        if (f.id === 'player') {
            try { SoundEngine.playSFX('research'); } catch (e) { }
            showToast('Royal Levy: ' + c.name + ' has arrived' + (c.team && allies(f.id).length > 1 ? ' (your allies share it)' : '') + '!', 'emerald');
        } else if (c.team && isAllied(f.id, 'player') && f.id !== 'player') showToast(f.name + ' sent a Royal Levy coin to the team: ' + c.name + '.', 'emerald');
        L.log && L.log.push([f.id, c.id, gameTime]);
    }
    L.deliver = deliver;

    // ------------------------------------------------------------------ ranks and writs, every second
    let acc = 0, aiAcc = 0;
    function aiPick(f) {
        const s = st(f); if (s.writs < 1) return;
        const deck = L.deckOf(f).filter(c => !c.endless && L.cardState(f, c) === 'ok');
        if (!deck.length) return;
        const w = c => c.ship ? 3 : c.up ? 2 : 1, bag = []; deck.forEach(c => { for (let i = 0; i < w(c); i++) bag.push(c); });
        L.pick(f, bag[Math.floor(Math.random() * bag.length)].id);
    }
    const _us = updateSimulation;
    updateSimulation = function (dt) {
        _us(dt);
        try {
            if (typeof gameStarted === 'undefined' || !gameStarted || gameOver || paused22) return;
            if (window.MP38 && MP38.role === 'guest') return;
            acc += dt; if (acc < 1) return; acc = 0;
            for (const id in factions) {
                const f = factions[id]; if (!f || f.eliminated) continue; const s = st(f);
                // arrivals
                for (let i = s.q.length - 1; i >= 0; i--) if (s.q[i].t <= gameTime) { const c = L.CARDS[s.q[i].id]; s.q.splice(i, 1); if (c) L.deliver(f, c); }
                // rank
                const xp = xpOf(f); s.xp = Math.floor(xp);
                const r = rankOf(xp);
                if (r > s.lvl) { const g = r - s.lvl; s.lvl = r; s.writs += g; if (f.id === 'player') { try { SoundEngine.playSFX('ui'); } catch (e) { } showToast('Rank ' + r + ' — you earned a Writ! Press H to open the Royal Levy.', 'amber'); } }
                if ((f.age || 1) > s.ageSeen) { const g = f.age - s.ageSeen; s.ageSeen = f.age; s.writs += g; if (f.id === 'player') showToast('A new age brings a Writ for the Royal Levy (H).', 'amber'); }
                if (!f.isHuman) { s.aiT = (s.aiT || 0) + 1; if (s.aiT >= 6) { s.aiT = 0; aiPick(f); } }
            }
        } catch (e) { console.warn('levy51', e); }
    };
    // a building counts for the rank when it is first finished
    window.__lvB51 = {};
    setInterval(() => { try { if (!gameStarted) return; const seen = (L._seen = L._seen || new Set()); buildings.forEach(b => { if (b.built && !seen.has(b.id)) { seen.add(b.id); __lvB51[b.owner] = (__lvB51[b.owner] || 0) + 1; } }); } catch (e) { } }, 1500);
    // fresh game -> fresh levy
    const _ssb = startSkirmishBattle;
    startSkirmishBattle = function () { L._seen = new Set(); window.__lvB51 = {}; acc = 0; return _ssb.apply(this, arguments); };
})();
