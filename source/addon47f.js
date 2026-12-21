// ======================================================================
// v47.0 — PHYSICS: soft crowd separation (spatial hash, heavier units resist, smooth pushes),
//         smooth start-up when units begin to walk, ballistic arrows (arc, lead the target, can miss).
// ======================================================================
(function () {
    // ---------- 1. crowd separation ----------
    window.SEP47 = function (dt) {
        const n = units.length; if (n < 2) return;
        const CS = 56, grid = new Map(), SO = window.SOLID28, k = Math.min(1, dt * 11);
        for (let i = 0; i < n; i++) { const u = units[i]; const key = ((u.x / CS) | 0) * 4096 + ((u.y / CS) | 0); let a = grid.get(key); if (!a) grid.set(key, a = []); a.push(u); }
        const mass = u => (u.state === 'moving' || u.state === 'idle' && u.targetPos) ? 1 : (u.state === 'attacking' || u.state === 'gathering' || u.state === 'building' || u.state === 'hunting') ? 1.7 : 2.3;
        for (let i = 0; i < n; i++) {
            const u1 = units[i], cx = (u1.x / CS) | 0, cy = (u1.y / CS) | 0;
            for (let gx = cx - 1; gx <= cx + 1; gx++) for (let gy = cy - 1; gy <= cy + 1; gy++) {
                const a = grid.get(gx * 4096 + gy); if (!a) continue;
                for (let m = 0; m < a.length; m++) {
                    const u2 = a[m]; if (u2.id <= u1.id) continue;
                    let dx = u2.x - u1.x, dy = u2.y - u1.y, dist = Math.hypot(dx, dy);
                    const minDist = u1.radius + u2.radius + (u1.type === 'villager' && u2.type === 'villager' ? 10 : 4);
                    if (dist >= minDist) continue;
                    if (dist < 0.01) { const a2 = (u1.id * 2.399 + u2.id) % 6.283; dx = Math.cos(a2); dy = Math.sin(a2); dist = 1; }
                    const nx = dx / dist, ny = dy / dist, ov = Math.min(minDist - dist, 6) * k * 0.55;
                    const m1 = mass(u1), m2 = mass(u2), w1 = m2 / (m1 + m2), w2 = m1 / (m1 + m2);
                    const ax = u1.x - nx * ov * w1 * 2, ay = u1.y - ny * ov * w1 * 2, bx = u2.x + nx * ov * w2 * 2, by = u2.y + ny * ov * w2 * 2;
                    if (!SO || !SO.pushOK || SO.pushOK(u1, ax, ay)) { u1.x = ax; u1.y = ay; }
                    if (!SO || !SO.pushOK || SO.pushOK(u2, bx, by)) { u2.x = bx; u2.y = by; }
                }
            }
        }
    };

    // ---------- 2. smooth start-up ----------
    const _mv = moveEntityTowards;
    moveEntityTowards = function (e, tx, ty, speed, dt) {
        if (e.naval || !(typeof gameTime === 'number')) return _mv(e, tx, ty, speed, dt);
        if (e._mt47 === undefined || gameTime - e._mt47 > 0.25) e._am47 = 0.4;
        e._mt47 = gameTime; e._am47 = Math.min(1, (e._am47 === undefined ? 1 : e._am47) + dt * 3.2);
        return _mv(e, tx, ty, speed * e._am47, dt);
    };

    // ---------- 3. ballistic arrows ----------
    const arcOf = p => Math.min(30, p.tot * 0.16);
    const _up = updateProjectiles;
    updateProjectiles = function (dt) {
        // arrows without a "kind" are plain arrows/bolts of archers & towers; siege shots keep the old behaviour
        for (let i = projectiles.length - 1; i >= 0; i--) {
            const p = projectiles[i];
            if (p.kind || p.isAnimalTarget || p.bal47 === false) continue;
            if (p.bal47 === undefined) {
                p.bal47 = true; p.sx = p.x; p.sy = p.y;
                const tg = units.find(u => u.id === p.targetId);
                if (tg) {
                    const sp = Math.max(60, p.speed || 350); let t = Math.hypot(tg.x - p.x, tg.y - p.y) / sp;
                    const vx = tg._vx47 || 0, vy = tg._vy47 || 0;
                    p.tx = tg.x + vx * t * 0.9; p.ty = tg.y + vy * t * 0.9;
                    p.tgR = (tg.radius || 8) + 9;
                } else if (!buildings.find(b => b.id === p.targetId)) { p.bal47 = false; continue; }
                else p.tgR = 0;
                p.tot = Math.max(1, Math.hypot(p.tx - p.x, p.ty - p.y));
            }
            const dx = p.tx - p.x, dy = p.ty - p.y, d = Math.hypot(dx, dy), st = p.speed * dt;
            if (d <= st + 3) {
                let tgt = units.find(u => u.id === p.targetId) || buildings.find(b => b.id === p.targetId);
                if (tgt && tgt.entityType === 'unit' && Math.hypot(tgt.x - p.tx, tgt.y - p.ty) > p.tgR) {
                    tgt = null;   // it walked out of the way: look for a neighbour, otherwise the arrow lands in the grass
                    for (const u of units) { if (u.hp > 0 && !isAllied(u.owner, p.owner || '') && Math.hypot(u.x - p.tx, u.y - p.ty) < (u.radius || 8) + 4) { tgt = u; break; } }
                }
                if (tgt && !(tgt.entityType === 'unit' && isAllied(tgt.owner, p.owner || '___') && p.owner)) { applyDamage(tgt, p.dmg, null); if (p.splash) splashHit18(p, tgt); spawnParticle(tgt.x, tgt.y, p.color, 4); }
                else spawnParticle(p.tx, p.ty, '#8a7a4a', 2);
                projectiles.splice(i, 1);
            } else { p.x += dx / d * st; p.y += dy / d * st; }
        }
        _up(dt);
    };
    // unit velocity estimate for aiming
    const _uu = updateUnits;
    updateUnits = function (dt) {
        for (const u of units) { if (u._px47 !== undefined && dt > 0) { u._vx47 = (u.x - u._px47) / dt * 0.6 + (u._vx47 || 0) * 0.4; u._vy47 = (u.y - u._py47) / dt * 0.6 + (u._vy47 || 0) * 0.4; } u._px47 = u.x; u._py47 = u.y; }
        return _uu(dt);
    };
    const _dp = drawProjectile;
    drawProjectile = function (p) {
        if (p.kind) return _dp(p);
        if (p.sx === undefined) { p.sx = p.x; p.sy = p.y; p.tot = Math.max(1, Math.hypot(p.tx - p.x, p.ty - p.y)); }
        const prog = Math.max(0, Math.min(1, 1 - Math.hypot(p.tx - p.x, p.ty - p.y) / p.tot)), A = arcOf(p);
        const lift = Math.sin(prog * Math.PI) * A, dl = Math.cos(prog * Math.PI) * Math.PI * A / p.tot;
        const a = Math.atan2(p.ty - p.sy, p.tx - p.sx);
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 2, 4.5, 1.6, a, 0, 6.3); ctx.fill();
        ctx.translate(p.x, p.y - lift); ctx.rotate(Math.atan2(Math.sin(a) - dl, Math.cos(a)));
        const g = ctx.createLinearGradient(-20, 0, 0, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.35)');
        ctx.fillStyle = g; ctx.fillRect(-20, -0.8, 20, 1.6);
        ctx.strokeStyle = '#e7d3a0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(6, 0); ctx.stroke();
        ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(4, -2.4); ctx.lineTo(4, 2.4); ctx.fill();
        ctx.fillStyle = p.color || '#fff'; ctx.fillRect(-8, -2, 3, 4);
        ctx.restore();
    };
})();
