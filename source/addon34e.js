// v39: river fords are drawn as shallow water over a sandy bed again (not as dirt/land with grass growing over it)
(function () {
    let cacheFor = null, comps = [];
    const P = 34;
    function bake() {
        const F = window.FORD34, S = TILE_SIZE, C = MAP_COLS; comps = []; cacheFor = F;
        const seen = new Set(), has = (r, c) => r >= 0 && c >= 0 && r < MAP_ROWS && c < C && F.has(r * C + c);
        const isW = (r, c) => r >= 0 && c >= 0 && r < MAP_ROWS && c < C && mapGrid[r][c] === TERRAIN.WATER;
        for (const k of F) {
            if (seen.has(k)) continue;
            const tiles = [], q = [k]; seen.add(k);
            while (q.length) { const v = q.pop(), r = Math.floor(v / C), c = v % C; tiles.push([r, c]); for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const nr = r + dr, nc = c + dc, nk = nr * C + nc; if ((dr || dc) && has(nr, nc) && !seen.has(nk)) { seen.add(nk); q.push(nk); } } }
            let r0 = 1e9, r1 = -1, c0 = 1e9, c1 = -1; tiles.forEach(([r, c]) => { r0 = Math.min(r0, r); r1 = Math.max(r1, r); c0 = Math.min(c0, c); c1 = Math.max(c1, c); });
            const ox = c0 * S - P, oy = r0 * S - P, W = (c1 - c0 + 1) * S + 2 * P, H = (r1 - r0 + 1) * S + 2 * P;
            const L = document.createElement('canvas'); L.width = W; L.height = H; const lx = L.getContext('2d');
            const M = document.createElement('canvas'); M.width = W; M.height = H; const mx = M.getContext('2d');
            tiles.forEach(([r, c]) => {
                const x = c * S - ox, y = r * S - oy, h = hash2(c, r, 3);
                lx.fillStyle = h < 0.5 ? 'rgba(190,172,125,0.80)' : 'rgba(202,184,135,0.80)'; lx.fillRect(x, y, S, S);
                for (let i = 0; i < 6; i++) { const px = x + 3 + hash2(c, r, i + 20) * 34, py = y + 3 + hash2(c, r, i + 30) * 34; lx.fillStyle = i % 2 ? 'rgba(105,90,65,0.55)' : 'rgba(240,230,205,0.5)'; lx.beginPath(); lx.ellipse(px, py, 2.8, 1.9, h * 3, 0, 6.3); lx.fill(); }
            });
            lx.fillStyle = 'rgba(95,185,228,0.34)'; tiles.forEach(([r, c]) => lx.fillRect(c * S - ox, r * S - oy, S, S));
            // soft mask: the shallows fade out into the deeper water and the banks
            mx.filter = 'blur(12px)'; mx.fillStyle = '#fff';
            tiles.forEach(([r, c]) => { const x = c * S - ox, y = r * S - oy, i = 9, a = has(r, c - 1) ? -2 : i, b = has(r, c + 1) ? -2 : i, u = has(r - 1, c) ? -2 : i, d = has(r + 1, c) ? -2 : i; mx.fillRect(x + a, y + u, S - a - b, S - u - d); });
            mx.filter = 'none';
            // v48: the edge is wobbled with noise so a ford looks like a natural sandbar, not a tile-shaped rectangle
            try {
                const im = mx.getImageData(0, 0, W, H), dd = im.data, ss = (e0, e1, v) => { const t = Math.max(0, Math.min(1, (v - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
                for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
                    const o = (py * W + px) * 4 + 3, al = dd[o] / 255; if (al <= 0) continue;
                    const wx = px + ox, wy = py + oy, n = (vn21(wx * 0.035, wy * 0.035) - 0.5) * 0.5 + (vn21(wx * 0.11 + 9, wy * 0.11 + 4) - 0.5) * 0.22;
                    dd[o] = 255 * ss(0.3 + n, 0.72 + n, al);
                }
                mx.putImageData(im, 0, 0);
            } catch (e) { }
            lx.globalCompositeOperation = 'destination-in'; lx.drawImage(M, 0, 0);
            comps.push({ cv: L, x: ox, y: oy, r0, r1, c0, c1, tiles });
        }
    }
    // the ground painter sees the fords as water, so the river keeps its natural banks; the shallows are laid on top
    const _bc = bakeChunk21;
    bakeChunk21 = function (cx, cy) {
        const F = window.FORD34; if (!F || !F.size) return _bc(cx, cy);
        const C = MAP_COLS, sw = []; for (const k of F) { const r = Math.floor(k / C), c = k % C; if (mapGrid[r][c] === TERRAIN.DIRT) { mapGrid[r][c] = TERRAIN.WATER; sw.push(r * C + c); } }
        try { return _bc(cx, cy); } finally { sw.forEach(k => { mapGrid[Math.floor(k / C)][k % C] = TERRAIN.DIRT; }); }
    };
    const _dtl = drawTerrainLayer;
    drawTerrainLayer = function (r0, r1, c0, c1) {
        _dtl(r0, r1, c0, c1);
        const F = window.FORD34; if (!F || !F.size) return;
        if (cacheFor !== F) bake();
        const t = nowS(), S = TILE_SIZE;
        for (const f of comps) {
            if (f.r1 < r0 - 1 || f.r0 > r1 + 1 || f.c1 < c0 - 1 || f.c0 > c1 + 1) continue;
            ctx.drawImage(f.cv, f.x, f.y);
            // moving ripples
            ctx.strokeStyle = 'rgba(230,246,255,0.42)'; ctx.lineWidth = 1; ctx.lineCap = 'round';
            for (const [r, c] of f.tiles) { if (fogGrid[r][c] === 0) continue; const h = hash2(c, r, 3), x = c * S, y = r * S;
                for (let i = 0; i < 2; i++) { const ox = (t * 10 + h * 50 + i * 17) % 40, oy = 9 + i * 18 + h * 6; ctx.beginPath(); ctx.moveTo(x + ox, y + oy); ctx.lineTo(x + Math.min(S, ox + 8), y + oy); ctx.stroke(); } }
        }
    };
})();
