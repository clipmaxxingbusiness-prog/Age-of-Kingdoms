// ======================================================================
// v24.0 — ship art: painted ships with wakes, oars and sails, the Dock, fish, the dock ghost
// ======================================================================
const OUTL24 = '#17100b';
// build a hull outline as (l,w) points: l along the ship (+bow), w to the starboard side
function hullOutline24(Lh, Wh, bowSharp, sternCut) {
    const left = [], right = [];
    for (let i = 0; i <= 16; i++) {
        const tt = -1 + i / 8, a = Math.abs(tt);
        const prof = tt > 0 ? Math.pow(Math.max(0, 1 - Math.pow(a, bowSharp)), 0.75) : Math.pow(Math.max(0, 1 - Math.pow(a, 3.2)), 0.55) * (1 - sternCut * 0.15) + 0.0;
        const w = Wh * Math.max(tt > 0.97 ? 0.02 : 0.1, prof);
        left.push([tt * Lh, -w]); right.push([tt * Lh, w]);
    }
    return left.concat(right.reverse());
}
function drawShip24(u) {
    const def = UNIT_DEFS[u.type], fac = factions[u.owner] || factions.player, col = fac.color, civ = fac.civ || 'franks', S = CIV19[civ] || CIV19.franks;
    const isAlly = isAllied(u.owner, 'player'), sel = selectedEntities.some(e => e.id === u.id), t = nowS();
    const moving = u._px !== undefined && Math.hypot(u.x - u._px, u.y - u._py) > 0.2; u._px = u.x; u._py = u.y;
    const f = u.facing || 0, cf = Math.cos(f), sf = Math.sin(f), near = cf >= 0 ? 1 : -1;
    const bob = Math.sin(t * 1.7 + u.id) * 1.2 + (moving ? Math.sin(t * 5 + u.id) * 0.9 : 0), K = def.radius / 18;
    const kind = u.type, attacking = u.state === 'attacking' && u.attackCooldown > 0;
    const P = (l, w, z) => { const L = l * K, Wd = w * K; return [cf * L - sf * Wd, (sf * L + cf * Wd) * 0.62 - (z || 0) * K + bob]; };
    const poly = (pts, fill, stroke, lw) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); } };
    const seg = (a, b, c, w) => { ctx.strokeStyle = c; ctx.lineWidth = w || 1; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); };
    ctx.save(); ctx.translate(u.x, u.y);
    if (sel) { ctx.strokeStyle = isAlly ? '#4ade80' : '#ef4444'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 5, def.radius * 1.9 + 6, def.radius * 0.95 + 4, 0, 0, 6.3); ctx.stroke(); }
    // water shadow + wake
    ctx.fillStyle = 'rgba(8,40,60,0.28)'; ctx.beginPath(); ctx.ellipse(1, 5, def.radius * 1.7, def.radius * 0.8, 0, 0, 6.3); ctx.fill();
    if (moving) {
        ctx.fillStyle = 'rgba(235,248,250,0.55)';
        for (let i = 1; i <= 5; i++) { const b = P(-def.radius * 0.9 - i * 6, 0, 0), wv = Math.sin(t * 6 - i) * 2; ctx.globalAlpha = 0.6 - i * 0.1; ctx.beginPath(); ctx.ellipse(b[0], b[1] + 4 + wv * 0.3, 3 + i * 1.8, 1.4 + i * 0.5, 0, 0, 6.3); ctx.fill(); }
        ctx.globalAlpha = 0.8; const bw = P(def.radius * 1.15, 0, 0); ctx.beginPath(); ctx.ellipse(bw[0], bw[1] + 4, 5, 2.2, 0, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1;
        if (Math.random() < 0.05) spawnParticle(u.x - cf * def.radius, u.y - sf * def.radius * 0.6 + 4, '#e8f6f8', 1);
    }
    // ---- ship tables
    const A = {   // [halfLength, halfWidth, height, hullColour, deckColour, bowSharpness]
        fishing_ship: [20, 7, 4, '#8a5a30', '#c4a070', 2.0], transport_ship: [27, 10, 7, '#6e4a2a', '#b18d62', 2.4], trade_cog: [27, 10, 7, '#7c5530', '#c9a56d', 2.4],
        galley: [34, 6.2, 4.5, '#6a4426', '#b8935f', 1.6], fire_galley: [33, 6.4, 4.5, '#4a2a22', '#8c6a4a', 1.6], demo_raft: [17, 8, 3, '#6b4a2a', '#b18d62', 4],
        cannon_galleon: [38, 11.5, 10, '#4c3320', '#a98258', 2.6], longboat: [34, 6.6, 4.6, '#7a5030', '#c9a56d', 1.5], turtle_ship: [32, 11, 7, '#4b4f44', '#6d7365', 2.4],
        caravel: [32, 8.5, 7, '#7a5636', '#c4a070', 2.1], thirisadai: [33, 8.5, 6.5, '#8b3e22', '#c9a56d', 1.9], dromon: [35, 7, 5, '#8a6a3a', '#cdb07a', 1.55]
    }[kind] || [28, 9, 5, '#6a4426', '#b8935f', 2];
    let [Lh, Wh, Hh, hullC, deckC, bowS] = A;
    if (kind === 'trade_cog' || kind === 'transport_ship' || kind === 'galley' || kind === 'longboat' || kind === 'dromon') { if (S.fam === 'japan' || S.fam === 'pagoda' || S.fam === 'burma') hullC = '#7d2a1c'; else if (S.fam === 'arab' || S.fam === 'persian' || S.fam === 'dome') hullC = '#5a3a24'; }
    const lift = (pts, z) => pts.map(p => P(p[0], p[1], z));
    const outline = hullOutline24(Lh, Wh, bowS, 1);
    // far-side oars first
    const oared = kind === 'galley' || kind === 'fire_galley' || kind === 'longboat' || kind === 'dromon' || kind === 'turtle_ship' || kind === 'thirisadai';
    const drawOars = side => {
        const n = kind === 'longboat' ? 8 : (kind === 'turtle_ship' ? 5 : 7), ph = (moving ? t * 6 : 0);
        for (let i = 0; i < n; i++) {
            const l = -Lh * 0.62 + (i / (n - 1)) * Lh * 1.15, sw = Math.sin(ph + i * 0.6) * (moving ? 3.5 : 0.6), w0 = side * (Wh * 0.82);
            const a = P(l, w0, Hh + 1), b = P(l + sw, side * (Wh + 8), 0);
            seg(a, b, '#3a2616', 1.5); ctx.fillStyle = '#c9a56d'; ctx.beginPath(); ctx.ellipse(b[0], b[1], 1.8, 1.1, 0, 0, 6.3); ctx.fill();
        }
    };
    if (oared) drawOars(-near);
    // hull: stacked slices from the waterline up
    const slices = 5;
    for (let i = 0; i <= slices; i++) {
        const z = i / slices * Hh, sh = i / slices, c = shadeHexColor(hullC, -34 + sh * 40), insetK = 1 - 0.05 * (1 - sh);
        poly(lift(outline.map(p => [p[0] * insetK, p[1] * insetK]), z), c, i === 0 ? OUTL24 : null, 1.2);
    }
    // plank lines
    ctx.strokeStyle = 'rgba(20,10,4,0.38)'; ctx.lineWidth = 0.8; ctx.beginPath();
    for (let i = 1; i < slices; i++) { const pp = lift(outline, i / slices * Hh); pp.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); } ctx.stroke();
    // deck + rail
    const deckPts = lift(outline.map(p => [p[0] * 0.9, p[1] * 0.8]), Hh);
    poly(lift(outline, Hh), shadeHexColor(hullC, 6), OUTL24, 1.3);
    poly(deckPts, deckC, 'rgba(30,18,8,0.7)', 0.9);
    ctx.strokeStyle = 'rgba(70,45,22,0.55)'; ctx.lineWidth = 0.7;
    for (let l = -Lh * 0.8; l < Lh * 0.9; l += 4.2) { const a = P(l, -Wh * 0.7, Hh), b = P(l, Wh * 0.7, Hh); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
    // team colour band along the rail and a stern flag
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath(); lift(outline, Hh + 0.6).forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.stroke();
    ctx.strokeStyle = S.trim || '#3a2514'; ctx.lineWidth = 0.9; ctx.beginPath(); lift(outline, Hh + 1.6).forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.stroke();
    const sail = (lm, hw, z1, z2, c1, c2, billow, stripe) => {   // a square sail across the ship
        const wv = Math.sin(t * 2 + u.id + lm) * 0.8 + billow;
        const q = [P(lm, -hw, z1), P(lm, hw, z1), P(lm + wv * 1.2, hw * 0.92, z2), P(lm + wv * 1.2, -hw * 0.92, z2)];
        const bl = P(lm + billow * 0.6, 0, (z1 + z2) / 2 - 1.5);
        ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1]); ctx.lineTo(q[1][0], q[1][1]); ctx.lineTo(q[2][0], q[2][1]); ctx.quadraticCurveTo(bl[0], bl[1] - 4, q[3][0], q[3][1]); ctx.closePath();
        const g = ctx.createLinearGradient(q[0][0], q[2][1], q[1][0], q[0][1]); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = OUTL24; ctx.lineWidth = 1; ctx.stroke();
        if (stripe) { const m1 = P(lm, -hw, z1 + (z2 - z1) * 0.42), m2 = P(lm, hw, z1 + (z2 - z1) * 0.42), m3 = P(lm, hw, z1 + (z2 - z1) * 0.7), m4 = P(lm, -hw, z1 + (z2 - z1) * 0.7); poly([m1, m2, m3, m4], stripe, null); }
        seg(q[2], q[3], '#3a2616', 1.4);
    };
    const lateen = (lm, len, z0, z1, c) => {   // a triangular sail along the ship
        const top = P(lm - len * 0.2, 0, z1), foot1 = P(lm - len * 0.7, 0, z0 + 2), foot2 = P(lm + len * 0.55, 0, z0 + 3), mid = P(lm, near * 1.2, (z0 + z1) / 2 - 1);
        ctx.beginPath(); ctx.moveTo(top[0], top[1]); ctx.quadraticCurveTo(mid[0] + near * 1.5, mid[1], foot2[0], foot2[1]); ctx.lineTo(foot1[0], foot1[1]); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = OUTL24; ctx.lineWidth = 1; ctx.stroke();
        seg(top, foot2, '#3a2616', 1.3);
    };
    const mast = (lm, h) => { const a = P(lm, 0, Hh), b = P(lm, 0, Hh + h); seg(a, b, '#3b2816', 2); return b; };
    const flag = (pt, c, w) => { const wv = Math.sin(t * 5 + u.id) * 2; ctx.beginPath(); ctx.moveTo(pt[0], pt[1]); ctx.lineTo(pt[0] - cf * w * 0.9 + wv * 0.4, pt[1] + 2 + wv * 0.3); ctx.lineTo(pt[0] - cf * w * 0.9, pt[1] + 7); ctx.lineTo(pt[0], pt[1] + 5); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = OUTL24; ctx.lineWidth = 0.8; ctx.stroke(); };
    const cream = '#ece1c3', cream2 = '#cdbf9a', sailMain = (S.sail || cream);
    const crew = (l, w, n) => { for (let i = 0; i < n; i++) { const p = P(l + i * 3.6, w * (i % 2 ? -1 : 1), Hh + 1), hd = P(l + i * 3.6, w * (i % 2 ? -1 : 1), Hh + 6); seg(p, hd, '#51412f', 2.6); ctx.fillStyle = skin9(civ); ctx.beginPath(); ctx.arc(hd[0], hd[1] - 1, 1.9, 0, 6.3); ctx.fill(); ctx.fillStyle = col; ctx.fillRect(hd[0] - 1.6, hd[1] + 1, 3.2, 3); } };
    const shields = (n, sc, c2) => { for (let i = 0; i < n; i++) { const l = -Lh * 0.72 + i / (n - 1) * Lh * 1.3; [-1, 1].forEach(sd => { const p = P(l, sd * Wh * 0.93, Hh + 2.4); ctx.fillStyle = i % 2 ? col : (c2 || '#e8e0cc'); ctx.beginPath(); ctx.arc(p[0], p[1], 2.7 * sc, 0, 6.3); ctx.fill(); ctx.strokeStyle = OUTL24; ctx.lineWidth = 0.7; ctx.stroke(); }); } };
    // ---- per ship
    if (kind === 'fishing_ship') {
        lateen(-2, 16, Hh, Hh + 22, cream);
        const top = mast(-2, 22); flag(top, col, 7);
        // net heap, fish basket and the fisher
        const nb = P(Lh * 0.38, 0, Hh + 2); ctx.fillStyle = '#3f6b58'; ctx.beginPath(); ctx.ellipse(nb[0], nb[1], 5, 2.6, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 0.6; ctx.stroke();
        const fb = P(-Lh * 0.5, 0, Hh + 2); ctx.fillStyle = '#9b6a36'; ctx.beginPath(); ctx.ellipse(fb[0], fb[1], 3.4, 2, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OUTL24; ctx.stroke();
        if ((u.carryAmount || 0) > 2) { ctx.fillStyle = '#9fd0e6'; for (let i = 0; i < Math.min(4, 1 + (u.carryAmount / 4 | 0)); i++) { ctx.beginPath(); ctx.ellipse(fb[0] - 1.5 + i * 1.3, fb[1] - 1.5, 2.1, 0.9, 0.3 * i, 0, 6.3); ctx.fill(); } }
        crew(Lh * 0.1, Wh * 0.1, 1);
        if (u.state === 'fishing24' && u.workT24 && Math.hypot(u._fx - u.x, u._fy - u.y) < 60) { const a = P(Lh * 0.05, Wh, Hh + 5), b = P(Lh * 0.05, Wh + 15, -2); seg(a, b, '#7a5a2a', 1.2); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.beginPath(); ctx.ellipse(b[0], b[1] + 2, 4 + Math.sin(t * 4) * 1.4, 1.6, 0, 0, 6.3); ctx.fill(); }
    } else if (kind === 'transport_ship' || kind === 'trade_cog') {
        const trade = kind === 'trade_cog', fore = P(-0, 0, 0);
        // stern castle + fore castle
        const castle = (l0, l1, z) => poly([P(l0, -Wh * 0.7, Hh), P(l1, -Wh * 0.7, Hh), P(l1, Wh * 0.7, Hh), P(l0, Wh * 0.7, Hh), P(l0, Wh * 0.7, Hh + z), P(l1, Wh * 0.7, Hh + z), P(l1, -Wh * 0.7, Hh + z), P(l0, -Wh * 0.7, Hh + z)].slice(4), shadeHexColor(hullC, 15), OUTL24, 1);
        const sternTop = [P(-Lh * 0.95, -Wh * 0.72, Hh), P(-Lh * 0.52, -Wh * 0.72, Hh), P(-Lh * 0.52, Wh * 0.72, Hh), P(-Lh * 0.95, Wh * 0.72, Hh)];
        const sternHi = sternTop.map(p => [p[0], p[1] - 5]);
        poly([sternTop[0], sternTop[1], sternHi[1], sternHi[0]], shadeHexColor(hullC, 8), OUTL24, 1); poly([sternTop[1], sternTop[2], sternHi[2], sternHi[1]], shadeHexColor(hullC, -4), OUTL24, 1); poly([sternHi[0], sternHi[1], sternHi[2], sternHi[3]], shadeHexColor(deckC, -6), OUTL24, 1);
        const top = mast(Lh * 0.05, 36); sail(Lh * 0.05, 14, Hh + 9, Hh + 34, sailMain, cream2, 2, trade ? '#c9a24a' : null);
        const s2 = P(Lh * 0.05, 0, Hh + 22); ctx.fillStyle = col; ctx.fillRect(s2[0] - 5, s2[1] - 4, 10, 8); ctx.strokeStyle = OUTL24; ctx.lineWidth = 0.9; ctx.strokeRect(s2[0] - 5, s2[1] - 4, 10, 8);
        flag(top, col, 8);
        if (trade) { [[Lh * 0.5, 3], [Lh * 0.62, -4], [-Lh * 0.28, 4], [-Lh * 0.28, -4]].forEach(([l, w], i) => { const p = P(l, w, Hh + 1.5); ctx.fillStyle = i % 2 ? '#a77a3a' : '#c9a24a'; ctx.fillRect(p[0] - 3.2, p[1] - 4, 6.4, 5); ctx.strokeStyle = OUTL24; ctx.lineWidth = 0.8; ctx.strokeRect(p[0] - 3.2, p[1] - 4, 6.4, 5); }); }
        else { const n = (u.cargo || []).length; for (let i = 0; i < Math.min(6, n); i++) { const p = P(Lh * 0.45 - i * 3.5, (i % 2 ? 4 : -4), Hh + 1); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p[0], p[1] - 4, 2.4, 0, 6.3); ctx.fill(); ctx.strokeStyle = OUTL24; ctx.lineWidth = 0.7; ctx.stroke(); } }
    } else if (kind === 'galley' || kind === 'longboat' || kind === 'dromon' || kind === 'thirisadai') {
        const lm = kind === 'dromon' ? -Lh * 0.1 : 0;
        const prow = P(Lh * 1.02, 0, Hh + 1), tip = P(Lh * 1.17, 0, Hh + (kind === 'longboat' ? 14 : 4));
        if (kind === 'longboat') { seg(P(Lh * 0.96, 0, Hh), tip, '#6b3f1d', 3); ctx.fillStyle = '#b8a070'; ctx.beginPath(); ctx.arc(tip[0], tip[1] - 2, 3.2, 0, 6.3); ctx.fill(); ctx.strokeStyle = OUTL24; ctx.lineWidth = 0.9; ctx.stroke(); const st = P(-Lh * 1.02, 0, Hh + 11); seg(P(-Lh * 0.96, 0, Hh), st, '#6b3f1d', 3); }
        else if (kind === 'thirisadai') { const hk = P(Lh * 1.08, 0, Hh + 12); seg(prow, hk, '#d1a63a', 3); ctx.fillStyle = '#d1a63a'; ctx.beginPath(); ctx.arc(hk[0], hk[1], 3, 0, 6.3); ctx.fill(); const st = P(-Lh * 1.02, 0, Hh + 10); seg(P(-Lh * 0.96, 0, Hh), st, '#d1a63a', 3); }
        else { seg(P(Lh * 0.96, 0, Hh), P(Lh * 1.2, 0, Hh + 1.2), '#6b4a2a', 2.6); ctx.fillStyle = '#c0c6cc'; ctx.beginPath(); ctx.arc(P(Lh * 1.2, 0, Hh + 1.2)[0], P(Lh * 1.2, 0, Hh + 1.2)[1], 2.1, 0, 6.3); ctx.fill(); }
        shields(kind === 'longboat' ? 8 : 6, 1, kind === 'thirisadai' ? '#d1a63a' : null);
        if (kind === 'longboat') { const top = mast(lm, 32); sail(lm, 11, Hh + 8, Hh + 31, cream, cream2, 1.2, null); const sc = P(lm, 0, Hh + 20); ctx.fillStyle = col; ctx.fillRect(sc[0] - 8, sc[1] - 5, 16, 3.2); ctx.fillRect(sc[0] - 8, sc[1] + 1, 16, 3.2); flag(top, col, 7); }
        else if (kind === 'thirisadai') { const top = mast(lm, 30); sail(lm, 12, Hh + 8, Hh + 29, '#d9b94a', '#b8872b', 1.5, col); flag(top, col, 8); }
        else if (kind === 'dromon') { const top = mast(lm, 28); lateen(lm, 20, Hh + 2, Hh + 29, cream); flag(top, col, 8); const tube = P(Lh * 0.8, 0, Hh + 3); ctx.fillStyle = '#3d3a3a'; const b2 = P(Lh * 1.0, 0, Hh + 3.5); seg(P(Lh * 0.62, 0, Hh + 3), b2, '#6b5a3a', 3.4); if (attacking) { for (let i = 0; i < 6; i++) { const q = P(Lh * 1.05 + i * 5 + Math.sin(t * 20 + i) * 1.5, Math.sin(t * 17 + i) * 2.5, Hh + 3); ctx.fillStyle = i < 3 ? 'rgba(255,200,60,0.9)' : 'rgba(240,90,20,0.8)'; ctx.beginPath(); ctx.arc(q[0], q[1], 3.4 - i * 0.35, 0, 6.3); ctx.fill(); } } }
        else { const top = mast(lm, 27); lateen(lm, 20, Hh + 1, Hh + 27, cream); flag(top, col, 7); }
        crew(-Lh * 0.1, Wh * 0.3, 3);
    } else if (kind === 'fire_galley') {
        const top = mast(-Lh * 0.1, 24); lateen(-Lh * 0.1, 17, Hh + 1, Hh + 23, '#5a2b1f'); flag(top, col, 7);
        shields(5, 0.9, '#2a1a14');
        // brazier at the bow with a flame
        const br = P(Lh * 0.72, 0, Hh + 4); ctx.fillStyle = '#2a2523'; ctx.beginPath(); ctx.ellipse(br[0], br[1], 5, 2.6, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OUTL24; ctx.stroke();
        for (let i = 0; i < 3; i++) { const h = 8 + Math.sin(t * 14 + i * 2 + u.id) * 3 + (attacking ? 5 : 0); ctx.fillStyle = i === 0 ? 'rgba(255,100,20,0.95)' : (i === 1 ? 'rgba(255,170,40,0.95)' : 'rgba(255,235,120,0.95)'); ctx.beginPath(); ctx.moveTo(br[0] - 4 + i, br[1]); ctx.quadraticCurveTo(br[0] + (i - 1) * 2, br[1] - h * (1 - i * 0.22), br[0] + 4 - i, br[1]); ctx.fill(); }
        seg(P(Lh * 0.74, 0, Hh + 3), P(Lh * 1.08, 0, Hh + 3), '#5a4a3a', 3);
        if (attacking) { for (let i = 0; i < 5; i++) { const q = P(Lh * 1.1 + i * 4, Math.sin(t * 19 + i) * 2, Hh + 3); ctx.fillStyle = i < 2 ? 'rgba(255,220,80,0.95)' : 'rgba(240,90,20,0.8)'; ctx.beginPath(); ctx.arc(q[0], q[1], 3 - i * 0.35, 0, 6.3); ctx.fill(); } }
        crew(-Lh * 0.45, Wh * 0.3, 2); drawOars(near);
    } else if (kind === 'demo_raft') {
        // logs lashed together, powder barrels with a burning fuse
        ctx.fillStyle = '#5a3a1f'; for (let i = -2; i <= 2; i++) { const a = P(-Lh * 0.9, i * 3.2, Hh + 0.5), b = P(Lh * 0.9, i * 3.2, Hh + 0.5); seg(a, b, i % 2 ? '#7a5230' : '#6b4524', 3.4); }
        [[-Lh * 0.3, -2.4], [Lh * 0.2, 2.2], [Lh * 0.05, -0.4]].forEach(([l, w], i) => { const p = P(l, w, Hh + 3); ctx.fillStyle = '#5a3a1f'; ctx.fillRect(p[0] - 3.6, p[1] - 6, 7.2, 8); ctx.strokeStyle = OUTL24; ctx.lineWidth = 0.9; ctx.strokeRect(p[0] - 3.6, p[1] - 6, 7.2, 8); ctx.fillStyle = '#c9a24a'; ctx.fillRect(p[0] - 3.6, p[1] - 4, 7.2, 1); ctx.fillRect(p[0] - 3.6, p[1] - 0.5, 7.2, 1); if (i === 2) { ctx.strokeStyle = '#d6c8a0'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 6); ctx.lineTo(p[0] + 3, p[1] - 9); ctx.stroke(); ctx.fillStyle = Math.sin(t * 30) > 0 ? '#fff5a0' : '#f97316'; ctx.beginPath(); ctx.arc(p[0] + 3, p[1] - 9, 1.9 + Math.sin(t * 25) * 0.4, 0, 6.3); ctx.fill(); } });
        flag(mast(-Lh * 0.6, 12), col, 5);
    } else if (kind === 'cannon_galleon') {
        // three masts, square sails, gun ports, a tall stern
        const sternTop = [P(-Lh * 0.98, -Wh * 0.78, Hh), P(-Lh * 0.45, -Wh * 0.78, Hh), P(-Lh * 0.45, Wh * 0.78, Hh), P(-Lh * 0.98, Wh * 0.78, Hh)], hi = sternTop.map(p => [p[0], p[1] - 9]);
        poly([sternTop[0], sternTop[1], hi[1], hi[0]], shadeHexColor(hullC, 10), OUTL24, 1); poly([sternTop[1], sternTop[2], hi[2], hi[1]], shadeHexColor(hullC, -2), OUTL24, 1); poly(hi, deckC, OUTL24, 1);
        [[-0.4, 18, 0.9], [0.1, 24, 1.0], [0.55, 17, 0.8]].forEach(([k, h, wd], i) => { const lm = Lh * k; const top = mast(lm, h + 14); sail(lm, 12 * wd, Hh + 4, Hh + h + 10, cream, cream2, 1.6, null); if (i === 1) { const sc = P(lm, 0, Hh + h * 0.55); ctx.fillStyle = col; ctx.fillRect(sc[0] - 7, sc[1] - 4, 14, 8); ctx.strokeStyle = OUTL24; ctx.lineWidth = 0.8; ctx.strokeRect(sc[0] - 7, sc[1] - 4, 14, 8); flag(top, col, 9); } });
        for (let i = 0; i < 4; i++) [-1, 1].forEach(sd => { const p = P(-Lh * 0.1 + i * 6.5, sd * Wh * 0.96, Hh * 0.6); ctx.fillStyle = '#17100b'; ctx.fillRect(p[0] - 2.2, p[1] - 1.6, 4.4, 3.2); if (attacking && i === (u.id % 4)) { ctx.fillStyle = 'rgba(255,220,120,0.9)'; ctx.beginPath(); ctx.arc(p[0] + sd * 3, p[1], 3, 0, 6.3); ctx.fill(); } });
        seg(P(Lh * 0.95, 0, Hh), P(Lh * 1.25, 0, Hh + 10), '#5a3a1f', 3);
    } else if (kind === 'turtle_ship') {
        // the armoured shell roof with spikes, a dragon head and smoke
        const shell = lift(outline.map(p => [p[0] * 0.8, p[1] * 0.8]), Hh + 5);
        poly(shell, '#5d6455', OUTL24, 1.2);
        const dome = lift(outline.map(p => [p[0] * 0.62, p[1] * 0.62]), Hh + 9); poly(dome, '#737a66', OUTL24, 1);
        ctx.strokeStyle = 'rgba(20,24,18,0.55)'; ctx.lineWidth = 0.8; for (let l = -Lh * 0.5; l < Lh * 0.6; l += 7) { const a = P(l, -Wh * 0.5, Hh + 9), b = P(l + 3, Wh * 0.5, Hh + 9); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
        for (let i = 0; i < 9; i++) { const l = -Lh * 0.5 + i / 8 * Lh * 1.0, w = (i % 2 ? 1 : -1) * Wh * 0.45, a = P(l, w, Hh + 9), b = P(l, w, Hh + 15); seg(a, b, '#c7ccbf', 1.4); }
        const hd = P(Lh * 1.0, 0, Hh + 6); ctx.fillStyle = '#b8473a'; ctx.beginPath(); ctx.ellipse(hd[0], hd[1] - 3, 5.4, 4.4, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = OUTL24; ctx.lineWidth = 1; ctx.stroke(); ctx.fillStyle = '#f5e6a0'; ctx.fillRect(hd[0] - 1.5, hd[1] - 5, 1.8, 1.8);
        for (let i = 0; i < 3; i++) { const ph = (t * 0.7 + i / 3) % 1; ctx.fillStyle = `rgba(210,210,210,${0.45 * (1 - ph)})`; ctx.beginPath(); ctx.arc(hd[0], hd[1] - 8 - ph * 16, 2.5 + ph * 4, 0, 6.3); ctx.fill(); }
        flag(mast(-Lh * 0.5, 16), col, 7); drawOars(near);
    } else if (kind === 'caravel') {
        const top1 = mast(Lh * 0.28, 32), top2 = mast(-Lh * 0.28, 26);
        lateen(Lh * 0.28, 22, Hh + 1, Hh + 32, cream); lateen(-Lh * 0.28, 18, Hh + 1, Hh + 26, cream);
        const sc = P(Lh * 0.26, 0, Hh + 16); ctx.fillStyle = col; ctx.fillRect(sc[0] - 1.2, sc[1] - 6, 2.4, 12); ctx.fillRect(sc[0] - 5, sc[1] - 1.5, 10, 2.4);
        flag(top1, col, 8); flag(top2, col, 6);
        seg(P(Lh * 0.9, 0, Hh), P(Lh * 1.2, 0, Hh + 3), '#6b4a2a', 3); crew(-Lh * 0.05, Wh * 0.4, 2);
    }
    // ---- near-side oars come last
    if (oared && kind !== 'fire_galley' && kind !== 'turtle_ship') drawOars(near);
    ctx.restore();
    // damage smoke + hp bar
    if (u.hp < u.maxHp * 0.5) { for (let i = 0; i < 2; i++) { const ph = (t * 0.6 + i * 0.5 + u.id * 0.1) % 1; ctx.fillStyle = `rgba(40,40,40,${0.4 * (1 - ph)})`; ctx.beginPath(); ctx.arc(u.x + (i ? 8 : -6), u.y - 14 - ph * 26, 3 + ph * 7, 0, 6.3); ctx.fill(); } }
    if (u.hp < u.maxHp || sel) {
        const bw = 30, by = u.y - def.radius - 26;
        ctx.fillStyle = '#09090b'; ctx.fillRect(u.x - bw / 2, by, bw, 4);
        ctx.fillStyle = isAlly ? '#22c55e' : '#ef4444'; ctx.fillRect(u.x - bw / 2, by, bw * Math.max(0, u.hp / u.maxHp), 4);
        if (u.cargo && u.cargo.length) { ctx.fillStyle = '#bae6fd'; ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(u.cargo.length + '/' + def.cap, u.x, by - 3); }
    }
}
const _du24 = drawUnit;
drawUnit = function (u) { if (u.naval) { drawShip24(u); return; } _du24(u); };

// ------------------------------------------------------------ the Dock
function paintDock24(b) {
    const fac = factions[b.owner] || factions.player, civ = fac.civ, S = CIV19[civ] || CIV19.franks, h = b.size / 2, t = nowS();
    const sel = selectedEntities.some(e => e.id === b.id), a = b.ang24 || 0, ca = Math.cos(a), sa = Math.sin(a);
    const prog = b.built ? 1 : Math.max(0.1, b.buildProgress / b.buildTime);
    ctx.save(); ctx.translate(b.x, b.y);
    if (sel) { ctx.strokeStyle = isAllied(b.owner, 'player') ? '#4ade80' : '#ef4444'; ctx.lineWidth = 2.5; ctx.strokeRect(-h - 4, -h - 4, b.size + 8, b.size + 8); }
    if (!b.built) ctx.globalAlpha = 0.45 + prog * 0.5;
    // pier: planks reaching into the water
    const len = h + 62, wd = 15, px = (l, w) => [ca * l - sa * w, (sa * l + ca * w) * 0.82];
    const quad = (l0, l1, w0, w1, c, z) => { const q = [px(l0, w0), px(l1, w0), px(l1, w1), px(l0, w1)].map(p => [p[0], p[1] - (z || 0)]); ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = OUTL24; ctx.lineWidth = 1; ctx.stroke(); };
    ctx.fillStyle = 'rgba(8,40,60,0.28)'; { const q = [px(0, -wd - 3), px(len + 4, -wd - 3), px(len + 4, wd + 3), px(0, wd + 3)]; ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p[0] + 3, p[1] + 6) : ctx.moveTo(p[0] + 3, p[1] + 6)); ctx.fill(); }
    quad(h * 0.2, len, -wd, wd, '#7b5733', 0); quad(h * 0.2, len, -wd, wd, '#a8814f', 3);
    ctx.strokeStyle = 'rgba(60,38,18,0.55)'; ctx.lineWidth = 0.9; for (let l = h * 0.2 + 5; l < len; l += 7) { const p1 = px(l, -wd), p2 = px(l, wd); ctx.beginPath(); ctx.moveTo(p1[0], p1[1] - 3); ctx.lineTo(p2[0], p2[1] - 3); ctx.stroke(); }
    for (let l = h * 0.7; l <= len; l += 24) [-wd, wd].forEach(w => { const p = px(l, w); ctx.strokeStyle = '#3f2a16'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p[0], p[1] - 3); ctx.lineTo(p[0], p[1] - 12); ctx.stroke(); ctx.fillStyle = '#c9a56d'; ctx.beginPath(); ctx.arc(p[0], p[1] - 12, 2.2, 0, 6.3); ctx.fill(); });
    // warehouse
    const hw = h * 0.62, hh = 22 * prog, base = [[-hw, -hw * 0.55], [hw, -hw * 0.55], [hw, hw * 0.55], [-hw, hw * 0.55]];
    const wall = S.wall || '#c9b48a', roof = S.roof || '#8a3b24';
    ctx.fillStyle = shadeHexColor(wall, -24); ctx.beginPath(); ctx.moveTo(-hw, hw * 0.55 - hh); ctx.lineTo(-hw, hw * 0.55); ctx.lineTo(hw, hw * 0.55); ctx.lineTo(hw, hw * 0.55 - hh); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUTL24; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.fillStyle = wall; ctx.beginPath(); ctx.moveTo(-hw, -hw * 0.55 - hh); ctx.lineTo(hw, -hw * 0.55 - hh); ctx.lineTo(hw, hw * 0.55 - hh); ctx.lineTo(-hw, hw * 0.55 - hh); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,40,20,0.4)'; ctx.lineWidth = 0.8; for (let x = -hw + 6; x < hw; x += 7) { ctx.beginPath(); ctx.moveTo(x, hw * 0.55 - hh); ctx.lineTo(x, hw * 0.55); ctx.stroke(); }
    ctx.fillStyle = '#2a1c10'; ctx.fillRect(-6, hw * 0.55 - 14 * prog, 12, 14 * prog);
    ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(-hw - 5, hw * 0.55 - hh + 1); ctx.lineTo(0, -hw * 0.55 - hh - 18 * prog); ctx.lineTo(hw + 5, hw * 0.55 - hh + 1); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUTL24; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.fillStyle = shadeHexColor(roof, -22); ctx.beginPath(); ctx.moveTo(0, -hw * 0.55 - hh - 18 * prog); ctx.lineTo(hw + 5, hw * 0.55 - hh + 1); ctx.lineTo(0, hw * 0.55 - hh + 1); ctx.closePath(); ctx.fill();
    ctx.fillStyle = fac.color; ctx.fillRect(-hw + 2, hw * 0.55 - hh + 3, hw * 2 - 4, 3);
    if (b.built) {
        // crane, crates, net rack, lantern
        const cp = px(h * 0.55, wd + 6); ctx.strokeStyle = '#3f2a16'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cp[0], cp[1]); ctx.lineTo(cp[0], cp[1] - 30); ctx.lineTo(cp[0] + ca * 20, cp[1] - 30 + sa * 6); ctx.stroke();
        ctx.strokeStyle = '#d6c8a0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cp[0] + ca * 20, cp[1] - 30 + sa * 6); ctx.lineTo(cp[0] + ca * 20, cp[1] - 14 + Math.sin(t * 1.5) * 1.5); ctx.stroke(); ctx.fillStyle = '#a77a3a'; ctx.fillRect(cp[0] + ca * 20 - 4, cp[1] - 14 + Math.sin(t * 1.5) * 1.5, 8, 6);
        [[-hw - 10, hw * 0.4, '#a77a3a'], [-hw - 3, hw * 0.55 + 8, '#c9a24a'], [hw * 0.2, hw * 0.55 + 10, '#8a6030']].forEach(([x, y, c], i) => { ctx.fillStyle = c; ctx.fillRect(x - 5, y - 8, 10, 9); ctx.strokeStyle = OUTL24; ctx.lineWidth = 0.9; ctx.strokeRect(x - 5, y - 8, 10, 9); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x - 5, y - 4, 10, 1); });
        ctx.strokeStyle = '#3f2a16'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(hw + 10, 4); ctx.lineTo(hw + 10, -14); ctx.moveTo(hw + 26, 4); ctx.lineTo(hw + 26, -14); ctx.moveTo(hw + 8, -12); ctx.lineTo(hw + 28, -12); ctx.stroke(); ctx.fillStyle = 'rgba(70,110,100,0.8)'; ctx.fillRect(hw + 11, -11, 14, 9);
        ctx.strokeStyle = 'rgba(240,240,240,0.5)'; ctx.lineWidth = 0.6; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(hw + 11 + i * 4, -11); ctx.lineTo(hw + 11 + i * 4, -2); ctx.stroke(); }
        const lp = px(len - 6, wd); ctx.fillStyle = `rgba(255,214,120,${0.55 + Math.sin(t * 3 + b.id) * 0.1})`; ctx.beginPath(); ctx.arc(lp[0], lp[1] - 16, 7, 0, 6.3); ctx.fill(); ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(lp[0], lp[1] - 16, 2.6, 0, 6.3); ctx.fill();
        // pennant on the roof
        ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -hw * 0.55 - hh - 18); ctx.lineTo(0, -hw * 0.55 - hh - 36); ctx.stroke();
        const w2 = Math.sin(t * 4 + b.id) * 2; ctx.fillStyle = fac.color; ctx.beginPath(); ctx.moveTo(0, -hw * 0.55 - hh - 36); ctx.lineTo(13, -hw * 0.55 - hh - 33 + w2); ctx.lineTo(0, -hw * 0.55 - hh - 28); ctx.closePath(); ctx.fill(); ctx.strokeStyle = OUTL24; ctx.lineWidth = 0.8; ctx.stroke();
    } else { ctx.strokeStyle = 'rgba(190,140,60,0.9)'; ctx.lineWidth = 1.6; for (const x of [-hw - 4, hw + 4]) { ctx.beginPath(); ctx.moveTo(x, hw * 0.6); ctx.lineTo(x, hw * 0.6 - 38 * Math.min(1, prog + 0.2)); ctx.stroke(); } }
    ctx.globalAlpha = 1; ctx.restore();
    const bx = b.x - 26, by = b.y - h - 26;
    if (!b.built || b.hp < b.maxHp || sel) {
        ctx.fillStyle = '#09090b'; ctx.fillRect(bx, by, 52, 6); ctx.fillStyle = !b.built ? '#facc15' : (isAllied(b.owner, 'player') ? '#22c55e' : '#ef4444');
        ctx.fillRect(bx, by, 52 * Math.max(0, !b.built ? b.buildProgress / b.buildTime : b.hp / b.maxHp), 6);
    }
}
const _db24 = drawBuilding;
drawBuilding = function (b) { if (b.type === 'dock') { paintDock24(b); return; } _db24(b); };

