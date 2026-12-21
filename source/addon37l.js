// addon37l — (1) enemy walls and gates now block arrows: ranged units cannot shoot over an enemy wall, they shoot the wall instead.
//            Your own (and allied) walls do not block your own archers (they fire from the wall-walk). Siege engines still arc over.
//            (2) Civs that cannot train horses start with an Eagle Scout instead of a horse scout; the Taíno can train Eagle Scouts.
(function () {
    // ---------- walls block fire
    const TH = 9;   // half-thickness of a wall segment, pixels
    let wallsT = -1, walls = [];
    function wallList() {
        const f = (typeof gameTime !== 'undefined' ? gameTime : (window.__wt37 = (window.__wt37 || 0) + 1));
        if (wallsT === f && walls._n === buildings.length) return walls;
        wallsT = f; walls = buildings.filter(b => b.built && b.hp > 0 && (b.type === 'palisade_wall' || b.type === 'palisade_gate')); walls._n = buildings.length; return walls;
    }
    function crosses(b, x1, y1, x2, y2) {   // does the segment (x1,y1)-(x2,y2) pass through wall b? returns distance along the shot (0..1) or -1
        const a = b.ang || 0, ca = Math.cos(-a), sa = Math.sin(-a), hl = (b.size || 40) / 2;
        const ax = (x1 - b.x) * ca - (y1 - b.y) * sa, ay = (x1 - b.x) * sa + (y1 - b.y) * ca;
        const bx = (x2 - b.x) * ca - (y2 - b.y) * sa, by = (x2 - b.x) * sa + (y2 - b.y) * ca;
        // clip segment to the box [-hl,hl] x [-TH,TH] (Liang–Barsky)
        let t0 = 0, t1 = 1; const dx = bx - ax, dy = by - ay;
        const clip = (p, q) => { if (p === 0) return q >= 0; const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; } return true; };
        if (clip(-dx, ax + hl) && clip(dx, hl - ax) && clip(-dy, ay + TH) && clip(dy, TH - ay)) return t0;
        return -1;
    }
    function blocker(u, t) {
        const ws = wallList(); if (!ws.length) return null;
        let best = null, bt = 2;
        for (const w of ws) {
            if (w === t || isAllied(w.owner, u.owner)) continue;
            if (Math.abs(w.x - u.x) > 400 && Math.abs(w.y - u.y) > 400) continue;
            const c = crosses(w, u.x, u.y, t.x, t.y); if (c >= 0 && c < bt) { bt = c; best = w; }
        }
        return best;
    }
    const prev = handleCombat;
    handleCombat = function (u, dt) {
        const def = UNIT_DEFS[u.type];
        if (def && def.isRanged && !def.isSiege && !def.naval && u.targetEntityId != null) {
            u._wchk37 = (u._wchk37 || 0) - dt;
            if (u._wchk37 <= 0) {
                u._wchk37 = 0.3;
                const t = units.find(x => x.id === u.targetEntityId) || buildings.find(x => x.id === u.targetEntityId);
                if (t && !isAllied(t.owner, u.owner) && !(t.type === 'palisade_wall' || t.type === 'palisade_gate')) {
                    const dist = Math.hypot(t.x - u.x, t.y - u.y);
                    if (dist < 700) { const w = blocker(u, t); if (w) u.targetEntityId = w.id; }
                }
            }
        }
        return prev(u, dt);
    };

    // ---------- eagle scouts instead of horse scouts for civs that cannot train horses
    try { const c = CIV_DEFS.taino; if (c && c.lacks) c.lacks = c.lacks.filter(k => k !== 'eagle_scout'); } catch (e) { }
    const prevCU = createUnit;
    createUnit = function (type, owner, x, y, ...rest) {
        try { if (type === 'scout' && factions[owner] && civLacks(factions[owner].civ, 'scout')) type = 'eagle_scout'; } catch (e) { }
        return prevCU(type, owner, x, y, ...rest);
    };
})();
