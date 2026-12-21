// ======================================================================
// v39.0 — hand-shaped maps for campaign missions (MAPX33)
//   A layout gives the coast / rivers / mountain walls / hills / start positions of one mission.
//   Coordinates are fractions of the map (0..1), so any map size works.
// ======================================================================
(function () {
    'use strict';
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const X = window.MAPX33 = { active: null, pending: null, layouts: {} };
    X.params = () => Object.assign({ label: 'Campaign map', pal: 'euro', rock: 'grey', rng: {}, hills: 0, ponds: 0, river: false, wood: 1, deer: 1 }, X.active.params || {});
    X.spawn = (ids, W, H) => ids.map((id, i) => { const s = (X.active.spawn || {})[id] || (X.active.spawn || {})['bot_' + i] || [.5, .5]; return { x: s[0] * W, y: s[1] * H }; });

    { const _sp = window.SPAWN29; window.SPAWN29 = function (ids, facs, W, H) { if (X.active) return X.spawn(ids, W, H); return _sp ? _sp.apply(this, arguments) : null; }; }

    // consume the layout chosen by the campaign engine for the next game (and clear it for ordinary skirmishes)
    const _ssb = startSkirmishBattle;
    startSkirmishBattle = function () { X.active = X.pending || null; X.pending = null; return _ssb.apply(this, arguments); };

    // ---------------------------------------------------------------- painting helpers
    X.paint = function (ctx) {
        window.FORD34 = new Set();
        const L = X.active, C = ctx.C, R = ctx.R, T = ctx.T, G = ctx.mapGrid;
        const TYPE = { water: T.WATER, cliff: 5, dirt: T.DIRT, sand: T.SAND, grass: T.GRASS };
        const nz = (c, r, s, o) => vn21(c * s + (o || 0), r * s + (o || 0) * 0.7);
        const keepD = (c, r) => { let m = 1e9; for (const k of ctx.keep) m = Math.min(m, Math.hypot(k[0] - c, k[1] - r) - (k[2] - 4)); return m; };
        const set = (c, r, ty, force) => {
            if (c < 0 || r < 0 || c >= C || r >= R) return;
            if ((ty === 'water' || ty === 'cliff') && !force && keepD(c, r) < 0) return;
            if (ty === 'grass' && G[r][c] === 5 && !force && false) return;
            G[r][c] = TYPE[ty];
        };
        const segD = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1; const t = clamp(((px - a[0]) * dx + (py - a[1]) * dy) / l2, 0, 1); return Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t); };
        const polyD = (c, r, pts) => { let m = 1e9; for (let i = 0; i < pts.length - 1; i++) m = Math.min(m, segD(c, r, pts[i], pts[i + 1])); return m; };
        const tp = pts => pts.map(p => [p[0] * C, p[1] * R]);
        const g = {
            C, R, nz, set,
            each(fn) { for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) fn(c, r, (c + 0.5) / C, (r + 0.5) / R); },
            band(pts, w, ty, o) { o = o || {}; const P = tp(pts), wob = o.wob === undefined ? 1.2 : o.wob; this.each((c, r) => { const d = polyD(c + .5, r + .5, P); if (d < Math.max(w * 0.34, w / 2 + (nz(c, r, 0.18, o.seed || 3) - 0.5) * 2 * wob)) set(c, r, ty, o.force); }); },
            blob(fx, fy, rx, ry, ty, o) { o = o || {}; const wob = o.wob === undefined ? 0.22 : o.wob; this.each((c, r) => { const dx = (c + .5 - fx * C) / (rx * (1 + (nz(c, r, 0.16, o.seed || 5) - 0.5) * 2 * wob)), dy = (r + .5 - fy * R) / (ry * (1 + (nz(c, r, 0.16, (o.seed || 5) + 9) - 0.5) * 2 * wob)); if (dx * dx + dy * dy < 1) set(c, r, ty, o.force); }); },
            where(fn, ty, o) { o = o || {}; this.each((c, r, fx, fy) => { if (fn(fx, fy, c, r)) set(c, r, ty, o.force); }); },
            edgeWalls(th, ty, gaps) {    // a wall of rock around the map, with gaps [[side,pos,width]] (fractions)
                this.each((c, r, fx, fy) => {
                    const d = { n: r, s: R - 1 - r, w: c, e: C - 1 - c }, t = th || {};
                    for (const s of ['n', 's', 'w', 'e']) {
                        const T0 = t[s]; if (!T0) continue; const al = (s === 'n' || s === 's') ? fx : fy;
                        let tt = T0 * Math.max(0.45, 0.62 + 1.0 * nz(c, r, 0.045, s.charCodeAt(0)) + 0.22 * Math.sin(al * 17 + s.charCodeAt(0)) + 0.1 * Math.sin(al * 41)) * 1.15;
                        for (const q of (gaps || [])) if (q[0] === s && Math.abs(al - q[1]) < q[2] / 2) tt = 0;
                        if (d[s] < tt) set(c, r, ty || 'cliff');
                    }
                });
            },
            shore(w, ty) {    // sand along water
                const tmp = []; this.each((c, r) => { if (G[r][c] === T.WATER || G[r][c] === 5) return; for (let dr = -w; dr <= w; dr++) for (let dc = -w; dc <= w; dc++) { const cc = c + dc, rr = r + dr; if (cc >= 0 && rr >= 0 && cc < C && rr < R && G[rr][cc] === T.WATER && Math.hypot(dc, dr) <= w + 0.3) { tmp.push([c, r]); return; } } });
                tmp.forEach(([c, r]) => { if (G[r][c] === T.GRASS) G[r][c] = TYPE[ty || 'sand']; });
            },
            hill(fx, fy, rad, ht) { const c0 = fx * C, r0 = fy * R, rr = rad * 1.6; for (let r = Math.floor(r0 - rr); r <= r0 + rr; r++) for (let c = Math.floor(c0 - rr); c <= c0 + rr; c++) { if (r < 0 || c < 0 || r >= R || c >= C) continue; const d = Math.hypot(c - c0, r - r0) / rad; if (d > 1.6) continue; const v = ht * Math.exp(-d * d * 1.6), i = ctx.idx(c, r); if (v > ctx.hillG[i]) ctx.hillG[i] = v; } },
            ford(fx, fy, w, h) { for (let r = Math.floor(fy * R - h / 2); r <= fy * R + h / 2; r++) for (let c = Math.floor(fx * C - w / 2); c <= fx * C + w / 2; c++) if (r >= 0 && c >= 0 && r < R && c < C && G[r][c] === T.WATER) { G[r][c] = T.DIRT; (window.FORD34 = window.FORD34 || new Set()).add(r * C + c); } }
        };
        L.paint(g);
        // never leave a hole in the border: the outermost ring is rock or water already, or open ground
    };

    // ---------------------------------------------------------------- extra clusters (forests, orchards…) placed once the base game has laid its resources
    function addClusters(L) {
        if (!L.forests) return;
        const free = (x, y, rad) => {
            if (x < 90 || y < 90 || x > MAP_WIDTH - 90 || y > MAP_HEIGHT - 90) return false;
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const c = Math.floor((x + dx * (rad + 14)) / TILE_SIZE), r = Math.floor((y + dy * (rad + 14)) / TILE_SIZE); if (r < 0 || c < 0 || r >= MAP_ROWS || c >= MAP_COLS || mapGrid[r][c] !== TERRAIN.GRASS) return false; }
            for (const o of resourcesList) if (Math.hypot(o.x - x, o.y - y) < (o.radius + rad) * (o.type === 'wood' ? 0.9 : 1.3)) return false;
            for (const b of buildings) if (Math.hypot(b.x - x, b.y - y) < b.size * 0.8 + rad + 20) return false;
            return true;
        };
        L.forests.forEach(([fx, fy, n, type, amount]) => {
            const cx = fx * MAP_WIDTH, cy = fy * MAP_HEIGHT, ty = type || 'wood', rad = 16; let k = 0;
            for (let t = 0; t < n * 30 && k < n; t++) {
                const a = Math.random() * 6.283, d = k ? 18 + Math.random() * 20 * Math.sqrt(k) : 0, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
                if (free(x, y, rad)) { resourcesList.push({ id: nextEntityId++, type: ty, x, y, amount: amount || 150, maxAmount: amount || 150, radius: ty === 'wood' ? rad : 15, variant: k % 2 }); k++; }
            }
        });
    }
    const _ig = initGame;
    initGame = function () {
        _ig();
        try { if (X.active) { addClusters(X.active); if (typeof navRebuild === 'function' && nav) navRebuild(); } } catch (e) { console.warn('mapx after', e); }
    };

    // ================================================================= the layouts
    const L = X.layouts;
    const coastNoise = (fy, s) => 0.018 * Math.sin(fy * 11 + s) + 0.012 * Math.sin(fy * 29 + s * 2);

    // ---- 1. Messina, 1302: the Strait lies to the east, the Peloritani mountains to the west and south
    L.cat_messina = {
        params: { label: 'Messina (1302)', pal: 'med', rock: 'lime', wood: 1.15, deer: 0.8 },
        spawn: { player: [.20, .72], bot_1: [.72, .26] },
        paint(g) {
            const coast = fy => 0.89 + coastNoise(fy, 1) + 0.07 * Math.exp(-Math.pow((fy - 0.07) / 0.06, 2)) - 0.05 * Math.exp(-Math.pow((fy - 0.5) / 0.1, 2));
            g.where((fx, fy) => fx > coast(fy), 'water');
            g.shore(1, 'sand');
            // the harbour of Messina: a hooked sickle of sand
            g.blob(.93, .30, 3, 5, 'water'); g.shore(1, 'sand');
            g.edgeWalls({ w: 5, s: 7, n: 3 }, 'cliff', [['w', .72, .12], ['s', .3, .16], ['s', .68, .12]]);
            g.band([[.0, .58], [.12, .52], [.3, .55], [.48, .6], [.68, .56], [.89, .62]], 2.2, 'water', { wob: .6 });
            g.ford(.34, .55, 4, 4); g.ford(.64, .575, 4, 4);
            g.hill(.07, .35, 9, .9); g.hill(.14, .93, 8, .8); g.hill(.46, .24, 8, .55); g.hill(.5, .82, 9, .6); g.hill(.75, .55, 7, .4);
            g.band([[.28, .70], [.5, .58], [.62, .42], [.7, .3]], 2.5, 'dirt', { wob: .6 });
        },
        forests: [[.38, .86, 18], [.58, .12, 16], [.45, .42, 12]]
    };

    // ---- 2. Philadelphia, 1304: a walled hill-city above a river valley, the Turkish camp below it
    L.cat_philadelphia = {
        params: { label: 'Philadelphia (1304)', pal: 'steppe', rock: 'dry', wood: 0.45, deer: 1.4 },
        spawn: { player: [.13, .80], bot_1: [.82, .27], bot_2: [.58, .44] },
        paint(g) {
            g.edgeWalls({ n: 7, e: 4, s: 3 }, 'cliff', [['n', .22, .14], ['n', .64, .1]]);
            g.band([[.40, .06], [.43, .25], [.50, .48], [.45, .7], [.5, .96]], 2.4, 'water', { wob: .7 });
            g.ford(.44, .36, 4, 4); g.ford(.49, .56, 4, 4); g.ford(.46, .78, 4, 4);
            g.blob(.84, .80, 5.5, 4, 'water'); g.shore(1, 'sand');
            g.blob(.32, .38, 3, 2.5, 'cliff'); g.blob(.22, .55, 2.5, 2, 'cliff'); g.blob(.66, .68, 3, 3, 'cliff'); g.blob(.9, .52, 2.5, 4, 'cliff');
            g.hill(.82, .27, 13, 1); g.hill(.74, .2, 7, .7); g.hill(.9, .36, 7, .7); g.hill(.3, .2, 10, .5); g.hill(.28, .7, 9, .45); g.hill(.62, .86, 9, .5);
            g.band([[.2, .76], [.4, .6], [.58, .44], [.74, .33]], 2.4, 'dirt', { wob: .5 });
            g.blob(.6, .44, 7, 5, 'dirt', { wob: .3 });
        },
        forests: [[.2, .45, 10], [.7, .6, 10], [.35, .9, 8]]
    };

    // ---- 3. The Iron Gates, August 1304: a long winding gorge in the Taurus; one narrow gate in the middle
    L.cat_irongates = {
        params: { label: 'The Iron Gate (1304)', pal: 'alpine', rock: 'dry', wood: 0.7, deer: 0.8 },
        spawn: { player: [.15, .83], bot_1: [.80, .28], bot_2: [.24, .15] },
        paint(g) {
            g.where(() => true, 'cliff');
            const A = [[.15, .83], [.26, .72], [.38, .62], [.47, .54]];       // southern gorge
            const B = [[.53, .47], [.64, .4], [.74, .34], [.8, .28]];         // northern gorge
            g.band(A, 11, 'grass', { wob: 1.8, force: true }); g.band(B, 11, 'grass', { wob: 1.8, force: true });
            g.band([[.47, .54], [.5, .505], [.53, .47]], 4.6, 'grass', { wob: .5, force: true });      // the Iron Gate itself
            g.band([[.8, .28], [.68, .2], [.5, .15], [.34, .14], [.24, .15]], 10, 'grass', { wob: 1.6, force: true });
            g.blob(.15, .83, 15, 11, 'grass', { wob: .15, force: true }); g.blob(.8, .26, 15, 11, 'grass', { wob: .15, force: true }); g.blob(.24, .15, 13, 9, 'grass', { wob: .15, force: true });
            g.blob(.33, .66, 6, 4, 'grass', { wob: .3, force: true }); g.blob(.68, .24, 5, 3, 'grass', { wob: .3, force: true });
            g.band([[.2, .78], [.4, .6], [.5, .505], [.62, .41], [.78, .29]], 2.2, 'dirt', { wob: .5 });
            g.hill(.4, .6, 6, .4); g.hill(.7, .36, 6, .4); g.hill(.45, .14, 6, .5);
        },
        forests: [[.32, .7, 14], [.6, .42, 10], [.7, .26, 12], [.4, .14, 12]]
    };

    // ---- 4. Adrianople, April 1305: the Tundzha and the Maritsa meet below the city
    L.cat_adrianople = {
        params: { label: 'Adrianople (1305)', pal: 'euro', rock: 'grey', wood: 1.0, deer: 1 },
        spawn: { player: [.27, .50], bot_1: [.72, .20] },
        paint(g) {
            g.edgeWalls({ n: 3, s: 3, e: 3 }, 'cliff', [['e', .5, .22], ['n', .3, .14], ['s', .55, .2]]);
            g.band([[.0, .8], [.16, .75], [.36, .7], [.5, .75], [.68, .68], [.86, .72], [1, .66]], 3, 'water', { wob: .8 });             // Maritsa
            g.band([[.52, .0], [.5, .16], [.56, .38], [.52, .56], [.48, .7], [.47, .74]], 2.5, 'water', { wob: .7 });                       // Tundzha
            g.ford(.2, .76, 4, 5); g.ford(.6, .72, 4, 5); g.ford(.8, .7, 4, 5); g.ford(.53, .26, 4, 4); g.ford(.54, .47, 4, 4);
            g.blob(.27, .50, 7, 6, 'dirt', { wob: .25 });                                   // the city's streets and fields
            g.band([[.27, .5], [.5, .47], [.7, .46], [.9, .5]], 2.2, 'dirt', { wob: .4 });
            g.hill(.27, .48, 6, .5); g.hill(.12, .3, 9, .4); g.hill(.78, .38, 10, .5); g.hill(.35, .9, 9, .5); g.hill(.72, .88, 8, .4);
        },
        forests: [[.12, .5, 12], [.4, .22, 14], [.64, .58, 12], [.84, .3, 12], [.2, .12, 10]]
    };

    // ---- 5. Gallipoli, 1305–07: a long peninsula between two seas
    L.cat_gallipoli = {
        params: { label: 'Gallipoli (1305–07)', pal: 'med', rock: 'lime', wood: 0.9, deer: 0.7 },
        spawn: { player: [.40, .58], bot_1: [.82, .16], bot_2: [.18, .86] },
        paint(g) {
            const spine = [[1.02, -0.02], [.72, .26], [.5, .5], [.3, .72], [.1, .93]];
            const half = t => 15 - 5 * t;       // wide at the mainland neck, narrower toward the tip
            g.where((fx, fy, c, r) => {
                let best = 1e9, bt = 0; for (let i = 0; i < spine.length - 1; i++) { const a = spine[i], b = spine[i + 1], ax = a[0] * g.C, ay = a[1] * g.R, bx = b[0] * g.C, by = b[1] * g.R, dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = clamp(((c - ax) * dx + (r - ay) * dy) / l2, 0, 1), d = Math.hypot(c - ax - dx * t, r - ay - dy * t); if (d < best) { best = d; bt = (i + t) / (spine.length - 1); } }
                return best > half(bt) + (g.nz(c, r, 0.12, 2) - 0.5) * 6 + 1.4 * Math.sin(c * .3 + r * .2);
            }, 'water');
            g.band([[.96, .44], [.99, .56], [.99, .9]], 4, 'grass', { wob: .5, force: true });      // the shore of Asia, across the strait
            g.shore(1, 'sand');
            g.blob(.62, .5, 4, 2.6, 'water'); g.shore(1, 'sand');                            // the harbour of Gallipoli on the strait side
            g.blob(.52, .36, 2.4, 3.6, 'cliff'); g.blob(.3, .56, 2.4, 3, 'cliff'); g.blob(.62, .33, 2, 2.4, 'cliff');
            g.hill(.5, .45, 10, .9); g.hill(.62, .3, 8, .7); g.hill(.28, .7, 8, .7); g.hill(.8, .1, 10, .5); g.hill(.14, .88, 6, .5);
        },
        forests: [[.58, .4, 14], [.44, .66, 12], [.72, .22, 12], [.24, .8, 10], [.35, .5, 10]]
    };

    // ---- 6. The Great Raid, 1306–07: Thrace and Macedonia — a long valley under the Rhodope
    L.cat_raid = {
        params: { label: 'Thrace & Macedonia (1306–07)', pal: 'euro', rock: 'grey', wood: 1.1, deer: 1.1 },
        spawn: { player: [.13, .80], bot_1: [.80, .80], bot_2: [.78, .24], bot_3: [.40, .16] },
        paint(g) {
            g.where((fx, fy) => fy > 0.945 + coastNoise(fx, 4) + 0.04 * Math.exp(-Math.pow((fx - 0.3) / 0.1, 2)), 'water'); g.shore(1, 'sand');
            g.edgeWalls({ n: 9, w: 3, e: 3 }, 'cliff', [['n', .22, .09], ['n', .6, .1]]);
            g.band([[.0, .42], [.2, .5], [.4, .44], [.58, .52], [.78, .5], [1, .56]], 3, 'water', { wob: .9 });
            g.band([[.34, .0], [.3, .2], [.4, .44]], 2.2, 'water', { wob: .7 });
            g.ford(.12, .47, 4, 5); g.ford(.3, .48, 4, 5); g.ford(.5, .49, 4, 5); g.ford(.7, .51, 4, 5); g.ford(.9, .53, 4, 5); g.ford(.33, .28, 4, 4);
            g.hill(.8, .8, 8, .8); g.hill(.78, .24, 8, .8); g.hill(.4, .16, 8, .8); g.hill(.55, .68, 10, .5); g.hill(.2, .3, 10, .5); g.hill(.64, .3, 8, .5); g.hill(.92, .5, 7, .5);
            g.band([[.15, .78], [.4, .62], [.6, .55], [.8, .75]], 2.2, 'dirt', { wob: .5 });
            g.band([[.6, .55], [.7, .38], [.78, .26]], 2.2, 'dirt', { wob: .5 });
        },
        forests: [[.3, .66, 14], [.6, .76, 14], [.5, .3, 14], [.92, .66, 12], [.18, .55, 10], [.7, .12, 12]]
    };

    // ---- 7. The Drowned Plain, 15 March 1311: the flat basin of Lake Copais, ringed by mountains
    L.cat_copais = {
        params: { label: 'The Copais plain (1311)', pal: 'med', rock: 'lime', wood: 0.6, deer: 0.7 },
        spawn: { player: [.15, .72], bot_1: [.84, .27] },
        paint(g) {
            g.edgeWalls({ n: 6, s: 6, w: 4, e: 4 }, 'cliff', [['w', .72, .16], ['e', .27, .16]]);
            g.band([[.0, .3], [.2, .32], [.36, .42], [.5, .5], [.62, .6], [.8, .7], [1, .74]], 3.2, 'water', { wob: 1 });    // the Cephissus
            g.ford(.3, .38, 4, 5); g.ford(.72, .66, 4, 5);
            g.band([[.4, .5], [.5, .5], [.6, .5]], 2.4, 'dirt', { wob: .2, force: true });           // the dike: a raised causeway
            [[.36, .64], [.62, .3], [.5, .82], [.5, .16], [.74, .5], [.26, .5]].forEach(p => { g.blob(p[0], p[1], 3.4, 2.6, 'water'); g.shore(1, 'dirt'); });
            g.hill(.15, .3, 8, .4); g.hill(.85, .72, 8, .4); g.hill(.5, .9, 8, .35);
        },
        forests: [[.3, .22, 8], [.7, .82, 8]]
    };
})();
