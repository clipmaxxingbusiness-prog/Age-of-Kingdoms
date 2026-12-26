// ======================================================================
// v28.0 — SOLID buildings, trees, bushes and mines (units walk around them)
// ======================================================================
(function () {
    if (typeof isBlockedForUnit !== 'function' || typeof navRebuild !== 'function') return;
    const SOL = window.SOLID28 = { on: true, shapes: [], grid: new Map(), sig: '', tk: 0 };
    const CS = 100;
    const isSolidBld = b => { const d = BUILDING_DEFS[b.type]; return d && !d.isFarm && !d.isWall && !d.isGate && b.type !== 'palisade_wall' && b.type !== 'palisade_gate'; };
    const coveredByMine = r => { if (r.type !== 'gold' && r.type !== 'stone' && r.type !== 'iron' && r.type !== 'coal') return false; for (const b of buildings) if (b.type === 'mining_camp' && Math.abs(b.x - r.x) < b.size / 2 + 4 && Math.abs(b.y - r.y) < b.size / 2 + 4) return true; return false; };
    const isSolidRes = r => r.type !== 'fish' && r.type !== 'carcass' && (r.radius || 0) > 0 && (r.amount === undefined || r.amount > 0) && !coveredByMine(r);
    let sigT = -1, sigV = '';
    function sig() {   // 0.2.0: worked out once per simulation tick (it used to loop over every building on every push test)
        if (SOL.tk === sigT) return sigV; sigT = SOL.tk;
        let built = 0; for (const b of buildings) if (b.built) built++;
        return sigV = buildings.length + ':' + built + ':' + resourcesList.length;
    }
    const ROOFK = { town_center: 0.3, castle: 0.74, watch_tower: 1.8, guard_tower: 1.8, keep: 1.3, bombard_tower: 1.3, mill: 0.6, house: 0.5, lumber_camp: 0.35, mining_camp: 0.35, dock: 0.2, university: 0.5, wonder: 0.5 };
    const roofK = t => ROOFK[t] !== undefined ? ROOFK[t] : 0.46;
    function rebuildShapes() {
        const sh = [], g = new Map();
        const add = s => {
            sh.push(s);
            const x0 = Math.floor((s.x - s.w) / CS), x1 = Math.floor((s.x + s.w) / CS), y0 = Math.floor((s.y - s.h) / CS), y1 = Math.floor((s.y + s.h) / CS);
            for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) { const k = cx + ',' + cy; let a = g.get(k); if (!a) g.set(k, a = []); a.push(s); }
        };
        for (const b of buildings) if (isSolidBld(b)) {
            const h = Math.max(8, b.size / 2 - 2); add({ k: 'r', x: b.x, y: b.y, w: h, h: h, id: b.id });
            // v48: the drawn roof / towers rise above the footprint, so that part is solid too (nobody walks "through the roof")
            const ext = Math.round(b.size * roofK(b.type)); if (ext > 6) add({ k: 'r', x: b.x, y: b.y - h - ext / 2 + 2, w: Math.max(6, h * 1.0), h: ext / 2, id: b.id, roof: 1, bx: b.x, by: b.y, bs: b.size });
        }
        for (const r of resourcesList) if (isSolidRes(r)) { const rr = r.type === 'food' ? r.radius * 1.3 + 3 : (r.type === 'wood' ? r.radius * 1.0 + 3 : r.radius * 1.0 + 3); add({ k: 'c', x: r.x, y: r.y, w: rr, h: rr, id: r.id }); }
        SOL.shapes = sh; SOL.grid = g; SOL.sig = sig();
    }
    const inside = (s, x, y, m) => s.k === 'r' ? (Math.abs(x - s.x) < s.w + m && Math.abs(y - s.y) < s.h + m) : (Math.hypot(x - s.x, y - s.y) < s.w + m);
    let curEnt = null, curDest = null;

    // ---- physical blocking while a land unit moves
    const _ibu = isBlockedForUnit;
    isBlockedForUnit = function (wx, wy, owner) {
        if (_ibu(wx, wy, owner)) return true;
        if (!SOL.on || !curEnt) return false;
        const a = SOL.grid.get(Math.floor(wx / CS) + ',' + Math.floor(wy / CS)); if (!a) return false;
        for (let i = 0; i < a.length; i++) {
            const s = a[i];
            if (!inside(s, wx, wy, 0)) continue;
            if (inside(s, curEnt.x, curEnt.y, 0)) continue;            // already inside: may leave
            if (s.roof && curDest && Math.hypot(curDest.x - s.bx, curDest.y - s.by) < s.bs * 0.9) continue;   // heading for this very building: the roof does not stop it
            if (curDest && inside(s, curDest.x, curDest.y, 2) && !inside(s, wx, wy, -3)) continue; // its goal is this very thing (gather, build, drop off, attack): it may step up to the edge, never onto it
            return true;
        }
        return false;
    };
    // crowd pushing (units shoving each other apart) must never shove anybody onto a building, a tree, a bush, a mine, rock or water
    SOL.refresh = function () { if (SOL.sig !== sig()) rebuildShapes(); };
    SOL.pushOK = function (e, x, y) {
        if (!SOL.on || e.naval || (UNIT_DEFS[e.type] && UNIT_DEFS[e.type].naval)) return true;
        if (_ibu(x, y, e.owner)) return false;
        if (SOL.sig !== sig()) rebuildShapes();
        const a = SOL.grid.get(Math.floor(x / CS) + ',' + Math.floor(y / CS)); if (!a) return true;
        for (let i = 0; i < a.length; i++) { const s = a[i]; if (inside(s, x, y, 0) && !inside(s, e.x, e.y, 0)) return false; }
        return true;
    };
    const _mv = moveEntityTowards;
    moveEntityTowards = function (e, tx, ty, speed, dt) {
        if (e.naval || !SOL.on) return _mv(e, tx, ty, speed, dt);
        const pe = curEnt, pd = curDest; curEnt = e; curDest = { x: tx, y: ty };
        try { return _mv(e, tx, ty, speed, dt); } finally { curEnt = pe; curDest = pd; }
    };

    // ---- path-finding grid: solids block cells too
    const _nr = navRebuild;
    navRebuild = function () {
        _nr();
        if (!SOL.on) return;
        if (SOL.sig !== sig()) rebuildShapes();
        const ex = 9;
        for (const s of SOL.shapes) {
            const x0 = Math.max(0, Math.floor((s.x - s.w - ex) / NAVC)), x1 = Math.min(navW - 1, Math.floor((s.x + s.w + ex) / NAVC));
            const y0 = Math.max(0, Math.floor((s.y - s.h - ex) / NAVC)), y1 = Math.min(navH - 1, Math.floor((s.y + s.h + ex) / NAVC));
            for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) if (inside(s, cx * NAVC + NAVC / 2, cy * NAVC + NAVC / 2, ex)) nav[cy * navW + cx] = 1;
        }
        // re-derive the soft border used by the path cost
        navSoft.fill(0);
        for (let cy = 1; cy < navH - 1; cy++) for (let cx = 1; cx < navW - 1; cx++) { const i = cy * navW + cx; if (nav[i]) continue; if (nav[i - 1] || nav[i + 1] || nav[i - navW] || nav[i + navW]) navSoft[i] = 1; }
    };
    const _ws = wallSig;
    wallSig = function () { return _ws() + '|' + (SOL.on ? sig() : ''); };
    const _us = updateSimulation;
    updateSimulation = function (dt) {
        SOL.tk = (SOL.tk || 0) + 1;
        if (SOL.on && SOL.sig !== sig()) rebuildShapes();
        _us(dt);
    };
    const _ig = initGame;
    initGame = function () { _ig(); try { rebuildShapes(); navRebuild(); } catch (e) { console.warn('solid28', e); } };
})();
