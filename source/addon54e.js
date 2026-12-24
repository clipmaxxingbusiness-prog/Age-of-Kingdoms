// ======================================================================
// 0.3.2 — drag a battle line (Total War style).
// Hold the RIGHT mouse button, drag across the ground, let go: the selected regiments walk to that line and stand along it,
// facing away from the way you dragged. Longer drag = wider, thinner line. Shorter drag = a deeper block. A quick right-click
// is still the normal move/attack order.
// ======================================================================
(function () {
    'use strict';
    if (typeof canvas === 'undefined') return;
    const css = document.createElement('style');
    css.textContent = '#st54{position:fixed;left:0;top:0;pointer-events:none;z-index:35;display:none}';
    document.head.appendChild(css);
    const ov = document.createElement('canvas'); ov.id = 'st54'; document.body.appendChild(ov);
    const oc = ov.getContext('2d');
    let drag = null;

    function worldOf(cx, cy) { const r = canvas.getBoundingClientRect(); return { x: (cx - r.left) / cameraZoom + camera.x, y: (cy - r.top) / cameraZoom + camera.y }; }
    function army() {
        const sel = (typeof selectedEntities !== 'undefined' ? selectedEntities : []);
        if (sel.length < 2) return false;
        for (const e of sel) {
            if (e.entityType !== 'unit' || e.owner !== 'player') return false;
            const d = UNIT_DEFS[e.type] || {};
            if (d.canGather || d.canBuild || d.naval || e.type === 'trade_cart' || e.garrisoned) return false;
        }
        return true;
    }
    function allowed() {
        try {
            if (typeof gameStarted === 'undefined' || !gameStarted || (typeof gameOver !== 'undefined' && gameOver)) return false;
            if (typeof buildPlacementType !== 'undefined' && buildPlacementType) return false;
            const esc = document.getElementById('escort48'); if (esc && esc.style.display === 'block') return false;
            if (typeof window.stretch54 !== 'function') return false;
            return army();
        } catch (e) { return false; }
    }

    window.addEventListener('mousedown', e => {
        if (e.button !== 2 || e.target !== canvas || !allowed()) return;
        const w = worldOf(e.clientX, e.clientY);
        drag = { sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY, ax: w.x, ay: w.y, moved: false };
        e.stopImmediatePropagation(); e.preventDefault();
        try { SoundEngine.unlock(); } catch (er) { }
    }, true);
    window.addEventListener('mousemove', e => {
        if (!drag) return;
        if (!(e.buttons & 2)) { end(false); return; }
        drag.cx = e.clientX; drag.cy = e.clientY;
        if (!drag.moved && Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) >= 14) drag.moved = true;
    }, true);
    window.addEventListener('mouseup', e => { if (e.button === 2 && drag) { e.stopImmediatePropagation(); end(true); } }, true);
    window.addEventListener('blur', () => { if (drag) end(false); });
    window.addEventListener('keydown', e => { if (drag && e.key === 'Escape') { e.stopImmediatePropagation(); end(false); } }, true);

    function end(commit) {
        const d = drag; drag = null; ov.style.display = 'none';
        if (!d || !commit) return;
        if (d.moved) {
            const b = worldOf(d.cx, d.cy);
            try { window.stretch54(d.ax, d.ay, b.x, b.y); } catch (er) { console.warn('stretch54', er); }
        } else {
            try { mouseWorld.x = d.ax; mouseWorld.y = d.ay; issueRightClickCommand(d.ax, d.ay); } catch (er) { console.warn('rclick54', er); }
        }
    }

    // ---------------------------------------------------------------- the ghost line while dragging
    function draw() {
        requestAnimationFrame(draw);
        if (!drag || !drag.moved) { if (ov.style.display !== 'none') ov.style.display = 'none'; return; }
        const rc = canvas.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
        if (ov.width !== Math.round(rc.width * dpr) || ov.height !== Math.round(rc.height * dpr)) { ov.width = Math.round(rc.width * dpr); ov.height = Math.round(rc.height * dpr); }
        ov.style.display = 'block'; ov.style.left = rc.left + 'px'; ov.style.top = rc.top + 'px'; ov.style.width = rc.width + 'px'; ov.style.height = rc.height + 'px';
        const B = worldOf(drag.cx, drag.cy), P = window.stretchPlan54 && window.stretchPlan54(drag.ax, drag.ay, B.x, B.y);
        oc.setTransform(dpr, 0, 0, dpr, 0, 0); oc.clearRect(0, 0, rc.width, rc.height);
        if (!P) return;
        const z = cameraZoom, X = x => (x - camera.x) * z, Y = y => (y - camera.y) * z;
        // the dragged line itself
        oc.save(); oc.lineWidth = 2; oc.strokeStyle = 'rgba(255,230,150,.55)'; oc.setLineDash([7, 6]);
        oc.beginPath(); oc.moveTo(X(drag.ax), Y(drag.ay)); oc.lineTo(X(B.x), Y(B.y)); oc.stroke(); oc.restore();
        const hx = P.hx, hy = P.hy;
        P.blocks.forEach(b => {
            // each man's place
            const r = Math.max(3.2, 6.2 * z);
            oc.fillStyle = 'rgba(255,226,140,.34)'; oc.strokeStyle = 'rgba(255,240,190,.85)'; oc.lineWidth = 1.2;
            for (const q of b.pts) { oc.beginPath(); oc.ellipse(X(q.x), Y(q.y), r, r * 1.25, 0, 0, 6.2832); oc.fill(); oc.stroke(); }
            // bracket along the front rank + the way they will face
            const fr = b.pts.filter(q => q.f > -1); if (!fr.length) return;
            let lo = fr[0], hi = fr[0]; fr.forEach(q => { if (q.l < lo.l) lo = q; if (q.l > hi.l) hi = q; });
            const o = 16 / z, ax = lo.x + hx * o, ay = lo.y + hy * o, bx = hi.x + hx * o, by = hi.y + hy * o;
            oc.strokeStyle = 'rgba(255,214,102,.95)'; oc.lineWidth = 2.5; oc.beginPath(); oc.moveTo(X(ax), Y(ay)); oc.lineTo(X(bx), Y(by)); oc.stroke();
            oc.beginPath(); oc.moveTo(X(ax), Y(ay)); oc.lineTo(X(ax - hx * 8 / z), Y(ay - hy * 8 / z)); oc.moveTo(X(bx), Y(by)); oc.lineTo(X(bx - hx * 8 / z), Y(by - hy * 8 / z)); oc.stroke();
            // arrow
            const mx = (ax + bx) / 2, my = (ay + by) / 2, tx = mx + hx * 26 / z, ty = my + hy * 26 / z, nx = -hy, ny = hx;
            oc.fillStyle = 'rgba(255,214,102,.95)'; oc.beginPath(); oc.moveTo(X(tx + hx * 9 / z), Y(ty + hy * 9 / z)); oc.lineTo(X(tx + nx * 7 / z), Y(ty + ny * 7 / z)); oc.lineTo(X(tx - nx * 7 / z), Y(ty - ny * 7 / z)); oc.closePath(); oc.fill();
            oc.lineWidth = 3; oc.beginPath(); oc.moveTo(X(mx), Y(my)); oc.lineTo(X(tx), Y(ty)); oc.stroke();
            // size label
            const lx = X(mx + hx * 50 / z), ly = Y(my + hy * 50 / z), txt = b.n + ' men — ' + b.w + ' wide, ' + b.ranks + ' deep';
            oc.font = '700 13px Georgia,serif'; oc.textAlign = 'center'; oc.textBaseline = 'middle';
            const tw = oc.measureText(txt).width + 14; oc.fillStyle = 'rgba(20,12,4,.78)'; oc.fillRect(lx - tw / 2, ly - 10, tw, 20);
            oc.fillStyle = '#ffe6a0'; oc.fillText(txt, lx, ly + 1);
        });
    }
    requestAnimationFrame(draw);

    // ---------------------------------------------------------------- a one-time hint
    let hinted = false; try { hinted = localStorage.getItem('st54hint') === '1'; } catch (e) { }
    setInterval(() => { if (hinted) return; try { if (allowed() && selectedEntities.length >= 4) { hinted = true; try { localStorage.setItem('st54hint', '1'); } catch (e) { } showToast('Tip: hold the RIGHT mouse button and drag to stretch your line. Longer drag = wider line.', 'amber'); } } catch (e) { } }, 1500);
    window.STRETCH54 = { allowed };
    console.log('v54e line drag ok');
})();
