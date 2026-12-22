// ======================================================================
// Beta 0.3.1 — nicer trade posts, trade roads and native villages (painted properly instead of flat shapes).
// ======================================================================
(function () {
    'use strict';
    const A = window.G50; if (!A) return;
    const OUT = '#1d150d';
    const hash = (a, b, c) => { let h = (a * 374761393 + b * 668265263 + (c || 0) * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    const poly = (pts, fill, stroke, lw) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke !== false) { ctx.strokeStyle = stroke || OUT; ctx.lineWidth = lw || 1.2; ctx.stroke(); } };
    const lg = (x0, y0, x1, y1, stops) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
    const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = v => Math.max(0, Math.min(255, v * f)) | 0; return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };
    function rect(x, y, w, h, fill, r) { ctx.beginPath(); if (r && ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.stroke(); }
    function shadow(x, y, rx, ry) { ctx.fillStyle = 'rgba(0,0,0,.26)'; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 7); ctx.fill(); }

    // ======================================================================== the trade post
    A.paintPost = function (b) {
        const fac = factions[b.owner] || factions.player, t = nowS(), col = fac.color || '#b03a2e';
        ctx.save(); ctx.translate(b.x, b.y + 6); ctx.globalAlpha = b.built ? 1 : 0.55; ctx.lineJoin = 'round'; ctx.scale(.92, .92);
        // trodden ground
        ctx.fillStyle = 'rgba(120,92,52,.42)'; ctx.beginPath(); ctx.ellipse(2, 12, 66, 26, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(150,118,70,.32)'; ctx.beginPath(); ctx.ellipse(6, 14, 48, 17, 0, 0, 7); ctx.fill();
        shadow(4, 14, 58, 14);
        // main house
        ctx.fillStyle = lg(0, -24, 0, 12, [[0, '#9a7446'], [1, '#6a4c2c']]); ctx.fillRect(-40, -26, 54, 38); ctx.strokeStyle = OUT; ctx.lineWidth = 1.3; ctx.strokeRect(-40, -26, 54, 38);
        ctx.strokeStyle = 'rgba(40,26,12,.45)'; ctx.lineWidth = 1; for (let x = -34; x < 14; x += 6) { ctx.beginPath(); ctx.moveTo(x, -26); ctx.lineTo(x, 12); ctx.stroke(); }
        ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-40, -8); ctx.lineTo(14, -8); ctx.stroke();   // beam
        // roof (shingles)
        const roof = [[-46, -22], [-34, -50], [8, -50], [20, -22]]; poly(roof, lg(0, -50, 0, -22, [[0, '#8a553a'], [1, '#5e3a26']]), OUT, 1.4);
        ctx.strokeStyle = 'rgba(30,16,8,.5)'; ctx.lineWidth = 1; for (let y = -45; y < -24; y += 5) { const k = (y + 50) / 28, xl = -34 - 12 * k, xr = 8 + 12 * k; ctx.beginPath(); ctx.moveTo(xl, y); ctx.lineTo(xr, y); ctx.stroke(); for (let x = xl + 4 + ((y / 5) & 1) * 4; x < xr; x += 8) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 5); ctx.stroke(); } }
        ctx.strokeStyle = shade('#8a553a', 1.4); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-34, -50); ctx.lineTo(8, -50); ctx.stroke();
        // door and window
        ctx.fillStyle = '#2a1a0e'; ctx.beginPath(); ctx.moveTo(-32, 12); ctx.lineTo(-32, -6); ctx.quadraticCurveTo(-24, -16, -16, -6); ctx.lineTo(-16, 12); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.fillStyle = '#e8c35a'; ctx.beginPath(); ctx.arc(-19, 3, 1.1, 0, 7); ctx.fill();
        ctx.fillStyle = '#d8b25a'; ctx.fillRect(-8, -14, 14, 11); ctx.strokeRect(-8, -14, 14, 11); ctx.strokeStyle = 'rgba(40,26,12,.8)'; ctx.beginPath(); ctx.moveTo(-1, -14); ctx.lineTo(-1, -3); ctx.moveTo(-8, -8.5); ctx.lineTo(6, -8.5); ctx.stroke();
        rect(-11, -15, 4, 13, '#6a4a2a'); rect(5, -15, 4, 13, '#6a4a2a');
        // counter with a striped awning on the right
        ctx.fillStyle = '#4a3220'; ctx.fillRect(15, -18, 2.6, 30); ctx.fillRect(54, -18, 2.6, 30);
        const n = 7, w = 44 / n; for (let k = 0; k < n; k++) { const x0 = 14 + k * w; ctx.fillStyle = k % 2 ? '#f1ead6' : col; ctx.beginPath(); ctx.moveTo(x0, -24); ctx.lineTo(x0 + w, -24); ctx.lineTo(x0 + w, -10 + (k % 2 ? 1.5 : 0)); ctx.quadraticCurveTo(x0 + w / 2, -6, x0, -10 + (k % 2 ? 0 : 1.5)); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = .9; ctx.stroke(); }
        ctx.fillStyle = lg(0, 0, 0, 12, [[0, '#8a6a3c'], [1, '#5e4426']]); ctx.fillRect(16, -2, 40, 14); ctx.strokeStyle = OUT; ctx.strokeRect(16, -2, 40, 14);
        // goods on the counter: cloth bolts, a scale, a pile of coins
        [['#c0392b', 20], ['#2e6a9a', 26], ['#e0b43a', 32]].forEach(([c, x]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, -4, 3.2, 3.8, 0, 0, 7); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = .9; ctx.stroke(); });
        ctx.strokeStyle = '#2a1d10'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(44, -3); ctx.lineTo(44, -12); ctx.moveTo(39, -11); ctx.lineTo(49, -11); ctx.stroke(); ctx.fillStyle = '#d8b04a'; ctx.beginPath(); ctx.ellipse(39, -8, 2.6, 1.2, 0, 0, 7); ctx.ellipse(49, -8, 2.6, 1.2, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#f2cf5c'; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.ellipse(52 - (k % 2) * 3, -2 - k * 1.2, 2.2, 1, 0, 0, 7); ctx.fill(); }
        // crates, barrels, sacks
        rect(-58, -2, 16, 14, '#8a6a3c'); ctx.strokeStyle = 'rgba(40,26,12,.6)'; ctx.beginPath(); ctx.moveTo(-58, 5); ctx.lineTo(-42, 5); ctx.moveTo(-50, -2); ctx.lineTo(-50, 12); ctx.stroke();
        rect(-54, -14, 12, 12, '#9a7a48');
        ctx.fillStyle = lg(-72, 0, -60, 0, [[0, '#7a5a34'], [.5, '#a07a46'], [1, '#6a4a28']]); ctx.beginPath(); ctx.ellipse(-66, 4, 7, 10, 0, 0, 7); ctx.fill(); ctx.strokeStyle = OUT; ctx.stroke(); ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-72, -1); ctx.lineTo(-60, -1); ctx.moveTo(-72, 9); ctx.lineTo(-60, 9); ctx.stroke();
        ctx.fillStyle = '#c9b48a'; ctx.beginPath(); ctx.ellipse(62, 12, 8, 6, .2, 0, 7); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1; ctx.stroke(); ctx.beginPath(); ctx.ellipse(70, 14, 6, 5, -.2, 0, 7); ctx.fill(); ctx.stroke();
        // hitching rail
        ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-30, 24); ctx.lineTo(-4, 24); ctx.moveTo(-28, 17); ctx.lineTo(-28, 28); ctx.moveTo(-6, 17); ctx.lineTo(-6, 28); ctx.stroke();
        // hanging sign
        ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(14, -34); ctx.lineTo(30, -34); ctx.stroke(); ctx.strokeStyle = '#2a1d10'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(22, -34); ctx.lineTo(22, -30); ctx.stroke();
        ctx.fillStyle = '#e9d9a8'; ctx.beginPath(); ctx.arc(22, -24, 7.5, 0, 7); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.1; ctx.stroke(); ctx.fillStyle = '#c9972a'; ctx.beginPath(); ctx.arc(22, -24, 4.6, 0, 7); ctx.fill(); ctx.stroke();
        // flag
        ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(-14, -50); ctx.lineTo(-14, -78); ctx.stroke(); const wv = Math.sin(t * 3 + b.id) * 2;
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-14, -78); ctx.quadraticCurveTo(-4, -80 + wv, 8, -76 + wv); ctx.lineTo(8, -64 + wv * .5); ctx.quadraticCurveTo(-4, -67, -14, -64); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(-4, -71, 2.6, 0, 7); ctx.fill();
        ctx.restore();
    };

    // ======================================================================== the road
    function smooth(pts, n) { let P = pts.map(p => [p[0], p[1]]); for (let it = 0; it < n; it++) { const Q = P.map(p => p.slice()); for (let i = 1; i < P.length - 1; i++) { Q[i][0] = (P[i - 1][0] + 2 * P[i][0] + P[i + 1][0]) / 4; Q[i][1] = (P[i - 1][1] + 2 * P[i][1] + P[i + 1][1]) / 4; } P = Q; } return P; }
    function offsetLine(P, d) { const out = []; for (let i = 0; i < P.length; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; out.push([P[i][0] - dy / L * d, P[i][1] + dx / L * d]); } return out; }
    const stroke = (P, w, c) => { ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) { const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; ctx.quadraticCurveTo(P[i][0], P[i][1], mx, my); } ctx.lineTo(P[P.length - 1][0], P[P.length - 1][1]); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); };
    A.paintRoad = function (runs, vis) {
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const list = runs.filter(r => r.pts.length > 1 && vis(r)); if (!list.length) { ctx.restore(); return; }
        for (const r of list) { if (!r.sm) { r.sm = smooth(r.pts, 4); r.ruts = [offsetLine(r.sm, -4.2), offsetLine(r.sm, 4.2)]; r.deco = []; const P = r.sm; for (let i = 0; i < P.length; i++) { const k = hash(Math.round(P[i][0]), Math.round(P[i][1]), 7); if (k < .6) { const side = k < .3 ? -1 : 1, off = side * (10 + hash(i, 3, 9) * 5); const q = offsetLine([P[Math.max(0, i - 1)], P[i], P[Math.min(P.length - 1, i + 1)]], off)[1]; r.deco.push([q[0], q[1], k < .18 || (k > .3 && k < .48) ? 0 : 1, hash(i, 5, 1)]); } } } }
        // soft verge, packed dirt, lighter middle
        for (const r of list) stroke(r.sm, 27, 'rgba(78,92,38,.22)');
        for (const r of list) stroke(r.sm, 20, 'rgba(92,68,38,.50)');
        for (const r of list) stroke(r.sm, 15.5, 'rgba(186,152,100,.92)');
        for (const r of list) stroke(r.sm, 8.5, 'rgba(206,176,124,.55)');
        for (const r of list) { stroke(r.ruts[0], 1.7, 'rgba(98,70,40,.5)'); stroke(r.ruts[1], 1.7, 'rgba(98,70,40,.5)'); }
        // grass tufts along the edges, a few pebbles in the track
        for (const r of list) for (const d of r.deco) {
            if (d[2] === 1) { ctx.strokeStyle = 'rgba(52,86,30,.9)'; ctx.lineWidth = 1.3; ctx.beginPath(); for (let k = -1; k <= 1; k++) { ctx.moveTo(d[0] + k * 1.6, d[1] + 2); ctx.lineTo(d[0] + k * 2.6, d[1] - 3.2 - d[3] * 2); } ctx.stroke(); }
            else { ctx.fillStyle = d[3] < .5 ? 'rgba(120,108,92,.85)' : 'rgba(176,160,130,.85)'; ctx.beginPath(); ctx.ellipse(d[0] * 1 + (d[3] - .5) * 7, d[1], 1.8 + d[3], 1.2 + d[3] * .6, d[3] * 3, 0, 7); ctx.fill(); }
        }
        ctx.restore();
    };

    // ======================================================================== native villages
    const DIRT = ['#a58a5c', '#9a7f52', '#b09468'];
    function door(x, y, w, h) { ctx.fillStyle = '#21160d'; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x - w / 2, y - h * .6); ctx.quadraticCurveTo(x, y - h * 1.15, x + w / 2, y - h * .6); ctx.lineTo(x + w / 2, y); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1; ctx.stroke(); }
    const HUTS = {
        round(x, y, s, wall, roof, id) { shadow(x + 3 * s, y + 4 * s, 16 * s, 5 * s); ctx.fillStyle = lg(x - 11 * s, 0, x + 11 * s, 0, [[0, shade(wall, 1.12)], [1, shade(wall, .78)]]); ctx.beginPath(); ctx.rect(x - 11 * s, y - 11 * s, 22 * s, 15 * s); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.stroke(); poly([[x - 15 * s, y - 9 * s], [x, y - 31 * s], [x + 15 * s, y - 9 * s]], lg(x - 15 * s, 0, x + 15 * s, 0, [[0, shade(roof, 1.15)], [1, shade(roof, .7)]]), OUT, 1.3); ctx.strokeStyle = 'rgba(40,26,10,.4)'; ctx.lineWidth = .9; for (let k = 1; k < 5; k++) { const yy = y - 9 * s - k * 4.2 * s, w = 15 * s * (1 - k / 5.2); ctx.beginPath(); ctx.moveTo(x - w, yy); ctx.lineTo(x + w, yy); ctx.stroke(); } door(x - 1 * s, y + 4 * s, 7 * s, 10 * s); },
        tipi(x, y, s, wall, roof, id) { shadow(x + 4 * s, y + 4 * s, 15 * s, 5 * s); poly([[x - 14 * s, y + 4 * s], [x - 1 * s, y - 36 * s], [x + 14 * s, y + 4 * s]], lg(x - 14 * s, 0, x + 14 * s, 0, [[0, '#e9dcc0'], [1, '#bfae8a']]), OUT, 1.3); ctx.strokeStyle = 'rgba(70,50,30,.45)'; ctx.lineWidth = .9; for (const k of [-.5, 0, .5]) { ctx.beginPath(); ctx.moveTo(x - 1 * s, y - 36 * s); ctx.lineTo(x + k * 24 * s, y + 4 * s); ctx.stroke(); } ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(x - 9 * s, y - 6 * s); ctx.lineTo(x + 9 * s, y - 6 * s); ctx.lineTo(x + 11 * s, y - 1 * s); ctx.lineTo(x - 11 * s, y - 1 * s); ctx.closePath(); ctx.globalAlpha = .75; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 4 * s, y - 33 * s); ctx.lineTo(x - 9 * s, y - 44 * s); ctx.moveTo(x + 2 * s, y - 33 * s); ctx.lineTo(x + 7 * s, y - 43 * s); ctx.stroke(); ctx.fillStyle = '#21160d'; ctx.beginPath(); ctx.moveTo(x - 4 * s, y + 4 * s); ctx.lineTo(x - 1 * s, y - 12 * s); ctx.lineTo(x + 5 * s, y + 4 * s); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT; ctx.stroke(); },
        longhouse(x, y, s, wall, roof, id) { shadow(x + 4 * s, y + 4 * s, 28 * s, 6 * s); ctx.fillStyle = lg(0, y - 12 * s, 0, y + 4 * s, [[0, shade(wall, 1.1)], [1, shade(wall, .75)]]); ctx.fillRect(x - 24 * s, y - 12 * s, 48 * s, 16 * s); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.strokeRect(x - 24 * s, y - 12 * s, 48 * s, 16 * s); ctx.beginPath(); ctx.moveTo(x - 28 * s, y - 10 * s); ctx.quadraticCurveTo(x, y - 40 * s, x + 28 * s, y - 10 * s); ctx.closePath(); ctx.fillStyle = lg(0, y - 32 * s, 0, y - 10 * s, [[0, shade(roof, 1.2)], [1, shade(roof, .72)]]); ctx.fill(); ctx.strokeStyle = OUT; ctx.stroke(); ctx.strokeStyle = 'rgba(40,26,10,.4)'; ctx.lineWidth = .9; for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(x + k * 7 * s, y - 10 * s); ctx.lineTo(x + k * 5 * s, y - 28 * s + Math.abs(k) * 2 * s); ctx.stroke(); } door(x - 4 * s, y + 4 * s, 8 * s, 11 * s); },
        turf(x, y, s, wall, roof, id) { shadow(x + 3 * s, y + 4 * s, 22 * s, 6 * s); ctx.beginPath(); ctx.moveTo(x - 20 * s, y + 3 * s); ctx.quadraticCurveTo(x - 18 * s, y - 24 * s, x, y - 25 * s); ctx.quadraticCurveTo(x + 18 * s, y - 24 * s, x + 20 * s, y + 3 * s); ctx.closePath(); ctx.fillStyle = lg(0, y - 25 * s, 0, y + 3 * s, [[0, '#7da245'], [1, '#4f7a2e']]); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.3; ctx.stroke(); ctx.strokeStyle = 'rgba(40,70,20,.5)'; ctx.lineWidth = 1; for (let k = 0; k < 9; k++) { const xx = x + (hash(id, k, 1) - .5) * 28 * s, yy = y - 4 * s - hash(id, k, 2) * 18 * s; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 1.5, yy - 3); ctx.stroke(); } ctx.fillStyle = '#6a5a48'; ctx.fillRect(x - 8 * s, y - 8 * s, 16 * s, 11 * s); ctx.strokeStyle = OUT; ctx.strokeRect(x - 8 * s, y - 8 * s, 16 * s, 11 * s); door(x, y + 3 * s, 8 * s, 9 * s); },
        yurt(x, y, s, wall, roof, id) { shadow(x + 3 * s, y + 4 * s, 19 * s, 5 * s); ctx.fillStyle = lg(x - 15 * s, 0, x + 15 * s, 0, [[0, '#f4ecd6'], [1, '#c9bea0']]); ctx.fillRect(x - 15 * s, y - 12 * s, 30 * s, 16 * s); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.strokeRect(x - 15 * s, y - 12 * s, 30 * s, 16 * s); poly([[x - 17 * s, y - 11 * s], [x - 4 * s, y - 27 * s], [x + 4 * s, y - 27 * s], [x + 17 * s, y - 11 * s]], lg(x - 17 * s, 0, x + 17 * s, 0, [[0, '#efe6cf'], [1, '#b8ab8c']]), OUT, 1.2); ctx.strokeStyle = '#a5322a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 15 * s, y - 6 * s); ctx.lineTo(x + 15 * s, y - 6 * s); ctx.stroke(); ctx.fillStyle = '#7a2a20'; ctx.fillRect(x - 4 * s, y - 10 * s, 8 * s, 14 * s); ctx.strokeStyle = OUT; ctx.strokeRect(x - 4 * s, y - 10 * s, 8 * s, 14 * s); ctx.fillStyle = '#3a2a1c'; ctx.fillRect(x - 3 * s, y - 29 * s, 6 * s, 3 * s); },
        maloca(x, y, s, wall, roof, id) { shadow(x + 4 * s, y + 4 * s, 28 * s, 6 * s); ctx.beginPath(); ctx.moveTo(x - 26 * s, y + 3 * s); ctx.quadraticCurveTo(x - 26 * s, y - 34 * s, x, y - 36 * s); ctx.quadraticCurveTo(x + 26 * s, y - 34 * s, x + 26 * s, y + 3 * s); ctx.closePath(); ctx.fillStyle = lg(0, y - 36 * s, 0, y + 3 * s, [[0, '#b99a52'], [1, '#7a6030']]); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1.3; ctx.stroke(); ctx.strokeStyle = 'rgba(50,34,12,.42)'; ctx.lineWidth = 1; for (let k = -5; k <= 5; k++) { ctx.beginPath(); ctx.moveTo(x + k * 4.5 * s, y + 2 * s); ctx.quadraticCurveTo(x + k * 3 * s, y - 18 * s, x + k * .6 * s, y - 35 * s); ctx.stroke(); } for (let k = 1; k < 6; k++) { ctx.beginPath(); ctx.moveTo(x - 24 * s + k * 1.5 * s, y - k * 6 * s); ctx.lineTo(x + 24 * s - k * 1.5 * s, y - k * 6 * s); ctx.stroke(); } door(x, y + 3 * s, 11 * s, 14 * s); },
        pueblo(x, y, s, wall, roof, id) { shadow(x + 4 * s, y + 4 * s, 26 * s, 6 * s); const blk = (bx, by, w, h, c) => { ctx.fillStyle = lg(bx, 0, bx + w, 0, [[0, shade(c, 1.1)], [1, shade(c, .8)]]); ctx.fillRect(bx, by, w, h); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.strokeRect(bx, by, w, h); ctx.fillStyle = shade(c, 1.2); ctx.fillRect(bx - 1, by - 2.2, w + 2, 3); ctx.strokeRect(bx - 1, by - 2.2, w + 2, 3); }; blk(x - 22 * s, y - 10 * s, 44 * s, 14 * s, '#c8905a'); blk(x - 14 * s, y - 24 * s, 28 * s, 14 * s, '#d29c66'); blk(x + 2 * s, y - 36 * s, 14 * s, 12 * s, '#c8905a'); ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 1.8; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(x - 22 * s - 3, y - 6 * s + k * 0); ctx.lineTo(x - 22 * s, y - 6 * s); ctx.stroke(); } ctx.fillStyle = '#21160d'; ctx.fillRect(x - 17 * s, y - 3 * s, 7 * s, 7 * s); ctx.fillRect(x + 6 * s, y - 3 * s, 7 * s, 7 * s); ctx.fillRect(x - 5 * s, y - 20 * s, 6 * s, 6 * s); ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x + 20 * s, y + 4 * s); ctx.lineTo(x + 14 * s, y - 20 * s); ctx.moveTo(x + 18 * s, y - 2 * s); ctx.lineTo(x + 24 * s, y - 2 * s); ctx.stroke(); }
    };
    const WALL = { eu: '#a89a78', af: '#c8a060', as: '#b89a6a', sa: '#a8884a', na: '#b89a6a' };
    function person(x, y, c, t, id) { const sw = Math.sin(t * 1.6 + id) * .6; ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(x, y + 5, 4, 1.6, 0, 0, 7); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - 3, y + 4); ctx.lineTo(x - 2.4 + sw, y - 6); ctx.lineTo(x + 2.4 + sw, y - 6); ctx.lineTo(x + 3, y + 4); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = .9; ctx.stroke(); ctx.fillStyle = '#c99a6e'; ctx.beginPath(); ctx.arc(x + sw, y - 9, 2.6, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2a1d10'; ctx.beginPath(); ctx.arc(x + sw, y - 10.2, 2.6, Math.PI, 0); ctx.fill(); }
    A.paintVillage = function (s, T, post) {
        const t = nowS(), kind = T[5], reg = T[1], wall = WALL[reg] || '#b89a6a', roof = reg === 'af' ? '#c8a448' : reg === 'sa' ? '#7a9a3a' : '#8a6a3a', owner = post && post.built ? factions[post.owner] : null;
        ctx.save(); ctx.translate(s.x, s.y); ctx.lineJoin = 'round';
        // trampled ground: a few overlapping blotches
        for (let k = 0; k < 7; k++) { const a = hash(s.id, k, 1) * 6.28, d = 20 + hash(s.id, k, 2) * 70; ctx.fillStyle = k % 2 ? 'rgba(150,118,70,.30)' : 'rgba(120,92,52,.28)'; ctx.beginPath(); ctx.ellipse(Math.cos(a) * d * 1.1, Math.sin(a) * d * .55 + 8, 46 + hash(s.id, k, 3) * 26, 24 + hash(s.id, k, 4) * 12, hash(s.id, k, 5), 0, 7); ctx.fill(); }
        // little paths between the huts
        const huts = []; const N = 6; for (let k = 0; k < N; k++) { const a = -Math.PI * .97 + k * (Math.PI * 1.94 / (N - 1)) + (s.id % 3) * .15; huts.push([Math.cos(a) * (88 + (k % 2) * 14), Math.sin(a) * (50 + (k % 2) * 8) + 12]); }
        ctx.strokeStyle = 'rgba(176,146,98,.55)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; huts.forEach(h => { ctx.beginPath(); ctx.moveTo(h[0] * .25, h[1] * .25 + 8); ctx.quadraticCurveTo(h[0] * .6, h[1] * .6 + 6, h[0] * .85, h[1] * .85); ctx.stroke(); });
        // fields: rows of crops on the far side
        const fx = 4, fy = 44; ctx.fillStyle = 'rgba(96,70,40,.55)'; ctx.beginPath(); ctx.ellipse(fx, fy, 30, 11, 0, 0, 7); ctx.fill(); for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const px = fx - 22 + c * 8.8 + (r % 2) * 2, py = fy - 7 + r * 4.4; ctx.strokeStyle = '#4f7a2e'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(px, py + 2); ctx.lineTo(px - 1.4, py - 3); ctx.moveTo(px, py + 2); ctx.lineTo(px + 1.6, py - 3.4); ctx.stroke(); }
        // the huts (back to front)
        huts.slice().sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => HUTS[kind](x, y, 1.0 + (i % 3) * .07, wall, roof, s.id * 10 + i));
        // fire pit, logs, flames, smoke
        const px = -30, py = 20; ctx.fillStyle = '#3d352e'; for (let k = 0; k < 9; k++) { const a = k * .7; ctx.beginPath(); ctx.ellipse(px + Math.cos(a) * 9, py + Math.sin(a) * 4.4, 2.8, 2.1, 0, 0, 7); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = .7; ctx.stroke(); }
        ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(px - 6, py + 2); ctx.lineTo(px + 6, py - 2); ctx.moveTo(px - 5, py - 2); ctx.lineTo(px + 6, py + 2); ctx.stroke();
        const fl = 7 + Math.sin(t * 11 + s.id) * 1.8 + Math.sin(t * 17) * .8; ctx.fillStyle = 'rgba(255,170,60,.18)'; ctx.beginPath(); ctx.ellipse(px, py - 2, 18, 9, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#f08a1c'; ctx.beginPath(); ctx.moveTo(px - 5, py); ctx.quadraticCurveTo(px - 2, py - fl * 1.4, px, py - fl * 1.9); ctx.quadraticCurveTo(px + 3, py - fl * 1.1, px + 5, py); ctx.fill(); ctx.fillStyle = '#ffd868'; ctx.beginPath(); ctx.moveTo(px - 2.4, py); ctx.quadraticCurveTo(px, py - fl, px + 2.4, py); ctx.fill();
        for (let k = 0; k < 4; k++) { const q = (t * .35 + k / 4) % 1; ctx.fillStyle = `rgba(215,215,215,${.34 * (1 - q)})`; ctx.beginPath(); ctx.arc(px + Math.sin(q * 4 + k) * 4, py - 16 - q * 34, 2 + q * 5, 0, 7); ctx.fill(); }
        // cooking pot
        ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(px - 9, py - 12); ctx.lineTo(px + 9, py - 12); ctx.moveTo(px - 8, py - 12); ctx.lineTo(px - 8, py + 2); ctx.moveTo(px + 8, py - 12); ctx.lineTo(px + 8, py + 2); ctx.stroke(); ctx.fillStyle = '#3a3632'; ctx.beginPath(); ctx.ellipse(px, py - 9, 5, 4, 0, 0, 7); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1; ctx.stroke();
        // drying rack with hides / fish
        const rx = 34, ry = 20; ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(rx - 14, ry + 6); ctx.lineTo(rx - 14, ry - 12); ctx.moveTo(rx + 14, ry + 6); ctx.lineTo(rx + 14, ry - 12); ctx.moveTo(rx - 16, ry - 10); ctx.lineTo(rx + 16, ry - 10); ctx.stroke(); [[-9, '#b88a5a'], [0, '#8a5a38'], [9, '#c9a374']].forEach(([dx, c], i) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(rx + dx - 4, ry - 10); ctx.lineTo(rx + dx + 4, ry - 10); ctx.lineTo(rx + dx + 3 + Math.sin(t * 2 + i) * .8, ry + 2); ctx.lineTo(rx + dx - 3, ry + 1); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = .9; ctx.stroke(); });
        // baskets and pots
        [[-60, 40, '#a07a3c'], [-52, 44, '#b08a4a'], [60, 8, '#9a5a3a']].forEach(([x, y, c]) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, 5.5, 4, 0, 0, 7); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, y - 1.4, 4, 1.6, 0, 0, 7); ctx.fill(); });
        // a few villagers going about their day
        [[-12, 12, '#8a3a2a'], [14, 4, '#2e6a8a'], [-44, 8, '#6a7a2e']].forEach(([x, y, c], i) => person(x + Math.sin(t * .5 + i * 2 + s.id) * 5, y + Math.cos(t * .4 + i) * 2, c, t, i + s.id));
        // the standing post with the tribe's colours (turns to the owner's colour once allied)
        const flc = owner ? owner.color : '#c9a56b', wv = Math.sin(t * 3 + s.id) * 2;
        ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(2, 10); ctx.lineTo(2, -62); ctx.stroke(); ctx.fillStyle = '#6a4a2a'; ctx.beginPath(); ctx.arc(2, -63, 3.2, 0, 7); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = .9; ctx.stroke();
        ctx.fillStyle = flc; ctx.beginPath(); ctx.moveTo(2, -60); ctx.quadraticCurveTo(14, -62 + wv, 28, -56 + wv); ctx.lineTo(28, -44 + wv * .5); ctx.quadraticCurveTo(14, -48, 2, -44); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUT; ctx.lineWidth = 1; ctx.stroke();
        ctx.restore();
    };
})();
