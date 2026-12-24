// ======================================================================
// 0.5.0 — THE COSSACKS UPDATE (part A)
//   · late-medieval / early-Renaissance focus: ancient & early-medieval peoples leave the pickers
//   · IRON and COAL: real resources, mines, a mining-camp dropoff, costs for gunpowder and heavy troops
//   · batch training (Shift x5, Ctrl x10) and repeat production (Alt), longer queues
//   · cheaper basic troops so big armies are an economy question, not a clicking question
//   · rich iron & coal fields in the middle of the map (to fight over)
// ======================================================================
(function () {
    'use strict';
    const A = window.G64 = window.G64 || {};
    window.isMine64 = t => ['gold', 'stone', 'iron', 'coal'].includes(t);

    // ------------------------------------------------------------------ 1. the era: peoples before ~1000 AD step out of the pickers
    const ANCIENT = ['romans', 'athenians', 'spartans', 'syracusans', 'carthaginians', 'numidians', 'huns', 'goths', 'celts', 'saxons', 'vikings', 'varangians', 'shu', 'wei', 'wu', 'khitans', 'gurjaras'];
    A.setEra = function (showAll) {
        ANCIENT.forEach(k => { const v = CIV_DEFS[k]; if (!v) return; Object.defineProperty(CIV_DEFS, k, { value: v, enumerable: !!showAll, configurable: true, writable: true }); });
        try { localStorage.setItem('eaw_allcivs', showAll ? '1' : '0'); } catch (e) { }
    };
    let all = false; try { all = localStorage.getItem('eaw_allcivs') === '1'; } catch (e) { }
    A.ancient = all;           // Ancient Era mode: every people is playable, and there is no iron or coal
    A.setEra(all);

    // ------------------------------------------------------------------ 2. iron & coal data
    if (!A.ancient) try {
        ['mining_camp', 'town_center'].forEach(k => { const d = BUILDING_DEFS[k]; if (d && d.dropoff) ['iron', 'coal'].forEach(r => { if (!d.dropoff.includes(r)) d.dropoff.push(r); }); });
    } catch (e) { }
    // age-up costs now ask for iron and coal
    if (!A.ancient) try {
        if (AGES[2] && AGES[2].cost && !AGES[2].cost.iron) AGES[2].cost = Object.assign({}, AGES[2].cost, { iron: 120 });
        if (AGES[3] && AGES[3].cost && !AGES[3].cost.iron) AGES[3].cost = Object.assign({}, AGES[3].cost, { iron: 300, coal: 220 });
    } catch (e) { }
    // unit costs: gunpowder runs on iron + coal, heavy troops and engines take iron in place of part of their gold
    const GUN = {
        hand_cannoneer: { food: 45, iron: 30, coal: 30 }, arquebusier: { food: 40, iron: 28, coal: 28 },
        organ_gun: { wood: 60, iron: 45, coal: 35 }, bombard_cannon: { wood: 200, iron: 110, coal: 140 },
        conquistador: { food: 60, gold: 25, iron: 35, coal: 25 }, janissary: { food: 55, gold: 20, iron: 25, coal: 25 },
        grenadier: { food: 55, gold: 20, iron: 25, coal: 30 }, hwacha: { wood: 70, iron: 30, coal: 40 }
    };
    const SKIP = new Set(['villager', 'priest', 'caravan', 'eagle_scout', 'warrior_priest', 'trade_cog', 'fishing_ship', 'transport_ship', 'demo_raft']);
    try {
        Object.keys(UNIT_DEFS).forEach(k => {
            const d = UNIT_DEFS[k]; if (!d || !d.cost || d.iron64 || SKIP.has(k) || d.naval || k.startsWith('nat_')) return;
            d.iron64 = 1;
            if (A.ancient) return;
            if (GUN[k]) { d.cost = Object.assign({}, GUN[k]); return; }
            const g = d.cost.gold || 0;
            if (g >= 60 || ((d.ageReq || 0) >= 3 && g >= 40)) { const fe = Math.round(g * 0.4); d.cost = Object.assign({}, d.cost, { gold: g - fe, iron: fe }); }
        });
        // cheap levy: the basic troops of the line are an economy question, not a click question
        const cheap = (k, c, t) => { const d = UNIT_DEFS[k]; if (!d) return; d.cost = Object.assign({}, c); if (t) d.trainTime = t; };
        cheap('militia', { food: 50, gold: 10 }, 7); cheap('spearman', { food: 35, wood: 20 }, 6); cheap('archer', { wood: 30, gold: 25 }, 8); cheap('crossbowman', { wood: 40, gold: 25 }, 8);
        cheap('skirmisher', { food: 25, wood: 30 }, 6);
    } catch (e) { console.warn('costs64', e); }

    // ------------------------------------------------------------------ 3. every faction has a stock of iron and coal; machine players get a small trickle
    function ensure() {
        if (A.ancient) return;
        for (const id in factions) {
            const f = factions[id]; if (!f || !f.resources) continue;
            if (f.resources.iron === undefined) f.resources.iron = 0;
            if (f.resources.coal === undefined) f.resources.coal = 0;
            if (!f._ic64) { f._ic64 = 1; const a = Math.max(0, (f.age || 1) - 1); if (a) { f.resources.iron += a * 260; f.resources.coal += Math.max(0, a - 1) * 220 + (a >= 3 ? 120 : 0); } }
        }
    }
    function trickle(dt) {
        if (A.ancient) return;
        for (const id in factions) {
            const f = factions[id]; if (!f || f.isHuman || id === 'gaia' || !f.resources) continue;
            const a = f.age || 1;
            if (a >= 2) f.resources.iron += dt * 0.16 * (a - 1);
            if (a >= 3) f.resources.coal += dt * 0.14 * (a - 2);
        }
    }

    // ------------------------------------------------------------------ 4. mines on the map
    let seeded = null;
    const okSpot = (x, y, r) => {
        if (x < 130 || y < 130 || x > MAP_WIDTH - 130 || y > MAP_HEIGHT - 130) return false;
        try { if (isBlockedForUnit(x, y, 'player')) return false; } catch (e) { return false; }
        for (const q of resourcesList) if (Math.abs(q.x - x) < r + 38 && Math.abs(q.y - y) < r + 38 && Math.hypot(q.x - x, q.y - y) < r + 38) return false;
        for (const b of buildings) if (Math.hypot(b.x - x, b.y - y) < (b.size || 60) / 2 + r + 36) return false;
        return true;
    };
    function cluster(type, cx, cy, n, amt) {
        let put = 0;
        for (let i = 0; i < n * 6 && put < n; i++) {
            const a = Math.random() * 6.283, d = i === 0 ? 0 : 30 + Math.random() * 42, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
            if (!okSpot(x, y, 17)) continue;
            resourcesList.push({ id: nextEntityId++, type, x, y, amount: amt, maxAmount: amt, radius: 17, variant: put % 2 }); put++;
        }
        return put;
    }
    function nearTC(tc, type, n, amt, r0, r1) {
        for (let t = 0; t < 70; t++) {
            const a = Math.random() * 6.283, d = r0 + Math.random() * (r1 - r0), x = tc.x + Math.cos(a) * d, y = tc.y + Math.sin(a) * d;
            if (!okSpot(x, y, 30)) continue; if (cluster(type, x, y, n, amt) >= Math.min(3, n)) return true;
        }
        return false;
    }
    function seed() {
        if (A.ancient) return;
        if (!gameStarted || !factions.player || seeded === factions.player) return; seeded = factions.player;
        if (window.BATTLE52) return;
        A.fields = [];
        const tcs = buildings.filter(b => b.type === 'town_center'); if (!tcs.length) return;
        let story = false; try { story = !!(window.CAMP33 && CAMP33.state && CAMP33.state()); } catch (e) { }
        tcs.forEach(tc => { nearTC(tc, 'iron', 5, 380, 430, 760); nearTC(tc, 'coal', 5, 380, 460, 820); });
        if (story) return;
        // rich fields in the contested middle of the map
        const nF = Math.max(2, Math.round(MAP_COLS / 38)), cx = MAP_WIDTH / 2, cy = MAP_HEIGHT / 2;
        for (let i = 0; i < nF; i++) {
            for (let t = 0; t < 120; t++) {
                const a = Math.random() * 6.283, d = Math.random() * Math.min(MAP_WIDTH, MAP_HEIGHT) * 0.34, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
                if (tcs.some(q => Math.hypot(q.x - x, q.y - y) < 750)) continue; if (!okSpot(x, y, 40)) continue;
                if (cluster(i % 2 ? 'coal' : 'iron', x, y, 8, 650) >= 4) { A.fields.push({ x, y }); break; }
            }
        }
    }

    // ------------------------------------------------------------------ 5. how a mine looks (the stone mine, darkened or rusted)
    const _drn = drawResourceNode;
    drawResourceNode = function (res) {
        if (res.type !== 'iron' && res.type !== 'coal') return _drn(res);
        const t = res.type; res.type = 'stone';
        try { _drn(res); } finally { res.type = t; }
        const ratio = Math.max(0.2, res.amount / (res.maxAmount || res.amount || 1)), R = (res.radius || 18) * (0.74 + 0.26 * ratio);
        ctx.save(); ctx.translate(res.x, res.y);
        const coal = t === 'coal';
        ctx.fillStyle = coal ? 'rgba(12,12,16,.62)' : 'rgba(66,92,140,.36)'; ctx.beginPath(); ctx.ellipse(0, -R * .12, R * 1.05, R * .82, 0, 0, 6.283); ctx.fill();
        for (let i = 0; i < 6; i++) {
            const a = (res.id * 1.7 + i * 1.05) % 6.283, d = R * (.2 + (i % 3) * .24), x = Math.cos(a) * d, y = Math.sin(a) * d * .7 - R * .25, s = R * (.12 + (i % 2) * .06);
            ctx.fillStyle = coal ? (i % 2 ? '#15151a' : '#2b2b33') : (i % 2 ? '#b5651d' : '#8fa6c9');
            ctx.beginPath(); ctx.moveTo(x - s, y + s * .6); ctx.lineTo(x - s * .4, y - s); ctx.lineTo(x + s * .9, y - s * .3); ctx.lineTo(x + s * .6, y + s * .7); ctx.closePath(); ctx.fill();
            ctx.fillStyle = coal ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.35)'; ctx.fillRect(x - s * .2, y - s * .7, s * .5, s * .22);
        }
        ctx.restore();
    };

    // ------------------------------------------------------------------ 6. two more resource pills in the top bar
    function pills() {
        if (A.ancient) return;
        const st = document.getElementById('res-stone'); if (!st || document.getElementById('res-iron')) return;
        const src = st.closest('.res-pill'); if (!src) return;
        const mk = (id, title, icon, col) => { const p = src.cloneNode(true); p.title = title; const ic = p.querySelector('[id^="icon-res"]'); if (ic) { ic.removeAttribute('id'); ic.innerHTML = '<span style="font-size:13px;line-height:1">' + icon + '</span>'; } const n = p.querySelector('[id="res-stone"]'); n.id = id; n.className = n.className.replace(/text-\S+/g, '') + ' ' + col; n.textContent = '0'; return p; };
        const pi = mk('res-iron', 'Iron — heavy troops, gunpowder, ages', '⛓️', 'text-sky-300'), pc = mk('res-coal', 'Coal — gunpowder and cannon', '⚫', 'text-zinc-400');
        src.after(pi); pi.after(pc);
    }
    function hud() {
        try {
            pills(); const f = factions.player; if (!f || A.ancient) return;
            const a = document.getElementById('res-iron'), b = document.getElementById('res-coal');
            if (a) a.textContent = Math.floor(f.resources.iron || 0); if (b) b.textContent = Math.floor(f.resources.coal || 0);
        } catch (e) { }
    }
    setInterval(hud, 250);

    // ------------------------------------------------------------------ 7. batch and repeat production
    const clk = { t: -1e9, shift: false, ctrl: false, alt: false };
    document.addEventListener('click', e => { clk.t = performance.now(); clk.shift = e.shiftKey; clk.ctrl = e.ctrlKey || e.metaKey; clk.alt = e.altKey; }, true);
    const _q = queueUnitTraining; let inBatch = false;
    queueUnitTraining = function (bld, type) {
        if (inBatch || !bld || bld.owner !== 'player' || performance.now() - clk.t > 60) return _q(bld, type);
        const n = clk.shift ? 5 : clk.ctrl ? 10 : 1;
        if (clk.alt) { bld.repeat64 = bld.repeat64 === type ? null : type; showToast(bld.repeat64 ? 'Repeat production ON: ' + (UNIT_DEFS[type] || {}).name + ' — keeps training while you can afford it' : 'Repeat production off', 'amber'); try { SoundEngine.playSFX('ui'); } catch (e) { } return; }
        inBatch = true;
        try { let k = 0; for (; k < n; k++) { const before = bld.queue.length; _q(bld, type); if (bld.queue.length === before) break; } }
        finally { inBatch = false; }
    };
    function repeats() {
        for (const b of buildings) {
            if (!b.repeat64 || !b.built || b.owner !== 'player') continue;
            const f = factions.player; if (!f || b.queue.length >= 3 || f.pop + b.queue.length >= f.maxPop) continue;
            const before = b.queue.length; inBatch = true; try { _q(b, b.repeat64); } finally { inBatch = false; }
        }
    }
    // a small mark on buildings that repeat
    const _dr = typeof renderGame === 'function' ? renderGame : null;



    // ------------------------------------------------------------------ counters: pikes stop horses, guns punch through armour
    (function () {
        Object.keys(UNIT_DEFS).forEach(k => {
            const u = UNIT_DEFS[k]; if (u.cnt64) return; u.cnt64 = 1;
            if (/spear|pike|halberd|lance_infantry|billman|naginata|yari/.test(k) && Array.isArray(u.bonusVs)) u.bonusVs.forEach(b => { if (b.vs === 'cavalry') b.add = Math.round(b.add * 1.5); });
            if (/arquebus|cannoneer|musket|janissary|grenadier|conquistador/.test(k) && u.isRanged) { u.bonusVs = (u.bonusVs || []).concat([{ vs: 'cavalry', add: 10 }]); }
        });
    })();


    // AI: the last age (gunpowder) — save up for it once the economy is big enough
    let ageT = 0;
    function lastAge(dt) {
        ageT += dt; if (ageT < 4) return; ageT = 0;
        for (const id in factions) {
            const f = factions[id]; if (f && !f.isHuman && !f.eliminated && id !== 'player' && f.ai27 && f.age >= 4 && f.upgrades && !f.upgrades.chemistry) f.upgrades.chemistry = true;   // the arsenals of the last age come with the age for machine players
            if (!f || f.isHuman || f.eliminated || id === 'player' || !f.ai27 || f.age !== 3) continue;
            const tc = buildings.find(b => b.owner === id && b.type === 'town_center' && b.built); if (!tc) continue;
            const vills = units.filter(u => u.owner === id && u.type === 'villager').length;
            if (gameTime < 1000 || vills < 30) { f.save64 = false; continue; }
            if (tc.queue.some(q => q.kind === 'age')) { f.save64 = false; continue; }
            if (!f.sv64) f.sv64 = gameTime;
            const ph = (gameTime - f.sv64) % 330;
            f.save64 = ph < 230;
            if (f.save64 && tc.queue.filter(q => q.kind === 'unit').length === 0 && canAfford(id, AGES[3].cost)) { try { queueAgeAdvance(tc); f.save64 = false; } catch (e) { } }
        }
    }

    // ------------------------------------------------------------------ AI expansion: extra Town Centers near fresh resources
    let exT = 0;
    function expand(dt) {
        exT += dt; if (exT < 6) return; exT = 0;
        for (const id in factions) {
            const f = factions[id];
            if (!f || f.isHuman || f.eliminated || id === 'player' || !f.ai27 || f.age < 2) continue;
            const tcs = buildings.filter(b => b.owner === id && b.type === 'town_center');
            if (!tcs.some(b => b.built)) continue;
            const want = Math.min(3, 1 + Math.floor(gameTime / 840));
            if (tcs.length >= want || tcs.some(b => !b.built)) continue;
            if (f.ex64 && gameTime < f.ex64) continue;
            f.ex64 = gameTime + 45;
            const def = BUILDING_DEFS.town_center; let cost; try { cost = bldCost('town_center', id); } catch (e) { cost = def.cost; }
            if (!canAfford(id, cost)) continue;
            // the richest patch of land that is far from every town centre of ours
            let best = null, bs = 0;
            const own = tcs;
            for (const r of resourcesList) {
                if (r.type === 'food' && !r.big) { }
                const dOwn = Math.min.apply(null, own.map(t => Math.hypot(t.x - r.x, t.y - r.y)));
                if (dOwn < 700 || dOwn > 2600) continue;
                const dEnemy = Math.min.apply(null, buildings.filter(b => !isAllied(b.owner, id) && b.type === 'town_center').map(t => Math.hypot(t.x - r.x, t.y - r.y)).concat([9e9]));
                if (dEnemy < 900) continue;
                let sc = 0; for (const q of resourcesList) if (Math.abs(q.x - r.x) < 300 && Math.abs(q.y - r.y) < 300) sc += (q.type === 'iron' || q.type === 'coal' || q.type === 'gold') ? 2 : 1;
                sc -= dOwn / 400;
                if (sc > bs) { bs = sc; best = r; }
            }
            if (!best || bs < 8) continue;
            let spot = null;
            for (let i = 0; i < 40 && !spot; i++) { const a = Math.random() * 6.283, d = 90 + Math.random() * 150, x = best.x + Math.cos(a) * d, y = best.y + Math.sin(a) * d; if (isValidBuildLocation(x, y, def.size)) spot = { x, y }; }
            if (!spot) continue;
            const builders = units.filter(u => u.owner === id && u.type === 'villager' && u.state !== 'building' && !u.garrisoned).sort((a, b) => Math.hypot(a.x - spot.x, a.y - spot.y) - Math.hypot(b.x - spot.x, b.y - spot.y)).slice(0, 4);
            if (builders.length < 3) continue;
            spendResources(id, cost);
            const b = createBuilding('town_center', id, spot.x, spot.y, false); buildings.push(b);
            builders.forEach(v => { v.state = 'building'; v.targetEntityId = b.id; v.buildQueue = []; });
            f.ex64n = (f.ex64n || 0) + 1;
            try { if (!isAllied(id, 'player')) showToast('🏰 ' + f.name + ' is founding a new town.', 'amber'); } catch (e) { }
        }
    }

    // ------------------------------------------------------------------ the frame hook
    let rT = 0;
    const _us = updateSimulation;
    updateSimulation = function (dt) {
        ensure(); try { seed(); } catch (e) { if (!window.__e64) { window.__e64 = 1; console.warn('seed64', e); } }
        const r = _us.apply(this, arguments);
        if (dt) { trickle(dt); try { lastAge(dt); expand(dt); } catch (e) { if (!window.__x64) { window.__x64 = 1; console.warn('expand64', e); } } rT += dt; if (rT > 0.6) { rT = 0; repeats(); } }
        return r;
    };
})();
