// ======================================================================
// Beta 0.5.3 — ARTILLERY "FIRE AT A POINT" (like the little crosshair button in Cossacks 3).
// Select cannons / mangonels / trebuchets / hwachas -> press the crosshair button in the orders panel -> click the map.
// The guns walk into range if they must and then keep shelling that spot until you give them another order (or press Halt).
// Friendly units are never hurt. Buildings in the blast take damage too. A red X marks the spot (with the blast circle).
// ======================================================================
(function () {
    'use strict';
    if (typeof updateUnits !== 'function' || typeof FORM33 === 'undefined') { console.warn('fire65: missing hooks'); return; }
    const F = window.FIRE65 = { armed: false };
    const UD = u => UNIT_DEFS[u.type] || {};
    const isArt = u => { const d = UD(u); return !!(u && u.entityType === 'unit' && u.owner === 'player' && d.isSiege && d.isRanged && d.splash); };
    const guest = () => { try { return !!(window.MP38 && MP38.guest); } catch (e) { return false; } };
    const world = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / cameraZoom + camera.x, y: (e.clientY - r.top) / cameraZoom + camera.y }; };
    const toast = (m, k) => { try { showToast(m, k || 'amber'); } catch (e) { } };

    // ---------------------------------------------------------------- the order
    window.fireAt65 = function (x, y) {
        const arts = selectedEntities.filter(isArt); if (!arts.length) return;
        x = Math.max(10, Math.min(MAP_WIDTH - 10, x)); y = Math.max(10, Math.min(MAP_HEIGHT - 10, y));
        arts.forEach(u => { u.state = 'gfire65'; u.gx65 = Math.round(x); u.gy65 = Math.round(y); u.targetEntityId = null; u.targetPos = null; u.noAuto22 = false; });
        try { SoundEngine.playSFX('ui'); } catch (e) { }
        toast(arts.length + (arts.length > 1 ? ' guns are' : ' gun is') + ' shelling the marked spot. Give any other order (or Halt) to stop.', 'amber');
    };
    window.REMOTE48 = (window.REMOTE48 || []).concat(['fireAt65']);     // online: the guest's click is carried out by the host

    // ---------------------------------------------------------------- the guns firing (runs on the machine that simulates the game)
    function aimShot(u, d) {
        const R = d.splash || 60, sc = R * 0.3 + Math.hypot(u.gx65 - u.x, u.gy65 - u.y) * 0.03, a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * sc;
        const bonB = ((d.bonusVs || []).find(b => b.vs === 'building') || {}).add || 0;
        projectiles.push({
            x: u.x, y: u.y, tx: u.gx65 + Math.cos(a) * r, ty: u.gy65 + Math.sin(a) * r, targetId: -65, isAnimalTarget: false,
            speed: d.projSpeed || 300, dmg: u.atk * ((u._f48 && u._f48.atk) || 1), kind: d.projKind || null, splash: R, owner: u.owner,
            color: (factions[u.owner] && factions[u.owner].color) || '#60a5fa', ground65: true, bonB
        });
        try { SoundEngine.playSFX('arrow', u.x, u.y); } catch (e) { }
    }
    function fireStep(dt) {
        for (const u of units) {
            if (u.state !== 'gfire65') continue;
            if (u.hp <= 0 || u.garrisoned) continue;
            if (u.gx65 === undefined) { u.state = 'idle'; continue; }
            const d = UD(u), dx = u.gx65 - u.x, dy = u.gy65 - u.y, dist = Math.hypot(dx, dy);
            u.facing = Math.atan2(dy, dx);
            if (dist > u.range - 8) { moveEntityTowards(u, u.gx65, u.gy65, u.speed, dt); continue; }
            if (u.attackCooldown <= 0) { u.attackCooldown = 1.1 / (u.rof || 1); aimShot(u, d); }
        }
    }
    const _uu = updateUnits;
    updateUnits = function (dt) { if (!guest()) fireStep(dt); return _uu(dt); };

    // ---------------------------------------------------------------- landing: blast on the units AND buildings around the spot
    function impact(p) {
        const R = p.splash || 60, fake = { id: -65, x: p.tx, y: p.ty, entityType: 'unit' };
        try { splashHit18(p, fake); } catch (e) { console.warn('fire65 splash', e); }
        for (const b of buildings) {
            if (b.hp <= 0 || isAllied(b.owner, p.owner)) continue;
            if (Math.abs(p.tx - b.x) <= b.size / 2 + R * 0.45 && Math.abs(p.ty - b.y) <= b.size / 2 + R * 0.45) { try { applyDamage(b, p.dmg + (p.bonB || 0), null); } catch (e) { } }
        }
        try { SoundEngine.playSFX(p.kind === 'cannon' ? 'cannon' : 'boulder', p.tx, p.ty); } catch (e) { }
        for (let i = 0; i < 8; i++) spawnParticle(p.tx + (Math.random() - 0.5) * 26, p.ty + (Math.random() - 0.5) * 26, i % 2 ? '#f59e0b' : '#44403c', 3);
    }
    const _up = updateProjectiles;
    updateProjectiles = function (dt) {
        for (let i = projectiles.length - 1; i >= 0; i--) {
            const p = projectiles[i]; if (!p.ground65) continue;
            if (Math.hypot(p.tx - p.x, p.ty - p.y) <= p.speed * dt + 6) { impact(p); projectiles.splice(i, 1); }
        }
        return _up(dt);
    };

    // ---------------------------------------------------------------- the button
    const ICON = '<svg width="34" height="34" viewBox="0 0 34 34" style="display:block"><circle cx="15" cy="15" r="11" fill="none" stroke="#e5c07a" stroke-width="1.6" stroke-dasharray="3 2"/>' +
        '<path d="M8 8 L22 22 M22 8 L8 22" stroke="#e23b2e" stroke-width="3.4" stroke-linecap="round"/>' +
        '<circle cx="22" cy="23" r="8.5" fill="#23232a" stroke="#0a0a0d" stroke-width="1"/><ellipse cx="19.2" cy="20" rx="2.6" ry="1.8" fill="#8a8c96" opacity=".75"/></svg>';
    const _b = FORM33.buttons;
    FORM33.buttons = function (grid, mkBtn, sel) {
        _b.apply(this, arguments);
        if (!sel.some(isArt)) return;
        const b = mkBtn(ICON, 'Fire at point', 'Shell a marked spot', false, () => arm(true), () => { const h = document.getElementById('hover-cost'); if (h) h.textContent = 'Fire at point: click the map; the guns keep shelling that spot until you give another order'; });
        b.title = 'Fire at point — pick a spot on the map; the artillery keeps shelling it until told otherwise';
        if (sel.some(u => u.state === 'gfire65')) b.style.outline = '2px solid #e6b800';
        grid.appendChild(b);
    };

    // ---------------------------------------------------------------- aiming mode
    function arm(on) {
        F.armed = !!on; canvas.style.cursor = on ? 'crosshair' : '';
        if (on) toast('Click the map where the guns should fire (right-click or Esc to cancel).', 'amber');
    }
    window.addEventListener('mousedown', e => {
        if (!F.armed || e.target !== canvas) return;
        e.stopImmediatePropagation(); e.preventDefault();
        if (e.button === 0) { const w = world(e); arm(false); window.fireAt65(w.x, w.y); } else arm(false);
    }, true);
    window.addEventListener('mouseup', e => { if (F.armed && e.target === canvas) { e.stopImmediatePropagation(); } }, true);
    window.addEventListener('keydown', e => { if (F.armed && e.key === 'Escape') { e.stopImmediatePropagation(); arm(false); } }, true);
    const _usu = updateSelectionUI;
    updateSelectionUI = function () { if (F.armed && !selectedEntities.some(isArt)) arm(false); return _usu.apply(this, arguments); };

    // ---------------------------------------------------------------- markers on the map
    function cross(x, y, R, t, col) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 4);
        ctx.save(); ctx.translate(x, y);
        ctx.strokeStyle = 'rgba(226,59,46,' + (0.35 + 0.25 * pulse) + ')'; ctx.fillStyle = 'rgba(226,59,46,0.08)'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.setLineDash([]);
        ctx.strokeStyle = '#000'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-11, -11); ctx.lineTo(11, 11); ctx.moveTo(11, -11); ctx.lineTo(-11, 11); ctx.stroke();
        ctx.strokeStyle = col || '#ff4a3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-11, -11); ctx.lineTo(11, 11); ctx.moveTo(11, -11); ctx.lineTo(-11, 11); ctx.stroke();
        ctx.restore();
    }
    const _da = drawAtmosphere;
    drawAtmosphere = function () {
        try {
            const t = performance.now() / 1000, seen = new Map();
            for (const u of units) {
                if (u.state !== 'gfire65' || u.gx65 === undefined || u.hp <= 0 || !isAllied(u.owner, 'player')) continue;
                const k = u.gx65 + ',' + u.gy65; if (!seen.has(k)) seen.set(k, { x: u.gx65, y: u.gy65, R: UD(u).splash || 60, from: [] });
                if (u.owner === 'player' && selectedEntities.includes(u)) seen.get(k).from.push(u);
            }
            seen.forEach(m => {
                if (m.from.length) {      // thin dotted lines from the selected guns
                    ctx.save(); ctx.strokeStyle = 'rgba(255,200,120,.28)'; ctx.lineWidth = 1.2; ctx.setLineDash([3, 7]);
                    m.from.forEach(u => { ctx.beginPath(); ctx.moveTo(u.x, u.y); ctx.lineTo(m.x, m.y); ctx.stroke(); }); ctx.restore();
                }
                cross(m.x, m.y, m.R, t);
            });
            if (F.armed) {            // aiming: the blast circle follows the cursor
                const arts = selectedEntities.filter(isArt), R = arts.length ? Math.min.apply(null, arts.map(u => UD(u).splash || 60)) : 60;
                cross(mouseWorld.x, mouseWorld.y, R, t, '#ffd35a');
            }
        } catch (e) { }
        return _da.apply(this, arguments);
    };
    console.log('fire65 ready');
})();
