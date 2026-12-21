// v42.0 — musket balls instead of cannonballs for hand guns, an admiral's look for Columbus (red coat, tricorn hat, cutlass)
(function () {
    'use strict';
    // ---- 1. hand guns shoot small fast balls with a puff of smoke, not cannonballs
    Object.keys(UNIT_DEFS).forEach(k => { const d = UNIT_DEFS[k]; if (d && d.projKind === 'cannon' && !d.isSiege && !d.naval) d.projKind = 'shot'; });
    const _dp = drawProjectile;
    drawProjectile = function (p) {
        if (p.kind !== 'shot') { _dp(p); return; }
        if (p.sx === undefined) { p.sx = p.x; p.sy = p.y; try { spawnParticle(p.x, p.y - 6, '#d6d3d1', 3); } catch (e) { } }
        const a = Math.atan2(p.ty - p.y, p.tx - p.x);
        ctx.save();
        ctx.translate(p.x, p.y - 7);
        ctx.rotate(a);
        ctx.strokeStyle = 'rgba(255,236,170,0.55)'; ctx.lineWidth = 1.2; ctx.lineCap = 'round';     // short hot streak behind the ball
        ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(-1, 0); ctx.stroke();
        ctx.fillStyle = '#26262b'; ctx.strokeStyle = '#0d0d10'; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.arc(0, 0, 1.7, 0, 6.3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-0.7, -0.9, 0.7, 0.7);
        ctx.restore();
    };

    // ---- 2. new hat + sword
    const _h = helm9;
    helm9 = function (kind, hy, col, civ, bob) {
        if (kind !== 'tricorn') return _h(kind, hy, col, civ, bob);
        const y = hy + bob;
        ctx.save();
        // brim (three raised corners seen from the side)
        poly9([[-8.2, y - 0.6], [-4.5, y - 3.4], [0, y - 2], [4.8, y - 3.6], [8.6, y - 0.8], [4, y + 0.9], [-4, y + 0.9]], '#1b1717', OUT9);
        // crown
        poly9([[-3.6, y - 2.6], [-3.1, y - 6.4], [3.2, y - 6.4], [3.7, y - 2.8]], '#241e1e', OUT9);
        // gold lace along the brim, a red cockade and a white plume
        ctx.strokeStyle = '#e1b94a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-8, y - 0.5); ctx.lineTo(-4, y + 0.7); ctx.lineTo(4, y + 0.7); ctx.lineTo(8.3, y - 0.6); ctx.stroke();
        circ9(-1.2, y - 3.9, 1.3, '#c4252a', OUT9); circ9(-1.2, y - 3.9, 0.5, '#f2e0a0');
        ctx.strokeStyle = '#f4efe2'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(2.6, y - 6); ctx.quadraticCurveTo(7, y - 9.5, 8.4, y - 5); ctx.stroke();
        ctx.restore();
    };
    const _w = drawWeapon9;
    drawWeapon9 = function (kind, u, col, t, attacking, swing) {
        if (kind !== 'cutlass') return _w(kind, u, col, t, attacking, swing);
        ctx.rotate(-1.15);
        ctx.fillStyle = '#e8edf2'; ctx.beginPath(); ctx.moveTo(0, -1.3); ctx.bezierCurveTo(6, -1.6, 11, -3.2, 15, -0.8); ctx.lineTo(14.6, 0.9); ctx.bezierCurveTo(10, -0.4, 5, 1.2, 0, 1.3); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = OUT9; ctx.lineWidth = 0.7; ctx.stroke();
        ctx.fillStyle = '#d4af37'; ctx.beginPath(); ctx.arc(-0.3, 0.8, 3.1, Math.PI * 0.1, Math.PI * 0.95); ctx.fill(); ctx.stroke();   // brass knuckle guard
        circ9(-0.5, 0, 1.5, '#d4af37', OUT9); line9(-5, 0, -1, 0, '#2a1a10', 2.2);
    };

    // ---- 3. named heroes get their own figure
    SOLDIER.admiral35 = { body: '#a3202a', cloth: 'cloak', helm: 'tricorn', shield: null, wpn: 'cutlass' };
    SOLDIER.captain35 = { body: '#2d5a3c', cloth: 'half', helm: 'tricorn', shield: null, wpn: 'cutlass' };
    SOLDIER.ojeda35 = { body: '#7a8590', cloth: 'tabard', helm: 'morion', shield: 'round', wpn: 'cutlass' };
    const HERO = { columbus: 'admiral35', bartolome: 'captain35', ojeda: 'ojeda35' };
    const _f = drawFoot9;
    drawFoot9 = function (u, def, fac, col, civ, ...rest) {
        const k = u.tag33 && HERO[u.tag33];
        if (!k) return _f(u, def, fac, col, civ, ...rest);
        const t0 = u.type; u.type = k;
        try { return _f(u, def, fac, col, civ, ...rest); } finally { u.type = t0; }
    };
    console.log('v42 shot/admiral ok');
})();
