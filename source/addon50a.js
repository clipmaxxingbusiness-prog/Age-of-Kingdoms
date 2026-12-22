// ======================================================================
// GLORY OF WAR: MEDIEVAL — Beta 0.1.0  (part A)
//   religions · the Papal States · the Tavern and its mercenaries · four peninsular Hindu mercenary units
// ======================================================================
(function () {
    'use strict';
    const A = window.G50 = window.G50 || {};
    const hash = s => { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
    const rng = seed => { let s = (seed >>> 0) || 1; return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; };
    A.hash = hash; A.rng = rng;

    // ------------------------------------------------------------------ 1. RELIGIONS
    const REL = {
        catholic: { name: 'Catholic', icon: '✝️', christian: true, civs: 'franks britons teutons spanish italians portuguese burgundians sicilians poles catalans danes magyars goths bohemians papal'.split(' ') },
        orthodox: { name: 'Orthodox', icon: '☦️', christian: true, civs: 'byzantines slavs bulgarians georgians armenians ethiopians'.split(' ') },
        protestant: { name: 'Protestant', icon: '✝️', christian: true, civs: [] },
        pagan: { name: 'Pagan', icon: '🔥', civs: 'celts vikings varangians saxons huns mongols cumans lithuanians jurchens romans athenians spartans syracusans carthaginians numidians'.split(' ') },
        muslim: { name: 'Muslim', icon: '☪️', civs: 'turks persians saracens malians berbers tatars malay indians bengalis'.split(' ') },
        hindu: { name: 'Hindu', icon: '🕉️', civs: 'dravidians gurjaras'.split(' ') },
        buddhist: { name: 'Buddhist', icon: '☸️', civs: 'chinese japanese koreans vietnamese khmer burmese khitans shu wei wu'.split(' ') },
        indigenous: { name: 'Indigenous American', icon: '🌞', civs: 'aztecs mayans incas muisca mapuche tupi taino'.split(' ') }
    };
    const REL_OF = {}; Object.keys(REL).forEach(k => REL[k].civs.forEach(c => { REL_OF[c] = k; }));
    A.REL = REL; A.relOf = civ => REL_OF[civ] || 'pagan';
    window.RELIGION50 = { REL, REL_OF };

    // ------------------------------------------------------------------ 2. THE PAPAL STATES
    UNIT_DEFS.swiss_guard = { name: 'Swiss Guard', icon: '⚜️', cost: { food: 55, gold: 45 }, trainTime: 11, ageReq: 3, hp: 105, atk: 15, armor: 3, range: 30, speed: 100, sight: 250, bonusVs: [{ vs: 'cavalry', add: 6 }] };
    UNIT_DEFS.papal_crusader = { name: 'Papal Crusader', icon: '✝️', cost: { food: 75, gold: 70 }, trainTime: 14, ageReq: 3, hp: 175, atk: 17, armor: 4, range: 32, speed: 140, sight: 280, isCavalry: true };
    RESEARCH_DEFS.holy_see = { name: 'Holy See (Papal States)', icon: '🕊️', cost: { food: 200, gold: 150 }, time: 22, desc: 'Swiss Guards and Papal Crusaders gain +2 attack and +20 HP',
        effects: [{ stat: 'atk', who: ['swiss_guard', 'papal_crusader'], add: 2 }, { stat: 'hp', who: ['swiss_guard', 'papal_crusader'], add: 20 }] };
    RESEARCH_DEFS.crusade_bull = { name: 'Crusade Bull (Papal States)', icon: '📜', cost: { food: 260, gold: 200 }, time: 28, desc: 'All cavalry have +10% HP',
        effects: [{ stat: 'hp', who: 'cavalry', mult: 1.1 }] };
    CIV_DEFS.papal = {
        name: 'Papal States', archStyle: 'papal', units: ['swiss_guard', 'papal_crusader'], techs: ['holy_see', 'crusade_bull'], start: { gold: 100 },
        bonuses: [
            { stat: 'cost', who: 'priest', mult: 0.7, text: 'Monks cost 30% less' },
            { stat: 'hp', who: 'priest', mult: 1.3, text: 'Monks have +30% HP' },
            { stat: 'cost', who: 'monastery', mult: 0.75, text: 'Monasteries cost 25% less' },
            { text: 'Tavern: hires 5 mercenaries, +1 for each Christian ally, -1 for each non-Christian ally, +1 more if all allies are Christian' }
        ],
        team: [{ stat: 'trainSpeed', who: 'monastery', mult: 1.2, text: 'Monasteries work 20% faster' }]
    };
    UNIT_DEFS.swiss_guard.isUnique = 'papal'; UNIT_DEFS.papal_crusader.isUnique = 'papal'; RESEARCH_DEFS.holy_see.civReq = 'papal'; RESEARCH_DEFS.crusade_bull.civReq = 'papal';
    ['swiss_guard', 'papal_crusader'].forEach(u => {
        const d = UNIT_DEFS[u];
        RESEARCH_DEFS['elite_' + u] = { name: 'Elite ' + d.name, icon: d.icon, cost: { food: 600, gold: 450 }, time: 40, age: 4, req: null, std: true, civReq: 'papal',
            desc: `Upgrades ${d.name}: +20% HP, +20% attack, +1 armor`, effects: [{ stat: 'hp', who: u, mult: 1.2 }, { stat: 'atk', who: u, mult: 1.2 }, { stat: 'armor', who: u, add: 1 }] };
        const base = d.name;
        Object.defineProperty(d, 'name', { enumerable: true, configurable: true, get() { try { if (factions.player.upgrades['elite_' + u]) return 'Elite ' + base; } catch (e) { } return base; }, set(v) { } });
        BUILDING_DEFS.castle.trains.push(u); BUILDING_DEFS.castle.researches.push('elite_' + u);
    });
    BUILDING_DEFS.barracks.trains.push('swiss_guard');
    BUILDING_DEFS.castle.researches.push('holy_see', 'crusade_bull');
    try { if (window.__hook28) { ['swiss_guard', 'papal_crusader'].forEach(k => window.__hook28(UNIT_DEFS[k], 'unit', k)); ['holy_see', 'crusade_bull', 'elite_swiss_guard', 'elite_papal_crusader'].forEach(k => window.__hook28(RESEARCH_DEFS[k], 'tech', k)); } } catch (e) { }
    ARCH_LABELS.papal = 'Papal Romanesque'; ARCH_STYLES.papal = { top: '#b0462a', trim: '#e0c050', wall: '#efe6cf' };
    CIV19.papal = Object.assign({}, CIV19.italians, { wall: '#efe6cf', roof: '#a8432b', trim: '#e0c050', acc: '#e0c050', sym: 'cross', campanile: true });
    SOLDIER.swiss_guard = { body: '#b8312a', cloth: 'tabard', helm: 'morion', shield: null, wpn: 'bill' };
    HORSE.papal_crusader = { coat: '#e6e2d6', mane: '#8a8479', barding: 'cloth', size: 1.04, rider: 'papal' };
    RIDER24.papal = { body: '#c5ccd4', cloth: 'tabard', helm: 'greathelm', shield: 'kite', lance: 'heavy', plume: true, pennon: '#e6c040' };
    (function () { const c = CIV_DEFS.papal; c.noUnits = ['camel_rider', 'cavalry_archer']; c.noTechs = ['heavy_camel', 'parthian_tactics', 'heavy_cavalry_archer']; c.ships24 = []; c.lacks = ['eagle_scout']; })();
    SKIN9.papal = '#e3b48a'; try { HAIR24.papal = '#3a2616'; } catch (e) { }
    window.WONDER29.papal = "Basilica of St. Peter"; window.AI_ARCH29.papal = ['inf', 'norm', 1.5];
    if (window.NEWCREST28) NEWCREST28.E.papal = c => {
        const K = 'fill="none" stroke-linecap="round"';
        const key = (x1, y1, x2, y2, bx, by) => `<path ${K} stroke="#4a2e08" stroke-width="4.2" d="M${x1} ${y1} L${x2} ${y2}"/><path ${K} stroke="url(#g28)" stroke-width="2.6" d="M${x1} ${y1} L${x2} ${y2}"/><circle cx="${bx}" cy="${by}" r="3.6" fill="url(#g28)" stroke="#4a2e08" stroke-width=".7"/><circle cx="${bx}" cy="${by}" r="1.3" fill="#4a2e08"/>`;
        return key(8, 29, 26, 9, 27.6, 7.2) + key(28, 29, 10, 9, 8.4, 7.2) + `<path ${K} stroke="#4a2e08" stroke-width="1.6" d="M11.5 25 L8.5 22.5 M24.5 25 L27.5 22.5"/>`;
    };

    // ------------------------------------------------------------------ 3. FOUR PENINSULAR MERCENARIES (Hindu pool only — no civ trains them)
    const HINDU_EXTRA = ['rajput_horseman', 'nair_swordsman', 'paika_spearman', 'kakatiya_archer'];
    UNIT_DEFS.rajput_horseman = { name: 'Rajput Horseman', icon: '🐎', cost: { food: 80, gold: 70 }, trainTime: 13, hp: 150, atk: 16, armor: 3, range: 32, speed: 150, sight: 290, isCavalry: true };
    UNIT_DEFS.nair_swordsman = { name: 'Nair Swordsman', icon: '⚔️', cost: { food: 60, gold: 35 }, trainTime: 10, hp: 95, atk: 15, armor: 2, range: 28, speed: 120, sight: 250 };
    UNIT_DEFS.paika_spearman = { name: 'Paika Spearman', icon: '🔱', cost: { food: 50, gold: 25 }, trainTime: 9, hp: 82, atk: 11, armor: 1, range: 30, speed: 112, sight: 250, bonusVs: [{ vs: 'cavalry', add: 6 }] };
    UNIT_DEFS.kakatiya_archer = { name: 'Kakatiya Archer', icon: '🏹', cost: { wood: 40, gold: 40 }, trainTime: 10, hp: 58, atk: 10, armor: 1, range: 185, speed: 112, sight: 290, isRanged: true };
    HINDU_EXTRA.forEach(k => { UNIT_DEFS[k].lookCiv = 'dravidians'; UNIT_DEFS[k].isMerc = 'hindu'; });
    SOLDIER.nair_swordsman = { body: '#c9a06a', cloth: 'loin', helm: 'band', shield: 'dhal', wpn: 'sword' };
    SOLDIER.paika_spearman = { body: '#b98a52', cloth: 'loin', helm: 'headwrap', shield: 'round', wpn: 'spear' };
    SOLDIER.kakatiya_archer = { body: '#8a6a3a', cloth: 'half', helm: 'turban', shield: null, wpn: 'recurve' };
    HORSE.rajput_horseman = { coat: '#4a3524', mane: '#1d130b', barding: 'cloth', size: 1.0, rider: 'rajput' };
    RIDER24.rajput = { body: '#b8402e', cloth: 'half', helm: 'turban', shield: 'dhal', lance: 'heavy', pennon: '#e0b030' };
    try { if (window.__hook28) HINDU_EXTRA.forEach(k => window.__hook28(UNIT_DEFS[k], 'unit', k)); } catch (e) { }

    // ------------------------------------------------------------------ 4. THE TAVERN
    BUILDING_DEFS.tavern = { name: 'Tavern', icon: '🍺', cost: { wood: 150 }, buildTime: 20, hp: 700, size: 76, sight: 240, popBonus: 0, ageReq: 2 };
    try { BH.tavern = 30; } catch (e) { }
    const mercOK = u => { const d = UNIT_DEFS[u]; return d && !d.naval && !d.isSiege && !d.isPriest && !d.canGather && !d.isHero; };
    A.poolFor = function (civ) {
        const r = A.relOf(civ), self = REL[r];
        const faithful = self.christian ? Object.keys(REL_OF).filter(c => REL[REL_OF[c]].christian) : self.civs;
        const out = [];
        faithful.forEach(c => { if (c === civ || !CIV_DEFS[c]) return; CIV_DEFS[c].units.forEach(u => { if (mercOK(u) && !out.includes(u)) out.push(u); }); });
        if (r === 'hindu') HINDU_EXTRA.forEach(u => out.push(u));
        return out;
    };
    // the Papal States hire 5, +1 per Christian ally, -1 per non-Christian ally, +1 more when every ally is Christian
    A.slotCount = function (owner) {
        const f = factions[owner]; if (!f) return 5;
        if (f.civ !== 'papal') return 5;
        let n = 5, allies = 0, good = 0;
        Object.keys(factions).forEach(id => { if (id === owner || !isAllied(owner, id)) return; allies++; if (REL[A.relOf(factions[id].civ)].christian) { n++; good++; } else n--; });
        if (allies >= 1 && good === allies) n++;
        return Math.max(2, Math.min(10, n));
    };
    A.EPOCH = 360;   // the tavern's faces change every 6 minutes
    A.slots = function (owner) {
        const f = factions[owner]; if (!f) return [];
        const epoch = Math.floor((window.gameTime || 0) / A.EPOCH), pool = A.poolFor(f.civ).slice().sort();
        const cn = f.civ + '|' + f.color;   // the same on the host and on the guest (their names for 'me' differ)
        const R = rng((window.SEED50 || 1) ^ hash(cn) ^ Math.imul(epoch + 1, 2654435761));
        for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
        return pool.slice(0, A.slotCount(owner));
    };
    A.mercCost = function (type, owner) {
        const c = UNIT_DEFS[type].cost || {}, v = (c.food || 0) * 0.9 + (c.wood || 0) * 0.9 + (c.gold || 0) + (c.stone || 0), k = (factions[owner] && factions[owner].mercCost51) || 1;
        return { gold: Math.round((v * 1.5 + 30) * k / 5) * 5 };
    };
    A.mercTime = type => Math.max(4, Math.round((UNIT_DEFS[type].trainTime || 10) * 0.5));
    window.hireMerc50 = function (bld, type) {
        if (!bld || bld.type !== 'tavern' || !bld.built) return;
        const fac = factions[bld.owner]; if (!fac || bld.queue.length >= 10) return;
        if (!A.slots(bld.owner).includes(type)) return;
        const cost = A.mercCost(type, bld.owner);
        if (!canAfford(bld.owner, cost)) { if (bld.owner === 'player') showToast(`The ${UNIT_DEFS[type].name}s want ${cost.gold} gold up front.`, 'red'); return; }
        spendResources(bld.owner, cost);
        bld.queue.push({ kind: 'unit', type, time: A.mercTime(type), merc: 1 });
        if (bld.owner === 'player') { try { SoundEngine.playSFX('ui'); } catch (e) { } }
    };
    (window.REMOTE50 = window.REMOTE50 || []).push('hireMerc50');

    // ---- the command panel: villagers can build it, the tavern lists who is in the room
    const _rcp = refreshCommandPanel;
    refreshCommandPanel = function () {
        _rcp();
        try {
            const first = selectedEntities[0]; if (!first || first.owner !== 'player') return;
            const grid = document.getElementById('command-grid'), title = document.getElementById('command-title'), hc = document.getElementById('hover-cost');
            if (first.entityType === 'unit' && UNIT_DEFS[first.type].canBuild && selectedEntities.length) {
                const pFac = getPlayerFaction();
                ['tavern', 'trade_post'].forEach(bKey => {
                    const d = BUILDING_DEFS[bKey]; if (!d) return; const locked = pFac.age < d.ageReq;
                    grid.appendChild(createCommandButton(d.icon, d.name, locked ? `Age ${d.ageReq}` : formatCostText(bldCost(bKey, 'player')), locked, () => startBuildPlacement(bKey),
                        () => { hc.innerHTML = bKey === 'tavern' ? `${d.name}: hire mercenaries of your own faith — ${formatCostText(bldCost(bKey, 'player'))}` : `${d.name}: build on a trade route or native village — ${formatCostText(bldCost(bKey, 'player'))}`; }));
                });
                return;
            }
            if (first.entityType === 'building' && first.type === 'tavern' && first.built && selectedEntities.length === 1) {
                const f = factions.player, rel = REL[A.relOf(f.civ)], sl = A.slots('player');
                title.textContent = 'TAVERN — HIRE SELL-SWORDS';
                const info = createCommandButton(rel.icon, rel.name, `${sl.length} for hire`, true, () => { });
                grid.appendChild(info);
                sl.forEach(u => {
                    const d = UNIT_DEFS[u], c = A.mercCost(u, 'player'), from = d.isUnique ? (CIV_DEFS[d.isUnique] || {}).name : (d.isMerc ? 'Indian Peninsula' : '');
                    grid.appendChild(createCommandButton(d.icon, d.name, `${c.gold} 🪙`, false, () => hireMerc50(first, u),
                        () => { hc.innerHTML = `Hire ${d.name}${from ? ' (' + from + ')' : ''}: ${c.gold} gold · HP ${d.hp} · Attack ${d.atk} · Armor ${d.armor}`; }));
                });
                const left = Math.max(0, A.EPOCH - ((window.gameTime || 0) % A.EPOCH));
                grid.appendChild(createCommandButton('⏳', 'New faces', Math.floor(left / 60) + ':' + String(Math.floor(left % 60)).padStart(2, '0'), true, () => { }));
            }
        } catch (e) { console.warn('tavern ui', e); }
    };

    // ---- units that belong to another people look like that people (mercenaries), not like their employer
    const lookOf = (u, def, civ) => def.lookCiv || (def.isUnique && def.isUnique !== civ ? def.isUnique : null);
    const _foot = drawFoot9, _rider = drawRider9;
    drawFoot9 = function (u, def, fac, col, civ) { const lc = lookOf(u, def, civ); if (lc) { const a = [].slice.call(arguments); a[4] = lc; return _foot.apply(this, a); } return _foot.apply(this, arguments); };
    drawRider9 = function (u, def, fac, col, civ) { const lc = lookOf(u, def, civ); if (lc) { const a = [].slice.call(arguments); a[4] = lc; return _rider.apply(this, a); } return _rider.apply(this, arguments); };
    // the little culture table the new figures read (natives get one too — filled in by part B)
    A.CUL = {}; const _cul = window.CUL29; window.CUL29 = civ => A.CUL[civ] || _cul(civ);

    // ---- art: Tavern (a half-timbered inn with a hanging tankard sign)
    function paintTavern(b) {
        const fac = factions[b.owner] || factions.player, civ = CIV_DEFS[fac.civ] || {}, st = archStyle(civ.archStyle || 'gothic'), h = b.size / 2, t = nowS();
        ctx.save(); ctx.translate(b.x, b.y); ctx.globalAlpha = b.built ? 1 : 0.55; ctx.lineJoin = 'round';
        ctx.fillStyle = 'rgba(0,0,0,.24)'; ctx.beginPath(); ctx.ellipse(0, h * 0.62, h * 1.05, h * 0.36, 0, 0, 7); ctx.fill();
        const top = -h * 0.12, bot = h * 0.58, L = -h * 0.88, W = h * 1.76;
        ctx.fillStyle = st.wall; ctx.fillRect(L, top, W, bot - top); ctx.strokeStyle = OUT9; ctx.lineWidth = 1.4; ctx.strokeRect(L, top, W, bot - top);
        ctx.strokeStyle = '#4a321c'; ctx.lineWidth = 2.2;
        for (let k = 0; k <= 4; k++) { const x = L + k * W / 4; ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x, bot); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(L, (top + bot) / 2 - 3); ctx.lineTo(L + W, (top + bot) / 2 - 3); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(L, top + 2); ctx.lineTo(L + W / 4, (top + bot) / 2 - 3); ctx.moveTo(L + W, top + 2); ctx.lineTo(L + W * 3 / 4, (top + bot) / 2 - 3); ctx.stroke();
        // roof
        const ry = top - h * 0.62;
        poly9([[L - 7, top + 3], [L + 12, ry], [L + W - 12, ry], [L + W + 7, top + 3]], st.top, OUT9);
        ctx.strokeStyle = 'rgba(0,0,0,.22)'; ctx.lineWidth = 1; for (let k = 1; k < 5; k++) { const q = k / 5, y = ry + (top + 3 - ry) * q; ctx.beginPath(); ctx.moveTo(L + 12 - 19 * q, y); ctx.lineTo(L + W - 12 + 19 * q, y); ctx.stroke(); }
        // chimney + smoke
        ctx.fillStyle = '#6a5a4a'; ctx.fillRect(L + W * 0.7, ry - 9, 9, 14); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.strokeRect(L + W * 0.7, ry - 9, 9, 14);
        if (b.built) for (let k = 0; k < 3; k++) { const p = ((t * 0.5 + k / 3) % 1); ctx.fillStyle = `rgba(230,230,230,${0.45 * (1 - p)})`; ctx.beginPath(); ctx.arc(L + W * 0.7 + 4.5 + Math.sin(p * 5 + k) * 3, ry - 12 - p * 26, 3 + p * 5, 0, 7); ctx.fill(); }
        // door + windows
        ctx.fillStyle = '#2a1a0e'; ctx.beginPath(); ctx.moveTo(-8, bot); ctx.lineTo(-8, bot - 17); ctx.arc(0, bot - 17, 8, Math.PI, 0); ctx.lineTo(8, bot); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke();
        [[L + W * 0.17, 0], [L + W * 0.72, 0]].forEach(([x]) => { ctx.fillStyle = b.built ? '#f2c85a' : '#8a7a5a'; ctx.fillRect(x, top + 8, 11, 11); ctx.strokeStyle = '#4a321c'; ctx.lineWidth = 1.4; ctx.strokeRect(x, top + 8, 11, 11); ctx.beginPath(); ctx.moveTo(x + 5.5, top + 8); ctx.lineTo(x + 5.5, top + 19); ctx.stroke(); });
        // barrels
        [[L + 3, bot - 8], [L + 13, bot - 6]].forEach(([x, y]) => { ctx.fillStyle = '#8a5a2a'; ctx.beginPath(); ctx.ellipse(x, y, 5, 7, 0, 0, 7); ctx.fill(); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.stroke(); ctx.strokeStyle = '#3a2a1a'; ctx.beginPath(); ctx.moveTo(x - 5, y - 2); ctx.lineTo(x + 5, y - 2); ctx.moveTo(x - 5, y + 2); ctx.lineTo(x + 5, y + 2); ctx.stroke(); });
        // hanging sign: a tankard
        const sx = L + W + 2, sw = Math.sin(t * 1.7 + b.id) * 1.2;
        ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sx - 16, top + 6); ctx.lineTo(sx + 1, top + 6); ctx.stroke();
        ctx.save(); ctx.translate(sx - 8 + sw, top + 8); ctx.fillStyle = '#e8d6a0'; ctx.fillRect(-7, 0, 14, 15); ctx.strokeStyle = OUT9; ctx.lineWidth = 1; ctx.strokeRect(-7, 0, 14, 15);
        ctx.fillStyle = '#c0842d'; ctx.fillRect(-3.4, 4, 6, 7); ctx.fillStyle = '#f6efe0'; ctx.fillRect(-3.4, 3, 6, 2.4); ctx.strokeStyle = '#6a4a22'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(3.8, 7, 2.2, -1.4, 1.4); ctx.stroke(); ctx.restore();
        // owner's banner
        ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(L + 8, ry + 4); ctx.lineTo(L + 8, ry - 14); ctx.stroke();
        const wv = Math.sin(t * 3 + b.id) * 2; poly9([[L + 8, ry - 14], [L + 20, ry - 11 + wv], [L + 8, ry - 6]], fac.color, OUT9);
        ctx.restore();
    }
    A.paintTavern = paintTavern;
    const _db = drawBuilding;
    drawBuilding = function (b) { if (b.type === 'tavern') { try { paintTavern(b); } catch (e) { console.warn('tavern art', e.message); } return; } if (b.type === 'trade_post' && A.paintPost) { try { A.paintPost(b); } catch (e) { console.warn('post art', e.message); } return; } _db(b); };

    // ------------------------------------------------------------------ 5. text
    function refreshTexts() {
        Object.keys(CIV_DEFS).forEach(k => {
            const c = CIV_DEFS[k]; try { c.bonusText = civBonusText(k); } catch (e) { }
            if (typeof c.bonusText === 'string' && !/Religion:/.test(c.bonusText)) { const r = REL[A.relOf(k)]; c.bonusText = c.bonusText.replace(/(• Unique Units:)/, `• Religion: ${r.name} (hires mercenaries from its faithful at the Tavern)\n$1`); }
        });
    }
    A.refreshTexts = refreshTexts; refreshTexts();
})();
