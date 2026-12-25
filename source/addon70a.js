// v78 — AoE III style ground: worn earth patches and paths of dirt breaking up the flat grass, bigger and softer than before
(function () {
    'use strict';
    try {
        if (typeof drawTerrainLayer !== 'function') return;
        const _d = drawTerrainLayer, CELL = 5;
        const H = (a, b, s) => { let x = (a * 374761393 + b * 668265263 + s * 2147483647) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967295; };
        const COL = ['150,118,66', '128,98,56', '166,134,78', '112,88,52'];
        drawTerrainLayer = function (r0, r1, c0, c1) {
            _d.apply(this, arguments);
            try {
                const S = TILE_SIZE, g0 = Math.floor(c0 / CELL) - 1, g1 = Math.floor(c1 / CELL) + 1, q0 = Math.floor(r0 / CELL) - 1, q1 = Math.floor(r1 / CELL) + 1;
                for (let gy = q0; gy <= q1; gy++) for (let gx = g0; gx <= g1; gx++) {
                    if (H(gx, gy, 1) > 0.55) continue;
                    const cx = (gx + H(gx, gy, 2)) * CELL, cy = (gy + H(gx, gy, 3)) * CELL, tc = Math.floor(cx), tr = Math.floor(cy);
                    if (tr < 1 || tc < 1 || tr >= MAP_ROWS - 1 || tc >= MAP_COLS - 1) continue;
                    if (!fogGrid[tr] || fogGrid[tr][tc] === 0) continue;
                    if (mapGrid[tr][tc] !== TERRAIN.GRASS) continue;
                    const rad = (0.9 + H(gx, gy, 4) * 1.6) * S, col = COL[Math.floor(H(gx, gy, 5) * COL.length)], ang = H(gx, gy, 6) * 3.14, al = 0.55 + H(gx, gy, 7) * 0.3;
                    window.__d78 = (window.__d78 || 0) + 1; ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.translate(cx * S, cy * S); ctx.rotate(ang); ctx.scale(1, 0.62);
                    const gr = ctx.createRadialGradient(0, 0, rad * 0.1, 0, 0, rad); gr.addColorStop(0, 'rgba(' + col + ',' + al + ')'); gr.addColorStop(0.7, 'rgba(' + col + ',' + al * 0.55 + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)');
                    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, rad, 0, 6.2832); ctx.fill();
                    // a few darker specks and pebbles inside the patch
                    for (let i = 0; i < 5; i++) { const a = H(gx, gy, 10 + i) * 6.28, d = H(gx, gy, 20 + i) * rad * 0.7; ctx.fillStyle = 'rgba(70,52,30,0.32)'; ctx.beginPath(); ctx.ellipse(Math.cos(a) * d, Math.sin(a) * d, 2.2 + H(gx, gy, 30 + i) * 2.6, 1.4, 0, 0, 6.28); ctx.fill(); }
                    ctx.restore();
                }
            } catch (e) { try { ctx.restore(); } catch (x) { } }
        };
    } catch (e) { console.warn('ground78', e); }
})();
