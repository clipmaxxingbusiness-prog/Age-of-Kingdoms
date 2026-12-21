// v33.0 — thrown weapons look like what the soldier actually carries: javelins, throwing axes and chakrams
(function () {
    'use strict';
    ['skirmisher', 'gbeto'].forEach(k => { if (UNIT_DEFS[k]) UNIT_DEFS[k].projKind = 'javelin'; });
    if (UNIT_DEFS.axeman) UNIT_DEFS.axeman.projKind = 'axe';
    if (UNIT_DEFS.chakram_thrower) UNIT_DEFS.chakram_thrower.projKind = 'chakram';
    const _dp = drawProjectile;
    drawProjectile = function (p) {
        const k = p.kind;
        if (k !== 'javelin' && k !== 'axe' && k !== 'chakram') { _dp(p); return; }
        if (p.sx === undefined) { p.sx = p.x; p.sy = p.y; p.tot = Math.max(1, Math.hypot(p.tx - p.x, p.ty - p.y)); }
        const prog = Math.min(1, Math.max(0, 1 - Math.hypot(p.tx - p.x, p.ty - p.y) / p.tot));
        const L = Math.min(k === 'javelin' ? 34 : 26, p.tot * 0.14), lift = Math.sin(prog * Math.PI) * L;
        const a0 = Math.atan2(p.ty - p.y, p.tx - p.x), slope = Math.cos(prog * Math.PI) * Math.PI * L / p.tot;
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 3, 4.5, 2, 0, 0, 6.3); ctx.fill();   // shadow stays on the ground
        ctx.translate(p.x, p.y - lift);
        if (k === 'javelin') {
            ctx.rotate(Math.atan2(Math.sin(a0) - slope * 1, Math.cos(a0)));
            ctx.strokeStyle = '#7a5530'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-15, 0); ctx.lineTo(11, 0); ctx.stroke();       // shaft
            ctx.strokeStyle = '#a9794a'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(-15, -0.7); ctx.lineTo(11, -0.7); ctx.stroke();
            ctx.fillStyle = '#d1d5db'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(10, -3); ctx.lineTo(11, 0); ctx.lineTo(10, 3); ctx.closePath(); ctx.fill(); ctx.stroke();   // leaf head
            ctx.fillStyle = p.color || '#fff'; ctx.fillRect(-9, -1.8, 2.4, 3.6);                                                                                    // team binding
        } else if (k === 'axe') {
            ctx.rotate(prog * 14);
            ctx.strokeStyle = '#6b4423'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(7, 0); ctx.stroke();
            ctx.fillStyle = '#9ca3af'; ctx.strokeStyle = '#374151'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(3, -1); ctx.quadraticCurveTo(10, -8, 8, 1); ctx.lineTo(3, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = p.color || '#fff'; ctx.fillRect(-6, -1.6, 2.2, 3.2);
        } else {
            ctx.rotate(prog * 22);
            ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(0, 0, 6, 0, 6.3); ctx.stroke();
            ctx.strokeStyle = '#475569'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(0, 0, 7.3, 0, 6.3); ctx.stroke();
            ctx.fillStyle = p.color || '#fff'; ctx.fillRect(-1.5, -7.5, 3, 3);
        }
        ctx.restore();
    };
    console.log('v33 projectiles ok');
})();
