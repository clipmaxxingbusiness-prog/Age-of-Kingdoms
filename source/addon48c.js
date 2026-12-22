// ======================================================================
// v48c — classical architecture for the ancient civs: Athenians, Spartans, Syracusans (Greek temple fronts),
//        Romans (arcades), Carthaginians (whitewashed Tanit fronts), Numidians (mud-brick parapets).
//        Painted over the finished building so every building keeps its health bars, flags, fire, scaffolding.
// ======================================================================
(function () {
    'use strict';
    const INK = '#2b2118';
    const STY = {
        athenians: { kind: 'greek', marble: '#f1ecdc', shade: '#cbc3a9', dark: '#8f866c', trim: '#2a5a9a', gold: '#d9b84a', roof: '#c4683a', cols: 6, ionic: true },
        spartans: { kind: 'greek', marble: '#c9b994', shade: '#a2926f', dark: '#6f6246', trim: '#8a1c1c', gold: '#b8863a', roof: '#8a4a2a', cols: 4, heavy: true, shields: true },
        syracusans: { kind: 'greek', marble: '#ecd8a6', shade: '#c9b078', dark: '#8f7c4a', trim: '#c9a02a', gold: '#e0b83a', roof: '#cf7a3a', cols: 6 },
        romans: { kind: 'roman', marble: '#eadfc6', shade: '#c4b595', dark: '#8a7a5a', trim: '#a31f1f', gold: '#d4af37', roof: '#b8442c', arches: 3 },
        carthaginians: { kind: 'punic', marble: '#f3ecd9', shade: '#d3c8ac', dark: '#8d8062', trim: '#6a3a8a', gold: '#e0c050', roof: '#6a3a8a' },
        numidians: { kind: 'berber', marble: '#d9b98a', shade: '#b8955f', dark: '#7a5a34', trim: '#2f7a4a', gold: '#e0c050', roof: '#a8723a' }
    };
    const FRONT = new Set(['house', 'barracks', 'archery_range', 'stable', 'blacksmith', 'market', 'siege_workshop', 'monastery', 'university', 'town_center', 'castle']);
    const rect = (x, y, w, h, f, s) => { ctx.fillStyle = f; ctx.fillRect(x, y, w, h); if (s) { ctx.strokeStyle = INK; ctx.lineWidth = 0.9; ctx.strokeRect(x, y, w, h); } };
    const tri = (x1, y1, x2, y2, x3, y3, f, s, lw) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fillStyle = f; ctx.fill(); if (s) { ctx.strokeStyle = INK; ctx.lineWidth = lw || 1; ctx.stroke(); } };

    function column(x, y0, y1, w, S, ionic) {
        const hgt = y1 - y0;
        rect(x - w / 2, y0, w, hgt, S.marble);
        rect(x - w / 2, y0, w * 0.36, hgt, 'rgba(255,255,255,.35)');
        rect(x + w * 0.18, y0, w * 0.32, hgt, S.shade);
        ctx.strokeStyle = 'rgba(70,60,40,.35)'; ctx.lineWidth = 0.6; for (const f of [-0.15, 0.2]) { ctx.beginPath(); ctx.moveTo(x + w * f, y0 + 1); ctx.lineTo(x + w * f, y1 - 1); ctx.stroke(); }
        ctx.strokeStyle = INK; ctx.lineWidth = 0.8; ctx.strokeRect(x - w / 2, y0, w, hgt);
        rect(x - w * 0.78, y0 - 1.6, w * 1.56, 3, S.marble, true);                 // capital
        if (ionic) { ctx.fillStyle = S.gold; ctx.beginPath(); ctx.arc(x - w * 0.78, y0 + 0.3, 1.3, 0, 6.3); ctx.arc(x + w * 0.78, y0 + 0.3, 1.3, 0, 6.3); ctx.fill(); }
        rect(x - w * 0.72, y1 - 1.8, w * 1.44, 2.6, S.shade, true);                // base
    }

    function greek(b, S, k) {
        const h = b.size / 2, sz = b.size, yb = h - 1, wh = sz * (b.type === 'house' ? 0.40 : 0.44), yt = yb - wh;
        const big = b.type === 'town_center' || b.type === 'castle';
        // steps
        rect(-h - 3, yb - 1, sz + 6, 4.5, S.shade, true); rect(-h + 1, yb - 4, sz - 2, 3.2, S.marble, true);
        // cella wall in shade with a doorway
        rect(-h + 4, yt + 5, sz - 8, wh - 8, S.dark, false);
        rect(-h + 4, yt + 5, sz - 8, 3, 'rgba(0,0,0,.25)');
        const dw = Math.max(7, sz * 0.12); rect(-dw / 2, yb - 4 - wh * 0.55, dw, wh * 0.55, '#2a1a10', true); rect(-dw / 2, yb - 4 - wh * 0.55 - 1.5, dw, 2, S.trim);
        if (S.shields) for (const sx of [-0.28, 0.28]) { const cx = sz * sx, cy = yt + wh * 0.4; ctx.fillStyle = '#b08a3a'; ctx.beginPath(); ctx.arc(cx, cy, 4.2, 0, 6.3); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.9; ctx.stroke(); ctx.fillStyle = S.trim; ctx.font = 'bold 6px serif'; ctx.textAlign = 'center'; ctx.fillText('Λ', cx, cy + 2.2); }
        // columns
        const n = k.cols + (big ? 2 : 0) - (b.type === 'house' ? 2 : 0), cw = Math.max(3.6, sz * (S.heavy ? 0.085 : 0.058));
        for (let i = 0; i < n; i++) { const cx = -h + 7 + (sz - 14) * (n === 1 ? 0.5 : i / (n - 1)); column(cx, yt + 5, yb - 4, cw, k, k.ionic); }
        // entablature (architrave + triglyph frieze)
        rect(-h - 1, yt - 2, sz + 2, 8, k.marble, true);
        rect(-h - 1, yt - 2, sz + 2, 2.4, k.shade);
        ctx.fillStyle = k.dark; for (let x = -h + 4; x < h - 3; x += 5.5) ctx.fillRect(x, yt + 1.4, 1.6, 3.6);
        rect(-h - 1, yt + 5.2, sz + 2, 1.6, k.trim);
        // pediment
        const ph = sz * (big ? 0.3 : 0.24);
        tri(-h - 3, yt - 2, h + 3, yt - 2, 0, yt - 2 - ph, k.marble, true, 1.1);
        tri(-h + 7, yt - 5, h - 7, yt - 5, 0, yt - 2 - ph + 6, k.shade, false);
        tri(-h + 9, yt - 6, h - 9, yt - 6, 0, yt - 2 - ph + 9, k.trim, false); ctx.globalAlpha = 0.45; ctx.fillStyle = k.marble; ctx.fillRect(-h + 12, yt - 7, sz - 24, 1.4); ctx.globalAlpha = 1;
        ctx.fillStyle = k.gold; ctx.beginPath(); ctx.arc(0, yt - 6 - ph * 0.28, Math.max(2.2, sz * 0.03), 0, 6.3); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 0.8; ctx.stroke();
        // roof tiles peeking behind and acroteria
        ctx.fillStyle = k.gold; for (const ax of [-h - 2, h + 2]) { ctx.beginPath(); ctx.arc(ax, yt - 3, 1.8, 0, 6.3); ctx.fill(); }
        ctx.beginPath(); ctx.arc(0, yt - 3 - ph, 2, 0, 6.3); ctx.fill();
    }

    function roman(b, S, k) {
        const h = b.size / 2, sz = b.size, yb = h - 1, wh = sz * (b.type === 'house' ? 0.40 : 0.44), yt = yb - wh;
        rect(-h - 2, yb - 1, sz + 4, 3.6, k.shade, true);
        rect(-h + 1, yt, sz - 2, wh - 1, k.marble, false);
        const n = k.arches + (b.type === 'town_center' || b.type === 'castle' ? 2 : 0) - (b.type === 'house' ? 2 : 0), m = Math.max(1, n), aw = (sz - 8) / m;
        for (let i = 0; i < m; i++) {
            const x0 = -h + 4 + i * aw, cx = x0 + aw / 2, w2 = aw * 0.62, ytop = yt + wh * 0.18, ybot = yb - 3;
            ctx.beginPath(); ctx.moveTo(cx - w2 / 2, ybot); ctx.lineTo(cx - w2 / 2, ytop + w2 / 2); ctx.arc(cx, ytop + w2 / 2, w2 / 2, Math.PI, 0); ctx.lineTo(cx + w2 / 2, ybot); ctx.closePath();
            ctx.fillStyle = '#2a1a10'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke();
            ctx.beginPath(); ctx.arc(cx, ytop + w2 / 2, w2 / 2 + 1.8, Math.PI, 0); ctx.strokeStyle = k.shade; ctx.lineWidth = 1.8; ctx.stroke();
            ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(cx - w2 / 2 + 1, ytop + w2 / 2, 1.2, ybot - ytop - w2 / 2);
            if (i === (m - 1) / 2 || (m % 2 === 0 && i === m / 2)) { rect(cx - w2 / 2 + 1.5, ybot - wh * 0.5, w2 - 3, wh * 0.5, '#4a3320', false); }
            if (i < m - 1) { rect(x0 + aw - 1.8, ytop + 2, 3.6, ybot - ytop - 2, k.marble, true); rect(x0 + aw - 2.4, ytop, 4.8, 2, k.shade, true); }
        }
        rect(-h - 1, yt - 4, sz + 2, 5, k.marble, true); rect(-h - 1, yt - 4, sz + 2, 1.8, k.trim);
        for (let x = -h + 3; x < h - 2; x += 4) ctx.fillRect(x, yt - 1.6, 1.4, 1.4);
        // red banner band & eagle medallion
        rect(-h + 4, yt - 12, sz - 8, 7, k.trim, true);
        ctx.fillStyle = k.gold; ctx.font = 'bold 7px serif'; ctx.textAlign = 'center'; ctx.fillText('SPQR', 0, yt - 6.2);
        const r = Math.max(3, sz * 0.045); ctx.beginPath(); ctx.arc(-h + 8, yt - 8.5, 1.8, 0, 6.3); ctx.arc(h - 8, yt - 8.5, 1.8, 0, 6.3); ctx.fill();
    }

    function punic(b, S, k) {
        const h = b.size / 2, sz = b.size, yb = h - 1, wh = sz * 0.44, yt = yb - wh;
        rect(-h - 1, yb - 2, sz + 2, 3.6, k.shade, true);
        rect(-h + 1, yt, sz - 2, wh - 1, k.marble, false);
        // tile band
        rect(-h + 1, yt, sz - 2, 4, k.trim, false); ctx.fillStyle = k.gold; for (let x = -h + 4; x < h - 2; x += 6) { ctx.beginPath(); ctx.moveTo(x, yt + 0.5); ctx.lineTo(x + 2, yt + 3.5); ctx.lineTo(x - 2, yt + 3.5); ctx.fill(); }
        // horseshoe door
        const dw = Math.max(9, sz * 0.15), dh = wh * 0.7, cx = 0, ytop = yb - 3 - dh;
        ctx.beginPath(); ctx.moveTo(cx - dw * 0.38, yb - 3); ctx.lineTo(cx - dw * 0.5, ytop + dw * 0.5); ctx.arc(cx, ytop + dw * 0.5, dw * 0.55, Math.PI * 1.08, Math.PI * -0.08); ctx.lineTo(cx + dw * 0.38, yb - 3); ctx.closePath();
        ctx.fillStyle = '#26160e'; ctx.fill(); ctx.strokeStyle = k.gold; ctx.lineWidth = 1.6; ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 0.7; ctx.stroke();
        // Tanit sign above door, side windows
        const ty = ytop - 6; ctx.strokeStyle = k.trim; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.arc(0, ty - 3, 1.6, 0, 6.3); ctx.moveTo(-4, ty - 0.6); ctx.lineTo(4, ty - 0.6); ctx.moveTo(-3.4, ty + 4.5); ctx.lineTo(0, ty + 0.8); ctx.lineTo(3.4, ty + 4.5); ctx.closePath(); ctx.stroke();
        for (const wx of [-0.32, 0.32]) { const x = sz * wx; ctx.beginPath(); ctx.moveTo(x - 2.6, yt + wh * 0.62); ctx.lineTo(x - 2.6, yt + wh * 0.34); ctx.arc(x, yt + wh * 0.34, 2.6, Math.PI, 0); ctx.lineTo(x + 2.6, yt + wh * 0.62); ctx.closePath(); ctx.fillStyle = '#2a2a50'; ctx.fill(); ctx.strokeStyle = k.gold; ctx.lineWidth = 0.9; ctx.stroke(); }
        // pilasters
        for (const px of [-h + 1.5, h - 4.5]) { rect(px, yt, 3, wh - 1, k.shade, true); }
    }

    function berber(b, S, k) {
        const h = b.size / 2, sz = b.size, yb = h - 1, wh = sz * 0.44, yt = yb - wh;
        rect(-h + 1, yt, sz - 2, wh - 1, k.marble, false);
        rect(-h + 1, yt + wh * 0.62, sz - 2, wh * 0.38, k.shade, false);                       // darker plinth
        ctx.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 9; i++) ctx.fillRect(-h + 4 + ((i * 37 + b.id * 11) % (sz - 14)), yt + 3 + ((i * 53) % Math.max(4, wh - 8)), 6, 2.4);
        // parapet + merlons along the roof edge
        rect(-h - 1, yt - 4, sz + 2, 5, k.marble, true);
        for (let x = -h; x < h - 3; x += 7) rect(x + 0.5, yt - 8.5, 4.6, 5, k.marble, true);
        // roof beam ends
        for (let x = -h + 5; x < h - 3; x += 9) { rect(x, yt + 5, 4, 2.6, '#6a4524', true); }
        // arched door with green frame
        const dw = Math.max(8, sz * 0.14), dh = wh * 0.66, ytop = yb - 3 - dh;
        ctx.beginPath(); ctx.moveTo(-dw / 2, yb - 3); ctx.lineTo(-dw / 2, ytop + dw / 2); ctx.arc(0, ytop + dw / 2, dw / 2, Math.PI, 0); ctx.lineTo(dw / 2, yb - 3); ctx.closePath();
        ctx.fillStyle = '#2a1a10'; ctx.fill(); ctx.strokeStyle = k.trim; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 0.7; ctx.stroke();
        for (const wx of [-0.3, 0.3]) { const x = sz * wx; rect(x - 2.4, yt + wh * 0.3, 4.8, 5.4, '#2a1a10', true); ctx.strokeStyle = k.trim; ctx.lineWidth = 1; ctx.strokeRect(x - 3, yt + wh * 0.3 - 0.8, 6, 7); }
        // painted zig-zag band
        ctx.strokeStyle = k.trim; ctx.lineWidth = 1; ctx.beginPath(); for (let x = -h + 3, i = 0; x < h - 3; x += 4, i++) { const y = yt + 6.5 + (i % 2 ? 2.4 : 0); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
    }

    const _db = drawBuilding;
    drawBuilding = function (b) {
        _db(b);
        try {
            if (!b.built || !FRONT.has(b.type)) return;
            const f = factions[b.owner]; if (!f) return;
            const S = STY[f.civ]; if (!S) return;
            ctx.save(); ctx.translate(b.x, b.y); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
            if (S.kind === 'greek') greek(b, S, S); else if (S.kind === 'roman') { if (b.type === 'monastery') greek(b, Object.assign({}, S, { cols: 6, ionic: false, gold: '#d4af37' }), Object.assign({}, S, { cols: 6, ionic: false })); else roman(b, S, S); } else if (S.kind === 'punic') punic(b, S, S); else berber(b, S, S);
            ctx.restore();
        } catch (e) { try { ctx.restore(); } catch (e2) { } if (!window.__arch48err) { window.__arch48err = 1; console.warn('arch48', e); } }
    };
    try { if (window.CIV19) { ['romans'].forEach(c => { if (CIV19[c]) { CIV19[c].sym = 'none'; CIV19[c].campanile = false; } }); } } catch (e) { }
    window.ARCH48 = STY;
    console.log('v48c architecture ok');
})();
