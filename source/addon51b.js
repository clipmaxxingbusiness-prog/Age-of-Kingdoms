// ======================================================================
// EMPIRES AT WAR: MEDIEVAL — Beta 0.2.0 (part B)  — big armies: population cap, faster fog / crowd push, bigger maps
// ======================================================================
(function () {
    'use strict';
    const A = window.G51 = window.G51 || {};
    // selection test used by every drawn person: a set, refreshed once per frame (it was a scan of the whole selection for each person)
    window.SEL51 = new Set();
    const _rg = renderGame; renderGame = function () { try { SEL51 = new Set(selectedEntities.map(e => e.id)); } catch (e) { } return _rg.apply(this, arguments); };

    // ------------------------------------------------------------------ 1. fog of war: only touch what changed
    let lastGrid = null, vis = [], stamp = null, stampN = 0, tickN = 0; const circ = new Map();
    function offsets(sight) {
        const key = Math.round(sight / 6); let a = circ.get(key); if (a) return a;
        const n = Math.ceil(sight / TILE_SIZE), lim = (sight + TILE_SIZE * .35) / TILE_SIZE; a = [];
        for (let dr = -n; dr <= n; dr++) for (let dc = -n; dc <= n; dc++) if (Math.hypot(dc, dr) <= lim) a.push(dr, dc);
        circ.set(key, a); return a;
    }
    const alliedCache = {};
    updateFogOfWar = function () {
        const R = MAP_ROWS, C = MAP_COLS;
        if (lastGrid !== fogGrid) { lastGrid = fogGrid; vis = []; stamp = new Float64Array(R * C); stampN = 0; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (fogGrid[r][c] === 2) vis.push(r * C + c); }
        for (let i = 0; i < vis.length; i++) { const k = vis[i], r = (k / C) | 0, c = k - r * C; if (fogGrid[r][c] === 2) fogGrid[r][c] = 1; }
        vis.length = 0; stampN++;
        const ally = o => { let v = alliedCache[o]; if (v === undefined || (tickN++ & 4095) === 0) v = alliedCache[o] = !!isAllied(o, 'player'); return v; };
        const go = ent => {
            if (!ent.sight) return;
            const c0 = Math.floor(ent.x / TILE_SIZE), r0 = Math.floor(ent.y / TILE_SIZE); if (r0 < 0 || c0 < 0 || r0 >= R || c0 >= C) return;
            const ci = r0 * C + c0, code = stampN * 4096 + Math.min(4095, Math.round(ent.sight / 2)); if (stamp[ci] >= code) return;   // an equal or wider look from this very tile was already counted this tick
            stamp[ci] = code;
            const o = offsets(ent.sight);
            for (let i = 0; i < o.length; i += 2) { const r = r0 + o[i], c = c0 + o[i + 1]; if (r >= 0 && r < R && c >= 0 && c < C && fogGrid[r][c] !== 2) { fogGrid[r][c] = 2; vis.push(r * C + c); } }
        };
        for (const u of units) if (ally(u.owner)) go(u);
        for (const b of buildings) if (ally(b.owner)) go(b);
    };

    // ------------------------------------------------------------------ 2. crowd pushing without allocating every tick
    let head = null, next = null, gridCols = 0, gridRows = 0;
    window.SEP47 = function (dt) {
        const n = units.length; if (n < 2) return;
        const CS = 56, SO = window.SOLID28, k = Math.min(1, dt * 11), gc = Math.ceil(MAP_WIDTH / CS) + 2, gr = Math.ceil(MAP_HEIGHT / CS) + 2;
        if (!head || gc * gr !== gridCols * gridRows) { head = new Int32Array(gc * gr); gridCols = gc; gridRows = gr; }
        if (!next || next.length < n) next = new Int32Array(Math.ceil(n * 1.5) + 64);
        head.fill(-1);
        for (let i = 0; i < n; i++) { const u = units[i]; let cx = (u.x / CS) | 0, cy = (u.y / CS) | 0; if (cx < 0) cx = 0; else if (cx >= gc) cx = gc - 1; if (cy < 0) cy = 0; else if (cy >= gr) cy = gr - 1; const cell = cy * gc + cx; next[i] = head[cell]; head[cell] = i; }
        const mass = u => (u.state === 'moving' || u.state === 'idle' && u.targetPos) ? 1 : (u.state === 'attacking' || u.state === 'gathering' || u.state === 'building' || u.state === 'hunting') ? 1.7 : 2.3;
        const pok = SO && SO.pushOK;
        for (let i = 0; i < n; i++) {
            const u1 = units[i]; let cx = (u1.x / CS) | 0, cy = (u1.y / CS) | 0; if (cx < 0) cx = 0; else if (cx >= gc) cx = gc - 1; if (cy < 0) cy = 0; else if (cy >= gr) cy = gr - 1;
            const x0 = cx > 0 ? cx - 1 : 0, x1 = cx < gc - 1 ? cx + 1 : cx, y0 = cy > 0 ? cy - 1 : 0, y1 = cy < gr - 1 ? cy + 1 : cy;
            for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
                for (let j = head[gy * gc + gx]; j >= 0; j = next[j]) {
                    if (j === i) continue; const u2 = units[j]; if (u2.id <= u1.id) continue;
                    let dx = u2.x - u1.x, dy = u2.y - u1.y; const minDist = u1.radius + u2.radius + (u1.type === 'villager' && u2.type === 'villager' ? 10 : 4), d2 = dx * dx + dy * dy;
                    if (d2 >= minDist * minDist) continue;
                    let dist = Math.sqrt(d2);
                    if (dist < 0.01) { const a2 = (u1.id * 2.399 + u2.id) % 6.283; dx = Math.cos(a2); dy = Math.sin(a2); dist = 1; }
                    const nx = dx / dist, ny = dy / dist, ov = Math.min(minDist - dist, 6) * k * 0.55;
                    const m1 = mass(u1), m2 = mass(u2), w1 = m2 / (m1 + m2), w2 = m1 / (m1 + m2);
                    const ax = u1.x - nx * ov * w1 * 2, ay = u1.y - ny * ov * w1 * 2, bx = u2.x + nx * ov * w2 * 2, by = u2.y + ny * ov * w2 * 2;
                    if (!pok || pok(u1, ax, ay)) { u1.x = ax; u1.y = ay; }
                    if (!pok || pok(u2, bx, by)) { u2.x = bx; u2.y = by; }
                }
            }
        }
    };

    // ------------------------------------------------------------------ 3. population cap, house size, map sizes (campaigns stay classic)
    const OLDSZ = { small: [64, 1], medium: [90, 2], large: [128, 4], extreme: [180, 8] }, NEWSZ = { small: [90, 2], medium: [128, 4], large: [180, 8], extreme: [256, 16] };
    A.setSizes = camp => { const t = camp ? OLDSZ : NEWSZ; for (const k in t) if (MAP_SIZE_DEFS[k]) { MAP_SIZE_DEFS[k].cols = MAP_SIZE_DEFS[k].rows = t[k][0]; MAP_SIZE_DEFS[k].resMult = t[k][1]; } };
    A.setCap = (cap, nAI) => {
        window.POPCAP51 = cap || 200;
        // rivals stay smaller than the player so that many rivals do not make the game crawl
        window.AICAP51 = cap <= 200 ? 200 : Math.max(200, Math.min(cap, Math.round(150 + 600 / Math.max(1, nAI || 1))));
        const big = cap > 200; try { BUILDING_DEFS.house.popBonus = big ? 10 : 5; BUILDING_DEFS.town_center.popBonus = big ? 20 : 10; } catch (e) { }
    };
    A.setSizes(false); A.setCap(1000, 1);
    const _ssb = startSkirmishBattle;
    startSkirmishBattle = function () {
        const camp = /startMission/.test(new Error().stack || '');
        A.setSizes(camp); A.setCap(camp ? 200 : (+skirmishConfig.popCap51 || 1000), (skirmishConfig.bots || []).length);
        return _ssb.apply(this, arguments);
    };
    function lobby51() {
        try {
            const so = document.getElementById('select-map-size');
            if (so) { const T = { small: 'Small (90×90 • 2× Res)', medium: 'Medium (128×128 • 4× Res)', large: 'Large (180×180 • 8× Res)', extreme: 'Extreme (256×256 • 16× Res)' }; [...so.options].forEach(o => { if (T[o.value]) o.textContent = T[o.value]; }); }
            const tr = document.getElementById('select-trade50'); if (!tr || document.getElementById('select-cap51')) return;
            const w2 = document.createElement('div'); w2.style.cssText = 'margin-top:8px';
            w2.innerHTML = '<label style="display:block;font-size:12px;opacity:.85;margin-bottom:3px">Population limit</label>';
            const s = document.createElement('select'); s.id = 'select-cap51'; s.className = tr.className; s.style.cssText = tr.style.cssText;
            s.innerHTML = '<option value="200">200 (classic, light)</option><option value="300">300</option><option value="500">500</option><option value="1000">1000 (grand armies)</option>';
            s.value = String(skirmishConfig.popCap51 || 1000); s.addEventListener('change', () => { skirmishConfig.popCap51 = +s.value; }); skirmishConfig.popCap51 = +s.value; w2.appendChild(s);
            tr.parentElement.parentElement.insertBefore(w2, tr.parentElement.nextSibling);
        } catch (e) { console.warn('lobby51', e); }
    }
    lobby51(); setTimeout(lobby51, 1500);

    // ------------------------------------------------------------------ 4. big battles: skip every other picture when the computer cannot keep up
    const _rg2 = renderGame; let ema = 16, lastT = 0, skipOn = false, par = 0, probeAt = 0, probeN = 0, probeSum = 0;
    renderGame = function () {
        const now = performance.now(), gap = lastT ? Math.min(120, now - lastT) : 16; lastT = now;
        if (typeof gameStarted !== 'undefined' && gameStarted && units.length > 260) {
            ema += (gap - ema) * .08;
            if (!skipOn && ema > 31) { skipOn = true; probeAt = now + 5000; A.skip = true; }
            else if (skipOn && now > probeAt) {   // every few seconds draw every frame for a moment and see if the computer copes
                probeN++; probeSum += gap; if (probeN >= 24) { skipOn = (probeSum / probeN) > 26; A.skip = skipOn; probeN = 0; probeSum = 0; probeAt = now + 5000; ema = skipOn ? 31 : 16; }
                return _rg2.apply(this, arguments);
            }
            if (skipOn) { par ^= 1; if (par) return; }
        } else if (skipOn) { skipOn = false; A.skip = false; }
        return _rg2.apply(this, arguments);
    };

    // ------------------------------------------------------------------ 5. "who is the nearest enemy?" through a grid, and cheaper stat look-ups
    A.tk = 0; const _usT = updateSimulation; updateSimulation = function (dt) { A.tk++; return _usT.apply(this, arguments); };
    let gTk = -1, gUnits = null, gBlds = null, uHead = null, uNext = null, bHead = null, bNext = null, gCols = 0, gRows = 0; const GC = 160;
    function gridOf(arr, head, next) {
        head.fill(-1); if (next.length < arr.length) next = new Int32Array(Math.ceil(arr.length * 1.5) + 64);
        for (let i = 0; i < arr.length; i++) { const e = arr[i]; let cx = (e.x / GC) | 0, cy = (e.y / GC) | 0; if (cx < 0) cx = 0; else if (cx >= gCols) cx = gCols - 1; if (cy < 0) cy = 0; else if (cy >= gRows) cy = gRows - 1; const c = cy * gCols + cx; next[i] = head[c]; head[c] = i; }
        return next;
    }
    function ensureGrid() {
        if (gTk === A.tk && gUnits === units && gBlds === buildings) return;
        gTk = A.tk; gUnits = units; gBlds = buildings;
        const cols = Math.ceil(MAP_WIDTH / GC) + 2, rows = Math.ceil(MAP_HEIGHT / GC) + 2;
        if (!uHead || cols * rows !== gCols * gRows) { uHead = new Int32Array(cols * rows); bHead = new Int32Array(cols * rows); uNext = new Int32Array(1024); bNext = new Int32Array(256); }
        gCols = cols; gRows = rows; uNext = gridOf(units, uHead, uNext); bNext = gridOf(buildings, bHead, bNext);
    }
    const _fne = findNearestEnemy;
    findNearestEnemy = function (wx, wy, owner, maxRange) {
        if (!(maxRange > 0) || maxRange > 1100) return _fne.apply(this, arguments);
        ensureGrid();
        const att = curAtt24; let best = null, bd = maxRange;
        let x0 = ((wx - maxRange) / GC) | 0, x1 = ((wx + maxRange) / GC) | 0, y0 = ((wy - maxRange) / GC) | 0, y1 = ((wy + maxRange) / GC) | 0;
        if (x0 < 0) x0 = 0; if (y0 < 0) y0 = 0; if (x1 >= gCols) x1 = gCols - 1; if (y1 >= gRows) y1 = gRows - 1;
        for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
            for (let j = uHead[gy * gCols + gx]; j >= 0; j = uNext[j]) {
                const u = units[j]; if (!u || isAllied(u.owner, owner)) continue;
                const dx = u.x - wx, dy = u.y - wy; if (dx > bd || dx < -bd || dy > bd || dy < -bd) continue;
                const d = Math.hypot(dx, dy); if (d >= bd) continue;
                if (att && !canHit24(att, u)) continue;
                bd = d; best = u;
            }
        }
        if (!best) {
            for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) {
                for (let j = bHead[gy * gCols + gx]; j >= 0; j = bNext[j]) {
                    const b = buildings[j]; if (!b || isAllied(b.owner, owner)) continue;
                    const d = Math.hypot(b.x - wx, b.y - wy); if (d >= bd) continue;
                    if (att && !canHit24(att, b)) continue;
                    bd = d; best = b;
                }
            }
        }
        return best;
    };
    // (the same group test is asked thousands of times a second; the answer never changes)
    const _gm = groupMatches, GMC = new Map(), WK = new WeakMap();
    groupMatches = function (who, key, def, isB) {
        let wk = typeof who === 'string' ? who : WK.get(who); if (wk === undefined) { wk = [].concat(who).join(','); WK.set(who, wk); }
        const k = (isB ? 'b' : 'u') + key + '|' + wk; let v = GMC.get(k); if (v === undefined) { v = _gm(who, key, def, isB); GMC.set(k, v); } return v;
    };
})();
