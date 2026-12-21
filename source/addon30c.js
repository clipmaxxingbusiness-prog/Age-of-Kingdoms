// =====================================================================
// v32.0 — AoE2-style Town Center: a wide hall with two wings and an open courtyard in front
// =====================================================================
(function () {
    'use strict';
    const ROOF = {
        gothic: '#5d6672', tudor: '#7b4f33', imperial: '#a63a28', meso: '#8d7b55', east: '#2f5a45', ottoman: '#2f7a78', steppe: '#7a4a2a', persian: '#2b62a8',
        norse: '#5a3f26', japan: '#3a3a3a', arab: '#c19a4a', celtic: '#4f6a45', germanic: '#7a2a24', nomad: '#6b5538', teuton: '#8a3a2a', spanish: '#b8582e',
        maya: '#6f7a5e', korean: '#3a5a58', inca: '#a88e5a', indian: '#c0682c', magyar: '#9a3028', slavic: '#2e6a40'
    };
    const sh = (c, p) => { try { return shadeHexColor(c, p); } catch (e) { return c; } };
    const Q = (pts, fill, stroke) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 0.9; ctx.stroke(); } };

    // one wing / hall block seen from the south: front wall + a two-slope roof
    function block(x0, x1, y0, y1, H, R, wall, roof, trim, o) {
        o = o || {};
        const w = x1 - x0, ridge = (y0 + y1) / 2 - H - R;
        // south wall
        const g = ctx.createLinearGradient(0, y1 - H, 0, y1); g.addColorStop(0, sh(wall, 6)); g.addColorStop(1, sh(wall, -14));
        ctx.fillStyle = g; ctx.fillRect(x0, y1 - H, w, H); ctx.strokeStyle = 'rgba(30,18,8,.55)'; ctx.lineWidth = 1; ctx.strokeRect(x0, y1 - H, w, H);
        // timber / stone courses
        ctx.strokeStyle = 'rgba(40,26,14,.22)'; ctx.lineWidth = .7; for (let y = y1 - H + 6; y < y1 - 2; y += 6) { ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); }
        // windows
        const nw = Math.max(1, Math.floor(w / 18));
        for (let i = 0; i < nw; i++) { const cx = x0 + (i + .5) * w / nw; if (o.door && Math.abs(cx - (x0 + x1) / 2) < 12) continue;
            ctx.fillStyle = '#2a1a0e'; ctx.fillRect(cx - 3, y1 - H + 6, 6, 9); ctx.fillStyle = 'rgba(255,214,120,.8)'; ctx.fillRect(cx - 2, y1 - H + 7, 4, 7); ctx.fillStyle = trim; ctx.fillRect(cx - 4, y1 - H + 5, 8, 1.4); ctx.fillRect(cx - 4, y1 - H + 15, 8, 1.4); }
        if (o.door) { const dx = (x0 + x1) / 2; ctx.fillStyle = '#1b0f07'; ctx.beginPath(); ctx.moveTo(dx - 9, y1); ctx.lineTo(dx - 9, y1 - 12); ctx.arc(dx, y1 - 12, 9, Math.PI, 0); ctx.lineTo(dx + 9, y1); ctx.closePath(); ctx.fill(); ctx.strokeStyle = trim; ctx.lineWidth = 2; ctx.stroke();
            ctx.strokeStyle = 'rgba(150,110,60,.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(dx, y1); ctx.lineTo(dx, y1 - 20); ctx.stroke(); }
        // roof: south slope (lit) and north slope (shaded)
        const rN = [[x0 - 3, y1 - H + 1], [x1 + 3, y1 - H + 1], [x1 - 1, ridge], [x0 + 1, ridge]];
        const gs = ctx.createLinearGradient(0, ridge, 0, y1 - H + 1); gs.addColorStop(0, sh(roof, 10)); gs.addColorStop(1, sh(roof, -8));
        Q([[x0 + 1, ridge], [x1 - 1, ridge], [x1 - 3, y0 - H - R * .2 - 4], [x0 + 3, y0 - H - R * .2 - 4]], sh(roof, -26));
        Q(rN, gs, 'rgba(25,12,6,.7)');
        ctx.strokeStyle = 'rgba(0,0,0,.2)'; ctx.lineWidth = .8; for (let y = ridge + 5; y < y1 - H; y += 5) { const t = (y - ridge) / (y1 - H + 1 - ridge), a = x0 + 1 - 4 * t, b = x1 - 1 + 4 * t; ctx.beginPath(); ctx.moveTo(a, y); ctx.lineTo(b, y); ctx.stroke(); }
        ctx.fillStyle = trim; ctx.fillRect(x0 + 1, ridge - 1.2, w - 2, 2.6);                  // ridge cap
        ctx.fillStyle = 'rgba(30,18,8,.55)'; ctx.fillRect(x0 - 3, y1 - H + 1, w + 6, 2);     // eaves shadow
        return ridge;
    }

    function paintTC(b) {
        const half = b.size / 2, S = b.size / 116, fac = factions[b.owner] || factions.player, civ = CIV_DEFS[fac.civ] || {}, arch = civ.archStyle || 'gothic';
        const A = (typeof archStyle === 'function' ? archStyle(arch) : null) || { top: '#78716c', trim: '#44403c', wall: '#8a837d' };
        const roof = ROOF[arch] || '#8a3b2a', wall = A.wall, trim = A.trim, team = fac.color, t = (typeof nowS === 'function' ? nowS() : performance.now() / 1000);
        const isSel = selectedEntities.some(e => e.id === b.id);
        ctx.save(); ctx.translate(b.x, b.y); ctx.scale(S, S);
        const h = 58;
        if (isSel) { ctx.strokeStyle = isAllied(b.owner, 'player') ? '#4ade80' : '#ef4444'; ctx.lineWidth = 2.5; ctx.strokeRect(-h - 4, -h - 4, 2 * h + 8, 2 * h + 8); }
        if (!b.built) ctx.globalAlpha = 0.62;
        // ground: just a soft shadow (no paving)
        ctx.fillStyle = 'rgba(0,0,0,.26)'; ctx.beginPath(); ctx.ellipse(6, 20, 66, 40, 0, 0, 6.3); ctx.fill();
        // well in the courtyard
        ctx.fillStyle = '#6b6254'; ctx.beginPath(); ctx.ellipse(0, 28, 7, 4.6, 0, 0, 6.3); ctx.fill(); ctx.fillStyle = '#1f3a4a'; ctx.beginPath(); ctx.ellipse(0, 27.6, 5, 3, 0, 0, 6.3); ctx.fill();
        ctx.strokeStyle = '#4a2f18'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-5, 27); ctx.lineTo(-5, 18); ctx.moveTo(5, 27); ctx.lineTo(5, 18); ctx.moveTo(-6, 18); ctx.lineTo(6, 18); ctx.stroke();
        // back hall
        const rH = block(-56, 56, -54, -10, 26, 12, wall, roof, trim, { door: true });
        // clock / bell turret on the hall roof
        ctx.fillStyle = sh(wall, -6); ctx.fillRect(-9, -64, 18, 18); ctx.strokeStyle = 'rgba(30,18,8,.55)'; ctx.strokeRect(-9, -64, 18, 18);
        ctx.fillStyle = '#2a1a0e'; ctx.beginPath(); ctx.arc(0, -55, 4.4, Math.PI, 0); ctx.lineTo(4.4, -49); ctx.lineTo(-4.4, -49); ctx.fill();
        ctx.fillStyle = '#d6b24a'; ctx.beginPath(); ctx.arc(0, -53, 1.7, 0, 6.3); ctx.fill();
        Q([[-12, -64], [12, -64], [0, -80]], sh(roof, 4), 'rgba(25,12,6,.7)');
        // banner on the turret
        { const fcv = (factions[b.owner] || {}).civ; if (!(window.FLAGS34 && FLAGS34.pole(0, -80, fcv, team, b.id, 22))) {
        ctx.strokeStyle = '#3a2614'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(0, -94); ctx.stroke();
        const wv = Math.sin(t * 3 + b.id) * 1.6; ctx.fillStyle = team; ctx.beginPath(); ctx.moveTo(0, -94); ctx.quadraticCurveTo(8, -93 + wv, 15, -90 + wv); ctx.quadraticCurveTo(8, -89 - wv, 0, -85); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = .7; ctx.stroke(); } }
        // chimney + smoke
        ctx.fillStyle = '#6a5f55'; ctx.fillRect(34, -62, 8, 14); ctx.fillStyle = '#4a4038'; ctx.fillRect(33, -64, 10, 3);
        if (b.built) for (let i = 0; i < 3; i++) { const p = ((t * .5 + i / 3 + b.id * .13) % 1); ctx.fillStyle = `rgba(215,215,215,${.45 * (1 - p)})`; ctx.beginPath(); ctx.arc(38 + Math.sin(p * 6 + i) * 3 + p * 6, -66 - p * 24, 2.4 + p * 4, 0, 6.3); ctx.fill(); }
        // two wings (the open front is the courtyard between them)
        block(-56, -31, -10, 48, 20, 10, wall, roof, trim, {});
        block(31, 56, -10, 48, 20, 10, wall, roof, trim, {});
        // team-colour pennants on the wing gables
        [-43.5, 43.5].forEach(x => { ctx.fillStyle = team; ctx.beginPath(); ctx.moveTo(x - 2, 46); ctx.lineTo(x + 2, 46); ctx.lineTo(x + 2, 27); ctx.lineTo(x, 31); ctx.lineTo(x - 2, 27); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = .6; ctx.stroke(); });
        if (!b.built) { ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2; ctx.strokeRect(-h + 4, -h + 4, 2 * h - 8, 2 * h - 8); }
        ctx.restore();
        if (b.hp < b.maxHp || !b.built) {
            const barW = Math.max(36, b.size * 0.85), bx = b.x - barW / 2, by = b.y - b.size / 2 - 34;
            ctx.fillStyle = '#09090b'; ctx.fillRect(bx, by, barW, 5);
            ctx.fillStyle = !b.built ? '#facc15' : (isAllied(b.owner, 'player') ? '#22c55e' : '#ef4444');
            ctx.fillRect(bx, by, barW * Math.max(0, !b.built ? (b.buildProgress / b.buildTime) : (b.hp / b.maxHp)), 5);
        }
    }
    const _db = drawBuilding;
    drawBuilding = function (b) { if (b.type === 'town_center') { try { paintTC(b); return; } catch (e) { console.warn('tc30', e.message); } } _db(b); };
    window.PAINTTC30 = paintTC;
})();
