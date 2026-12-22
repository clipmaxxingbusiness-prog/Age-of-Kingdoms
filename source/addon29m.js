// =====================================================================
// v29.0 — maps with real land forms
//   * cliffs / mountain ridges: solid rock, units and buildings go around, a pass is always left open
//   * soft hills (shaded, walkable)
//   * map types: River Valley, Lake Country, Highlands (Europe), Oasis (Africa), Steppe (Asia),
//     Snowlands, Jungle, Deccan Plateau (India), or Random
// =====================================================================
(function () {
    'use strict';
    const T = TERRAIN; T.CLIFF = 5;
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    const rnd = (a, b) => a + Math.random() * (b - a);

    // ------------------------------------------------------------------ the map list
    // pal: ground colours, rock: rock colours, massifs/ridges/hills: how much land form, ponds: small lakes, river: base river
    const TYPES = {
        river:    { label: 'River Valley (Europe)',       pal: 'euro',     rock: 'grey',   rng: { w: [8, 2], e: [8, 2], n: [3, 1], s: [3, 1] }, hills: 14,  ponds: 0, river: true,  wood: 1,    deer: 1,   toast: 'River Valley: a winding river with fords, and mountain walls on both sides.' },
        lake:     { label: 'Lake Country (Europe)',       pal: 'euro',     rock: 'grey',   rng: { n: [9, 2], w: [6, 1], e: [6, 1], s: [3, 1] }, hills: 12,  ponds: 0, river: false, wood: 1,    deer: 1, toast: 'Lake Country: a big lake in the middle and mountains to the north.' },
        mountain: { label: 'Highlands (Europe, mountains)', pal: 'alpine', rock: 'alpine', rng: { n: [10, 3], s: [10, 3], e: [8, 2], w: [8, 2] }, hills: 12,  ponds: 3, river: false,  wood: 1.1,  deer: 1,   toast: 'Highlands: a green basin ringed by mountains. Watch the passes!' },
        oasis:    { label: 'Oasis (Africa, desert)',      pal: 'oasis',    rock: 'sand',   rng: { n: [5, 2], e: [4, 1] }, hills: 4,  ponds: 0, river: false, wood: 1,    deer: 1, toast: 'Oasis: desert with water holes. Rocky bluffs to the north and east.' },
        steppe:   { label: 'Steppe (Asia, open plains)',  pal: 'steppe',   rock: 'dry',    rng: { n: [7, 3] }, hills: 30, ponds: 3, river: false, wood: 0.28, deer: 2.2, toast: 'Steppe: wide open grassland, few trees, lots of game. Horse country!' },
        snow:     { label: 'Snowlands (north)',           pal: 'snow',     rock: 'ice',    rng: { n: [10, 3], w: [8, 2], e: [8, 2], s: [6, 2] }, hills: 14,  ponds: 3, river: true,  wood: 0.7,  deer: 1,   toast: 'Snowlands: frozen ground, pines and icy mountain walls.' },
        jungle:   { label: 'Jungle (south-east Asia)',    pal: 'jungle',   rock: 'mossy',  rng: { s: [4, 2], w: [3, 1] }, hills: 14, ponds: 2, river: true,  wood: 1.8,  deer: 0.8, toast: 'Jungle: dense forest everywhere. Wood is easy, open ground is scarce.' },
        deccan:   { label: 'Deccan Plateau (India)',      pal: 'deccan',   rock: 'red',    rng: { w: [7, 2], e: [7, 2], n: [3, 1] }, hills: 14,  ponds: 1, river: true,  wood: 0.5,  deer: 1.2, toast: 'Deccan Plateau: red earth between two escarpments.' }
    };
    const ORDER = ['river', 'lake', 'mountain', 'oasis', 'steppe', 'snow', 'jungle', 'deccan'];
    window.MAP29 = { TYPES, ORDER, noRiver: () => !!(window.MAPX33 && window.MAPX33.active) || !!(TYPES[skirmishConfig.mapType] && TYPES[skirmishConfig.mapType].river === false) };

    // ------------------------------------------------------------------ lobby
    function fixSelect() {
        const sel = document.getElementById('select-map-type'); if (!sel) return;
        const keep = skirmishConfig.mapChoice29 || skirmishConfig.mapType || 'river';
        sel.innerHTML = ORDER.map(k => `<option value="${k}">${TYPES[k].label}</option>`).join('') + '<option value="random">Random map</option>';
        sel.value = keep; if (sel.value !== keep) sel.value = 'river';
        sel.addEventListener('change', () => { skirmishConfig.mapChoice29 = sel.value; });
        skirmishConfig.mapChoice29 = sel.value;
    }
    fixSelect();
    const _ssb = startSkirmishBattle;
    startSkirmishBattle = function () {
        if (skirmishConfig.mapChoice29 === 'random') skirmishConfig.mapType = ORDER[Math.floor(Math.random() * ORDER.length)];
        else if (skirmishConfig.mapChoice29 && TYPES[skirmishConfig.mapChoice29]) skirmishConfig.mapType = skirmishConfig.mapChoice29;
        _ssb();
        try { const P = TYPES[skirmishConfig.mapType]; if (P && P.toast) showToast(P.toast, 'amber'); } catch (e) { }
    };

    // ------------------------------------------------------------------ palettes (the ground colours come from PALS21)
    const DEF = {}; Object.keys(PALS21).forEach(k => { DEF[k] = PALS21[k].slice(); });
    const PALS = {
        euro: {},
        alpine: { grassA: '#47692a', grassB: '#6e9240', dirtA: '#7a6a50', dirtB: '#93826a', sandA: '#b7ae94', sandB: '#cfc7ac' },
        oasis: {},
        steppe: { grassA: '#8a8c3c', grassB: '#b9b058', dirtA: '#8c6d40', dirtB: '#a68b5a', sandA: '#cdb77a', sandB: '#dccb91', shallow: '#74bccb', deep: '#2f7396' },
        snow: { grassA: '#c8d4dc', grassB: '#f1f6f9', dirtA: '#a5afb6', dirtB: '#c2cacf', sandA: '#d8e0e5', sandB: '#eef3f6', shallow: '#a6d6e8', deep: '#4f8bb5', foam: '#ffffff' },
        jungle: { grassA: '#1f4a1c', grassB: '#3a7a2e', dirtA: '#68472b', dirtB: '#845f3c', sandA: '#b4a374', sandB: '#cdbb88', shallow: '#4fb09a', deep: '#1c6b78' },
        med: { grassA: '#6f8638', grassB: '#9aa150', dirtA: '#8a6a44', dirtB: '#a98a5e', sandA: '#d3c28c', sandB: '#e4d7a8', shallow: '#52b6c4', deep: '#1f6a92' },
        nile: { grassA: '#bfae6c', grassB: '#d2c07e', dirtA: '#a98a4e', dirtB: '#c0a266', sandA: '#e0cb92', sandB: '#ecdcaa', shallow: '#5fb4a8', deep: '#1f7f86' },
        savanna: { grassA: '#9a9a40', grassB: '#c8b45c', dirtA: '#9a6a38', dirtB: '#b88a50', sandA: '#d8bd80', sandB: '#e8d49a', shallow: '#68b8b0', deep: '#2a7a88' },
        amazon: { grassA: '#2a5a24', grassB: '#4a8a34', dirtA: '#7a4a2a', dirtB: '#9a643a', sandA: '#c0a878', sandB: '#d6c08c', shallow: '#58b0a0', deep: '#1c6a74' },
        woodland: { grassA: '#4a6a2a', grassB: '#7a8a3a', dirtA: '#7a5a38', dirtB: '#9a7a50', sandA: '#c8b888', sandB: '#ddd0a0', shallow: '#5ab0c0', deep: '#276a90' },
        deccan: { grassA: '#a98a3a', grassB: '#d0a456', dirtA: '#a85c2a', dirtB: '#c9803f', sandA: '#dcb279', sandB: '#ecc790', shallow: '#62b9b2', deep: '#27798a' }
    };
    function applyPal(name) {
        Object.keys(DEF).forEach(k => { PALS21[k] = DEF[k].slice(); });
        const o = PALS[name] || {}; Object.keys(o).forEach(k => { PALS21[k] = hex21(o[k]); });
        if (name === 'steppe' || name === 'snow' || name === 'jungle' || name === 'deccan' || name === 'med' || name === 'savanna' || name === 'nile' || name === 'amazon' || name === 'woodland') { PALS21.oGrassA = PALS21.grassA; PALS21.oGrassB = PALS21.grassB; }
    }
    const ROCK = {
        grey: { lo: [66, 62, 58], hi: [168, 162, 150], snow: 0 }, alpine: { lo: [70, 70, 74], hi: [176, 176, 182], snow: 0.55 },
        sand: { lo: [126, 92, 56], hi: [222, 186, 126], snow: 0 }, dry: { lo: [92, 80, 62], hi: [190, 170, 130], snow: 0 },
        ice: { lo: [78, 96, 118], hi: [208, 226, 240], snow: 1 }, mossy: { lo: [52, 62, 48], hi: [138, 150, 112], snow: 0 },
        red: { lo: [96, 50, 30], hi: [206, 128, 78], snow: 0 },
        lime: { lo: [108, 100, 88], hi: [226, 216, 194], snow: 0 }
    };
    window.MAP29.mini = () => ({ euro: '#2f5223', alpine: '#3a5a2a', oasis: '#5c7c30', steppe: '#8a8c3c', snow: '#d4dde3', jungle: '#1e4a1a', deccan: '#9a7a3a', savanna: '#9a9a40', nile: '#bfae6c', amazon: '#245a20', woodland: '#4a6a2a', med: '#6f8638' })[(TYPES[skirmishConfig.mapType] || TYPES.river).pal] || '#2f5223';

    // ------------------------------------------------------------------ land forms
    let hillG = null, cliffH = null, cur = TYPES.river, cliffCount = 0;
    const idx = (c, r) => r * MAP_COLS + c;
    function spawnTiles() {
        const ids = Object.keys(factions), n = ids.length, W = MAP_WIDTH, H = MAP_HEIGHT;
        let pts = null;
        if (window.MAPX33 && window.MAPX33.active && window.MAPX33.spawn) pts = window.MAPX33.spawn(ids, W, H);
        else if (n > 4 && window.SPAWN29) pts = window.SPAWN29(ids, factions, W, H);
        if (!pts) pts = [[.16, .80], [.84, .20], [.16, .20], [.84, .80], [.30, .50]].slice(0, n).map(a => ({ x: a[0] * W, y: a[1] * H }));
        return pts.map(p => [p.x / TILE_SIZE, p.y / TILE_SIZE]);
    }
    function carve() {
        const P = (window.MAPX33 && window.MAPX33.active) ? window.MAPX33.params() : (TYPES[skirmishConfig.mapType] || TYPES.river); cur = P; applyPal(P.pal);
        const C = MAP_COLS, R = MAP_ROWS, sc = Math.sqrt(C * R) / 90, area = sc * sc;
        hillG = new Float32Array(C * R); cliffH = null; cliffCount = 0;
        const keep = spawnTiles().map(s => [s[0], s[1], 11 + 2 * sc]);
        const ok = (c, r, pad) => c > 2 && r > 2 && c < C - 3 && r < R - 3 && !keep.some(k => Math.hypot(k[0] - c, k[1] - r) < k[2] + (pad || 0));
        // a lake must never swallow a starting base
        for (const k of keep) for (let rr = Math.floor(k[1] - k[2]); rr <= k[1] + k[2]; rr++) for (let cc = Math.floor(k[0] - k[2]); cc <= k[0] + k[2]; cc++) {
            if (rr < 0 || cc < 0 || rr >= R || cc >= C) continue;
            if (mapGrid[rr][cc] === T.WATER && Math.hypot(cc - k[0], rr - k[1]) < k[2] - 3) mapGrid[rr][cc] = T.GRASS;
        }
        // small lakes
        const ponds = [];
        for (let i = 0, tries = 0; i < Math.round(P.ponds * Math.max(1, area * 0.8)) && tries < 300; tries++) {
            const c = rnd(8, C - 8), r = rnd(8, R - 8), rad = rnd(2.4, 4.6) * Math.max(0.8, sc * 0.8);
            if (!ok(c, r, rad + 4) || ponds.some(p => Math.hypot(p[0] - c, p[1] - r) < 16)) continue;
            ponds.push([c, r, rad]); i++;
            for (let rr = Math.floor(r - rad - 1); rr <= r + rad + 1; rr++) for (let cc = Math.floor(c - rad - 1); cc <= c + rad + 1; cc++) {
                if (rr < 0 || cc < 0 || rr >= R || cc >= C) continue;
                const a = Math.atan2(rr - r, cc - c), k = 1 + 0.22 * Math.sin(3 * a + c) + 0.12 * Math.sin(5 * a + r);
                if (Math.hypot(cc - c, rr - r) < rad * k) mapGrid[rr][cc] = T.WATER;
            }
        }
        const stamp = (c, r, rad, seed) => {
            for (let rr = Math.floor(r - rad - 1); rr <= r + rad + 1; rr++) for (let cc = Math.floor(c - rad - 1); cc <= c + rad + 1; cc++) {
                if (rr < 2 || cc < 2 || rr >= R - 2 || cc >= C - 2 || mapGrid[rr][cc] === T.WATER || mapGrid[rr][cc] === T.CLIFF || keep.some(k => Math.hypot(k[0] - cc, k[1] - rr) < k[2] - 4)) continue;
                const a = Math.atan2(rr - r, cc - c), k = 1 + 0.28 * Math.sin(2.7 * a + seed) + 0.16 * Math.sin(5.3 * a + seed * 1.7);
                if (Math.hypot(cc - c, rr - r) < rad * k) { mapGrid[rr][cc] = T.CLIFF; cliffCount++; }
            }
        };
        // mountain ranges run along the edges of the map (like valley walls); a few passes are left open
        const RNG = P.rng || {}, edgeT = {};
        const dside = { n: (c, r) => r, s: (c, r) => R - 1 - r, w: (c, r) => c, e: (c, r) => C - 1 - c };
        const along = { n: (c, r) => c, s: (c, r) => c, w: (c, r) => r, e: (c, r) => r };
        const lenOf = { n: C, s: C, w: R, e: R };
        const gaps = {}, ph = {};
        for (const side of Object.keys(RNG)) {
            const L = lenOf[side], cnt = RNG[side][1]; gaps[side] = [];
            for (let g = 0, tr = 0; g < cnt && tr < 60; tr++) {
                const pos = rnd(L * 0.18, L * 0.82), w = rnd(6, 8.5) * Math.max(1, sc * 0.9);
                if (gaps[side].some(q => Math.abs(q[0] - pos) < L * 0.22)) continue; gaps[side].push([pos, w]); g++;
            }
            ph[side] = [Math.random() * 6.3, Math.random() * 6.3, Math.random() * 6.3];
        }
        const thick = (side, a) => {
            const T0 = RNG[side][0] * Math.max(1, sc * 0.9), p = ph[side];
            let t = T0 * (0.82 + 0.28 * Math.sin(a * 0.085 + p[0]) + 0.18 * Math.sin(a * 0.23 + p[1]) + 0.08 * Math.sin(a * 0.61 + p[2]));
            for (const [pos, w] of gaps[side]) { const d = Math.abs(a - pos); if (d < w * 0.5) return 0; if (d < w * 0.5 + 3) t *= (d - w * 0.5) / 3; }   // passes with sloping shoulders
            return Math.max(t, 0);
        };
        for (let rr = 0; rr < R; rr++) for (let cc = 0; cc < C; cc++) {
            if (mapGrid[rr][cc] === T.WATER || mapGrid[rr][cc] === T.CLIFF) continue;
            let hit = false;
            for (const side of Object.keys(RNG)) {
                const d = dside[side](cc, rr); if (d > RNG[side][0] * Math.max(1, sc * 0.9) * 1.3 + 2) continue;
                const jag = 0.7 * Math.sin(cc * 0.9 + rr * 0.7) + 0.5 * Math.sin(cc * 0.37 - rr * 1.1);
                if (d + jag * 0.9 < thick(side, along[side](cc, rr)) || (d < 1 && thick(side, along[side](cc, rr)) > 0.5)) hit = true;
            }
            if (hit && !keep.some(k => Math.hypot(k[0] - cc, k[1] - rr) < k[2] - 4)) { mapGrid[rr][cc] = T.CLIFF; cliffCount++; }
        }
        // spurs: short buttresses reaching in from the main range (never free-standing peaks)
        for (const side of Object.keys(RNG)) {
            const n = Math.round(RNG[side][0] / 3 * Math.max(1, area * 0.6));
            for (let i = 0; i < n; i++) {
                const a0 = rnd(lenOf[side] * 0.1, lenOf[side] * 0.9); let t = thick(side, a0); if (t < 3) continue;
                const len = rnd(5, 11) * Math.max(1, sc * 0.8), wid = rnd(1.4, 2.4);
                for (let s2 = 0; s2 < len; s2++) {
                    const d = t * 0.8 + s2, al = a0 + Math.sin(s2 * 0.5) * 1.2;
                    const cc = side === 'n' || side === 's' ? al : (side === 'w' ? d : C - 1 - d), rr = side === 'w' || side === 'e' ? al : (side === 'n' ? d : R - 1 - d);
                    stamp(cc, rr, wid * (1 - s2 / (len * 1.3)) + 0.4, a0 * 0.1 + s2 * 0.2);
                }
            }
        }
        // hills: broad, soft, walkable
        const sides = Object.keys(RNG);
        for (let i = 0; i < Math.round(P.hills * area); i++) {
            let c = rnd(4, C - 4), r = rnd(4, R - 4);
            if (sides.length && i % 3 !== 0) {            // foothills: along the inner side of a range
                const sd = sides[i % sides.length], off = RNG[sd][0] * Math.max(1, sc * 0.9) + rnd(2, 13), al = rnd(6, lenOf[sd] - 6);
                if (sd === 'n') { c = al; r = off; } else if (sd === 's') { c = al; r = R - 1 - off; } else if (sd === 'w') { c = off; r = al; } else { c = C - 1 - off; r = al; }
            }
            const rad = rnd(4, 9) * Math.max(0.9, sc * 0.9), ht = rnd(0.5, 1);
            for (let rr = Math.floor(r - rad * 1.6); rr <= r + rad * 1.6; rr++) for (let cc = Math.floor(c - rad * 1.6); cc <= c + rad * 1.6; cc++) {
                if (rr < 0 || cc < 0 || rr >= R || cc >= C) continue;
                const d = Math.hypot(cc - c, rr - r) / rad; if (d > 1.6) continue;
                const v = ht * Math.exp(-d * d * 1.6); if (v > hillG[idx(cc, rr)]) hillG[idx(cc, rr)] = v;
            }
        }
        if (window.MAPX33 && window.MAPX33.active) { try { window.MAPX33.paint({ C, R, T, mapGrid, hillG, idx, keep, CLIFF: 5 }); cliffCount = 1; } catch (e) { console.warn('layout paint', e); } }
    }
    // keep land reachable: dig a pass wherever rock cuts a base off
    function connect() {
        const C = MAP_COLS, R = MAP_ROWS, tcs = buildings.filter(b => b.type === 'town_center').map(b => [Math.floor(b.x / TILE_SIZE), Math.floor(b.y / TILE_SIZE)]);
        if (tcs.length < 2) return;
        const pass = i => { const t = mapGrid[(i / C) | 0][i % C]; return t !== T.WATER && t !== T.CLIFF; };
        const flood = (start) => { const seen = new Uint8Array(C * R), q = [start]; seen[start] = 1; for (let h = 0; h < q.length; h++) { const i = q[h], c = i % C, r = (i / C) | 0; for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const cc = c + dc, rr = r + dr; if (cc < 0 || rr < 0 || cc >= C || rr >= R) continue; const j = idx(cc, rr); if (!seen[j] && pass(j)) { seen[j] = 1; q.push(j); } } } return seen; };
        for (let round = 0; round < 8; round++) {
            const main = flood(idx(tcs[0][0], tcs[0][1]));
            const lost = tcs.find(t => !main[idx(t[0], t[1])]); if (!lost) return;
            // cheapest way from the lost base to the main region, rock costs more, water is impossible
            const dist = new Float32Array(C * R).fill(1e9), prev = new Int32Array(C * R).fill(-1), start = idx(lost[0], lost[1]);
            const open = [[0, start]]; dist[start] = 0; let goal = -1;
            while (open.length) {
                let bi = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[bi][0]) bi = k;
                const [d, i] = open.splice(bi, 1)[0]; if (d > dist[i]) continue;
                if (main[i]) { goal = i; break; }
                const c = i % C, r = (i / C) | 0;
                for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
                    const cc = c + dc, rr = r + dr; if (cc < 0 || rr < 0 || cc >= C || rr >= R) continue;
                    const j = idx(cc, rr), t = mapGrid[rr][cc]; if (t === T.WATER) continue;
                    const nd = d + (t === T.CLIFF ? 4 : 1); if (nd < dist[j]) { dist[j] = nd; prev[j] = i; open.push([nd, j]); }
                }
            }
            if (goal < 0) return;
            for (let i = goal; i >= 0; i = prev[i]) {
                const c = i % C, r = (i / C) | 0;
                for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const cc = c + dc, rr = r + dr; if (cc >= 0 && rr >= 0 && cc < C && rr < R && mapGrid[rr][cc] === T.CLIFF) mapGrid[rr][cc] = T.GRASS; }
            }
        }
    }
    // distance of every rock tile to the open ground, for shading
    function rockHeights() {
        const C = MAP_COLS, R = MAP_ROWS; cliffH = new Float32Array(C * R);
        let any = false;
        for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (mapGrid[r][c] === T.CLIFF) { cliffH[idx(c, r)] = 99; any = true; }
        if (!any) { cliffH = null; return; }
        for (let pass = 0; pass < 2; pass++) for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
            const i = idx(c, r); if (cliffH[i] === 0) continue;
            let m = cliffH[i];
            for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const cc = c + dc, rr = r + dr; const v = (cc < 0 || rr < 0 || cc >= C || rr >= R) ? 0 : cliffH[idx(cc, rr)]; m = Math.min(m, v + 1); }
            cliffH[i] = m;
        }
        for (let pass = 0; pass < 2; pass++) for (let r = R - 1; r >= 0; r--) for (let c = C - 1; c >= 0; c--) {
            const i = idx(c, r); if (cliffH[i] === 0) continue;
            let m = cliffH[i];
            for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const cc = c + dc, rr = r + dr; const v = (cc < 0 || rr < 0 || cc >= C || rr >= R) ? 0 : cliffH[idx(cc, rr)]; m = Math.min(m, v + 1); }
            cliffH[i] = m;
        }
    }
    // soften the hill field so shading looks round
    function smoothHills() {
        if (!hillG) return; const C = MAP_COLS, R = MAP_ROWS;
        for (let pass = 0; pass < 2; pass++) {
            const o = new Float32Array(hillG.length);
            for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
                let s = 0, n = 0; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const cc = c + dc, rr = r + dr; if (cc < 0 || rr < 0 || cc >= C || rr >= R) continue; s += hillG[idx(cc, rr)]; n++; }
                o[idx(c, r)] = s / n;
            }
            hillG = o;
        }
    }

    // ------------------------------------------------------------------ wiring into the game
    const _isW = isWaterAt;
    isWaterAt = function (wx, wy) {
        const c = Math.floor(wx / TILE_SIZE), r = Math.floor(wy / TILE_SIZE);
        if (r >= 0 && r < MAP_ROWS && c >= 0 && c < MAP_COLS && mapGrid[r][c] === 5) return true;
        return _isW(wx, wy);
    };
    const _tT = tileT21;
    tileT21 = function (i, j) { const t = _tT(i, j); return t === 5 ? 0 : t; };
    window.MAP29.carve = carve;
    window.MAP29.acc = { hill: () => hillG, setHill: v => { hillG = v; }, cliffH: () => cliffH, setCliffH: v => { cliffH = v; }, cur: () => cur, setCur: v => { cur = v; }, rockHeights: () => rockHeights(), smooth: () => smoothHills(), applyPal: n => applyPal(n) };

    const _ig = initGame;
    initGame = function () {
        _ig();
        try {
            if (!hillG || hillG.length !== MAP_COLS * MAP_ROWS) { hillG = new Float32Array(MAP_COLS * MAP_ROWS); }
            connect(); rockHeights(); smoothHills(); tcache21.clear();
            // rock out of the way of anything that was already there
            for (const n of resourcesList) { const c = Math.floor(n.x / TILE_SIZE), r = Math.floor(n.y / TILE_SIZE); if (mapGrid[r] && mapGrid[r][c] === 5) mapGrid[r][c] = T.GRASS; }
            rockHeights();
            adjustWild();
            if (typeof navRebuild === 'function' && nav) navRebuild();
        } catch (e) { console.warn('map29', e); }
    };

    // ------------------------------------------------------------------ resources to suit the land
    function adjustWild() {
        const P = cur, sizeDef = MAP_SIZE_DEFS[skirmishConfig.mapSize] || MAP_SIZE_DEFS.small, resMult = sizeDef.resMult;
        const tcs = buildings.filter(b => b.type === 'town_center');
        const nearTC = n => tcs.some(t => Math.hypot(t.x - n.x, t.y - n.y) < 340);
        if (P.wood < 1 && P.pal !== 'oasis') {
            resourcesList = resourcesList.filter(n => n.type !== 'wood' || nearTC(n) || hash2(Math.floor(n.x / 230), Math.floor(n.y / 230), 91) < P.wood);
        }
        const free = (x, y, rad, kind) => {
            if (isWaterAt(x, y) || x < 80 || y < 80 || x > MAP_WIDTH - 80 || y > MAP_HEIGHT - 80) return false;
            for (const o of resourcesList) { if (Math.hypot(o.x - x, o.y - y) < (o.radius + rad) * (o.type === kind ? 0.9 : 1.25)) return false; }
            for (const b of buildings) if (Math.hypot(b.x - x, b.y - y) < b.size * 0.8 + rad + 24) return false;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (isWaterAt(x + dx * (rad + 14), y + dy * (rad + 14))) return false;
            return true;
        };
        const cluster = (type, x, y, n, amount, rad) => {
            let k = 0;
            for (let t = 0; t < n * 16 && k < n; t++) {
                const a = Math.random() * 6.283, d = k ? 26 + Math.random() * 26 * Math.sqrt(k) : 0, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
                if (free(px, py, rad, type)) { resourcesList.push({ id: nextEntityId++, type, x: px, y: py, amount, maxAmount: amount, radius: rad, variant: k % 2 }); k++; }
            }
            return k;
        };
        if (P.wood > 1) {                       // jungle: forests everywhere
            const n = Math.round((P.wood - 1) * 10 * resMult);
            for (let i = 0; i < n; i++) for (let t = 0; t < 30; t++) { if (cluster('wood', rnd(120, MAP_WIDTH - 120), rnd(120, MAP_HEIGHT - 120), 12 + Math.floor(Math.random() * 20), 150, 16) >= 5) break; }
        }
        if (P.deer > 1.1) {                     // steppe & deccan: herds
            const dd = ANIMAL_DEFS.deer, extra = Math.round(4 * resMult * (P.deer - 1) * 2);
            for (let i = 0; i < extra; i++) { const x = rnd(120, MAP_WIDTH - 120), y = rnd(120, MAP_HEIGHT - 120); if (!isWaterAt(x, y)) animals.push({ id: nextEntityId++, type: 'deer', x, y, homeX: x, homeY: y, hp: dd.hp, maxHp: dd.hp, atk: dd.atk, speed: dd.speed, food: dd.food, radius: dd.radius, state: 'wander', wanderTimer: 2, facing: 0, attackCooldown: 0 }); }
        }
    }

    // ------------------------------------------------------------------ painting rock and hills on the baked terrain chunks
    const RES = 1;                                   // mask resolution in pixels
    function overlay(cv, cx, cy) {
        const C = MAP_COLS, R = MAP_ROWS, CH = CH21, ox = cx * CH, oy = cy * CH;
        const tc0 = Math.floor(ox / TILE_SIZE) - 2, tc1 = Math.ceil((ox + CH) / TILE_SIZE) + 2, tr0 = Math.floor(oy / TILE_SIZE) - 2, tr1 = Math.ceil((oy + CH) / TILE_SIZE) + 2;
        let hasRock = false, hasHill = false;
        for (let r = Math.max(0, tr0); r < Math.min(R, tr1); r++) for (let c = Math.max(0, tc0); c < Math.min(C, tc1); c++) { if (mapGrid[r][c] === 5) hasRock = true; if (hillG && hillG[idx(c, r)] > 0.06) hasHill = true; }
        const g = cv.getContext('2d');
        if (hasHill) {
            const HR = 2, n = CH / HR, sm = document.createElement('canvas'); sm.width = sm.height = n + 2; const sx = sm.getContext('2d'), im = sx.createImageData(n + 2, n + 2), d = im.data;
            const ss = t => t * t * (3 - 2 * t);
            const H = (wx, wy) => {   // smooth height at a world position (eased bilinear, so tile edges do not show)
                const fx = wx / TILE_SIZE - 0.5, fy = wy / TILE_SIZE - 0.5, i0 = Math.floor(fx), j0 = Math.floor(fy), ax = ss(fx - i0), ay = ss(fy - j0);
                const at = (i, j) => (i < 0 || j < 0 || i >= C || j >= R) ? 0 : hillG[idx(i, j)];
                const hv = at(i0, j0) * (1 - ax) * (1 - ay) + at(i0 + 1, j0) * ax * (1 - ay) + at(i0, j0 + 1) * (1 - ax) * ay + at(i0 + 1, j0 + 1) * ax * ay;
                return ss(Math.max(0, Math.min(1, (hv - 0.16) / 0.5)));      // flat tops, defined slopes: a hill, not a smudge
            };
            for (let by = -1; by <= n; by++) for (let bx = -1; bx <= n; bx++) {
                const wx = ox + bx * HR + 1, wy = oy + by * HR + 1, h = H(wx, wy);
                const gx = H(wx + 14, wy) - H(wx - 14, wy), gy = H(wx, wy + 14) - H(wx, wy - 14);
                const v = (gx + gy) * 0.7071;                                          // light comes from the north-west
                const o = ((by + 1) * (n + 2) + bx + 1) * 4; let a = 0, rr = 255, gg = 250, bb = 205;
                if (v > 0) { a = Math.min(0.4, v * 1.5); } else { rr = 12; gg = 22; bb = 6; a = Math.min(0.42, -v * 1.7); }
                if (h > 0.08) { const lift = 0.2 * Math.min(1, h) * (0.8 + 0.4 * vn21(wx * 0.02, wy * 0.02)); if (v >= 0 && lift > a) { a = lift; rr = 255; gg = 246; bb = 175; } else if (v >= 0) { a = Math.min(0.42, a + lift * 0.4); } }
                d[o] = rr; d[o + 1] = gg; d[o + 2] = bb; d[o + 3] = a * 255;
            }
            sx.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(sm, 0, 0, n + 2, n + 2, -HR, -HR, CH + 2 * HR, CH + 2 * HR);
        }
        if (!hasRock) return;
        const rk = ROCK[cur.rock] || ROCK.grey, n = CH / RES, M = 30, W = n + 2 * M;      // mask with a margin so shadows can look sideways
        const mask = new Float32Array(W * W), hgt = new Float32Array(W * W);
        const tile = (i, j) => (i < 0 || j < 0 || i >= C || j >= R) ? 0 : (mapGrid[j][i] === 5 ? 1 : 0);
        const tileH = (i, j) => (i < 0 || j < 0 || i >= C || j >= R || mapGrid[j][i] !== 5) ? 0 : Math.min(3, cliffH ? cliffH[idx(i, j)] : 1);
        for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
            const wx = ox + (x - M) * RES, wy = oy + (y - M) * RES;
            const wxw = wx + (vn21(wx * 0.045, wy * 0.045) - 0.5) * 20 + (vn21(wx * 0.13, wy * 0.13) - 0.5) * 9, wyw = wy + (vn21(wx * 0.045 + 33, wy * 0.045 + 33) - 0.5) * 20 + (vn21(wx * 0.13 + 7, wy * 0.13 + 7) - 0.5) * 9;
            const fx = wxw / TILE_SIZE - 0.5, fy = wyw / TILE_SIZE - 0.5, i0 = Math.floor(fx), j0 = Math.floor(fy), ax = fx - i0, ay = fy - j0;
            const sA = (1 - ax) * (1 - ay), sB = ax * (1 - ay), sC = (1 - ax) * ay, sD = ax * ay;
            mask[y * W + x] = tile(i0, j0) * sA + tile(i0 + 1, j0) * sB + tile(i0, j0 + 1) * sC + tile(i0 + 1, j0 + 1) * sD;
            hgt[y * W + x] = tileH(i0, j0) * sA + tileH(i0 + 1, j0) * sB + tileH(i0, j0 + 1) * sC + tileH(i0 + 1, j0 + 1) * sD;
        }
        const mk = (x, y) => mask[clamp(y + M, 0, W - 1) * W + clamp(x + M, 0, W - 1)];
        // a real height field: a broad dome tapering to the edge, carved with ridged noise into crags and gullies
        const Z = new Float32Array(W * W), rdg = (x, y) => 1 - Math.abs(2 * vn21(x, y) - 1), rdr = (x, y, f, c, sn, k) => rdg((x * c - y * sn) * f + k, (x * sn + y * c) * f + k * 0.7);
        for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
            const i = y * W + x; if (mask[i] < 0.3) continue;
            const wx = ox + (x - M) * RES, wy = oy + (y - M) * RES, base = sstep(0, 2.4, hgt[i]);
            Z[i] = base * (0.8 + 0.5 * rdr(wx, wy, 0.0075, 0.8, 0.6, 11) + 0.35 * rdr(wx, wy, 0.0075, 0.5, -0.87, 31) + 0.28 * rdr(wx, wy, 0.021, 0.92, -0.39, 5) + 0.16 * rdr(wx, wy, 0.047, 0.3, 0.95, 17) + 0.06 * rdr(wx, wy, 0.11, 0.7, -0.7, 3)) + 0.1 * mask[i];
        }
        // how far each pixel is above the open ground to its south: the height of the cliff face
        const ds = new Int16Array(W * W);
        for (let x = 0; x < W; x++) { let run = 999; for (let y = W - 1; y >= 0; y--) { run = mask[y * W + x] < 0.45 ? 0 : (run >= 999 ? 999 : run + 1); ds[y * W + x] = run; } }
        const im = new ImageData(n, n), d = im.data, FACE = 30, SG = 36;
        const LX = -0.55, LY = -0.62, LZ = 0.56, ZZ = (x, y) => Z[clamp(y + M, 0, W - 1) * W + clamp(x + M, 0, W - 1)];
        const SH = [[2, 1.25], [5, 1], [9, 0.75], [14, 0.5], [20, 0.28], [27, 0.12]];
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
            const wx = ox + x * RES, wy = oy + y * RES, m = mk(x, y), o = (y * n + x) * 4;
            if (m < 0.42) {                                                   // ground: a long soft shadow to the south-east, dark where it meets the rock
                let sh = 0; for (let q = 0; q < 6; q++) { const k = SH[q][0]; if (mk(x - ((k * 0.75) | 0), y - k) > 0.5) { sh = SH[q][1]; break; } }
                if (sh > 0) { d[o] = 8; d[o + 1] = 12; d[o + 2] = 6; d[o + 3] = 255 * 0.36 * Math.min(1.3, sh) * (1 - m / 0.42); }
                continue;
            }
            const alpha = sstep(0.42, 0.5, m), dsv = ds[(y + M) * W + x + M];
            const n1 = vn21(wx * 0.05, wy * 0.05), n2 = vn21(wx * 0.17, wy * 0.17), n3 = vn21(wx * 0.55, wy * 0.55);
            const gx = (ZZ(x + 2, y) - ZZ(x - 2, y)) * 0.25, gy = (ZZ(x, y + 2) - ZZ(x, y - 2)) * 0.25, z = ZZ(x, y);
            const nl = 1 / Math.sqrt(1 + (gx * SG) * (gx * SG) + (gy * SG) * (gy * SG)), dot = (-gx * SG * LX - gy * SG * LY + LZ) * nl, slope = Math.hypot(gx, gy) * SG;
            const strata = vn21(wx * 0.012, wy * 0.09 + n1 * 0.7);
            let t = clamp(0.1 + z * 0.3 + (n1 - 0.5) * 0.34 + (strata - 0.5) * 0.3 + (n2 - 0.5) * 0.16, 0, 1);
            let lit = clamp(0.8 + (dot - 0.52) * 1.3, 0.5, 1.3) * (0.74 + Math.min(1, z * 0.55) * 0.34);
            let face = 0;
            if (dsv <= FACE) {                                                // sheer south cliff
                face = 1; const dn = (FACE - dsv) / FACE;
                lit = 0.5 + 0.34 * dn + 0.12 * Math.sin(wy * 0.3 + n1 * 6) * (1 - dn * 0.5);
                lit *= 0.9 + 0.2 * vn21(wx * 0.35, wy * 0.02) + (strata - 0.5) * 0.25; t *= 0.78;
                if (dsv === FACE) lit *= 1.35;                                // the lip catches the light
            } else { if (slope > 1.1) t *= 0.86; }
            let r = rk.lo[0] + (rk.hi[0] - rk.lo[0]) * t, gc = rk.lo[1] + (rk.hi[1] - rk.lo[1]) * t, b = rk.lo[2] + (rk.hi[2] - rk.lo[2]) * t;
            if (!face && rk.snow > 0) { const sn = rk.snow * sstep(0.7, 1.35, z + (n2 - 0.5) * 0.4) * sstep(1.5, 0.5, slope) * sstep(0.3, 0.6, n1 + n2 * 0.5); if (sn > 0.01) { r += (238 - r) * sn; gc += (243 - gc) * sn; b += (250 - b) * sn; lit = lit * 0.55 + 0.45 + (dot - 0.5) * 0.35; } }
            if (cur.rock === 'mossy' && !face) { const mo = sstep(0.5, 0.8, n2 * 0.7 + n3 * 0.5) * sstep(1.0, 0.3, z) * 0.6; r += (70 - r) * mo; gc += (112 - gc) * mo; b += (52 - b) * mo; }
            lit *= 0.94 + 0.12 * n3;
            d[o] = clamp(r * lit, 0, 255); d[o + 1] = clamp(gc * lit, 0, 255); d[o + 2] = clamp(b * lit, 0, 255); d[o + 3] = 255 * alpha;
        }
        const rc = document.createElement('canvas'); rc.width = rc.height = n; rc.getContext('2d').putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(rc, 0, 0, CH, CH);
        // boulders and scree resting against the foot of the mountain
        for (let i = 0; i < 140; i++) {
            const x = Math.round(hash2(cx * 211 + i, cy, 61) * (n - 24)) + 12, y = Math.round(hash2(cx, cy * 197 + i, 62) * (n - 24)) + 12, hv = hash2(i, cx * 7 + cy, 63);
            if (mk(x, y) > 0.2 || !(mk(x, y - 9) > 0.55 || mk(x - 9, y) > 0.55 || mk(x + 9, y) > 0.55 || mk(x, y - 18) > 0.55 && hv > 0.5)) continue;
            const rr = 2.5 + hv * 6.5, px = x * RES, py = y * RES, lg = g.createRadialGradient(px - rr * 0.35, py - rr * 0.4, rr * 0.15, px, py, rr * 1.05);
            lg.addColorStop(0, `rgb(${Math.min(255, rk.hi[0] * 1.05) | 0},${Math.min(255, rk.hi[1] * 1.05) | 0},${Math.min(255, rk.hi[2] * 1.05) | 0})`); lg.addColorStop(1, `rgb(${rk.lo[0] * 1.15 | 0},${rk.lo[1] * 1.15 | 0},${rk.lo[2] * 1.15 | 0})`);
            g.fillStyle = 'rgba(8,10,6,0.32)'; g.beginPath(); g.ellipse(px + rr * 0.45, py + rr * 0.55, rr * 1.05, rr * 0.55, 0, 0, 6.3); g.fill();
            g.fillStyle = lg; g.strokeStyle = 'rgba(20,15,10,0.55)'; g.lineWidth = 0.9; g.beginPath(); g.ellipse(px, py, rr, rr * 0.82, hv * 3, 0, 6.3); g.fill(); g.stroke();
        }
        // cracks and loose stones
        for (let i = 0; i < 90; i++) {
            const x = hash2(cx * 313 + i, cy, 41) * CH, y = hash2(cx, cy * 271 + i, 42) * CH;
            if (mk(Math.round(x / RES), Math.round(y / RES)) < 0.7) continue;
            const hv = hash2(i, cx + cy, 43);
            if (hv < 0.55) { g.strokeStyle = 'rgba(20,15,10,0.35)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (hv - 0.27) * 30, y + 9 + hv * 10); g.lineTo(x + (hv - 0.2) * 22, y + 17 + hv * 12); g.stroke(); }
            else { g.fillStyle = `rgb(${rk.hi[0] * 0.8 | 0},${rk.hi[1] * 0.8 | 0},${rk.hi[2] * 0.8 | 0})`; g.strokeStyle = 'rgba(20,15,10,0.5)'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 3 + hv * 4, 2 + hv * 2.5, hv * 3, 0, 6.3); g.fill(); g.stroke(); }
        }
    }
    const _bake = bakeChunk21;
    bakeChunk21 = function (cx, cy) {
        const cv = _bake(cx, cy);
        try { overlay(cv, cx, cy); } catch (e) { console.warn('map29 overlay', e); }
        return cv;
    };
    window.MAP29.overlay = overlay;

// v34.0 — high ground, like AoE2: melee fighters on a hill hit 25% harder, those fighting uphill 20% softer
{
    window.MAP29.hillAt = (x, y) => { try { return hillG ? (hillG[idx(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE))] || 0) : 0; } catch (e) { return 0; } };
    const _ad = applyDamage;
    applyDamage = function (target, dmg, attacker) {
        if (attacker && target && attacker.x !== undefined && target.x !== undefined && hillG && !(attacker.entityType === 'building')) {
            const d = window.MAP29.hillAt(attacker.x, attacker.y) - window.MAP29.hillAt(target.x, target.y);
            if (d > 0.3) dmg *= 1.25; else if (d < -0.3) dmg *= 0.8;
        }
        return _ad(target, dmg, attacker);
    };
}

    console.log('v29 maps ok');
})();
