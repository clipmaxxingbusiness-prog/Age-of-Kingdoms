// ======================================================================
// v38.0 — formations (line / square / circle), Almogàver sword & spear variants,
//          spawn / unstick safety so units never idle inside trees or buildings
// ======================================================================
(function () {
    // ---------------------------------------------------------------- Almogàver: half carry a sword, half a spear (no shields)
    try {
        const base = SOLDIER.almogavar || { body: '#8a4a2a', cloth: 'half', helm: 'cap' };
        const VSWORD = Object.assign({}, base, { shield: null, wpn: 'sword' });
        const VSPEAR = Object.assign({}, base, { shield: null, wpn: 'spear' });
        SOLDIER.almogavar = VSWORD;
        const _pf = paintFoot24;
        paintFoot24 = function (u) {
            if (u && u.type === 'almogavar') SOLDIER.almogavar = ((u.id * 2654435761) >>> 0) % 2 ? VSPEAR : VSWORD;
            return _pf.apply(this, arguments);
        };
        // the generic soldier painter some addons route through
        if (typeof drawUnitIcon28 === 'function') { /* icons keep the default look */ }
    } catch (e) { console.warn('almogavar variants', e); }

    // ---------------------------------------------------------------- safety: trained units never appear inside a solid; stragglers are nudged out
    const S = () => window.SOLID28;
    const insideShape = (s, x, y, m) => s.k === 'r' ? (Math.abs(x - s.x) < s.w + m && Math.abs(y - s.y) < s.h + m) : (Math.hypot(x - s.x, y - s.y) < s.w + m);
    function solidAt(x, y, m) {
        const SO = S(); if (!SO || !SO.on || !SO.grid) return null;
        const a = SO.grid.get(Math.floor(x / 100) + ',' + Math.floor(y / 100)); if (!a) return null;
        for (let i = 0; i < a.length; i++) if (insideShape(a[i], x, y, m)) return a[i];
        return null;
    }
    const badSpot = (x, y, m) => !!solidAt(x, y, m) || (typeof isBlockedForUnit === 'function' && isBlockedForUnit(x, y, 'player'));
    function freeSpot(x, y, m) {
        if (!badSpot(x, y, m)) return [x, y];
        for (let r = 12; r <= 160; r += 10) for (let k = 0; k < 14; k++) {
            const a = k / 14 * 6.283 + r * 0.37, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
            if (px < 30 || py < 30 || px > MAP_WIDTH - 30 || py > MAP_HEIGHT - 30) continue;
            if (!badSpot(px, py, m)) return [px, py];
        }
        return [x, y];
    }
    try {
        const _sp = spawnAt24;
        spawnAt24 = function (b, type, sx, sy) {
            const r = _sp(b, type, sx, sy);
            if (UNIT_DEFS[type] && UNIT_DEFS[type].naval) return r;
            if (S() && S().refresh) S().refresh();
            return freeSpot(r[0], r[1], 6);
        };
    } catch (e) { console.warn('spawn fix', e); }
    let unstickT = 0;
    function unstick(dt) {
        unstickT += dt; if (unstickT < 1.2) return; unstickT = 0;
        const SO = S(); if (!SO || !SO.on) return; if (SO.refresh) SO.refresh();
        for (const u of units) {
            if (u.state !== 'idle' || (UNIT_DEFS[u.type] || {}).naval || u.garrisoned || u.hidden) continue;
            if (solidAt(u.x, u.y, -2)) { const p = freeSpot(u.x, u.y, 4); u.x = p[0]; u.y = p[1]; }
        }
    }

    // ---------------------------------------------------------------- formations
    const GROUPS = [];                       // {type, ids:[], hold:{x,y}|null, dest:{x,y}|null, head:{x,y}, t}
    const alive = id => units.find(u => u.id === id);
    const spacingOf = u => ((UNIT_DEFS[u.type] || {}).isCavalry ? 38 : ((UNIT_DEFS[u.type] || {}).isSiege ? 56 : 27));
    const isSiege = u => !!(UNIT_DEFS[u.type] || {}).isSiege;
    const NAMES = { line: 'Line', square: 'Square', circle: 'Circle' };

    function slotsFor(type, n, sp, hasSiege) {
        // offsets {f: forward along the heading, l: lateral}; front rank first.
        const out = [];
        if (type === 'line') {
            const perRank = 14, ranks = Math.ceil(n / perRank), rows = []; let left = n;
            for (let r = 0; r < ranks; r++) { const c = Math.ceil(left / (ranks - r)); rows.push(c); left -= c; }
            rows.forEach((c, r) => { for (let i = 0; i < c; i++) out.push({ f: -r * sp * 0.95, l: (i - (c - 1) / 2) * sp }); });
        } else if (type === 'square') {
            const cols = Math.max(2, Math.ceil(Math.sqrt(n))), rows = Math.ceil(n / cols); let left = n;
            for (let r = 0; r < rows; r++) { const c = Math.min(cols, left); left -= c; for (let i = 0; i < c; i++) out.push({ f: -r * sp * 0.95, l: (i - (c - 1) / 2) * sp }); }
            const off = (rows - 1) * sp * 0.95 / 2; out.forEach(o => { o.f += off; });
        } else {
            let left = n, prev = 0; const minRing = hasSiege ? 74 : 24;
            if (hasSiege) { out.push({ f: 0, l: 0 }); left--; prev = minRing - sp * 0.95; }
            let ring = 0;
            while (left > 0) {
                const lo = ring === 0 ? minRing : prev + sp * 0.95, cap = Math.max(3, Math.floor(6.283 * lo / sp)), take = Math.min(left, cap);
                const rad = Math.max(lo, take * sp / 6.283);
                const a0 = ring * 0.6;
                for (let i = 0; i < take; i++) { const a = a0 + (i / take) * 6.283; out.push({ f: Math.sin(a) * rad, l: Math.cos(a) * rad, ring: true }); }
                prev = rad; left -= take; ring++;
            }
        }
        return out;
    }
    function make(type, sel) {
        const us = sel.filter(u => u.entityType === 'unit' && u.owner === 'player' && !(UNIT_DEFS[u.type] || {}).naval);
        if (us.length < 2) { showToast('Select at least two units to form up.', 'amber'); return; }
        const ids = new Set(us.map(u => u.id));
        GROUPS.forEach(g => { g.ids = g.ids.filter(i => !ids.has(i)); });
        for (let i = GROUPS.length - 1; i >= 0; i--) if (GROUPS[i].ids.length < 2) GROUPS.splice(i, 1);
        let cx = 0, cy = 0; us.forEach(u => { cx += u.x; cy += u.y; }); cx /= us.length; cy /= us.length;
        // heading: toward the closest enemy that is in sight, else keep the unit's own facing, else north
        let hd = { x: 0, y: -1 }, best = 1e9;
        for (const e of units) { if (isAllied(e.owner, 'player')) continue; const d = Math.hypot(e.x - cx, e.y - cy); if (d < 900 && d < best) { best = d; hd = { x: (e.x - cx) / d, y: (e.y - cy) / d }; } }
        if (best === 1e9) { const f = us[0].facing; if (typeof f === 'number' && isFinite(f)) hd = { x: Math.cos(f), y: Math.sin(f) }; }
        GROUPS.push({ type, ids: us.map(u => u.id), hold: { x: cx, y: cy }, dest: null, head: hd, t: 0 });
        us.forEach(u => { u.f33 = { tp: null }; });
        showToast(NAMES[type] + ' formed (' + us.length + ' units)', 'green');
        try { SoundEngine.playSFX('ui'); } catch (e) { }
    }
    function release(sel) {
        const ids = new Set((sel || []).map(u => u.id));
        GROUPS.forEach(g => { g.ids = g.ids.filter(i => !ids.has(i)); });
        for (let i = GROUPS.length - 1; i >= 0; i--) if (GROUPS[i].ids.length < 2) GROUPS.splice(i, 1);
        (sel || []).forEach(u => { u.f33 = null; });
    }
    function tickGroup(g, dt) {
        const us = g.ids.map(alive).filter(u => u && u.owner === 'player' && u.hp > 0);
        g.ids = us.map(u => u.id);
        if (us.length < 2) { us.forEach(u => { u.f33 = null; }); g.dead = true; return; }
        // a fresh order given by the player to (most of) the group is a move order for the whole formation
        const fresh = us.filter(u => u.state === 'moving' && u.targetPos && !(u.f33 && u.f33.tp === u.targetPos));
        if (fresh.length) {
            if (fresh.length >= us.length * 0.5) {
                const d = fresh[0].targetPos; let sx = 0, sy = 0; fresh.forEach(u => { sx += u.targetPos.x; sy += u.targetPos.y; }); g.dest = { x: sx / fresh.length, y: sy / fresh.length };
                // the base game spreads ordered units around the click: use the click centre
                let cx = 0, cy = 0; us.forEach(u => { cx += u.x; cy += u.y; }); cx /= us.length; cy /= us.length;
                const dd = Math.hypot(g.dest.x - cx, g.dest.y - cy); if (dd > 30) g.head = { x: (g.dest.x - cx) / dd, y: (g.dest.y - cy) / dd };
            } else { fresh.forEach(u => { g.ids = g.ids.filter(i => i !== u.id); u.f33 = null; }); }
        }
        const mem = g.ids.map(alive).filter(Boolean);
        if (mem.length < 2) { g.dead = true; mem.forEach(u => { u.f33 = null; }); return; }
        // centre of the formation: walks toward the destination about one step ahead of the men
        const act = mem.filter(u => u.state !== 'attacking'); if (!act.length) return;     // everybody is fighting: nothing to hold
        const xs = act.map(u => u.x).sort((a, b) => a - b), ys = act.map(u => u.y).sort((a, b) => a - b), mx = xs[xs.length >> 1], my = ys[ys.length >> 1];
        let cx = 0, cy = 0, cnt = 0; act.forEach(u => { if (Math.hypot(u.x - mx, u.y - my) < 420) { cx += u.x; cy += u.y; cnt++; } });
        if (!cnt) { cx = mx; cy = my; cnt = 1; } cx /= cnt; cy /= cnt;
        let lead;
        if (g.dest) {
            const d = Math.hypot(g.dest.x - cx, g.dest.y - cy);
            if (d < 26) { g.hold = { x: g.dest.x, y: g.dest.y }; g.dest = null; lead = g.hold; }
            else { const st = Math.min(d, 55); lead = { x: cx + (g.dest.x - cx) / d * st, y: cy + (g.dest.y - cy) / d * st }; g.head = { x: (g.dest.x - cx) / d, y: (g.dest.y - cy) / d }; g.hold = { x: lead.x, y: lead.y }; }
        } else lead = g.hold || { x: cx, y: cy };
        const sieges = mem.filter(isSiege), troops = mem.filter(u => !isSiege(u));
        const sp = Math.max.apply(null, mem.map(spacingOf));
        const slots = slotsFor(g.type, mem.length, sp, g.type === 'circle' && sieges.length > 0);
        const hx = g.head.x, hy = g.head.y, lx = -hy, ly = hx;   // lateral axis
        const world = slots.map(s => { const q = freeSpot(lead.x + hx * s.f + lx * s.l, lead.y + hy * s.f + ly * s.l, 8); return { x: q[0], y: q[1], s }; });
        // matching men to slots without crossing: sort both by (rank depth, lateral) / by angle
        let order = mem.slice(), pairs = [];
        if (g.type === 'circle') {
            const centreSlots = world.filter(w => !w.s.ring), ringSlots = world.filter(w => w.s.ring);
            const us2 = troops.slice(); const sg = sieges.slice();
            sg.forEach((u, i) => { const w = centreSlots[i] || ringSlots.pop(); if (w) pairs.push([u, w]); });
            // fill leftover siege (more than one) into the ring too
            const ang = p => Math.atan2(p.y - lead.y, p.x - lead.x);
            const ringSorted = ringSlots.slice().sort((a, b) => ang(a) - ang(b)), men = us2.sort((a, b) => ang(a) - ang(b));
            // rotate the assignment so the men do not all swing round to a far slot
            let bestOff = 0, bestCost = 1e18; const m = Math.min(ringSorted.length, men.length);
            for (let off = 0; off < ringSorted.length; off += Math.max(1, Math.floor(ringSorted.length / 12))) { let c = 0; for (let i = 0; i < m; i++) { const w = ringSorted[(i + off) % ringSorted.length]; c += Math.hypot(men[i].x - w.x, men[i].y - w.y); } if (c < bestCost) { bestCost = c; bestOff = off; } }
            for (let i = 0; i < m; i++) pairs.push([men[i], ringSorted[(i + bestOff) % ringSorted.length]]);
        } else {
            // rows front->back: depth = projection on heading
            const depth = u => u.x * hx + u.y * hy, lat = u => u.x * lx + u.y * ly;
            const rows = []; let idx = 0; const sorted = mem.slice().sort((a, b) => depth(b) - depth(a));
            const rowOf = {}; world.forEach((w, i) => { const k = Math.round(w.s.f * 100); (rowOf[k] = rowOf[k] || []).push(w); });
            const keys = Object.keys(rowOf).map(Number).sort((a, b) => b - a);
            keys.forEach(k => { const slotsRow = rowOf[k].sort((a, b) => (a.x * lx + a.y * ly) - (b.x * lx + b.y * ly)); const take = sorted.slice(idx, idx + slotsRow.length).sort((a, b) => lat(a) - lat(b)); idx += slotsRow.length; take.forEach((u, i) => pairs.push([u, slotsRow[i]])); });
        }
        pairs.forEach(([u, w]) => {
            if (u.state === 'attacking') return;
            const d = Math.hypot(u.x - w.x, u.y - w.y); if (d <= 9) return;
            const cur = u.f33 && u.f33.tp;
            if (cur && u.state === 'moving' && u.targetPos === cur && Math.hypot(cur.x - w.x, cur.y - w.y) < 16) return;   // already heading there: do not reset its path
            const tp = { x: w.x, y: w.y }; u.f33 = { tp }; u.targetPos = tp; u.targetEntityId = null; u.state = 'moving';
        });
    }
    function tick(dt) {
        for (let i = GROUPS.length - 1; i >= 0; i--) {
            const g = GROUPS[i]; g.t += dt; if (g.t < 0.25) continue; g.t = 0;
            try { tickGroup(g, 0.25); } catch (e) { console.warn('formation', e); g.dead = true; }
            if (g.dead) GROUPS.splice(i, 1);
        }
    }
    const _us = updateSimulation;
    updateSimulation = function (dt) { _us(dt); try { tick(dt); unstick(dt); } catch (e) { console.warn('addon34a', e); } };

    // ---------------------------------------------------------------- buttons in the unit orders panel
    window.FORM33 = {
        groups: GROUPS, make, release,
        activeFor(sel) { const g = GROUPS.find(g => sel.some(u => g.ids.includes(u.id))); return g ? g.type : null; },
        buttons(grid, mkBtn, sel) {
            const act = this.activeFor(sel);
            [['line', '📏', 'Line', 'Form a line'], ['square', '⬛', 'Square', 'Form a block'], ['circle', '⭕', 'Circle', 'Ring around the centre']].forEach(([k, ic, nm, sub]) => {
                const b = mkBtn(ic, nm, act === k ? 'Active' : sub, false, () => { make(k, sel.slice()); try { refreshCommandPanel(); } catch (e) { } });
                if (act === k) b.style.outline = '2px solid #e6b800';
                grid.appendChild(b);
            });
        }
    };
})();
