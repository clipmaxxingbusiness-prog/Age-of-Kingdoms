// =====================================================================
// v29.0 — the computer player grows up
//  * up to 7 AIs (4v4): spawn slots in a ring, teammates side by side
//  * economy first: soldiers' buildings are built because the economy is ready, not on a timer
//  * production buildings follow what the civ can really train (steppe civs get stables, Incas never do)
//  * a Castle as soon as it can afford one, so every civ trains its unique unit
//  * towers, outposts and wooden walls (with a gate) toward the enemy
//  * skill levels: Easiest acts like a new player, Hardest like a veteran (walls, towers, market, wonder)
// =====================================================================
(function () {
    'use strict';
    if (typeof updateEnemyAI !== 'function') return;

    const DIFFK = { easiest: 0.05, standard: 0.28, moderate: 0.5, hard: 0.72, hardest: 0.9, extreme: 1 };
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const noB = (civ, k) => typeof window.civNoBuilding29 === 'function' && window.civNoBuilding29(civ, k);
    function skillOf(fac) {
        const m = /^bot_(\d+)$/.exec(String(fac.id)); const bot = m && skirmishConfig.bots[+m[1] - 1];
        const k = DIFFK[(bot && bot.diff) || 'moderate']; return k === undefined ? 0.5 : k;
    }

    // ------------------------------------------------------------------ outposts (cheap watch posts that see far)
    BUILDING_DEFS.outpost = { name: 'Outpost', icon: '🚩', cost: { wood: 25, stone: 10 }, buildTime: 8, hp: 420, size: 34, sight: 560, popBonus: 0, ageReq: 1 };
    try { if (window.__hook28) window.__hook28(BUILDING_DEFS.outpost, 'bld', 'outpost'); } catch (e) { }
    const _db = drawBuilding;
    drawBuilding = function (b) {
        if (b.type !== 'outpost') return _db(b);
        const fac = factions[b.owner] || {}, S = (typeof CIV19 !== 'undefined' && CIV19[fac.civ]) || {}, col = fac.color || '#ccc';
        const p = b.built ? 1 : Math.max(0.15, Math.min(1, b.buildProgress / b.buildTime)), t = nowS();
        const isAlly = isAllied(b.owner, 'player'), sel = selectedEntities && selectedEntities.some(e => e.id === b.id);
        ctx.save(); ctx.translate(b.x, b.y);
        ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(4, 14, 22, 7, 0, 0, 6.3); ctx.fill();
        if (sel) { ctx.strokeStyle = isAlly ? '#4ade80' : '#ef4444'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 12, 24, 10, 0, 0, 6.3); ctx.stroke(); }
        const wood = S.wall && /^#/.test(S.wall) ? '#7b5a37' : '#7b5a37';
        ctx.save(); ctx.beginPath(); ctx.rect(-30, 16 - 62 * p, 60, 62 * p + 8); ctx.clip();
        // four legs and cross braces
        ctx.strokeStyle = '#1c1410'; ctx.lineCap = 'round';
        for (const [x0, x1] of [[-13, -9], [13, 9]]) { ctx.lineWidth = 6.5; ctx.beginPath(); ctx.moveTo(x0, 14); ctx.lineTo(x1, -26); ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = wood; ctx.beginPath(); ctx.moveTo(x0, 14); ctx.lineTo(x1, -26); ctx.stroke(); ctx.strokeStyle = '#1c1410'; }
        ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(-12, 10); ctx.lineTo(9, -18); ctx.moveTo(12, 10); ctx.lineTo(-9, -18); ctx.stroke();
        ctx.lineWidth = 1.8; ctx.strokeStyle = '#a07a4a'; ctx.beginPath(); ctx.moveTo(-12, 10); ctx.lineTo(9, -18); ctx.moveTo(12, 10); ctx.lineTo(-9, -18); ctx.stroke();
        // platform + rail
        ctx.fillStyle = '#8a6a43'; ctx.fillRect(-16, -30, 32, 7); ctx.strokeStyle = '#1c1410'; ctx.lineWidth = 1.6; ctx.strokeRect(-16, -30, 32, 7);
        ctx.fillStyle = '#6c4f2f'; ctx.fillRect(-15, -41, 30, 11); ctx.strokeRect(-15, -41, 30, 11);
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(-9, -38, 18, 5);
        // little roof
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-20, -41); ctx.lineTo(0, -56); ctx.lineTo(20, -41); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
        if (p >= 1) {
            const w = Math.sin(t * 3 + b.id) * 3; ctx.strokeStyle = '#3b2a1a'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(0, -56); ctx.lineTo(0, -72); ctx.stroke();
            ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -72); ctx.lineTo(13 + w, -69); ctx.lineTo(0, -64); ctx.closePath(); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
        if (b.hp < b.maxHp || !b.built) { const bw = 40, by = b.y - 82; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(b.x - bw / 2, by, bw, 5); ctx.fillStyle = isAlly ? '#22c55e' : '#ef4444'; ctx.fillRect(b.x - bw / 2, by, bw * Math.max(0, b.hp / b.maxHp), 5); }
    };
    // player menu button for it
    const _rcp = refreshCommandPanel;
    refreshCommandPanel = function () {
        _rcp();
        try {
            const title = document.getElementById('command-title'), grid = document.getElementById('command-grid');
            if (!title || !/CONSTRUCT/.test(title.textContent) || grid.querySelector('[data-o29]')) return;
            const od = BUILDING_DEFS.outpost;
            const b = createCommandButton(od.icon, od.name, formatCostText(bldCost('outpost', 'player')), false, () => startBuildPlacement('outpost'),
                () => { document.getElementById('hover-cost').innerHTML = 'Outpost: ' + formatCostText(bldCost('outpost', 'player')) + ' — a cheap lookout that sees far'; });
            b.dataset.o29 = 1; const w = grid.querySelector('[data-w29]'); if (w) grid.insertBefore(b, w); else grid.appendChild(b);
        } catch (e) { }
    };

    // ------------------------------------------------------------------ spawn slots for 5 to 8 players
    window.SPAWN29 = function (ids, facs, W, H) {
        const n = ids.length; if (n <= 4) return null;
        const ring = [[.16, .80], [.17, .50], [.16, .20], [.36, .11], [.84, .20], [.83, .50], [.84, .80], [.64, .89]];
        const pt = facs.player ? facs.player.team : 1;
        const order = ids.map((id, i) => ({ i, team: facs[id].team, me: id === 'player' ? 0 : 1 }))
            .sort((a, b) => ((a.team === pt ? 0 : 1) - (b.team === pt ? 0 : 1)) || (a.team - b.team) || (a.me - b.me) || (a.i - b.i));
        const out = [];
        order.forEach((o, k) => { const r = ring[Math.min(7, Math.round(k * 8 / n))]; out[o.i] = { x: r[0] * W, y: r[1] * H }; });
        return out;
    };

    // ------------------------------------------------------------------ helpers
    function nearRes(x, y, r) { for (const q of resourcesList) { if (Math.abs(q.x - x) < r && Math.abs(q.y - y) < r && Math.hypot(q.x - x, q.y - y) < r) return true; } return false; }
    function builderFor(fac, b) {
        let bv = null, bvd = Infinity;
        for (const v of units) {
            if (v.owner !== fac.id || v.type !== 'villager' || v.state === 'building') continue;
            const d = Math.hypot(v.x - b.x, v.y - b.y) + (v.carryAmount > 5 ? 120 : 0);
            if (d < bvd) { bvd = d; bv = v; }
        }
        return bv;
    }
    function placeNear(fac, type, cx, cy, rMin, rMax, opt) {
        opt = opt || {};
        const def = BUILDING_DEFS[type]; if (!def || noB(fac.civ, type) || fac.age < def.ageReq) return null;
        const cost = bldCost(type, fac.id); if (!canAfford(fac.id, cost)) return null;
        let best = null;
        for (let i = 0; i < (opt.tries || 36); i++) {
            const a = opt.ang === undefined ? Math.random() * Math.PI * 2 : opt.ang + (Math.random() - 0.5) * 2 * (opt.spread || 1);
            const r = rMin + Math.random() * (rMax - rMin), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
            if (!isValidBuildLocation(x, y, def.size)) continue;
            if (nearRes(x, y, def.size / 2 + 8)) continue;
            best = { x, y }; break;
        }
        if (!best) return null;
        spendResources(fac.id, cost);
        const b = createBuilding(type, fac.id, best.x, best.y, false); buildings.push(b);
        const bv = builderFor(fac, b); if (bv) { bv.state = 'building'; bv.targetEntityId = b.id; bv.buildQueue = []; }
        return b;
    }
    const usable = (fac, t) => {
        const d = BUILDING_DEFS[t]; if (!d || fac.age < d.ageReq || noB(fac.civ, t)) return false;
        const civ = CIV_DEFS[fac.civ] || {};
        return (d.trains || []).some(k => { const u = UNIT_DEFS[k]; return u && !u.naval && k !== 'villager' && k !== 'scout' && k !== 'eagle_scout' && !unitLockText17(k, fac) && !(u.isUnique && u.isUnique !== fac.civ) && !civLacks(fac.civ, k) && !(civ.noUnits || []).includes(k); });
    };
    const A27 = () => window.AI27 || {};

    // ------------------------------------------------------------------ production buildings (called from the v27 economy loop)
    function prod(fac, st, mine, tc, N, place27, stock, ang) {
        const sk = skillOf(fac), A = (A27().ARCHE || {})[st.a] || { inf: 1, spear: 1, arch: 1, skirm: 1, gun: 1, cav: 1, camel: 1, cavarch: 1 };
        if (mine.some(b => !b.built && ['barracks', 'archery_range', 'stable'].includes(b.type))) return;
        const types = ['barracks', 'archery_range', 'stable'].filter(t => usable(fac, t));
        if (!types.length) return;
        const cnt = t => mine.filter(b => b.type === t).length;
        const BW = { barracks: A.inf + A.spear * 0.8, archery_range: A.arch + A.skirm * 0.6 + A.gun, stable: A.cav + A.camel + A.cavarch * 1.4 };
        const hostile = units.some(u => !isAllied(u.owner, fac.id) && A27().isSoldier && A27().isSoldier(u) && Math.hypot(u.x - tc.x, u.y - tc.y) < 520);
        const first = 10 + (1 - sk) * 10 + (st.strat === 'rush' ? -3 : st.strat === 'boom' ? 3 : 0);
        let total = clamp(Math.floor((N - first) / (9 - 3 * sk)) + 1, 0, [0, 1, 3, 5, 7][fac.age] || 7);
        if (hostile) total = Math.max(total, 1);
        const have = types.reduce((n, t) => n + cnt(t), 0);
        if (have >= total) return;
        // give each wanted kind one building before any gets a second
        let pick = null, bs = -1;
        for (const t of types) { const w = BW[t] / (cnt(t) + 0.45) + (cnt(t) === 0 && BW[t] >= 1.5 ? 2.5 : 0); if (w > bs) { bs = w; pick = t; } }
        if (pick) place27(fac, pick, tc.x, tc.y, 150, 330, { ang, spread: 1.3, tries: 30 });
    }

    // ------------------------------------------------------------------ the rest of the base
    function wallArc(fac, st, tc, ang) {
        const R = 365, span = 1.05, n = Math.round(2 * span * R / 42);
        const pts = [];
        for (let i = 0; i <= n; i++) {
            const a = ang - span + 2 * span * i / n, x = tc.x + Math.cos(a) * R, y = tc.y + Math.sin(a) * R, tang = a + Math.PI / 2;
            const p = { x, y, ang: tang, mid: Math.abs(i - n / 2) < 1 };
            if (typeof wallSpotOK === 'function' && !wallSpotOK(p)) continue;
            if (nearRes(x, y, 34)) continue;
            pts.push(p);
        }
        const unit = bldCost('palisade_wall', fac.id).wood || 15, can = Math.floor((fac.resources.wood - 120) / unit);
        if (can < 8) return false;
        const use = pts.filter(p => !p.mid).slice(0, can), gate = pts.find(p => p.mid);
        if (use.length < 6) return false;
        const made = [];
        use.forEach(p => { const w = createBuilding('palisade_wall', fac.id, p.x, p.y, false); w.ang = p.ang; buildings.push(w); made.push(w); });
        spendResources(fac.id, { wood: use.length * unit });
        if (gate && canAfford(fac.id, bldCost('palisade_gate', fac.id))) { spendResources(fac.id, bldCost('palisade_gate', fac.id)); const g = createBuilding('palisade_gate', fac.id, gate.x, gate.y, false); g.ang = gate.ang; buildings.push(g); made.push(g); }
        const vs = units.filter(u => u.owner === fac.id && u.type === 'villager' && u.state !== 'building').sort((a, b) => Math.hypot(a.x - tc.x, a.y - tc.y) - Math.hypot(b.x - tc.x, b.y - tc.y)).slice(0, 4);
        if (!vs.length) return true;
        made.forEach((w, i) => { const v = vs[i % vs.length]; if (!v.buildQueue) v.buildQueue = []; if (v.state === 'building' && v.targetEntityId) v.buildQueue.push(w.id); else { v.state = 'building'; v.targetEntityId = w.id; v.buildQueue = []; } });
        return true;
    }


    // ------------------------------------------------------------------ defence: soldiers at home answer an attack on the base
    function defend(fac, st, tc, mine) {
        const foes = [];
        for (const u of units) { if (isAllied(u.owner, fac.id) || u.owner === 'gaia' || !A27().isSoldier || !A27().isSoldier(u)) continue; if (Math.hypot(u.x - tc.x, u.y - tc.y) < 560) foes.push(u); }
        if (!foes.length) { st.underAttack = false; return; }
        st.underAttack = true;
        if (fac.ai27) { fac.ai27.saving = 0; fac.ai27.savePause = gameTime + 60; }
        const mine2 = units.filter(u => u.owner === fac.id && A27().isSoldier(u) && !u.army22 && (u.state === 'idle' || u.state === 'moving'));
        mine2.forEach(u => {
            let best = null, bd = 1e9; for (const e of foes) { const d = Math.hypot(e.x - u.x, e.y - u.y); if (d < bd) { bd = d; best = e; } }
            if (best && bd < 900) { u.state = 'attacking'; u.targetEntityId = best.id; u.targetPos = null; }
        });
    }

    function tick(fac, st) {
        const fId = fac.id, sk = skillOf(fac), mine = buildings.filter(b => b.owner === fId), tc = mine.find(b => b.type === 'town_center' && b.built);
        if (!tc) return;
        const N = units.filter(u => u.owner === fId && u.type === 'villager').length;
        const has = t => mine.some(b => b.type === t), pend = t => mine.some(b => b.type === t && !b.built), cnt = t => mine.filter(b => b.type === t).length;
        const a27 = fac.ai27 || {}, ang = (typeof window.AI27 === 'object' && fac.ai27 && fac.ai27.dir !== null && fac.ai27.dir !== undefined) ? fac.ai27.dir : Math.atan2(MAP_HEIGHT / 2 - tc.y, MAP_WIDTH / 2 - tc.x);
        const away = ang + Math.PI, res = fac.resources;
        defend(fac, st, tc, mine);
        const anyPending = mine.some(b => !b.built && !(BUILDING_DEFS[b.type].isWall || BUILDING_DEFS[b.type].isGate) && b.type !== 'house' && b.type !== 'farm');
        st.age = fac.age;

        // --- a Castle: this is where the unique unit is made
        if (fac.age >= 3 && !has('castle') && !noB(fac.civ, 'castle')) {
            const wantN = 20 + (1 - sk) * 14;
            if (N >= wantN || fac.age >= 4) { if (!pend('castle')) placeNear(fac, 'castle', tc.x, tc.y, 190, 340, { ang, spread: 1.2 }); }
            else if (res.stone < BUILDING_DEFS.castle.cost.stone) st.needStone = true;
        }
        // --- the smithy / market / monastery come once the economy is moving
        if (!anyPending) {
            if (fac.age >= 2 && N >= 14 + (1 - sk) * 8 && !has('blacksmith')) placeNear(fac, 'blacksmith', tc.x, tc.y, 130, 300, { ang: away, spread: 1.6 });
            else if (fac.age >= 2 && sk > 0.35 && N >= 24 && !has('market')) placeNear(fac, 'market', tc.x, tc.y, 150, 320, { ang: away, spread: 1.6 });
            else if (fac.age >= 3 && sk > 0.45 && N >= 30 && !has('monastery') && !noB(fac.civ, 'monastery')) placeNear(fac, 'monastery', tc.x, tc.y, 150, 320, { ang: away, spread: 1.6 });
            else if (fac.age >= 3 && sk > 0.55 && N >= 32 && has('castle') && cnt('siege_workshop') < 1) placeNear(fac, 'siege_workshop', tc.x, tc.y, 170, 330, { ang, spread: 1.2 });
        }
        // --- defence: outposts, towers, walls (better players do more of it)
        if (sk >= 0.3 && N >= 16 && cnt('outpost') < (sk > 0.7 ? 4 : sk > 0.5 ? 3 : 1)) {
            const k = cnt('outpost'), a = ang + (k === 0 ? 0 : (k % 2 ? 1 : -1) * (0.7 + 0.35 * Math.floor(k / 2)));
            if (!pend('outpost')) placeNear(fac, 'outpost', tc.x, tc.y, 470, 560, { ang: a, spread: 0.12, tries: 40 });
        }
        const towerWant = fac.age < 2 ? 0 : Math.floor(clamp((sk - 0.3) * 9, 0, 7) * Math.min(1, N / 34));
        const castleFirst = fac.age >= 3 && !has('castle') && !noB(fac.civ, 'castle');
        if (cnt('watch_tower') < towerWant && !pend('watch_tower') && !castleFirst && res.stone >= BUILDING_DEFS.watch_tower.cost.stone + 20) {
            const k = cnt('watch_tower');
            if (k < 3) placeNear(fac, 'watch_tower', tc.x, tc.y, 205, 285, { ang: ang + (k - 1) * 0.55, spread: 0.2, tries: 40 });
            else {
                const camps = mine.filter(b => (b.type === 'lumber_camp' || b.type === 'mining_camp') && b.built);
                const c = camps[k % Math.max(1, camps.length)]; if (c) placeNear(fac, 'watch_tower', c.x, c.y, 55, 95, { tries: 40 });
            }
        }
        if (!st.walled && sk >= 0.6 && fac.age >= 2 && N >= 26 && res.wood > 420 && gameTime > 360) { if (wallArc(fac, st, tc, ang)) st.walled = gameTime; else st.walled = -1; }
        // --- a market to turn a pile into gold
        const mk = mine.find(b => b.type === 'market' && b.built);
        if (mk && sk > 0.35 && typeof mktState18 === 'function') {
            const m = mktState18(fac);
            ['food', 'wood', 'stone'].forEach(r => { if (res[r] > 700 && res.gold < 250) { res[r] -= 100; res.gold += Math.round(m[r] * 0.75); m[r] = Math.max(30, m[r] - 4); } });
            if (res.gold > 900 && res.food < 150) { const c = Math.round(m.food * 1.25); if (res.gold > c + 300) { res.gold -= c; res.food += 100; m.food = Math.min(300, m.food + 4); } }
        }
        // --- the veteran's last trick: a Wonder
        if (sk >= 0.85 && fac.age >= 4 && gameTime > 1500 && !has('wonder') && BUILDING_DEFS.wonder) {
            const c = BUILDING_DEFS.wonder.cost;
            if (Object.keys(c).every(r => res[r] >= c[r] + 250)) placeNear(fac, 'wonder', tc.x, tc.y, 230, 380, { ang: away, spread: 1.4 });
        }
    }

    // ------------------------------------------------------------------ hooks
    const _u = updateEnemyAI;
    updateEnemyAI = function (fac, dt) {
        if (fac.id !== 'player' && !fac.eliminated) { fac.aiTimers.build = 0; }      // the old "build a barracks now" timer stays quiet
        _u(fac, dt);
        if (fac.id === 'player' || fac.eliminated) return;
        const st = fac.ai29 || (fac.ai29 = { t: 0 });
        st.t += dt; if (st.t < 4) return; st.t = 0;
        try { tick(fac, st); } catch (e) { console.error('ai29 tick', e); }
    };
    // a beginner does not research everything
    const _qr = queueResearch;
    queueResearch = function (bld, key) {
        if (bld && bld.owner !== 'player' && factions[bld.owner] && !factions[bld.owner].isHuman) {
            const sk = skillOf(factions[bld.owner]);
            if (sk < 0.4 && Math.random() < (0.4 - sk) * 2 && !(RESEARCH_DEFS[key] && RESEARCH_DEFS[key].civReq)) return;
        }
        return _qr(bld, key);
    };

    window.AI29 = {
        prod, skillOf, tick,
        // economy has to be in shape before a wave is sent
        canAttack(fac, st) {
            const sk = skillOf(fac), N = units.filter(u => u.owner === fac.id && u.type === 'villager').length;
            const need = [10, 14, 22, 30, 34][fac.age] * (0.65 + 0.35 * sk);
            return N >= need || gameTime > 900 + (1 - sk) * 400;
        },
        vmul(fac) { return 0.82 + 0.34 * skillOf(fac); },
        // the Castle keeps making the civ's own unit
        uuPick(fac, st, b, own) {
            if (b.type !== 'castle' || !b.built) return null;
            const civ = CIV_DEFS[fac.civ] || {};
            const keys = (BUILDING_DEFS.castle.trains || []).filter(k => UNIT_DEFS[k] && UNIT_DEFS[k].isUnique === fac.civ && !civLacks(fac.civ, k) && !(civ.noUnits || []).includes(k) && !unitLockText17(k, fac));
            if (!keys.length) return null;
            let have = 0; units.forEach(u => { if (u.owner === fac.id && keys.includes(u.type)) have++; });
            const want = Math.min(28, 4 + 2 * (st.wave || 0) + (st.uu > 1.6 ? 4 : 0) + Math.floor((fac.age - 3) * 6));
            if (have >= want || Math.random() > 0.8) return null;
            const k = keys[Math.floor(Math.random() * keys.length)];
            return canAfford(fac.id, unitCost(k, fac.id)) ? k : null;
        }
    };

    // ------------------------------------------------------------------ hints for the player
    try {
        const NEWC = ['armenians', 'bulgarians', 'danes', 'georgians', 'gurjaras', 'jurchens', 'khitans', 'mapuche', 'muisca', 'romans', 'saxons', 'shu', 'tupi', 'varangians', 'wei', 'wu'];
        if (typeof fixDoubled17 === 'function') Object.keys(RESEARCH_DEFS).forEach(k => { const t = RESEARCH_DEFS[k]; if (NEWC.includes(t.civReq) && typeof t.desc === 'string' && !t._fd29) { t.desc = fixDoubled17(t.desc); t._fd29 = 1; } });
    } catch (e) { }
    let lastAge = 0, hinted = {};
    setInterval(() => {
        try {
            if (!gameStarted || gameOver) { lastAge = 0; return; }
            const f = factions.player; if (!f) return;
            if (f.age === 3 && lastAge < 3 && !hinted[f.civ + gameStarted]) {
                const civ = CIV_DEFS[f.civ] || {}, uu = (BUILDING_DEFS.castle.trains || []).filter(k => UNIT_DEFS[k] && UNIT_DEFS[k].isUnique === f.civ).map(k => UNIT_DEFS[k].name);
                if (uu.length && !(civ.noBuildings || []).includes('castle')) { showToast('Castle Age! Build a Castle to train your unique unit: ' + uu.join(', ') + '.', 'amber'); hinted[f.civ + gameStarted] = 1; }
            }
            lastAge = f.age;
        } catch (e) { }
    }, 1500);
    console.log('v29 ai ok');
})();
