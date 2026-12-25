// ======================================================================
// v48f — FORMATIONS with trade-offs (Line/Square/Circle stay plain; Double File, Wedge, Phalanx, Shield Wall,
//        Open Order, Battery, Scatter all give bonuses AND penalties), ESCORT orders, artillery splash that falls off
//        with distance. Works for the host and the online guest (orders are forwarded to the host).
// ======================================================================
(function () {
    'use strict';
    const UD = u => UNIT_DEFS[u.type] || {};
    const isSiege = u => !!UD(u).isSiege, isCav = u => !!UD(u).isCavalry, isNaval = u => !!UD(u).naval;
    const alive = id => units.find(u => u.id === id);
    const civOf = u => (factions[u.owner] || {}).civ || 'franks';
    function lookOf(u) { try { return SPEC48.look(u, UD(u), civOf(u)) || {}; } catch (e) { return {}; } }
    const POLE = new Set(['spear', 'pike', 'dory', 'bill', 'halberd', 'naginata']);
    const isPoleman = u => !isCav(u) && !isSiege(u) && !UD(u).isRanged && POLE.has(lookOf(u).wpn);
    const hasShield = u => !isCav(u) && !isSiege(u) && !!lookOf(u).shield;

    // ---------------------------------------------------------------- the formations
    // spd = speed multiplier, atk = damage dealt, mT = melee damage taken, rT = arrow/bolt damage taken, sT = splash (artillery) damage taken
    const FM = {
        line:      { nm: 'Line', ic: '📏', sub: 'A wide line', info: 'Plain formation — no bonuses or penalties.', plain: true },
        square:    { nm: 'Square', ic: '⬛', sub: 'A solid block', info: 'Plain formation — no bonuses or penalties.', plain: true },
        circle:    { nm: 'Circle', ic: '⭕', sub: 'Ring around the centre', info: 'Plain formation — protects artillery in the middle.', plain: true },
        double:    { nm: 'Double File', ic: '🚶', sub: 'Marching column', info: 'Two long files: +15% speed, but +20% damage taken from melee (strung out, weak on the flanks).', spd: 1.15, mT: 1.2, who: 'foot' },
        wedge:     { nm: 'Wedge', ic: '🔺', sub: 'Boar\'s head — breaks lines', info: 'Triangle with the point forward. Cavalry: +35% damage, +10% speed. Infantry: +12% damage. Everyone takes +15% melee and +10% arrow damage.', spd: 1.1, atk: 1.12, atkCav: 1.35, mT: 1.15, rT: 1.1, who: 'any' },
        phalanx:   { nm: 'Phalanx', ic: '🥢', sub: 'Braced pikes (spear & pike men)', info: 'Pikes braced for the charge: +25% damage, takes 40% less melee damage — but moves at HALF speed and takes +50% arrow damage.', spd: 0.5, atk: 1.25, mT: 0.6, rT: 1.5, who: 'pole' },
        shieldwall: { nm: 'Shield Wall', ic: '🪟', sub: 'Ranks of 8 (units with shields)', info: 'Locked shields in ranks of 8: takes 55% less arrow damage and 25% less melee damage — but half speed and −10% damage dealt.', spd: 0.5, atk: 0.9, mT: 0.75, rT: 0.45, sT: 0.8, who: 'shield' },
        open:      { nm: 'Open Order', ic: '🎠', sub: 'Loose cavalry screen', info: 'Riders spread wide: take 50% less artillery splash and 10% less arrow damage, +5% speed — but deal 10% less damage.', spd: 1.05, atk: 0.9, rT: 0.9, sT: 0.5, who: 'cav' },
        battery:   { nm: 'Battery', ic: '🎆', sub: 'Guns wheel-to-wheel', info: 'Artillery in a tight line: +20% damage — but 30% slower and +30% melee damage taken.', spd: 0.7, atk: 1.2, mT: 1.3, who: 'siege' },
        pikeshot:  { nm: 'Pike & Shot', ic: '🛡️', sub: 'Pikes outside, guns inside', info: 'A hollow square: pikemen and swordsmen on the outside, guns and bows safe inside. Gunners take 45% less melee damage and shoot 8% harder, pikemen take 20% less melee damage — the whole block moves 15% slower.', spd: 0.85, who: 'foot' },
        scatter:   { nm: 'Dispersed', ic: '✴️', sub: 'Spread-out artillery', info: 'Guns spread far apart: take 50% less splash damage — but −15% damage dealt.', atk: 0.85, sT: 0.5, who: 'siege' }
    };
    const SHORT = {"double": "+15% speed, +20% melee damage taken", "wedge": "cavalry +35% damage; all take +15% melee", "phalanx": "+25% damage, −40% melee taken; half speed, +50% arrow damage", "shieldwall": "−55% arrow, −25% melee taken; half speed, −10% damage", "open": "−50% splash taken; −10% damage", "battery": "+20% damage; 30% slower", "scatter": "−50% splash taken; −15% damage"};
    SHORT.pikeshot = 'pikes −20% melee taken; guns inside −45% melee taken, +8% damage; 15% slower';
    Object.keys(SHORT).forEach(k => { FM[k].sh = SHORT[k]; });
    const eligible = (type, u) => {
        const w = FM[type].who;
        if (!w || w === 'any') return !isSiege(u) || type === 'circle';
        if (w === 'foot') return !isSiege(u);
        if (w === 'pole') return isPoleman(u);
        if (w === 'shield') return hasShield(u);
        if (w === 'cav') return isCav(u);
        if (w === 'siege') return isSiege(u);
        return true;
    };

    // ---------------------------------------------------------------- positions
    const GROUPS = [];
    const spacingOf = u => (isCav(u) ? 42 : isSiege(u) ? 62 : 30);
    function slotsFor(type, n, sp, hasSiege, W) {
        const out = [];
        const rows = (counts, gap, ls) => counts.forEach((c, r) => { for (let i = 0; i < c; i++) out.push({ f: -r * sp * gap, l: (i - (c - 1) / 2) * sp * (ls || 1) }); });
        const split = (n, perRank) => { const ranks = Math.ceil(n / perRank), a = []; let left = n; for (let r = 0; r < ranks; r++) { const c = Math.ceil(left / (ranks - r)); a.push(c); left -= c; } return a; };
        if (type === 'line') rows(split(n, W || 14), 0.95);
        else if (type === 'square' || type === 'pikeshot') { const cols = Math.max(2, Math.ceil(Math.sqrt(n))), a = []; let left = n; while (left > 0) { a.push(Math.min(cols, left)); left -= cols; } rows(a, 0.95); const off = (a.length - 1) * sp * 0.95 / 2; out.forEach(o => { o.f += off; }); }
        else if (type === 'double') { const a = []; let left = n; while (left > 0) { a.push(Math.min(2, left)); left -= 2; } rows(a, 0.9, 0.8); }
        else if (type === 'wedge') { const a = []; let left = n, r = 0; while (left > 0) { const c = Math.min(r + 1, left); a.push(c); left -= c; r++; } rows(a, 0.85, 0.9); const off = (a.length - 1) * sp * 0.85 / 2; out.forEach(o => { o.f += off; }); }
        else if (type === 'phalanx') { const ranks = n >= 20 ? 5 : n >= 10 ? 4 : 3; rows(split(n, W || Math.ceil(n / ranks)), 0.7, 0.72); }
        else if (type === 'shieldwall') { const SW = W || 8, a = []; let left = n; while (left > 0) { a.push(Math.min(SW, left)); left -= SW; } a.forEach((c, r) => { for (let i = 0; i < c; i++) out.push({ f: -r * sp * 0.78, l: (i - (SW - 1) / 2) * sp * 0.74 }); }); }   // a short last rank sits to the left, like a real rank
        else if (type === 'open') rows(split(n, W || 10), 1.3, 1.9);
        else if (type === 'battery') rows(split(n, W || 8), 1.2, 1.25);
        else if (type === 'scatter') { const cols = Math.max(2, Math.ceil(Math.sqrt(n))), a = []; let left = n; while (left > 0) { a.push(Math.min(cols, left)); left -= cols; } rows(a, 2.2, 2.3); const off = (a.length - 1) * sp * 2.2 / 2; out.forEach(o => { o.f += off; }); }
        else { // circle
            let left = n, prev = 0; const minRing = hasSiege ? 80 : 26;
            if (hasSiege) { out.push({ f: 0, l: 0 }); left--; prev = minRing - sp * 0.95; }
            let ring = 0;
            while (left > 0) { const lo = ring === 0 ? minRing : prev + sp * 0.95, cap = Math.max(3, Math.floor(6.283 * lo / sp)), take = Math.min(left, cap), rad = Math.max(lo, take * sp / 6.283), a0 = ring * 0.6; for (let i = 0; i < take; i++) { const a = a0 + (i / take) * 6.283; out.push({ f: Math.sin(a) * rad, l: Math.cos(a) * rad, ring: true }); } prev = rad; left -= take; ring++; }
        }
        return out;
    }
    function badSpot(x, y, m, owner) {
        const SO = window.SOLID28;
        if (SO && SO.on && SO.grid) { const a = SO.grid.get(Math.floor(x / 100) + ',' + Math.floor(y / 100)); if (a) for (const s of a) { if (s.k === 'r' ? (Math.abs(x - s.x) < s.w + m && Math.abs(y - s.y) < s.h + m) : (Math.hypot(x - s.x, y - s.y) < s.w + m)) return true; } }
        return typeof isBlockedForUnit === 'function' && isBlockedForUnit(x, y, owner);
    }
    function freeSpot(x, y, m, owner) {
        if (!badSpot(x, y, m, owner)) return [x, y];
        for (let r = 12; r <= 160; r += 10) for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + r * 0.37, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (px < 30 || py < 30 || px > MAP_WIDTH - 30 || py > MAP_HEIGHT - 30) continue; if (!badSpot(px, py, m, owner)) return [px, py]; }
        return [x, y];
    }

    // ---------------------------------------------------------------- forming up
    function clearMods(u) { u._f48 = null; u.f33 = null; }
    function make(type, sel) {
        sel = sel || selectedEntities;
        const F = FM[type]; if (!F) return;
        const us = sel.filter(u => u.entityType === 'unit' && !isNaval(u) && !u.garrisoned && eligible(type, u));
        if (us.length < 2) { showToast(type === 'phalanx' ? 'A phalanx needs at least two spear or pike men.' : type === 'shieldwall' ? 'A shield wall needs at least two units with shields.' : type === 'open' ? 'Open Order is for cavalry.' : (type === 'battery' || type === 'scatter') ? 'Select at least two artillery pieces.' : 'Select at least two units to form up.', 'amber'); return; }
        const ids = new Set(us.map(u => u.id));
        GROUPS.forEach(g => { g.ids = g.ids.filter(i => !ids.has(i)); });
        for (let i = GROUPS.length - 1; i >= 0; i--) if (GROUPS[i].ids.length < 2) { GROUPS[i].ids.forEach(i2 => { const x = alive(i2); if (x) clearMods(x); }); GROUPS.splice(i, 1); }
        let cx = 0, cy = 0; us.forEach(u => { cx += u.x; cy += u.y; }); cx /= us.length; cy /= us.length;
        let hd = { x: 0, y: -1 }, best = 1e9;
        for (const e of units) { if (isAllied(e.owner, us[0].owner)) continue; const d = Math.hypot(e.x - cx, e.y - cy); if (d < 900 && d < best) { best = d; hd = { x: (e.x - cx) / d, y: (e.y - cy) / d }; } }
        if (best === 1e9) { const f = us[0].facing; if (typeof f === 'number' && isFinite(f)) hd = { x: Math.cos(f), y: Math.sin(f) }; }
        GROUPS.push({ type, ids: us.map(u => u.id), hold: { x: cx, y: cy }, dest: null, head: hd, t: 0 });
        us.forEach(u => { u.f33 = { tp: null }; u._esc48 = null; });
        applyMods(GROUPS[GROUPS.length - 1], us);
        showToast(F.nm + ' formed (' + us.length + ' units)' + (F.plain ? '' : ' — ' + F.sh), F.plain ? 'green' : 'amber');
        try { SoundEngine.playSFX('ui'); } catch (e) { }
    }
    function release(sel) {
        const ids = new Set((sel || []).map(u => u.id));
        GROUPS.forEach(g => { g.ids = g.ids.filter(i => !ids.has(i)); });
        for (let i = GROUPS.length - 1; i >= 0; i--) if (GROUPS[i].ids.length < 2) { GROUPS[i].ids.forEach(i2 => { const x = alive(i2); if (x) clearMods(x); }); GROUPS.splice(i, 1); }
        (sel || []).forEach(u => { clearMods(u); u._esc48 = null; });
    }
    function applyMods(g, mem) {
        const F = FM[g.type];
        mem.forEach(u => {
            if (F.plain || !eligible(g.type, u)) { u._f48 = null; return; }
            const m = { spd: F.spd || 1, atk: F.atk || 1, mT: F.mT || 1, rT: F.rT || 1, sT: F.sT || F.rT || 1 };
            if (g.type === 'pikeshot') { const rg = !!UD(u).isRanged && !isCav(u); m.mT = rg ? 0.55 : isCav(u) ? 1 : 0.8; m.atk = rg ? 1.08 : 1; m.spd = isCav(u) ? 0.95 : 0.85; }
            if (g.type === 'wedge' && isCav(u)) m.atk = F.atkCav;
            if (g.type === 'wedge' && !isCav(u)) m.spd = 1.0;
            u._f48 = m;
        });
    }
    function tickGroup(g) {
        const us = g.ids.map(alive).filter(u => u && u.hp > 0);
        g.ids = us.map(u => u.id);
        if (us.length < 2) { us.forEach(clearMods); g.dead = true; return; }
        const owner = us[0].owner;
        const fresh = us.filter(u => u.state === 'moving' && u.targetPos && !(u.f33 && u.f33.tp && (u.f33.tp === u.targetPos || Math.hypot(u.f33.tp.x - u.targetPos.x, u.f33.tp.y - u.targetPos.y) < 90)));
        if (fresh.length) {
            g.fix = null; g.w = (g.type === 'line' || g.type === 'phalanx' || g.type === 'shieldwall' || g.type === 'open' || g.type === 'battery') ? g.w : 0;
            if (fresh.length >= us.length * 0.5) {
                let sx = 0, sy = 0; fresh.forEach(u => { sx += u.targetPos.x; sy += u.targetPos.y; }); g.dest = { x: sx / fresh.length, y: sy / fresh.length };
                let cx = 0, cy = 0; us.forEach(u => { cx += u.x; cy += u.y; }); cx /= us.length; cy /= us.length;
                const dd = Math.hypot(g.dest.x - cx, g.dest.y - cy); if (dd > 30) g.head = { x: (g.dest.x - cx) / dd, y: (g.dest.y - cy) / dd };
            } else { if (window.DBG48) console.warn('formation drop', fresh.map(u => [u.id, u.state, JSON.stringify(u.targetPos), JSON.stringify(u.f33 && u.f33.tp)]).join('|')); fresh.forEach(u => { g.ids = g.ids.filter(i => i !== u.id); clearMods(u); }); }
        }
        const mem = g.ids.map(alive).filter(Boolean);
        if (mem.length < 2) { g.dead = true; mem.forEach(clearMods); return; }
        applyMods(g, mem);
        const act = mem.filter(u => u.state !== 'attacking'); if (!act.length) return;
        const xs = act.map(u => u.x).sort((a, b) => a - b), ys = act.map(u => u.y).sort((a, b) => a - b), mx = xs[xs.length >> 1], my = ys[ys.length >> 1];
        let cx = 0, cy = 0, cnt = 0; act.forEach(u => { if (Math.hypot(u.x - mx, u.y - my) < 420) { cx += u.x; cy += u.y; cnt++; } });
        if (!cnt) { cx = mx; cy = my; cnt = 1; } cx /= cnt; cy /= cnt;
        { const sl0 = slotsFor(g.type, mem.length, Math.max.apply(null, mem.map(spacingOf)), false, g.w); let af = 0; sl0.forEach(s0 => af += s0.f); af /= Math.max(1, sl0.length); cx -= g.head.x * af; cy -= g.head.y * af; }   // the men stand behind the front rank: aim the front, not the middle
        let lead;
        const slow = Math.min.apply(null, mem.map(u => (u._f48 && u._f48.spd) || 1));
        if (g.fix) { lead = { x: g.fix.x, y: g.fix.y }; g.head = g.fix.head; g.hold = lead; g.dest = null; }
        else if (g.dest) {
            const d = Math.hypot(g.dest.x - cx, g.dest.y - cy);
            if (d < 26) { g.hold = { x: g.dest.x, y: g.dest.y }; g.dest = null; lead = g.hold; }
            else { const st = Math.min(d, 55 * Math.max(0.5, slow)); lead = { x: cx + (g.dest.x - cx) / d * st, y: cy + (g.dest.y - cy) / d * st }; g.head = { x: (g.dest.x - cx) / d, y: (g.dest.y - cy) / d }; g.hold = { x: lead.x, y: lead.y }; }
        } else lead = g.hold || { x: cx, y: cy };
        const sieges = mem.filter(isSiege), troops = mem.filter(u => !isSiege(u));
        const sp = Math.max.apply(null, mem.map(spacingOf));
        const slots = slotsFor(g.type, mem.length, sp, g.type === 'circle' && sieges.length > 0, g.w);
        const hx = g.head.x, hy = g.head.y, lx = -hy, ly = hx;
        const world = slots.map(s => { const q = freeSpot(lead.x + hx * s.f + lx * s.l, lead.y + hy * s.f + ly * s.l, 8, owner); return { x: q[0], y: q[1], s }; });
        const pairs = [];
        if (g.type === 'circle') {
            const centreSlots = world.filter(w => !w.s.ring), ringSlots = world.filter(w => w.s.ring);
            sieges.forEach((u, i) => { const w = centreSlots[i] || ringSlots.pop(); if (w) pairs.push([u, w]); });
            const ang = p => Math.atan2(p.y - lead.y, p.x - lead.x);
            const ringSorted = ringSlots.slice().sort((a, b) => ang(a) - ang(b)), men = troops.slice().sort((a, b) => ang(a) - ang(b));
            let bestOff = 0, bestCost = 1e18; const m = Math.min(ringSorted.length, men.length);
            for (let off = 0; off < ringSorted.length; off += Math.max(1, Math.floor(ringSorted.length / 12))) { let c = 0; for (let i = 0; i < m; i++) { const w = ringSorted[(i + off) % ringSorted.length]; c += Math.hypot(men[i].x - w.x, men[i].y - w.y); } if (c < bestCost) { bestCost = c; bestOff = off; } }
            for (let i = 0; i < m; i++) pairs.push([men[i], ringSorted[(i + bestOff) % ringSorted.length]]);
        } else if (g.type === 'pikeshot') {
            const rowsK = {}; world.forEach(w => { const k = Math.round(w.s.f * 100); (rowsK[k] = rowsK[k] || []).push(w); });
            const ks = Object.keys(rowsK).map(Number).sort((a, b) => a - b), border = [], inner = [];
            ks.forEach((k, ri) => { const row = rowsK[k].sort((a, b) => a.s.l - b.s.l); row.forEach((w, ci) => { ((ri === 0 || ri === ks.length - 1 || ci === 0 || ci === row.length - 1) ? border : inner).push(w); }); });
            const isRg = u => !!UD(u).isRanged && !isCav(u), pole = troops.filter(u => !isRg(u)), gun = troops.filter(isRg);
            const ang = p => Math.atan2(p.y - lead.y, p.x - lead.x), byAng = (a, b) => ang(a) - ang(b);
            const outer = pole.slice(0, border.length), rest = pole.slice(border.length).concat(gun);
            const bSlots = border.slice().sort(byAng), iSlots = inner.slice().sort(byAng);
            outer.slice().sort(byAng).forEach((u, i) => pairs.push([u, bSlots[i]]));
            const left = bSlots.slice(outer.length), pool = left.concat(iSlots);
            rest.sort(byAng).forEach((u, i) => { if (pool[i]) pairs.push([u, pool[i]]); });
            sieges.forEach((u, i) => { const w = pool[rest.length + i]; if (w) pairs.push([u, w]); });
        } else {
            const depth = u => u.x * hx + u.y * hy, lat = u => u.x * lx + u.y * ly;
            let idx = 0; const sorted = mem.slice().sort((a, b) => depth(b) - depth(a)), rowOf = {};
            world.forEach(w => { const k = Math.round(w.s.f * 100); (rowOf[k] = rowOf[k] || []).push(w); });
            Object.keys(rowOf).map(Number).sort((a, b) => b - a).forEach(k => { const slotsRow = rowOf[k].sort((a, b) => (a.x * lx + a.y * ly) - (b.x * lx + b.y * ly)); const take = sorted.slice(idx, idx + slotsRow.length).sort((a, b) => lat(a) - lat(b)); idx += slotsRow.length; take.forEach((u, i) => pairs.push([u, slotsRow[i]])); });
        }
        pairs.forEach(([u, w]) => {
            if (u.state === 'attacking') return;
            const d = Math.hypot(u.x - w.x, u.y - w.y); if (d <= 9) { if (g.fix) u.facing = Math.atan2(g.head.y, g.head.x); if (u.state === 'moving' && u.targetPos && !(u.f33 && u.f33.tp === u.targetPos)) { u.state = 'idle'; u.targetPos = null; u.f33 = { tp: null }; } return; }
            const cur = u.f33 && u.f33.tp;
            if (cur && u.state === 'moving' && u.targetPos === cur && Math.hypot(cur.x - w.x, cur.y - w.y) < 16) return;
            const tp = { x: w.x, y: w.y }; u.f33 = { tp }; u.targetPos = tp; u.targetEntityId = null; u.state = 'moving';
        });
    }

    // ---------------------------------------------------------------- escort: a few soldiers walk with, and fight for, a chosen friendly unit
    function escortStart(target) {
        const sel = selectedEntities.filter(u => u.entityType === 'unit' && !isNaval(u) && !isSiege(u) && u.id !== (target && target.id));
        if (!target || target.entityType !== 'unit' || !sel.length) { showToast('Select soldiers, press Escort, then click the unit they should guard.', 'amber'); return; }
        release(sel);
        sel.forEach(u => { u._esc48 = { tid: target.id, tp: null, home: null }; });
        showToast(sel.length + ' unit' + (sel.length > 1 ? 's' : '') + ' now escort the ' + (UD(target).name || 'unit') + '.', 'green');
        try { SoundEngine.playSFX('ui'); } catch (e) { }
    }
    function tickEscort(dt) {
        const guards = units.filter(u => u._esc48);
        if (!guards.length) return;
        const byT = {}; guards.forEach(u => { (byT[u._esc48.tid] = byT[u._esc48.tid] || []).push(u); });
        for (const tid in byT) {
            const T = alive(+tid), G = byT[tid];
            if (!T || T.hp <= 0) { G.forEach(u => { u._esc48 = null; }); continue; }
            // a new order from the player breaks the escort (the unit is moving/attacking on its own business)
            const live = G.filter(u => { const e = u._esc48; if (u.state === 'moving' && u.targetPos && e.tp !== u.targetPos) { u._esc48 = null; return false; } if (u.state === 'attacking' && !e.fight) { return !!u._esc48; } return true; });
            if (!live.length) continue;
            const pp = T._ep48 || (T._ep48 = { x: T.x, y: T.y }); let mvx = (T.x - pp.x) / dt, mvy = (T.y - pp.y) / dt; pp.x = T.x; pp.y = T.y; const sp = Math.hypot(mvx, mvy);
            let hx = T.facing !== undefined ? Math.cos(T.facing) : 1, hy = T.facing !== undefined ? Math.sin(T.facing) : 0;
            if (sp > 8) { hx = mvx / sp; hy = mvy / sp; }
            // threats near the escorted unit
            let foe = null, best = 1e9;
            for (const e of units) { if (e.hp <= 0 || isAllied(e.owner, T.owner)) continue; const d = Math.hypot(e.x - T.x, e.y - T.y); if (d < 230 && d < best) { best = d; foe = e; } }
            live.forEach((u, i) => {
                const E = u._esc48;
                if (foe) { if (u.state !== 'attacking' || u.targetEntityId !== foe.id) { u.state = 'attacking'; u.targetEntityId = foe.id; u.targetPos = null; E.fight = true; } return; }
                E.fight = false;
                if (u.state === 'attacking') { u.state = 'idle'; u.targetEntityId = null; }
                // positions on a ring round the unit, centred on its direction of travel (front guard first)
                const n = live.length, a0 = Math.atan2(hy, hx), a = a0 + (i - (n - 1) / 2) * (6.283 / Math.max(n, 5)) * 1.1, R = (T.radius || 16) + 42;
                const q = freeSpot(T.x + Math.cos(a) * R + hx * Math.min(60, sp * 0.5), T.y + Math.sin(a) * R + hy * Math.min(60, sp * 0.5), 8, u.owner);
                const d = Math.hypot(u.x - q[0], u.y - q[1]);
                if (d > 26 && !(u.state === 'moving' && E.tp && Math.hypot(E.tp.x - q[0], E.tp.y - q[1]) < 18)) { const tp = { x: q[0], y: q[1] }; E.tp = tp; u.targetPos = tp; u.targetEntityId = null; u.state = 'moving'; }
            });
        }
    }

    // ---------------------------------------------------------------- bonuses and penalties
    const _mv = moveEntityTowards;
    moveEntityTowards = function (e, tx, ty, speed, dt) { const m = e && e._f48; return _mv(e, tx, ty, m ? speed * m.spd : speed, dt); };
    const _ad = applyDamage;
    let inSplash = false;
    applyDamage = function (target, raw, attacker) {
        try {
            if (target && target.entityType === 'unit') {
                const tm = target._f48;
                if (attacker) { const am = attacker._f48; if (am) raw *= am.atk; if (tm) raw *= tm.mT; }   // melee (attack bonus for shooters is applied when the shot is fired)
                else if (tm) raw *= inSplash ? tm.sT : tm.rT;                                              // arrows, bolts, shot, splash
            }
        } catch (e) { }
        return _ad(target, raw, attacker);
    };
    // artillery splash: strongest at the point of impact, weaker near the edge; ships and buildings are not splashed
    splashHit18 = function (p, target) {
        const R = p.splash || 40;
        units.forEach(u => {
            if (u.id === target.id || isAllied(u.owner, p.owner)) return;
            const d = Math.hypot(u.x - p.tx, u.y - p.ty);
            if (d <= R) { inSplash = true; try { applyDamage(u, Math.max(1, Math.round(p.dmg * 0.8 * (1 - 0.55 * d / R))), null); } finally { inSplash = false; } }
        });
        for (let i = 0; i < 14; i++) spawnParticle(p.tx + (Math.random() - 0.5) * R * 1.4, p.ty + (Math.random() - 0.5) * R * 1.4, p.kind === 'cannon' ? '#44403c' : '#a8a29e', 1);
    };
    if (UNIT_DEFS.mangonel) UNIT_DEFS.mangonel.splash = 78;
    if (UNIT_DEFS.trebuchet) UNIT_DEFS.trebuchet.splash = 58;
    if (UNIT_DEFS.bombard_cannon) UNIT_DEFS.bombard_cannon.splash = 66;


    // ---------------------------------------------------------------- AI armies fall into formation stances on their own
    // (the trade-offs apply to them exactly as to the player; their men keep fighting where they stand)
    let aiAcc = 0;
    function aiFormations(dt) {
        aiAcc += dt; if (aiAcc < 2.5) return; aiAcc = 0;
        const owners = {};
        for (const u of units) { if (u.hp <= 0 || u.garrisoned || u.entityType !== 'unit' || u.owner === 'player' || u.owner === 'player2' || isNaval(u)) continue; (owners[u.owner] = owners[u.owner] || []).push(u); }
        for (const o of Object.keys(owners)) {
            const f = factions[o]; if (!f || (f.isHuman && !f.aiTakeover)) continue;
            const all = owners[o], foes = units.filter(e => e.hp > 0 && !e.garrisoned && !isAllied(e.owner, o) && !isNaval(e));
            const eng = [];
            for (const u of all) {
                if (u.type === 'villager' || u.type === 'trade_cart' || (UNIT_DEFS[u.type] && UNIT_DEFS[u.type].isWorker)) continue;
                if (GROUPS.some(g => g.ids.includes(u.id))) continue;   // player-style groups handle themselves
                let near = 1e9; for (const e of foes) { const d = Math.hypot(e.x - u.x, e.y - u.y); if (d < near) near = d; if (near < 120) break; }
                const dsiege = isSiege(u);
                if (near < (dsiege ? 520 : 330)) eng.push(u); else if (u._ai48) { u._f48 = null; u._ai48 = 0; }
            }
            const foot = eng.filter(u => !isSiege(u)), sg = eng.filter(isSiege);
            const pole = foot.filter(isPoleman), sh = foot.filter(hasShield), cav = foot.filter(isCav);
            let pick = null;
            if (foot.length >= 6 && pole.length >= foot.length * 0.6) pick = 'phalanx';
            else if (foot.length >= 6 && sh.length >= foot.length * 0.6 && (f.age || 1) >= 2) pick = 'shieldwall';
            else if (foot.length >= 5 && cav.length >= foot.length * 0.6) pick = 'wedge';
            else if (foot.length >= 6 && f.age >= 3 && foot.length % 2 === 0 && !pick) pick = 'double';
            if (f.fm48 !== pick) { f.fm48 = pick; }
            foot.forEach(u => { if (pick && eligible(pick, u)) { applyMods({ type: pick }, [u]); u._ai48 = 1; } else if (u._ai48) { u._f48 = null; u._ai48 = 0; } });
            if (sg.length >= 3) sg.forEach(u => { applyMods({ type: 'battery' }, [u]); u._ai48 = 1; }); else sg.forEach(u => { if (u._ai48) { u._f48 = null; u._ai48 = 0; } });
        }
    }

    const _us = updateSimulation;
    let acc = 0;
    updateSimulation = function (dt) {
        _us(dt);
        try {
            acc += dt; if (acc >= 0.25) {
                acc = 0;
                for (let i = GROUPS.length - 1; i >= 0; i--) { try { tickGroup(GROUPS[i]); } catch (e) { console.warn('formation', e); GROUPS[i].dead = true; } if (GROUPS[i].dead) GROUPS.splice(i, 1); }
                tickEscort(0.25);
            }
            aiFormations(dt);
        } catch (e) { console.warn('addon48f', e); }
    };

    // ---------------------------------------------------------------- Total War-style "drag a line": position, width and facing in one gesture
    // Drag from A to B: the selected regiments stand side by side along that line, facing away from the way you dragged
    // (left-to-right = facing up the screen). A longer drag = a wider, thinner line; a shorter drag = a deeper block.
    const KEEP_W = { line: 1, phalanx: .72, shieldwall: .74, open: 1.9, battery: 1.25 };   // formations that accept a width (value = spacing factor)
    function blocksFor(sel) {
        const us = sel.filter(u => u.entityType === 'unit' && !isNaval(u) && !u.garrisoned && u.hp > 0);
        const byG = new Map(), loose = [];
        us.forEach(u => { const g = GROUPS.find(g => g.ids.includes(u.id)); if (g) { if (!byG.has(g)) byG.set(g, []); byG.get(g).push(u); } else loose.push(u); });
        const blocks = []; byG.forEach((mem, g) => blocks.push({ g, us: mem, type: g.type }));
        if (loose.length) blocks.push({ g: null, us: loose, type: 'line' });
        return blocks;
    }
    function planStretch(ax, ay, bx, by, sel) {
        const L = Math.hypot(bx - ax, by - ay); if (L < 4) return null;
        const blocks = blocksFor(sel || selectedEntities); if (!blocks.length) return null;
        const dx = (bx - ax) / L, dy = (by - ay) / L; let hx = dy, hy = -dx;
        const owner = blocks[0].us[0].owner, mx = (ax + bx) / 2, my = (ay + by) / 2;
        let best = 1e9, ex = 0, ey = 0;
        for (const e of units) { if (e.hp <= 0 || e.garrisoned || isNaval(e) || isAllied(e.owner, owner)) continue; const d = Math.hypot(e.x - mx, e.y - my); if (d < best) { best = d; ex = e.x - mx; ey = e.y - my; } }
        if (best < 1100 && (hx * ex + hy * ey) / best < -0.3) { hx = -hx; hy = -hy; }          // never turn the men's backs on the nearest enemy
        const lx = -hy, ly = hx;
        blocks.forEach(b => {
            let cx = 0, cy = 0; b.us.forEach(u => { cx += u.x; cy += u.y; }); b.n = b.us.length; b.t = (cx / b.n - ax) * dx + (cy / b.n - ay) * dy;
            b.sp = Math.max.apply(null, b.us.map(spacingOf)); if (!KEEP_W[b.type]) b.type = 'line';
        });
        blocks.sort((a, b) => a.t - b.t);
        const GAP = 34, tot = blocks.reduce((s, b) => s + b.n, 0), avail = Math.max(10, L - GAP * (blocks.length - 1));
        let off = 0;
        blocks.forEach(b => {
            const seg = avail * b.n / tot, ls = KEEP_W[b.type];
            b.w = Math.max(Math.min(b.n, 3), Math.min(b.n, Math.round(seg / (b.sp * ls)) + 1));
            b.px = ax + dx * (off + seg / 2); b.py = ay + dy * (off + seg / 2); off += seg + GAP;
            const sl = b.n >= 2 ? slotsFor(b.type, b.n, b.sp, false, b.w) : [{ f: 0, l: 0 }];
            b.pts = sl.map(s => ({ x: b.px + hx * s.f + lx * s.l, y: b.py + hy * s.f + ly * s.l, f: s.f, l: s.l }));
            let rk = {}; sl.forEach(s => { rk[Math.round(s.f * 100)] = 1; }); b.ranks = Object.keys(rk).length;
        });
        return { blocks, hx, hy, L };
    }
    window.stretchPlan54 = function (ax, ay, bx, by) { try { return planStretch(ax, ay, bx, by, selectedEntities); } catch (e) { return null; } };
    window.stretch54 = function (ax, ay, bx, by) {
        const P = planStretch(ax, ay, bx, by, selectedEntities); if (!P) return;
        const head = { x: P.hx, y: P.hy };
        P.blocks.forEach(b => {
            if (b.us.length < 2) { const u = b.us[0]; release([u]); u.state = 'moving'; u.targetPos = { x: b.px, y: b.py }; u.targetEntityId = null; return; }
            let g = b.g;
            if (!(g && g.ids.length === b.us.length && GROUPS.includes(g))) {
                const ids = new Set(b.us.map(u => u.id));
                GROUPS.forEach(x => { x.ids = x.ids.filter(i => !ids.has(i)); });
                for (let i = GROUPS.length - 1; i >= 0; i--) if (GROUPS[i].ids.length < 2) { GROUPS[i].ids.forEach(i2 => { const x = alive(i2); if (x) clearMods(x); }); GROUPS.splice(i, 1); }
                g = { type: b.type, ids: b.us.map(u => u.id), hold: { x: b.px, y: b.py }, dest: null, head, t: 0 }; GROUPS.push(g);
            }
            g.type = b.type; g.w = b.w; g.fix = { x: b.px, y: b.py, head }; g.dest = null; g.head = head; g.hold = { x: b.px, y: b.py };
            applyMods(g, b.us);
            b.us.forEach(u => { u.state = 'idle'; u.targetPos = null; u.targetEntityId = null; u._esc48 = null; u.f33 = { tp: null }; });
            try { tickGroup(g); } catch (e) { }
        });
        try { SoundEngine.playSFX('move'); } catch (e) { }
    };
    window.REMOTE48 = ['formMake48', 'formRelease48', 'escortGo48', 'stretch54'];

    // ---------------------------------------------------------------- orders reachable from the command panel (and forwarded to the host in online games)
    window.formMake48 = function (type) { make(type, selectedEntities.slice()); };
    window.formRelease48 = function () { release(selectedEntities.slice()); };
    window.escortGo48 = function (target) { escortStart(target); };

    // ---------------------------------------------------------------- escort click mode
    let escortMode = false;
    const hud = document.createElement('div'); hud.id = 'escort48'; hud.style.cssText = 'position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:60;padding:6px 14px;background:rgba(20,40,20,.92);border:1px solid #7fe08a;border-radius:6px;color:#d8ffd8;font:600 13px system-ui;display:none;pointer-events:none';
    hud.textContent = 'ESCORT — click the friendly unit your soldiers should guard (Esc to cancel)'; document.body.appendChild(hud);
    function setEscort(on) { escortMode = on; hud.style.display = on ? 'block' : 'none'; try { canvas.style.cursor = on ? 'copy' : ''; } catch (e) { } }
    function worldOf(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / cameraZoom + camera.x, y: (e.clientY - r.top) / cameraZoom + camera.y }; }
    ['mousedown', 'mouseup'].forEach(ev => canvas.addEventListener(ev, e => {
        if (!escortMode) return;
        e.stopImmediatePropagation(); e.preventDefault();
        if (ev !== 'mousedown' || e.button !== 0) { if (ev === 'mousedown' && e.button === 2) setEscort(false); return; }
        const w = worldOf(e);
        const me = selectedEntities.filter(u => u.entityType === 'unit' && !isSiege(u));
        const myOwner = me.length ? me[0].owner : 'player';
        let best = null, bd = 1e9; for (const u of units) { if (!isAllied(u.owner, myOwner) || isNaval(u)) continue; const d = Math.hypot(u.x - w.x, (u.y - 10) - w.y); if (d < u.radius + 22 && d < bd) { bd = d; best = u; } }
        if (!best) { showToast('Click on a friendly unit.', 'amber'); return; }
        setEscort(false); window.escortGo48(best);
    }, true));
    window.addEventListener('keydown', e => { if (e.key === 'Escape' && escortMode) { setEscort(false); e.stopImmediatePropagation(); } }, true);

    // ---------------------------------------------------------------- the buttons
    const hoverEl = () => document.getElementById('hover-cost');
    window.FORM33 = {
        groups: GROUPS, make: (t, s) => make(t, s), release: s => { window.formRelease48(); release(s); },
        activeFor(sel) { const g = GROUPS.find(g => sel.some(u => g.ids.includes(u.id))); return g ? g.type : null; },
        buttons(grid, mkBtn, sel) {
            const act = this.activeFor(sel);
            const soldiers = sel.filter(u => !isSiege(u) && !isNaval(u)), n = sel.filter(u => !isNaval(u)).length;
            const order = ['line', 'square', 'circle', 'double', 'wedge'];
            if (sel.filter(isPoleman).length >= 2) order.push('phalanx');
            if (soldiers.filter(u => !UD(u).isRanged && !isCav(u)).length >= 1 && soldiers.filter(u => UD(u).isRanged && !isCav(u)).length >= 1) order.push('pikeshot');
            if (sel.filter(hasShield).length >= 2) order.push('shieldwall');
            if (sel.filter(isCav).length >= 2) order.push('open');
            if (sel.filter(isSiege).length >= 2) order.push('battery', 'scatter');
            const vicF = !!(window.G66 && window.G66.on); if (n >= 2) order.filter(k => !(vicF && (k === 'circle' || k === 'phalanx' || k === 'shieldwall'))).forEach(k => {
                const F = FM[k], b = mkBtn(F.ic, F.nm, act === k ? 'Active' : F.sub, false, () => { window.formMake48(k); try { refreshCommandPanel(); } catch (e) { } }, () => { const h = hoverEl(); if (h) h.textContent = F.nm + ': ' + F.info; });
                if (act === k) b.style.outline = '2px solid #e6b800';
                b.title = F.nm + ' — ' + F.info; grid.appendChild(b);
            });
            if (soldiers.length >= 1) {
                const b = mkBtn('🤝', 'Escort', 'Guard a friendly unit', false, () => { if (!selectedEntities.some(u => u.entityType === 'unit' && !isSiege(u))) return; setEscort(true); }, () => { const h = hoverEl(); if (h) h.textContent = 'Escort: pick a friendly unit (a trebuchet, a monk, a king…) — the selected soldiers walk with it and fight anyone who threatens it.'; });
                b.title = 'Escort — the selected soldiers guard a friendly unit'; grid.appendChild(b);
            }
        }
    };
    console.log('v48f formations ok');
})();
