// =====================================================================
// v27 — a smarter computer player
//  * real economy: more villagers, farms, lumber/mining camps & mills where they are needed
//  * villagers are spread over food / wood / gold / stone by what the army needs
//  * the army MASSES UP at a staging point before it attacks (like AoE2), in waves that get bigger
//  * units are picked by civ style and by counter-picking what YOU have
// =====================================================================
(function () {
    'use strict';
    if (typeof updateEnemyAI !== 'function') return;

    const FALLBACK = { gather: 1, think: 1, army: 1, hp: 1 };
    const dOf = f => (typeof diffOf26 === 'function' && diffOf26(f.id)) || FALLBACK;
    const NODE = 3;                                  // villagers per tree / mine / bush
    const rnd = (a, b) => a + Math.random() * (b - a);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

    // ------------------------------------------------------------------ civ styles
    // how much each kind of unit is liked: inf = swordsmen, spear = spear line, skirm = skirmishers,
    // arch = archers & crossbows, gun = gunpowder, cav = knights/elephants, camel, cavarch = horse archers
    const ARCHE = {
        inf:     { inf: 5,   spear: 2,   skirm: 1,   arch: 2,   gun: 1,   cav: 1.2, camel: 0.4, cavarch: 0,   siege: 1.2 },
        arch:    { inf: 2,   spear: 2,   skirm: 2,   arch: 5,   gun: 1.5, cav: 1,   camel: 0.4, cavarch: 0,   siege: 1   },
        cav:     { inf: 1.5, spear: 1.5, skirm: 1,   arch: 1.5, gun: 1,   cav: 5,   camel: 1,   cavarch: 0.4, siege: 1   },
        camel:   { inf: 1.5, spear: 1.2, skirm: 1,   arch: 2,   gun: 1.5, cav: 2,   camel: 4,   cavarch: 1,   siege: 1   },
        cavarch: { inf: 1.5, spear: 1.5, skirm: 1,   arch: 1.5, gun: 1,   cav: 1.5, camel: 0.4, cavarch: 5,   siege: 1   },
        gun:     { inf: 2.5, spear: 2,   skirm: 1,   arch: 2,   gun: 4.5, cav: 1.5, camel: 1,   cavarch: 0,   siege: 1.6 },
        siege:   { inf: 3,   spear: 2,   skirm: 1,   arch: 2.5, gun: 2,   cav: 1.5, camel: 0.5, cavarch: 0,   siege: 3.2 }
    };
    // civ: [archetype, strategy (rush / norm / boom), how much it likes its unique unit]
    const CIVS = {
        franks: ['cav', 'norm', 1.2], britons: ['arch', 'norm', 2.2], byzantines: ['inf', 'boom', 0.9], aztecs: ['inf', 'rush', 1.6],
        chinese: ['arch', 'boom', 1.4], turks: ['gun', 'norm', 1.4], mongols: ['cavarch', 'rush', 2.2], persians: ['cav', 'boom', 1.6],
        vikings: ['inf', 'norm', 1.4], japanese: ['inf', 'rush', 1.6], saracens: ['camel', 'norm', 1.3], celts: ['siege', 'rush', 1.4],
        goths: ['inf', 'rush', 2.2], huns: ['cavarch', 'rush', 1.6], teutons: ['inf', 'boom', 1.5], spanish: ['gun', 'norm', 1.5],
        mayans: ['arch', 'rush', 2], koreans: ['siege', 'boom', 1.2], incas: ['inf', 'norm', 1.8], indians: ['camel', 'boom', 1.8],
        magyars: ['cav', 'rush', 1.6], slavs: ['siege', 'norm', 1.5], italians: ['arch', 'boom', 1.8], portuguese: ['gun', 'boom', 1.6],
        ethiopians: ['arch', 'norm', 1.8], malians: ['inf', 'norm', 1.6], berbers: ['camel', 'norm', 1.5], khmer: ['siege', 'boom', 2.2],
        malay: ['inf', 'rush', 1.6], burmese: ['inf', 'norm', 1.8], vietnamese: ['arch', 'norm', 2], cumans: ['cavarch', 'rush', 2],
        lithuanians: ['cav', 'rush', 1.8], tatars: ['cavarch', 'norm', 1.6], burgundians: ['cav', 'boom', 1.4], sicilians: ['inf', 'boom', 1.4],
        poles: ['cav', 'norm', 1.4], bohemians: ['gun', 'norm', 1.6], dravidians: ['inf', 'rush', 1.6], bengalis: ['inf', 'boom', 1.8]
    };
    const styleOf = civ => { const c = CIVS[civ] || ['inf', 'norm', 1.2]; return { a: c[0], strat: c[1], uu: c[2] }; };

    function cls27(k) {
        const d = UNIT_DEFS[k]; if (!d) return 'inf';
        if (k === 'villager') return 'vill';
        if (d.isPriest) return 'priest';
        if (d.isSiege) return 'siege';
        if (d.naval) return 'naval';
        if (d.isCavalry && d.isRanged) return 'cavarch';
        if (d.isCavalry) return d.isCamel ? 'camel' : 'cav';
        if (k === 'spearman' || k === 'kamayuk') return 'spear';
        if (k === 'skirmisher') return 'skirm';
        if (k === 'hand_cannoneer' || k === 'janissary' || k === 'organ_gun') return 'gun';
        if (d.isRanged) return 'arch';
        return 'inf';
    }
    const isSoldier = u => { const d = UNIT_DEFS[u.type]; return d && u.type !== 'villager' && !d.canGather && !d.isPriest && !d.naval; };

    function init27(fac) {
        const s = styleOf(fac.civ);
        return { a: s.a, strat: s.strat, uu: s.uu, tE: 0, tM: 0, tR: 0, tA: 0, wave: 0, stageStart: 0, lastLaunch: -999, saving: 0, mix: null, mixT: -99, stage: null, stageT: -99, dir: null, dirT: -99, log: [], farmsPlaced: 0, campsPlaced: 0 };
    }

    // ------------------------------------------------------------------ helpers
    function nearestHostile(fac, tc) {
        let best = null, bd = Infinity;
        for (const b of buildings) {
            if (isAllied(b.owner, fac.id) || b.owner === 'gaia' || !b.built) continue;
            const w = b.type === 'town_center' ? 0.6 : 1;
            const d = Math.hypot(b.x - tc.x, b.y - tc.y) * w;
            if (d < bd) { bd = d; best = b; }
        }
        return best;
    }
    function enemyAngle(fac, st, tc) {
        if (gameTime - st.dirT > 12 || st.dir === null) {
            const h = nearestHostile(fac, tc);
            st.dir = h ? Math.atan2(h.y - tc.y, h.x - tc.x) : Math.atan2(MAP_HEIGHT / 2 - tc.y, MAP_WIDTH / 2 - tc.x);
            st.dirT = gameTime;
        }
        return st.dir;
    }
    function stagePoint(fac, st, tc) {
        if (st.stage && gameTime - st.stageT < 25) return st.stage;
        const ang = enemyAngle(fac, st, tc);
        let pt = null;
        outer: for (const dist of [360, 300, 240, 180, 120]) for (const off of [0, 0.45, -0.45, 0.9, -0.9, 1.4, -1.4]) {
            const x = tc.x + Math.cos(ang + off) * dist, y = tc.y + Math.sin(ang + off) * dist;
            if (x < 80 || y < 80 || x > MAP_WIDTH - 80 || y > MAP_HEIGHT - 80) continue;
            if (isBlockedForUnit(x, y, fac.id) || isBlockedForUnit(x + 30, y, fac.id) || isBlockedForUnit(x - 30, y, fac.id)) continue;
            pt = { x, y }; break outer;
        }
        st.stage = pt || { x: tc.x + 120, y: tc.y + 120 }; st.stageT = gameTime;
        return st.stage;
    }
    function nearRes(x, y, r) { for (const q of resourcesList) { if (Math.abs(q.x - x) < r && Math.abs(q.y - y) < r && Math.hypot(q.x - x, q.y - y) < r) return true; } return false; }

    // finds a free spot (closest to cx,cy) on a ring and starts a building there
    function place(fac, type, cx, cy, rMin, rMax, opt) {
        opt = opt || {};
        const def = BUILDING_DEFS[type]; if (!def) return null;
        const cost = bldCost(type, fac.id);
        if (!canAfford(fac.id, cost)) return null;
        const st = fac.ai27;
        if (st && st.campWant && gameTime - st.campWant < 30 && type !== 'lumber_camp' && type !== 'mining_camp' && type !== 'house' && (fac.resources.wood - (cost.wood || 0)) < 80) return null;   // saving wood for a camp
        let best = null, bd = Infinity;
        for (let i = 0; i < (opt.tries || 28); i++) {
            const a = opt.ang === undefined ? Math.random() * Math.PI * 2 : opt.ang + (Math.random() - 0.5) * 2 * (opt.spread || 1);
            const r = rnd(rMin, rMax), x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
            if (!isValidBuildLocation(x, y, def.size)) continue;
            if (opt.avoidRes && nearRes(x, y, def.size / 2 + 6)) continue;
            const d = Math.hypot(x - cx, y - cy);
            if (d < bd) { bd = d; best = { x, y }; }
            if (!opt.closest) break;
        }
        if (!best) return null;
        spendResources(fac.id, cost);
        const b = createBuilding(type, fac.id, best.x, best.y, false);
        buildings.push(b);
        // the closest villager that is not already building goes to do it
        let bv = opt.builder || null, bvd = Infinity;
        if (!bv) for (const v of units) {
            if (v.owner !== fac.id || v.type !== 'villager' || v.state === 'building') continue;
            const d = Math.hypot(v.x - b.x, v.y - b.y) + (v.carryAmount > 5 ? 120 : 0);
            if (d < bvd) { bvd = d; bv = v; }
        }
        if (bv) { bv.state = 'building'; bv.targetEntityId = b.id; bv.buildQueue = []; }
        return b;
    }

    // ------------------------------------------------------------------ ECONOMY
    function shares(fac, st) {
        const a = fac.age;
        let s = a === 1 ? { food: 0.52, wood: 0.42, gold: 0.06, stone: 0 }
            : a === 2 ? { food: 0.38, wood: 0.31, gold: 0.25, stone: 0.06 }
                : { food: 0.33, wood: 0.24, gold: 0.34, stone: 0.09 };
        // gold-hungry styles
        if (st.a === 'cav' || st.a === 'camel' || st.a === 'gun' || st.a === 'cavarch') { s = Object.assign({}, s); s.gold += 0.05; s.wood -= 0.05; }
        if (st.a === 'inf' && a >= 2) { s = Object.assign({}, s); s.food += 0.04; s.gold -= 0.04; }
        return s;
    }
    function vTarget(fac, st, d) {
        const base = fac.age === 1 ? 22 : fac.age === 2 ? 34 : 46;
        const k = 0.82 + 0.18 * d.gather + (st.strat === 'boom' ? 0.1 : st.strat === 'rush' ? -0.1 : 0);
        return Math.min(Math.round(base * k), 75, Math.max(10, fac.maxPop - 10));
    }

    function eco27(fac, st, dt) {
        st.tE += dt; if (st.tE < 1.6) return; st.tE = 0;
        const fId = fac.id, d = dOf(fac);
        const mine = buildings.filter(b => b.owner === fId);
        const tc = mine.find(b => b.type === 'town_center'); if (!tc) return;
        const vills = units.filter(u => u.owner === fId && u.type === 'villager');
        const N = vills.length;

        // ---- indexes (one pass each) ----
        // only the half of the map that is closer to us than to the nearest enemy town centre counts as ours
        if (!st.foeT || gameTime - st.foeT > 15) {
            st.foeT = gameTime; st.foes = buildings.filter(b => b.type === 'town_center' && !isAllied(b.owner, fId)).map(b => ({ x: b.x, y: b.y }));
        }
        const ours = r => { const dm = Math.hypot(r.x - tc.x, r.y - tc.y); if (dm > 1900) return false; for (const f of st.foes) if (Math.hypot(r.x - f.x, r.y - f.y) < dm * 0.95) return false; return true; };
        const byType = { wood: [], gold: [], stone: [], food: [] };
        for (const r of resourcesList) { if (r.amount <= 0) continue; const k = r.type === 'carcass' ? 'food' : r.type; if (byType[k] && ours(r)) byType[k].push(r); }
        const load = new Map();
        for (const u of units) {
            if (u.type !== 'villager') continue;
            if (u.state === 'gathering' && u.targetEntityId != null) load.set(u.targetEntityId, (load.get(u.targetEntityId) || 0) + 1);
            else if (u.state === 'returning' && u._node != null) load.set(u._node, (load.get(u._node) || 0) + 1);
        }
        const drops = { wood: [], food: [], gold: [], stone: [] };
        for (const b of mine) { if (!b.built) continue; const dd = BUILDING_DEFS[b.type].dropoff; if (dd) dd.forEach(k => { if (drops[k]) drops[k].push(b); }); }
        const dDrop = (k, x, y) => { let m = 1e9; for (const b of drops[k]) { const q = Math.hypot(b.x - x, b.y - y); if (q < m) m = q; } return m; };
        const farms = mine.filter(b => BUILDING_DEFS[b.type].isFarm && (b.built ? b.foodRemaining > 0 : true));
        const pending = t => mine.some(b => !b.built && b.type === t);

        // ---- who does what right now ----
        const cur = { food: 0, wood: 0, gold: 0, stone: 0 }, idle = [];
        for (const v of vills) {
            if (v.state === 'idle') { idle.push(v); continue; }
            if (v.state === 'gathering' || v.state === 'returning') { const k = v.gatherType === 'carcass' ? 'food' : v.gatherType; if (cur[k] !== undefined) cur[k]++; }
        }
        const sh = shares(fac, st), stock = fac.resources;
        const natFood = byType.food.filter(r => dDrop('food', r.x, r.y) < 320).length;
        const need = {};
        ['food', 'wood', 'gold', 'stone'].forEach(k => {
            let n = sh[k] * N - cur[k];
            if (k !== 'stone') n += clamp((320 - stock[k]) / 130, -3.2, 3);     // lots in the bank -> fewer workers there
            if (k === 'gold' && fac.age < 2) n -= 1;
            if (k === 'stone' && (fac.age < 2 || !byType.stone.length || stock.stone > 350)) n = -9;
            if (k === 'gold' && !byType.gold.length) n = -9;
            need[k] = n;
        });

        // ---- farms: enough of them when bushes & game run low ----
        const foodWorkers = Math.round(sh.food * N);
        const farmsWanted = clamp(foodWorkers - Math.min(foodWorkers, natFood * 2), 0, 22);
        if (farms.length < farmsWanted && !pending('farm') && stock.wood >= 60 && (fac.age >= 1)) {
            const r0 = tc.size / 2 + 38;
            if (place(fac, 'farm', tc.x, tc.y, r0 + (farms.length % 8) * 6, r0 + 40 + Math.floor(farms.length / 8) * 70, { closest: true, tries: 40 })) st.farmsPlaced++;
        }

        // ---- one assignment routine ----
        const nodeLoad = id => load.get(id) || 0;
        function assign(v, type) {
            if (type === 'food') {
                // 1. a bush / carcass close to a dropoff
                let best = null, bs = 1e9;
                for (const r of byType.food) {
                    if (nodeLoad(r.id) >= NODE) continue;
                    const dd = dDrop('food', r.x, r.y); if (dd > 320) continue;
                    const s = dd + 0.4 * Math.hypot(v.x - r.x, v.y - r.y) + nodeLoad(r.id) * 40;
                    if (s < bs) { bs = s; best = r; }
                }
                if (best) { v.state = 'gathering'; v.targetEntityId = best.id; v.gatherType = 'food'; v.lastFarmId = null; load.set(best.id, nodeLoad(best.id) + 1); return true; }
                // 2. a free farm
                let bf = null; bs = 1e9;
                for (const f of farms) {
                    if (!f.built || f.foodRemaining <= 0 || nodeLoad(f.id) >= 1) continue;
                    const s = Math.hypot(v.x - f.x, v.y - f.y); if (s < bs) { bs = s; bf = f; }
                }
                if (bf) { v.state = 'gathering'; v.targetEntityId = bf.id; v.gatherType = 'food'; v.lastFarmId = bf.id; load.set(bf.id, 1); return true; }
                // 3. nothing yet -> make a farm, or help with wood while it is built
                if (stock.wood >= 60 && farms.length < 24) {
                    const r0 = tc.size / 2 + 38;
                    const nf = place(fac, 'farm', tc.x, tc.y, r0, r0 + 120, { closest: true, tries: 40, builder: v });
                    if (nf) { farms.push(nf); st.farmsPlaced++; return true; }
                }
                return assign(v, 'wood');
            }
            const list = byType[type]; if (!list || !list.length) return false;
            let best = null, bs = 1e9, bdd = 0;
            for (const r of list) {
                if (nodeLoad(r.id) >= NODE) continue;
                const dv = Math.hypot(v.x - r.x, v.y - r.y); if (dv > 1500) continue;
                const dd = dDrop(type === 'stone' ? 'stone' : type, r.x, r.y);
                const s = dd + 0.35 * dv + nodeLoad(r.id) * 40;
                if (s < bs) { bs = s; best = r; bdd = dd; }
            }
            if (!best) return false;
            // far from every dropoff? then a camp goes up right there
            if (bdd > (type === 'wood' ? 150 : 170)) {
                const ct = type === 'wood' ? 'lumber_camp' : 'mining_camp';
                if (!pending(ct) && stock.wood < 75) st.campWant = gameTime;
                if (!pending(ct) && stock.wood >= 75) {
                    let cx = 0, cy = 0, n = 0;
                    for (const r of list) if (Math.abs(r.x - best.x) < 170 && Math.abs(r.y - best.y) < 170) { cx += r.x; cy += r.y; n++; }
                    if (n >= 3) {
                        cx /= n; cy /= n;
                        const camp = place(fac, ct, cx, cy, 45, 120, { closest: true, tries: 40, avoidRes: true, builder: v });
                        if (camp) { st.campsPlaced++; st.campWant = 0; drops[type === 'wood' ? 'wood' : 'gold'].push(camp); return true; }
                    }
                }
            }
            v.state = 'gathering'; v.targetEntityId = best.id; v.gatherType = type; v.lastFarmId = null; load.set(best.id, nodeLoad(best.id) + 1);
            return true;
        }
        const neediest = () => { let b = 'wood', bn = -1e9; for (const k in need) if (need[k] > bn) { bn = need[k]; b = k; } return b; };

        // ---- idle villagers (and new ones) get the most needed job ----
        for (const v of idle) {
            if (v.garrisoned || v.inside) continue;
            let k = neediest(), tries = 0;
            while (tries++ < 3 && !assign(v, k)) { need[k] = -99; k = neediest(); }
            need[k] -= 1;
        }
        // mills for bushes that are far away from the town centre
        if (!pending('mill') && stock.wood >= 90 && natFood < 3 && mine.filter(b => b.type === 'mill').length < 2) {
            const far = byType.food.filter(r => r.type === 'food' && dDrop('food', r.x, r.y) > 260 && Math.hypot(r.x - tc.x, r.y - tc.y) < 650);
            if (far.length >= 5) {
                far.sort((a, b) => Math.hypot(a.x - tc.x, a.y - tc.y) - Math.hypot(b.x - tc.x, b.y - tc.y));
                let cx = 0, cy = 0, n = 0; const r0 = far[0];
                for (const r of far) if (Math.hypot(r.x - r0.x, r.y - r0.y) < 190) { cx += r.x; cy += r.y; n++; }
                if (n >= 5) { cx /= n; cy /= n; const m = place(fac, 'mill', cx, cy, 45, 120, { closest: true, tries: 40, avoidRes: true }); if (m) st.campsPlaced++; }
            }
        }
        // ---- rebalance: move one worker from the most over-staffed job to the neediest ----
        st.tRb = (st.tRb || 0) + 1;
        if (st.tRb >= 3 && N >= 8) {
            st.tRb = 0;
            const k2 = neediest();
            let over = null, ov = 1.9;
            ['wood', 'food', 'gold', 'stone'].forEach(k => { if (k !== k2 && -need[k] > ov && cur[k] > 1) { ov = -need[k]; over = k; } });
            if (over && need[k2] >= 1.5) {
                let pick = null, pc = 1e9;
                for (const v of vills) {
                    if (v.state !== 'gathering' || v.gatherType !== over) continue;
                    if (over === 'food' && v.lastFarmId != null) continue;      // keep the farmers
                    const c = (v.carryAmount || 0); if (c < pc) { pc = c; pick = v; }
                }
                if (pick) { pick.carryAmount = 0; assign(pick, k2); }
            }
        }

        // ---- houses ----
        const queued = mine.reduce((n, b) => n + b.queue.filter(q => q.kind === 'unit').length, 0);
        const head = fac.maxPop - fac.pop - queued;
        const pendH = mine.filter(b => b.type === 'house' && !b.built).length;
        if (fac.maxPop < 200 && head <= (fac.pop > 50 ? 9 : 5) && pendH < (fac.pop > 45 ? 2 : 1) && stock.wood >= 30) {
            const away = enemyAngle(fac, st, tc) + Math.PI;
            place(fac, 'house', tc.x, tc.y, 120, 330, { ang: away, spread: 1.7, tries: 30 });
        }

        // ---- extra production buildings as the economy grows ----
        const cnt = t => mine.filter(b => b.type === t).length;
        const pendMil = mine.some(b => !b.built && ['barracks', 'archery_range', 'stable'].includes(b.type));
        if (!pendMil && fac.age >= 2 && N >= 24) {
            const toward = enemyAngle(fac, st, tc);
            const want = [];
            const rich = stock.wood > 260;
            const ar = st.a;
            const rax = (ar === 'inf' || ar === 'siege') ? 2 : 1, rng = (ar === 'arch' || ar === 'gun') ? 2 : 1, stb = (ar === 'cav' || ar === 'camel' || ar === 'cavarch') ? 2 : 1;
            const lim = fac.age >= 3 && N >= 36 && rich ? 1 : 0;
            if (cnt('barracks') < rax + lim) want.push('barracks');
            if (cnt('archery_range') < rng + lim) want.push('archery_range');
            if (cnt('stable') < stb + lim) want.push('stable');
            for (const t of want) { if (place(fac, t, tc.x, tc.y, 150, 330, { ang: toward, spread: 1.3, tries: 30 })) break; }
        }

        // ---- villagers ----
        const holdForAge = st.saving > 0 && fac.age < 3;
        const vq = tc.queue.filter(q => q.kind === 'unit' && q.type === 'villager').length;
        if (!holdForAge && N + vq < vTarget(fac, st, d) && tc.queue.length < 2 && fac.pop + queued < fac.maxPop && !tc.queue.some(q => q.kind === 'age')) queueUnitTraining(tc, 'villager');
    }

    // ------------------------------------------------------------------ ARMY
    function enemyMix(fac, st) {
        if (st.mix && gameTime - st.mixT < 8) return st.mix;
        const m = { cav: 0, arch: 0, inf: 0, siege: 0, tot: 0, bld: 0 };
        for (const u of units) {
            if (isAllied(u.owner, fac.id) || !isSoldier(u)) continue;
            const c = cls27(u.type);
            if (c === 'cav' || c === 'camel') m.cav++;
            else if (c === 'cavarch') { m.cav += 0.5; m.arch += 0.5; }
            else if (c === 'arch' || c === 'skirm' || c === 'gun') m.arch++;
            else if (c === 'siege') m.siege++;
            else m.inf++;
            m.tot++;
        }
        for (const b of buildings) if (!isAllied(b.owner, fac.id) && b.built && ['castle', 'watch_tower', 'guard_tower', 'keep', 'town_center'].includes(b.type)) m.bld++;
        st.mix = m; st.mixT = gameTime; return m;
    }

    const GEN = { scout: 0.5, spearman: 0.55, skirmisher: 0.5, militia: 1 };
    function pickUnit(fac, st, b, own, mix, siegeCap) {
        const def = BUILDING_DEFS[b.type]; if (!def || !def.trains) return null;
        const A = ARCHE[st.a] || ARCHE.inf, civ = CIV_DEFS[fac.civ] || {};
        const ownTot = Math.max(1, own.tot), sumA = Object.values(A).reduce((x, y) => x + y, 0);
        const knightOK = !civLacks(fac.civ, 'knight') && !unitLockText17('knight', fac);
        const sh = mix.tot >= 6 ? { cav: mix.cav / mix.tot, arch: mix.arch / mix.tot, inf: mix.inf / mix.tot } : null;
        const opts = []; let tot = 0;
        for (const k of def.trains) {
            const ud = UNIT_DEFS[k]; if (!ud || ud.naval || k === 'villager') continue;
            if (ud.isUnique && ud.isUnique !== fac.civ) continue;
            if (civLacks(fac.civ, k) || (civ.noUnits || []).includes(k)) continue;
            if (unitLockText17(k, fac)) continue;
            const c = cls27(k); if (c === 'priest' || c === 'vill' || c === 'naval') continue;
            const cost = unitCost(k, fac.id);
            if (!canSpend(fac, st, cost)) continue;
            let w = A[c] !== undefined ? A[c] : 1;
            if (ud.isUnique) w = Math.max(w, 2.2) * st.uu;
            else if (GEN[k] !== undefined) w *= GEN[k];
            if (k === 'scout' && knightOK) w *= 0.3;
            // keep the army close to the wanted mix
            const want = (A[c] || 0.5) / sumA, have = (own.cls[c] || 0) / ownTot;
            const over = have / Math.max(0.04, want);
            if (own.tot >= 5) w *= clamp(1.5 - over * 0.5, 0.3, 1.6);
            // counters
            if (sh) {
                if (sh.cav > 0.3) { if (c === 'spear') w *= 4.5; else if (c === 'camel') w *= 2; else if (c === 'inf') w *= 1.1; else if (c === 'arch') w *= 0.8; }
                if (sh.arch > 0.35) { if (c === 'skirm') w *= 4; else if (c === 'cav' || c === 'cavarch') w *= 1.6; else if (c === 'spear') w *= 0.5; }
                if (sh.inf > 0.4) { if (c === 'arch' || c === 'gun') w *= 1.7; else if (c === 'skirm') w *= 0.5; else if (c === 'cav') w *= 0.8; }
            }
            if (c === 'siege') {
                if ((own.cls.siege || 0) >= siegeCap) continue;
                if (mix.bld >= 3) w *= 1.8;
                if (k === 'trebuchet' && (own.cls.siege || 0) >= 1) w *= 0.5;
            }
            if (w <= 0) continue;
            opts.push([k, w, over]); tot += w;
        }
        if (!opts.length) return null;
        let r = Math.random() * tot, pick = opts[opts.length - 1];
        for (const o of opts) { r -= o[1]; if (r <= 0) { pick = o; break; } }
        // too many of that kind already -> let the money go to other buildings
        if (own.tot >= 8 && pick[2] > 1.4 && Math.random() < 0.65) return null;
        return pick[0];
    }
    // money kept back while saving up for the next age
    function canSpend(fac, st, cost) {
        if (!canAfford(fac.id, cost)) return false;
        if (st.campWant && gameTime - st.campWant < 30 && cost.wood && (fac.resources.wood - cost.wood) < 80) return false;
        if (st.saving > 0 && fac.age < 3) {
            const ac = AGES[fac.age].cost;
            for (const r in ac) if ((fac.resources[r] || 0) - (cost[r] || 0) < ac[r]) return false;
        }
        return true;
    }

    function armyTarget(fac, st, d) {
        const base = fac.age === 1 ? 7 : fac.age === 2 ? 15 : 26;
        const sk = st.strat === 'rush' ? 0.75 : st.strat === 'boom' ? 1.25 : 1;
        const a = fac.army22 || {};
        let t = (base + st.wave * 3) * sk * Math.sqrt(d.army);
        t = Math.max(t, (a.minArmy || 0));
        return clamp(Math.round(t), 5, 70);
    }

    function mil27(fac, st, dt) {
        st.tM += dt; if (st.tM < 2) return; st.tM = 0;
        const fId = fac.id, d = dOf(fac);
        const mine = buildings.filter(b => b.owner === fId);
        const tc = mine.find(b => b.type === 'town_center'); if (!tc) return;
        const soldiers = units.filter(u => u.owner === fId && isSoldier(u));
        const own = { tot: soldiers.length, cls: {} };
        soldiers.forEach(u => { const c = cls27(u.type); own.cls[c] = (own.cls[c] || 0) + 1; });
        const mix = enemyMix(fac, st);
        const hostileNear = units.some(u => !isAllied(u.owner, fId) && isSoldier(u) && Math.hypot(u.x - tc.x, u.y - tc.y) < 520);
        const vills = units.filter(u => u.owner === fId && u.type === 'villager').length;

        // ---- advancing an age: save up, then go ----
        if (fac.age < 3) {
            const minT = (fac.age === 1 ? 210 : 480) / Math.max(0.6, d.think) * (st.strat === 'rush' ? 0.85 : st.strat === 'boom' ? 1.1 : 1);
            const needV = (fac.age === 1 ? 16 : 28) * (st.strat === 'boom' ? 1.15 : st.strat === 'rush' ? 0.8 : 1) * (0.85 + 0.15 * d.gather);
            if (gameTime >= minT && vills >= needV && !hostileNear) {
                if (!st.saving && gameTime > (st.savePause || 0)) st.saving = gameTime;
                if (st.saving && gameTime - st.saving > 100) { st.saving = 0; st.savePause = gameTime + 40; }   // gave it a go - spend a bit, then try again
                if (!tc.queue.some(q => q.kind === 'age') && canAfford(fId, AGES[fac.age].cost) && tc.queue.filter(q => q.kind === 'unit').length === 0) {
                    queueAgeAdvance(tc); st.saving = 0;
                }
            } else st.saving = 0;
        } else st.saving = 0;

        // ---- train soldiers ----
        const queued = mine.reduce((n, b) => n + b.queue.filter(q => q.kind === 'unit').length, 0);
        let room = fac.maxPop - fac.pop - queued;
        const siegeCap = fac.age >= 3 ? Math.min(7, (st.strat === 'rush' ? 1 : 2) + Math.floor(st.wave / 2) + (st.a === 'siege' ? 2 : 0)) : 0;
        const prod = mine.filter(b => b.built && BUILDING_DEFS[b.type].trains && b.type !== 'town_center' && b.type !== 'dock' && b.type !== 'monastery');
        const vq = (b) => b.queue.length;
        for (const b of prod) {
            if (room <= 0) break;
            const lim = fac.age >= 3 ? 3 : 2;
            if (vq(b) >= lim) continue;
            const k = pickUnit(fac, st, b, own, mix, siegeCap);
            if (!k) continue;
            const before = b.queue.length;
            queueUnitTraining(b, k);
            if (b.queue.length > before) { room--; own.tot++; const c = cls27(k); own.cls[c] = (own.cls[c] || 0) + 1; }
        }

        // ---- gather the army at the staging point ----
        const sp = stagePoint(fac, st, tc);
        if (gameTime - (st.tR || -99) > 10) {
            st.tR = gameTime;
            prod.forEach(b => { b.rally = { x: sp.x + rnd(-40, 40), y: sp.y + rnd(-40, 40), resId: null }; });
        }
        const a = fac.army22 || (fac.army22 = { mode: 'idle', start: 0, t: 0, minArmy: 5 });
        if (a.mode === 'idle') {
            soldiers.forEach(u => {
                if (u.army22 || u.state !== 'idle') return;
                if (Math.hypot(u.x - sp.x, u.y - sp.y) > 150) { u.state = 'moving'; u.targetPos = { x: sp.x + rnd(-70, 70), y: sp.y + rnd(-70, 70) }; u.targetEntityId = null; }
            });
        }

        // ---- when is the army big enough? ----
        if (a.mode === 'idle') {
            if (!st.stageStart) st.stageStart = gameTime;
            const first = (st.strat === 'rush' ? 330 : st.strat === 'boom' ? 570 : 450) / Math.max(0.6, d.think);
            const target = armyTarget(fac, st, d);
            const deadline = (st.strat === 'rush' ? 130 : st.strat === 'boom' ? 230 : 180) / Math.max(0.7, d.think);
            const ready = soldiers.length >= target || (gameTime - st.stageStart > deadline && soldiers.length >= Math.max(6, target * 0.6));
            if (gameTime >= first && ready && gameTime - st.lastLaunch > 45) {
                const go = soldiers.filter(u => !u.army22);
                if (aiLaunchRaid22(fac, go)) {
                    st.log.push([Math.round(gameTime), go.length, fac.age]);
                    st.wave++; st.lastLaunch = gameTime; st.stageStart = gameTime;
                    if (!isAllied(fId, 'player')) showToast(`⚠️ ${fac.name} (${CIV_DEFS[fac.civ].name}) is attacking with ${go.length} soldiers!`, 'red');
                }
            }
        } else st.stageStart = gameTime;
    }

    // the old raid trigger of the base AI is switched off - waves are launched above
    aiRaidMin22 = function () { return 99999; };

    const _ai27 = updateEnemyAI;
    updateEnemyAI = function (fac, dt) {
        if (fac.eliminated) return _ai27(fac, dt);
        const st = fac.ai27 || (fac.ai27 = init27(fac));
        const d = dOf(fac), sdt = dt * d.think;
        try { eco27(fac, st, sdt); } catch (e) { console.error('ai27 eco', e); }
        fac.aiTimers.train = 0;                 // the old "train one unit" loop stays quiet
        _ai27(fac, dt);
        try { mil27(fac, st, sdt); } catch (e) { console.error('ai27 mil', e); }
    };
    window.AI27 = { CIVS, ARCHE, cls27, styleOf, pickUnit, init27, enemyMix, isSoldier, armyTarget: (f) => armyTarget(f, f.ai27 || init27(f), dOf(f)) };
})();