// ------------------------------------------------------------ fish
const _drn24 = drawResourceNode;
drawResourceNode = function (res) {
    if (res.type !== 'fish') { _drn24(res); return; }
    const t = nowS(), n = 3 + (res.id % 2), full = Math.max(0.35, res.amount / res.maxAmount);
    ctx.save(); ctx.translate(res.x, res.y);
    ctx.strokeStyle = 'rgba(235,250,255,0.35)'; ctx.lineWidth = 1; const rp = (t * 0.7 + res.id * 0.3) % 1; ctx.beginPath(); ctx.ellipse(0, 2, 8 + rp * 12, 3.5 + rp * 5, 0, 0, 6.3); ctx.stroke();
    for (let i = 0; i < n; i++) {
        const a = t * 0.9 + i * 2.1 + res.id, x = Math.cos(a) * (7 + i * 2.5), y = Math.sin(a * 1.3) * 5 + i * 1.5, dir = -Math.sin(a) > 0 ? 1 : -1, s = (0.8 + 0.25 * i) * full + 0.3;
        ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
        ctx.fillStyle = i % 2 ? '#e8b04a' : '#8cc6e0'; ctx.strokeStyle = 'rgba(10,30,45,0.8)'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.ellipse(0, 0, 5.2, 2.6, 0, 0, 6.3); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-4.4, 0); ctx.lineTo(-8, -2.6 + Math.sin(t * 9 + i) * 1.2); ctx.lineTo(-8, 2.6 + Math.sin(t * 9 + i) * 1.2); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.fillRect(2.4, -1, 1, 1); ctx.restore();
    }
    if (Math.sin(t * 2 + res.id * 5) > 0.93) { ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(Math.cos(res.id) * 8, -3, 1.6, 0, 6.3); ctx.fill(); }
    ctx.restore();
};

// ------------------------------------------------------------ the dock ghost shows which way the pier points
const _rg24b = renderGame;
renderGame = function () {
    _rg24b();
    if (buildPlacementType !== 'dock') return;
    const s = dockSite24(mouseWorld.x, mouseWorld.y, BUILDING_DEFS.dock.size);
    ctx.save(); ctx.scale(cameraZoom, cameraZoom); ctx.translate(-camera.x, -camera.y);
    if (s) { ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 3; ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(mouseWorld.x, mouseWorld.y); ctx.lineTo(s.px, s.py); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = 'rgba(125,211,252,0.7)'; ctx.beginPath(); ctx.arc(s.px, s.py, 9, 0, 6.3); ctx.fill(); }
    else { ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(0,0,0,0.8)'; ctx.fillText('A Dock must touch the water', mouseWorld.x + 1, mouseWorld.y - 62); ctx.fillStyle = '#fca5a5'; ctx.fillText('A Dock must touch the water', mouseWorld.x, mouseWorld.y - 63); }
    ctx.restore();
};
