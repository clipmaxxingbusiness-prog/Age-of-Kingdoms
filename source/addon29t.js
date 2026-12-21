// =====================================================================
// v29.0 — trees and berry bushes
//   trees: oak, birch, pine, autumn maple, palm, acacia, jungle tree, banyan, snow pine, snow fir
//   berries: red raspberries, blueberries, strawberries
//   drawn once into small sprites, then stamped (fast)
// =====================================================================
(function () {
    'use strict';
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    const H = (a, b, c) => hash2(a, b, c || 0);
    const OUT = 'rgba(14,26,10,0.62)';

    // smooth blob (quadratic through edge midpoints)
    function blob(g, x, y, rx, ry, seed, n, j) {
        n = n || 9; j = j === undefined ? 0.16 : j; const pts = [];
        for (let i = 0; i < n; i++) { const a = i / n * 6.2832, k = 1 + (H(seed, i, 5) - 0.5) * 2 * j; pts.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); }
        g.beginPath(); const m0 = [(pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2]; g.moveTo(m0[0], m0[1]);
        for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
        g.closePath();
    }
    function leafClump(g, x, y, r, cols, seed, ry) {
        ry = ry || r * 0.9;
        const gr = g.createRadialGradient(x - r * 0.35, y - ry * 0.4, r * 0.1, x, y, r * 1.05); gr.addColorStop(0, cols[2]); gr.addColorStop(0.55, cols[1]); gr.addColorStop(1, cols[0]);
        g.fillStyle = gr; blob(g, x, y, r, ry, seed, 10, 0.13); g.fill(); g.strokeStyle = OUT; g.lineWidth = 1.4; g.stroke();
        // leaf flecks
        for (let i = 0; i < 9; i++) {
            const a = H(seed, i, 7) * 6.28, d = Math.sqrt(H(seed, i, 8)) * r * 0.8; g.fillStyle = i % 2 ? cols[2] : cols[0]; g.globalAlpha = 0.55;
            g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85 - r * 0.1, 2.6, 1.7, a, 0, 6.3); g.fill();
        }
        g.globalAlpha = 1;
    }
    function trunk(g, x0, y0, x1, y1, w0, w1, cols) {
        const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
        const gr = g.createLinearGradient(x0 - w0, 0, x0 + w0, 0); gr.addColorStop(0, cols[1]); gr.addColorStop(0.5, cols[0]); gr.addColorStop(1, cols[2]);
        g.fillStyle = gr; g.strokeStyle = OUT; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(x0 + nx * w0, y0 + ny * w0); g.quadraticCurveTo((x0 + x1) / 2 + nx * (w0 + w1) / 2 * 0.9, (y0 + y1) / 2 + ny * (w0 + w1) / 2, x1 + nx * w1, y1 + ny * w1);
        g.lineTo(x1 - nx * w1, y1 - ny * w1); g.quadraticCurveTo((x0 + x1) / 2 - nx * (w0 + w1) / 2 * 0.9, (y0 + y1) / 2 - ny * (w0 + w1) / 2, x0 - nx * w0, y0 - ny * w0); g.closePath(); g.fill(); g.stroke();
    }
    const BARK = ['#6b4a2b', '#8a643c', '#3d2916'];

    // all sprites are 128x176, the foot of the trunk sits at (64,160)
    const SW = 128, SH = 176, AX = 64, AY = 160;
    const PAINT = {
        oak(g, s) {
            trunk(g, AX, AY, AX + (H(s, 1) - 0.5) * 6, 108, 8, 5, BARK);
            trunk(g, AX, 120, AX - 20, 98, 3, 2, BARK); trunk(g, AX + 2, 118, AX + 21, 96, 3, 2, BARK);
            const cols = [['#173d17', '#2a6624', '#4b8f35'], ['#1f4a1d', '#347a2b', '#5ba03d'], ['#27561f', '#3e8a30', '#74b248']];
            [[-22, 92, 26], [22, 90, 27], [0, 70, 30], [-12, 56, 22], [14, 58, 23], [0, 90, 28]].forEach(([dx, y, r], i) => leafClump(g, AX + dx + (H(s, i, 2) - 0.5) * 5, y + (H(s, i, 3) - 0.5) * 5, r, cols[i % 3], s * 7 + i));
            g.fillStyle = 'rgba(190,230,110,0.35)'; blob(g, AX - 10, 50, 11, 6, s + 4, 7, 0.2); g.fill();
        },
        maple(g, s) {
            trunk(g, AX, AY, AX, 106, 7.5, 5, BARK); trunk(g, AX, 118, AX - 18, 96, 3, 2, BARK); trunk(g, AX + 1, 116, AX + 19, 95, 3, 2, BARK);
            const cols = [['#7c2a14', '#b64a1c', '#e0842c'], ['#8e3a12', '#cf6420', '#f0a43a'], ['#9a4a10', '#dc7a22', '#f6c04a']];
            [[-22, 92, 25], [22, 90, 26], [0, 72, 29], [-11, 56, 21], [13, 58, 22], [0, 90, 27]].forEach(([dx, y, r], i) => leafClump(g, AX + dx + (H(s, i, 2) - 0.5) * 5, y + (H(s, i, 3) - 0.5) * 5, r, cols[i % 3], s * 5 + i));
        },
        birch(g, s) {
            const lean = (H(s, 1) - 0.5) * 8; trunk(g, AX, AY, AX + lean, 70, 4.6, 2.6, ['#efece2', '#cfccc0', '#a9a699']);
            g.fillStyle = '#222'; for (let i = 0; i < 9; i++) { const y = AY - 8 - i * 9, x = AX + lean * (AY - y) / 90; g.fillRect(x - 4 + (i % 2) * 1.5, y, 3 + (H(s, i, 4)) * 3, 1.8); }
            const cols = [['#5f8a2c', '#8fb84a', '#c4de78'], ['#6b9a30', '#a2c85a', '#d6ec8c']];
            [[-14, 84, 15], [14, 80, 16], [0, 64, 18], [-8, 46, 14], [9, 48, 14], [0, 30, 11], [-18, 62, 12], [18, 60, 12]].forEach(([dx, y, r], i) => leafClump(g, AX + lean * 0.6 + dx, y + (H(s, i, 3) - 0.5) * 4, r, cols[i % 2], s * 3 + i, r * 1.1));
        },
        pine(g, s) { conifer(g, s, false, 4, 1.0); },
        snowpine(g, s) { conifer(g, s, true, 4, 1.0); },
        snowfir(g, s) { conifer(g, s, true, 5, 0.78); },
        palm(g, s) {
            const bend = (H(s, 1) - 0.5) * 30 + 8;
            g.strokeStyle = OUT; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(AX, AY); g.quadraticCurveTo(AX + bend * 0.2, 110, AX + bend, 44); g.stroke();
            g.strokeStyle = '#a07844'; g.lineWidth = 7.5; g.stroke(); g.strokeStyle = '#7d5a2e'; g.lineWidth = 1.6; g.setLineDash([2, 6]); g.stroke(); g.setLineDash([]);
            const tx = AX + bend, ty = 44;
            for (let i = 0; i < 9; i++) {
                const a = -Math.PI / 2 + (i - 4) * 0.62 + (H(s, i, 2) - 0.5) * 0.2, L = 46 + H(s, i, 3) * 12;
                const ex = tx + Math.cos(a) * L, ey = ty + Math.sin(a) * L * 0.7 + L * 0.35 * Math.abs(Math.cos(a)), cx = tx + Math.cos(a) * L * 0.55, cy = ty + Math.sin(a) * L * 0.9 - 8;
                g.fillStyle = i % 2 ? '#2f7a2a' : '#3e9234'; g.strokeStyle = OUT; g.lineWidth = 1.3;
                g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(cx - Math.sin(a) * 12, cy + Math.cos(a) * 12, ex, ey); g.quadraticCurveTo(cx + Math.sin(a) * 12, cy - Math.cos(a) * 12, tx, ty); g.fill(); g.stroke();
                g.strokeStyle = 'rgba(230,255,180,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(cx, cy, ex, ey); g.stroke();
            }
            g.fillStyle = '#6a4a22'; g.strokeStyle = OUT; g.lineWidth = 1; [[-5, 4], [4, 6], [0, 9]].forEach(([dx, dy]) => { g.beginPath(); g.arc(tx + dx, ty + dy, 4.4, 0, 6.3); g.fill(); g.stroke(); });
        },
        acacia(g, s) {
            const lean = (H(s, 1) - 0.5) * 10;
            trunk(g, AX, AY, AX + lean, 98, 6, 3.5, BARK); trunk(g, AX + lean, 100, AX - 24, 78, 2.6, 1.8, BARK); trunk(g, AX + lean, 100, AX + 26, 76, 2.6, 1.8, BARK);
            const cols = [['#56602a', '#7e8c3a', '#aab95a'], ['#62702e', '#93a443', '#bccc6c']];
            [[-30, 76, 26, 11], [0, 66, 34, 13], [30, 72, 26, 11], [-12, 58, 24, 9], [16, 56, 22, 9]].forEach(([dx, y, rx, ry], i) => leafClump(g, AX + lean * 0.5 + dx, y, rx, cols[i % 2], s * 11 + i, ry));
        },
        jungle(g, s) {
            trunk(g, AX, AY, AX + 2, 100, 8.5, 6, ['#5a4228', '#7a5a38', '#33231a']);
            const cols = [['#0f3a1a', '#1f6a2a', '#3a9a3a'], ['#15461e', '#2a7c2e', '#4eb046'], ['#0c3016', '#1a5a24', '#318a34']];
            [[-26, 88, 24], [26, 86, 25], [0, 74, 30], [-14, 54, 22], [14, 52, 23], [0, 34, 17], [-30, 62, 16], [30, 60, 16]].forEach(([dx, y, r], i) => leafClump(g, AX + dx, y + (H(s, i, 3) - 0.5) * 4, r, cols[i % 3], s * 13 + i));
            g.strokeStyle = 'rgba(40,110,40,0.85)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { const x = AX - 32 + i * 16 + H(s, i, 1) * 6, y0 = 90 + H(s, i, 2) * 8; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + 3, y0 + 14, x - 2, y0 + 22 + H(s, i, 4) * 10); g.stroke(); }
            g.fillStyle = '#e8452c'; g.strokeStyle = OUT; g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(AX - 24 + H(s, i, 5) * 48, 42 + H(s, i, 6) * 40, 3, 0, 6.3); g.fill(); g.stroke(); }
        },
        banyan(g, s) {
            trunk(g, AX, AY, AX, 96, 10, 7, ['#6a5238', '#8d7048', '#3e2d1e']);
            g.strokeStyle = '#6a5238'; g.lineWidth = 3; for (const dx of [-34, -20, 20, 36]) { g.beginPath(); g.moveTo(AX + dx, 84); g.lineTo(AX + dx * 1.05, AY - 2); g.stroke(); }
            const cols = [['#20482a', '#37733c', '#5fa352'], ['#27522e', '#41823f', '#6cb25a']];
            [[-34, 82, 24, 18], [34, 80, 25, 18], [0, 68, 36, 22], [-16, 48, 24, 16], [18, 50, 24, 16], [0, 34, 18, 12]].forEach(([dx, y, rx, ry], i) => leafClump(g, AX + dx, y, rx, cols[i % 2], s * 17 + i, ry));
        }
    };
    function conifer(g, s, snow, tiers, narrow) {
        trunk(g, AX, AY, AX, 126, 5.5, 4, BARK);
        const light = snow ? ['#26503a', '#3c7a58', '#7fb894'] : ['#143a24', '#235e36', '#3f8c4c'];
        for (let i = 0; i < tiers; i++) {
            const t = i / (tiers - 1), y = 128 - i * (84 / tiers) * 1.0, w = (36 - t * 22) * narrow + 6, h = 44 - i * 2;
            const gr = g.createLinearGradient(AX - w, 0, AX + w, 0); gr.addColorStop(0, light[0]); gr.addColorStop(0.55, light[1]); gr.addColorStop(1, light[2]);
            g.fillStyle = gr; g.strokeStyle = OUT; g.lineWidth = 1.5; g.beginPath(); g.moveTo(AX, y - h);
            g.quadraticCurveTo(AX + w * 0.25, y - h * 0.45, AX + w, y - 4 + (H(s, i, 2) - 0.5) * 3);
            g.quadraticCurveTo(AX + w * 0.55, y + 5, AX + w * 0.3, y - 1); g.quadraticCurveTo(AX + w * 0.1, y + 7, AX - w * 0.2, y - 1);
            g.quadraticCurveTo(AX - w * 0.6, y + 6, AX - w, y - 4 + (H(s, i, 3) - 0.5) * 3); g.quadraticCurveTo(AX - w * 0.25, y - h * 0.45, AX, y - h); g.closePath(); g.fill(); g.stroke();
            if (snow) {
                g.fillStyle = '#f4f8fb'; g.beginPath(); g.moveTo(AX, y - h); g.quadraticCurveTo(AX + w * 0.25, y - h * 0.45, AX + w * 0.8, y - h * 0.16); g.quadraticCurveTo(AX + w * 0.4, y - h * 0.34, AX + w * 0.15, y - h * 0.3);
                g.quadraticCurveTo(AX - w * 0.1, y - h * 0.18, AX - w * 0.45, y - h * 0.22); g.quadraticCurveTo(AX - w * 0.6, y - h * 0.3, AX - w * 0.8, y - h * 0.16); g.quadraticCurveTo(AX - w * 0.25, y - h * 0.45, AX, y - h); g.fill();
                g.fillStyle = 'rgba(150,185,215,0.5)'; g.beginPath(); g.ellipse(AX + w * 0.35, y - h * 0.2, w * 0.35, 2.6, -0.2, 0, 6.3); g.fill();
            } else { g.strokeStyle = 'rgba(160,215,140,0.3)'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(AX + 2 + k * 3, y - h * 0.55 + k * 4); g.lineTo(AX + w * (0.45 + k * 0.15), y - 5 - k); g.stroke(); } }
        }
    }
    const cache = {};
    function sprite(kind, v) {
        const k = kind + v; let c = cache[k]; if (c) return c;
        c = cache[k] = mkc(SW, SH); const g = c.getContext('2d'); g.lineJoin = 'round'; g.lineCap = 'round';
        (PAINT[kind] || PAINT.oak)(g, 11 + v * 7 + kind.length); return c;
    }

    // which trees grow where
    const MIX = {
        euro:   [['oak', 4], ['birch', 2], ['pine', 2.5], ['maple', 1.5]],
        alpine: [['pine', 5], ['snowfir', 1.3], ['birch', 1.5], ['oak', 1]],
        oasis:  [['palm', 7], ['acacia', 3]],
        steppe: [['acacia', 3], ['oak', 2], ['birch', 3]],
        snow:   [['snowpine', 5], ['snowfir', 3.5], ['birch', 1]],
        jungle: [['jungle', 5], ['palm', 3], ['banyan', 1.5]],
        deccan: [['banyan', 3], ['acacia', 3], ['palm', 3], ['oak', 1]]
    };
    // every map has exactly two kinds of tree and two kinds of berry; a whole clump is one kind (never mixed)
    const PAIRS = {
        euro:   { tree: [['oak', .62], ['maple', .38]],      berry: ['raspberry', 'blueberry'] },
        alpine: { tree: [['pine', .6], ['birch', .4]],       berry: ['blueberry', 'strawberry'] },
        oasis:  { tree: [['palm', .65], ['acacia', .35]],    berry: ['strawberry', 'raspberry'] },
        steppe: { tree: [['birch', .55], ['oak', .45]],      berry: ['strawberry', 'blueberry'] },
        snow:   { tree: [['snowpine', .58], ['snowfir', .42]], berry: ['blueberry', 'raspberry'] },
        jungle: { tree: [['jungle', .62], ['banyan', .38]],  berry: ['raspberry', 'strawberry'] },
        deccan: { tree: [['banyan', .55], ['acacia', .45]],  berry: ['strawberry', 'raspberry'] }
    };
    function pairFor() { const P = window.MAP29 && window.MAP29.TYPES[skirmishConfig.mapType]; return PAIRS[(P && P.pal) || 'euro'] || PAIRS.euro; }
    // group resources of one type into clumps (neighbours within LINK px, at most REACH px from the clump's first member)
    const LINK = 58, REACH = 240; let gridRL = null, gridN = -1, grids = {};
    function buildGrids() {
        gridRL = resourcesList; gridN = resourcesList.length; grids = { wood: new Map(), food: new Map() };
        for (const r of resourcesList) { const g = grids[r.type]; if (!g) continue; const k = Math.floor(r.x / LINK) + ',' + Math.floor(r.y / LINK); let a = g.get(k); if (!a) g.set(k, a = []); a.push(r); }
    }
    function clumpKind(res, key, choose) {
        if (res[key]) return res[key];
        if (gridRL !== resourcesList || Math.abs(gridN - resourcesList.length) > 40) buildGrids();
        const g = grids[res.type], seen = new Set([res]), q = [res], members = [res]; let adopt = null;
        for (let h = 0; h < q.length; h++) {
            const c = q[h]; if (c[key] && !adopt) adopt = c[key];
            const cx = Math.floor(c.x / LINK), cy = Math.floor(c.y / LINK);
            for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const a = g && g.get((cx + dx) + ',' + (cy + dy)); if (!a) continue;
                for (const o of a) if (!seen.has(o) && Math.hypot(o.x - c.x, o.y - c.y) < LINK && Math.hypot(o.x - res.x, o.y - res.y) < REACH) { seen.add(o); q.push(o); members.push(o); } }
        }
        const kind = adopt || choose(res.id);
        for (const m of members) if (!m[key]) m[key] = kind;
        return res[key];
    }
    function treeKind(res) {
        if (res.tree29) return res.tree29;
        const t = pairFor().tree;
        clumpKind(res, 'tree29', id => H(id, 17, 3) < t[0][1] ? t[0][0] : t[1][0]);
        res.treeV29 = Math.floor(H(res.id, 3, 4) * 3);
        return res.tree29;
    }

    // ------------------------------------------------------------------ berries
    const BERRY = {
        raspberry:  { leaf: ['#2d5a22', '#45822f', '#6aa845'], fruit: ['#c81e3c', '#f26a7e'], r: 3.1 },
        blueberry:  { leaf: ['#244c2c', '#3c7a3e', '#62a458'], fruit: ['#34459c', '#97a8e8'], r: 3.0 },
        strawberry: { leaf: ['#3b7a2c', '#5cae3e', '#8ed05a'], fruit: ['#dc1f2c', '#ff8a8a'], r: 3.3 }
    };
    const bushCache = {};
    function bush(kind, v) {
        const k = kind + v; if (bushCache[k]) return bushCache[k];
        const c = bushCache[k] = mkc(96, 80), g = c.getContext('2d'), B = BERRY[kind], s = 5 + v * 3; g.lineJoin = 'round'; g.lineCap = 'round';
        const cx = 48, cy = 46;
        if (kind === 'raspberry') {                       // arching canes with serrated leaves
            g.fillStyle = B.leaf[0]; g.strokeStyle = OUT; g.lineWidth = 1.3; blob(g, cx, cy + 8, 27, 16, s, 10, 0.1); g.fill(); g.stroke();     // leafy mound under the canes
            for (let i = 0; i < 7; i++) {
                const a = -2.5 + i * 0.62 + (H(s, i, 1) - 0.5) * 0.25, L = 26 + H(s, i, 2) * 8;
                const ex = cx + Math.cos(a) * L, ey = cy + Math.sin(a) * L * 0.7 + 6;
                g.strokeStyle = 'rgba(14,26,10,0.7)'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(cx, cy + 12); g.quadraticCurveTo(cx + Math.cos(a) * L * 0.5, cy + Math.sin(a) * L - 12, ex, ey); g.stroke();
                g.strokeStyle = '#7a4e34'; g.lineWidth = 1.8; g.stroke();
                for (let k = 1; k <= 4; k++) { const t = k / 4.5, lx = cx + (ex - cx) * t, ly = cy + 12 + (ey - cy - 12) * t - Math.sin(t * 3.1) * 12; g.fillStyle = k % 2 ? B.leaf[1] : B.leaf[2]; g.strokeStyle = OUT; g.lineWidth = 1; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + (H(s, i * 7 + k, 3) - 0.5) * 16, ly - 5 - H(s, k, i) * 3); g.lineTo(lx + 9, ly + 1); g.lineTo(lx + 3, ly + 4 + 2); g.closePath(); g.fill(); g.stroke(); }
            }
        } else if (kind === 'blueberry') {                // a round bush of small oval leaves
            const gr = g.createRadialGradient(cx - 8, cy - 10, 3, cx, cy, 30); gr.addColorStop(0, B.leaf[2]); gr.addColorStop(0.6, B.leaf[1]); gr.addColorStop(1, B.leaf[0]);
            g.fillStyle = gr; g.strokeStyle = OUT; g.lineWidth = 1.5; blob(g, cx, cy, 30, 22, s, 11, 0.1); g.fill(); g.stroke();
            for (let i = 0; i < 34; i++) { const a = H(s, i, 1) * 6.28, d = Math.sqrt(H(s, i, 2)) * 26; g.fillStyle = i % 3 ? B.leaf[1] : B.leaf[2]; g.strokeStyle = 'rgba(14,30,12,.5)'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, 4.4, 2.4, a + 0.8, 0, 6.3); g.fill(); g.stroke(); }
        } else {                                          // strawberry: low mound of three-part leaves, white flowers
            g.fillStyle = B.leaf[0]; g.strokeStyle = OUT; g.lineWidth = 1.3; blob(g, cx, cy + 4, 31, 19, s, 10, 0.1); g.fill(); g.stroke();
            for (let i = 0; i < 14; i++) {
                const a = H(s, i, 1) * 6.28, d = 4 + Math.sqrt(H(s, i, 2)) * 22, x = cx + Math.cos(a) * d, y = cy + 2 + Math.sin(a) * d * 0.6;
                g.strokeStyle = OUT; g.lineWidth = 1; for (let k = -1; k <= 1; k++) { g.fillStyle = (i + k) % 2 ? B.leaf[1] : B.leaf[2]; g.beginPath(); g.ellipse(x + k * 5, y - 2 - (k === 0 ? 3 : 0), 5, 3.3, k * 0.7, 0, 6.3); g.fill(); g.stroke(); }
            }
            for (let i = 0; i < 5; i++) { const x = cx - 22 + H(s, i, 7) * 44, y = cy - 8 + H(s, i, 8) * 18; g.fillStyle = '#fff'; g.strokeStyle = 'rgba(60,60,40,.5)'; g.lineWidth = 0.8; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * 1.256) * 2.2, y + Math.sin(k * 1.256) * 2.2, 1.8, 1.4, 0, 0, 6.3); g.fill(); } g.fillStyle = '#f2c230'; g.beginPath(); g.arc(x, y, 1.3, 0, 6.3); g.fill(); }
        }
        return c;
    }
    function berryKind(res) {
        if (res.berry29) return res.berry29;
        const t = pairFor().berry;
        return clumpKind(res, 'berry29', id => H(id, 19, 5) < 0.5 ? t[0] : t[1]);
    }

    // ------------------------------------------------------------------ drawing
    const _drn = drawResourceNode;
    drawResourceNode = function (res) {
        if (res.type === 'wood') {
            const kind = treeKind(res), sp = sprite(kind, res.treeV29 | 0);
            const ratio = Math.max(0.15, res.amount / (res.maxAmount || res.amount || 1)), k = (res.radius / 16) * (0.62 + 0.38 * ratio) * 0.52, t = nowS();
            const R = res.radius * (0.7 + 0.3 * ratio);
            ctx.save(); ctx.translate(res.x, res.y + R * 0.55);
            ctx.fillStyle = 'rgba(0,0,0,0.26)'; ctx.beginPath(); ctx.ellipse(5, 2, R * 1.15, R * 0.42, 0, 0, 6.3); ctx.fill();
            const sway = (kind === 'palm' ? 0.035 : 0.018) * Math.sin(t * 1.3 + res.id);
            ctx.rotate(sway); ctx.drawImage(sp, -AX * k, -AY * k, SW * k, SH * k);
            ctx.restore(); return;
        }
        if (res.type === 'food') {
            const kind = berryKind(res), B = BERRY[kind], sp = bush(kind, res.id % 3);
            const ratio = Math.max(0.12, res.amount / (res.maxAmount || res.amount || 1)), R = res.radius * (0.75 + 0.25 * ratio), s = R / 15 * 0.5 * 1.85;
            ctx.save(); ctx.translate(res.x, res.y);
            ctx.fillStyle = 'rgba(0,0,0,0.26)'; ctx.beginPath(); ctx.ellipse(3, R * 0.55, R * 1.15, R * 0.45, 0, 0, 6.3); ctx.fill();
            ctx.drawImage(sp, -48 * s, -46 * s, 96 * s, 80 * s);
            const n = Math.ceil(3 + 8 * ratio);
            for (let i = 0; i < n; i++) {
                const a = H(res.id, i, 8) * 6.28, d = Math.sqrt(H(res.id, i, 9)) * R * 1.0, x = Math.cos(a) * d, y = Math.sin(a) * d * 0.62 - R * 0.1;
                ctx.fillStyle = B.fruit[0]; ctx.strokeStyle = 'rgba(30,10,10,0.55)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(x, y, B.r * 0.78, 0, 6.3); ctx.fill(); ctx.stroke();
                ctx.fillStyle = B.fruit[1]; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.arc(x - 0.8, y - 0.9, B.r * 0.3, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1;
            }
            ctx.restore(); return;
        }
        _drn(res);
    };
    window.TREES29 = { sprite, bush, PAIRS, PAINT, BERRY, treeKind, berryKind };
    console.log('v29 trees ok');
})();
