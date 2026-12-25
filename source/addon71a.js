// v78 — ground look options (preview): window.GV78 = 'A'|'B'|'C'|'D'  (none = off)
(function () {
    'use strict';
    try {
        if (typeof drawTerrainLayer !== 'function') return;
        const _d = drawTerrainLayer; if (window.GV78 === undefined) window.GV78 = 'C';
        const H = (a, b, s) => { let x = (a * 374761393 + b * 668265263 + s * 2147483647) | 0; x = (x ^ (x >>> 13)) * 1274126177 | 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967295; };
        const grass = (r, c) => r >= 1 && c >= 1 && r < MAP_ROWS - 1 && c < MAP_COLS - 1 && mapGrid[r][c] === TERRAIN.GRASS && fogGrid[r] && fogGrid[r][c] !== 0;
        const blob = (x, y, rx, ry, rgb, a, ang) => { ctx.save(); ctx.translate(x, y); ctx.rotate(ang || 0); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, 6.2832); ctx.fill(); ctx.restore(); };
        const tuft = (x, y, s, rgb, seed) => { ctx.strokeStyle = 'rgba(' + rgb + ',0.8)'; ctx.lineWidth = Math.max(1, s * 0.12); ctx.beginPath(); for (let i = -2; i <= 2; i++) { ctx.moveTo(x + i * s * 0.12, y); ctx.lineTo(x + i * s * 0.3 + (H(seed, i, 3) - 0.5) * s * 0.3, y - s * (0.6 + 0.4 * H(seed, i, 4))); } ctx.stroke(); };
        drawTerrainLayer = function (r0, r1, c0, c1) {
            _d.apply(this, arguments);
            const V = window.GV78; if (!V) return;
            try {
                const S = TILE_SIZE; ctx.save(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
                for (let r = Math.max(1, r0 - 1); r <= r1 + 1; r++) for (let c = Math.max(1, c0 - 1); c <= c1 + 1; c++) {
                    if (!grass(r, c)) continue;
                    const x = (c + H(r, c, 1)) * S, y = (r + H(r, c, 2)) * S;
                    if (V === 'A') { // meadow: tufts and flowers
                        if (H(r, c, 3) < 0.55) tuft(x, y, S * 0.5, H(r, c, 5) > 0.5 ? '58,102,36' : '120,150,62', r * 99 + c);
                        if (H(r, c, 6) < 0.07) { ctx.fillStyle = ['#fff3a0', '#ffffff', '#f4b6d2', '#ffd36b'][Math.floor(H(r, c, 7) * 4)]; ctx.beginPath(); ctx.arc(x, y - S * 0.2, S * 0.07, 0, 6.28); ctx.fill(); }
                    } else if (V === 'B') { // light and shade: big sun patches and shadowy hollows
                        if (H(r >> 2, c >> 2, 8) < 0.5) blob((c >> 2) * 4 * S + H(r >> 2, c >> 2, 9) * 3 * S, (r >> 2) * 4 * S + H(r >> 2, c >> 2, 10) * 3 * S, S * 3.2, S * 2, H(r >> 2, c >> 2, 11) < 0.5 ? '255,240,150' : '20,50,20', 0.08, H(r >> 2, c >> 2, 12) * 3);
                        if (H(r, c, 13) < 0.25) tuft(x, y, S * 0.42, '50,92,32', r * 77 + c);
                    } else if (V === 'C') { // rich mottled AoE III grass + pebbles
                        if (H(r, c, 14) < 0.22) blob(x, y, S * (1 + H(r, c, 15) * 1.6), S * (0.6 + H(r, c, 16)), ['150,170,60', '30,80,30', '190,180,80', '60,120,50'][Math.floor(H(r, c, 17) * 4)], 0.3, H(r, c, 18) * 3);
                        if (H(r, c, 19) < 0.3) tuft(x, y, S * 0.5, H(r, c, 20) > 0.5 ? '40,84,30' : '150,180,70', r * 31 + c);
                        if (H(r, c, 21) < 0.04) { ctx.fillStyle = 'rgba(140,138,128,.9)'; ctx.beginPath(); ctx.ellipse(x, y, S * 0.12, S * 0.07, 0, 0, 6.28); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x + 2, y + 2, S * 0.12, S * 0.05, 0, 0, 6.28); ctx.fill(); }
                    } else if (V === 'D') { // raised-looking mounds: light on one side, shadow on the other
                        if (H(r >> 1, c >> 1, 22) < 0.16) { const mx = ((c >> 1) * 2 + H(r, c, 23) * 2) * S, my = ((r >> 1) * 2 + H(r, c, 24) * 2) * S, R = S * (1.4 + H(r, c, 25) * 1.6); blob(mx + R * 0.35, my + R * 0.3, R * 1.15, R * 0.7, '10,30,10', 0.28, 0); blob(mx - R * 0.15, my - R * 0.18, R, R * 0.6, '255,246,170', 0.3, 0); }
                        if (H(r, c, 26) < 0.2) tuft(x, y, S * 0.45, '60,104,38', r * 13 + c);
                    }
                }
                ctx.restore();
            } catch (e) { try { ctx.restore(); } catch (x) { } }
        };
    } catch (e) { console.warn('ground78b', e); }
})();
