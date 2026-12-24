// v47c — new ground textures: seamless mottling, per-biome ground detail, smoother hills
(function () {
    'use strict';
    if (typeof bakeChunk21 !== 'function') return;
    const CELL = 150;
    const PAL = {
        euro: { light: [196, 224, 110, .15], dark: [28, 62, 22, .16], warm: [176, 150, 80, .11], dirt: [120, 92, 52, .13], blade: ['#2f5a1f', '#8cb84a', '#e2e48a'], flowers: ['#f9a8d4', '#fde68a', '#ffffff', '#c4b5fd', '#fb923c'] },
        alpine: { light: [186, 214, 120, .13], dark: [24, 54, 40, .18], warm: [150, 140, 100, .10], dirt: [110, 96, 78, .14], blade: ['#2a5233', '#7aa84e', '#c8dc90'], flowers: ['#ffffff', '#c4b5fd', '#fde68a', '#93c5fd'] },
        steppe: { light: [236, 222, 130, .17], dark: [96, 84, 34, .15], warm: [214, 176, 90, .13], dirt: [140, 100, 56, .14], blade: ['#8a7a30', '#cdbb6a', '#efe3a0'], flowers: ['#fde047', '#fdba74', '#ffffff', '#f9a8d4'] },
        snow: { light: [255, 255, 255, .26], dark: [120, 150, 190, .2], warm: [215, 225, 240, .16], dirt: [130, 138, 150, .14], blade: ['#8aa2b8', '#d9e6f0', '#ffffff'], flowers: ['#bfdbfe', '#ffffff'] },
        jungle: { light: [96, 170, 60, .15], dark: [6, 40, 20, .24], warm: [80, 60, 30, .15], dirt: [74, 50, 28, .18], blade: ['#10401a', '#3f8a30', '#8fd05a'], flowers: ['#f43f5e', '#fb923c', '#fde047', '#e879f9'] },
        med: { light: [206, 200, 120, .15], dark: [72, 84, 36, .15], warm: [222, 196, 130, .14], dirt: [140, 110, 70, .14], blade: ['#5c6b2a', '#a2a95a', '#dad5a0'], flowers: ['#fef08a', '#ffffff', '#fda4af', '#a78bfa'] },
        deccan: { light: [240, 200, 120, .15], dark: [110, 50, 20, .17], warm: [200, 120, 56, .14], dirt: [140, 70, 30, .16], blade: ['#8a6a24', '#c9a24a', '#ecd18a'], flowers: ['#fde047', '#fb923c', '#ffffff'] },
        oasis: { light: [255, 232, 170, .12], dark: [150, 105, 60, .12], warm: [235, 190, 120, .11], dirt: [140, 100, 56, .12], blade: ['#6b7a2a', '#a4b050', '#d8dc90'], flowers: ['#fde047', '#ffffff'] }
    };
    const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a === undefined ? c[3] : a})`;
    function palName() { try { const P = (window.MAPX33 && MAPX33.active) ? MAPX33.params() : (MAP29.TYPES[skirmishConfig.mapType] || {}); return PAL[P.pal] ? P.pal : 'euro'; } catch (e) { return 'euro'; } }
    const tileAt = (x, y) => { const c = Math.floor(x / TILE_SIZE), r = Math.floor(y / TILE_SIZE); return (r < 0 || c < 0 || r >= MAP_ROWS || c >= MAP_COLS) ? -1 : mapGrid[r][c]; };
    const rnd = (a, b, s) => hash2(a, b, s);

    function decorate(cv, cx, cy) {
        const g = cv.getContext('2d'), pn = palName(), P = PAL[pn], ox = cx * CH21, oy = cy * CH21, T = TERRAIN;
        const oasis = pn === 'oasis';
        // ---- 1. broad mottling (cells are global, so chunks join without seams)
        const c0 = Math.floor((ox - 120) / CELL), c1 = Math.floor((ox + CH21 + 120) / CELL), r0 = Math.floor((oy - 120) / CELL), r1 = Math.floor((oy + CH21 + 120) / CELL);
        for (let rj = r0; rj <= r1; rj++) for (let ci = c0; ci <= c1; ci++) {
            for (let k = 0; k < 3; k++) {
                const x = (ci + rnd(ci, rj, 301 + k)) * CELL, y = (rj + rnd(ci, rj, 311 + k)) * CELL, t0 = tileAt(x, y);
                if (t0 !== T.GRASS && !(t0 === T.SAND && oasis)) continue;
                const kind = rnd(ci, rj, 321 + k), R = 45 + rnd(ci, rj, 331 + k) * 85;
                const col = kind < 0.3 ? P.light : kind < 0.62 ? P.dark : kind < 0.82 ? P.warm : P.dirt;
                const gr = g.createRadialGradient(x - ox, y - oy, 0, x - ox, y - oy, R); gr.addColorStop(0, rgba(col, col[3] * 0.4)); gr.addColorStop(0.55, rgba(col, col[3] * 0.22)); gr.addColorStop(1, rgba(col, 0));
                g.fillStyle = gr; g.save(); g.translate(x - ox, y - oy); g.scale(1, 0.72 + rnd(ci, rj, 341 + k) * 0.5); g.translate(-(x - ox), -(y - oy)); g.fillRect(x - ox - R, y - oy - R * 1.6, R * 2, R * 3.2); g.restore();
            }
        }
        // ---- 2. ground detail on every land tile
        const n = CH21 / TILE_SIZE, tc0 = cx * n, tr0 = cy * n;
        g.lineCap = 'round';
        for (let j = tr0; j < tr0 + n; j++) for (let i = tc0; i < tc0 + n; i++) {
            if (i < 0 || j < 0 || i >= MAP_COLS || j >= MAP_ROWS) continue;
            const t = mapGrid[j][i]; if (t !== T.GRASS && t !== T.DIRT && t !== T.SAND) continue;
            const px = i * TILE_SIZE - ox, py = j * TILE_SIZE - oy, h = hash2(i, j, 401);
            if (t === T.GRASS) {
                // taller grass tufts: three blades fanning out
                if (h < 0.55) for (let m = 0, nn = 1 + (h < 0.2 ? 1 : 0); m < nn; m++) {
                    const bx = px + 4 + rnd(i, j, 410 + m) * 32, by = py + 10 + rnd(i, j, 420 + m) * 26, col = P.blade[Math.floor(rnd(i, j, 430 + m) * 3)];
                    g.strokeStyle = col; g.lineWidth = 1.1;
                    for (let b = -1; b <= 1; b++) { g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + b * 2, by - 4, bx + b * 3.6 + (rnd(i, j, 440 + b + m) - 0.5) * 2, by - 7 - rnd(i, j, 450 + b) * 3); g.stroke(); }
                }
                // clover / leaf litter dots
                if (h > 0.55 && h < 0.7) { const bx = px + 6 + rnd(i, j, 460) * 28, by = py + 8 + rnd(i, j, 461) * 28; for (let b = 0; b < 5; b++) { g.fillStyle = P.blade[b % 3]; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(bx + (rnd(i, j, 470 + b) - 0.5) * 9, by + (rnd(i, j, 480 + b) - 0.5) * 6, 1.8, 1.1, rnd(i, j, 490 + b) * 3, 0, 6.3); g.fill(); } g.globalAlpha = 1; }
                // flowers in little drifts
                if (h > 0.9) { const bx = px + 6 + rnd(i, j, 500) * 28, by = py + 8 + rnd(i, j, 501) * 28; for (let b = 0; b < 4; b++) { g.fillStyle = P.flowers[Math.floor(rnd(i, j, 510 + b) * P.flowers.length)]; g.beginPath(); g.arc(bx + (rnd(i, j, 520 + b) - 0.5) * 12, by + (rnd(i, j, 530 + b) - 0.5) * 8, 1.4 + rnd(i, j, 540 + b) * 0.8, 0, 6.3); g.fill(); } }
                if (pn === 'jungle' || pn === 'amazon') {
                    if (h > 0.72 && h < 0.82) { const bx = px + 8 + rnd(i, j, 550) * 24, by = py + 10 + rnd(i, j, 551) * 22; g.fillStyle = 'rgba(8,46,18,0.5)'; for (let l = 0; l < 5; l++) { const a = l * 1.256 + rnd(i, j, 552) * 2; g.beginPath(); g.ellipse(bx + Math.cos(a) * 4, by + Math.sin(a) * 2.6, 5, 1.6, a, 0, 6.3); g.fill(); } g.strokeStyle = 'rgba(120,200,80,0.45)'; g.lineWidth = 0.8; for (let l = 0; l < 5; l++) { const a = l * 1.256 + rnd(i, j, 552) * 2; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a) * 7, by + Math.sin(a) * 4.6); g.stroke(); } }   // fern
                    if (h > 0.97) { const bx = px + 10 + rnd(i, j, 560) * 20, by = py + 12 + rnd(i, j, 561) * 18; g.fillStyle = '#e8dcc0'; g.fillRect(bx - 0.6, by, 1.2, 2.6); g.fillStyle = '#c0392b'; g.beginPath(); g.ellipse(bx, by, 2.4, 1.5, 0, Math.PI, 0); g.fill(); }
                }
                if (pn === 'snow' && h > 0.62 && h < 0.8) { g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 1.6; const by = py + 8 + rnd(i, j, 570) * 26; g.beginPath(); g.moveTo(px + 2, by); g.quadraticCurveTo(px + 20, by - 5, px + 38, by + 1); g.stroke(); g.strokeStyle = 'rgba(120,150,190,0.28)'; g.lineWidth = 1; g.beginPath(); g.moveTo(px + 4, by + 2); g.quadraticCurveTo(px + 22, by - 3, px + 36, by + 3); g.stroke(); }
                if (pn === 'snow' && h > 0.9) { g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(px + 8 + rnd(i, j, 580) * 24, py + 8 + rnd(i, j, 581) * 24, 1.3, 1.3); }
                if (pn === 'deccan' && h > 0.35 && h < 0.5) { g.strokeStyle = 'rgba(90,40,14,0.34)'; g.lineWidth = 0.9; let x = px + 6 + rnd(i, j, 590) * 20, y = py + 8 + rnd(i, j, 591) * 20; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 4; q++) { x += (rnd(i, j, 600 + q) - 0.3) * 8; y += (rnd(i, j, 610 + q) - 0.5) * 6; g.lineTo(x, y); } g.stroke(); }   // cracked earth
                if ((pn === 'euro' || pn === 'med' || pn === 'steppe') && h > 0.7 && h < 0.78) { const bx = px + 6 + rnd(i, j, 620) * 28, by = py + 10 + rnd(i, j, 621) * 24; g.fillStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.ellipse(bx + 1, by + 1.4, 3.2, 1.6, 0, 0, 6.3); g.fill(); g.fillStyle = pn === 'steppe' ? '#b0a58a' : '#a39f94'; g.beginPath(); g.ellipse(bx, by, 2.6, 1.6, 0, 0, 6.3); g.fill(); }  // small stones
            } else if (t === T.DIRT) {
                if (h > 0.3) { g.fillStyle = 'rgba(40,26,12,0.22)'; for (let b = 0; b < 3; b++) g.fillRect(px + 4 + rnd(i, j, 630 + b) * 32, py + 6 + rnd(i, j, 640 + b) * 28, 2.4, 1.6); }
                if (h > 0.8) { g.strokeStyle = 'rgba(250,225,170,0.22)'; g.lineWidth = 1; const by = py + 10 + h * 18; g.beginPath(); g.moveTo(px + 3, by); g.quadraticCurveTo(px + 18, by - 3, px + 36, by + 1); g.stroke(); }  // wheel ruts
            } else if (t === T.SAND) {
                if (h < 0.5) { g.strokeStyle = oasis ? 'rgba(130,90,40,0.20)' : 'rgba(150,120,70,0.20)'; g.lineWidth = 1; const by = py + 8 + h * 50; g.beginPath(); g.moveTo(px + 2, by); g.quadraticCurveTo(px + 20, by - 3.5, px + 38, by + 0.5); g.stroke(); g.strokeStyle = 'rgba(255,248,220,0.28)'; g.beginPath(); g.moveTo(px + 4, by + 1.6); g.quadraticCurveTo(px + 22, by - 1.9, px + 36, by + 2); g.stroke(); }
                if (h > 0.93) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(px + 10 + h * 20, py + 14 + h * 12, 2, 1.2, 0.5, 0, 6.3); g.fill(); }   // shells / pebbles
            }
        }
        // ---- 3. wet edge: darker, glossier ground right at the waterline
        for (let j = tr0 - 2; j < tr0 + n + 2; j++) for (let i = tc0 - 2; i < tc0 + n + 2; i++) {   // v49: a two-tile ring, so the effect is not cut off at the chunk edge
            if (i < 1 || j < 1 || i >= MAP_COLS - 1 || j >= MAP_ROWS - 1 || mapGrid[j][i] !== T.WATER) continue;
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const t2 = mapGrid[j + dy][i + dx]; if (t2 === T.WATER || t2 === 5) continue; const x = (i + dx * 0.5 + 0.5) * TILE_SIZE - ox, y = (j + dy * 0.5 + 0.5) * TILE_SIZE - oy; const gr = g.createRadialGradient(x, y, 2, x, y, TILE_SIZE * 0.8); gr.addColorStop(0, 'rgba(20,40,40,0.12)'); gr.addColorStop(1, 'rgba(20,40,40,0)'); g.fillStyle = gr; g.fillRect(x - TILE_SIZE, y - TILE_SIZE, TILE_SIZE * 2, TILE_SIZE * 2); }
        }
        return cv;
    }
    const _bk = bakeChunk21;
    bakeChunk21 = function (cx, cy) { const cv = _bk(cx, cy); if (window.GROUND57 && window.GROUND57.on) return cv; try { return decorate(cv, cx, cy); } catch (e) { console.warn('tex47', e); return cv; } };
    window.TEX47 = { decorate, PAL };

    // ------------------------------------------------------------------ smoother hills: a few more blur passes after the map is made
    const _ig = initGame;
    initGame = function () {
        _ig();
        try {
            const A = window.MAP29 && MAP29.acc; if (!A) return;
            let h = A.hill(); if (!h) return; const C = MAP_COLS, R = MAP_ROWS;
            for (let pass = 0; pass < 3; pass++) {
                const o = new Float32Array(h.length);
                for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { let s = 0, w = 0; for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const cc = c + dc, rr = r + dr; if (cc < 0 || rr < 0 || cc >= C || rr >= R) continue; const k = (dc && dr) ? 1 : (dc || dr) ? 2 : 4; s += h[rr * C + cc] * k; w += k; } o[r * C + c] = s / w; }
                h = o;
            }
            A.setHill(h); tcache21.clear();
        } catch (e) { console.warn('hill47', e); }
    };
    console.log('v47c textures ok');
})();
